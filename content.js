const HIDDEN_ATTR = "data-ahb-hidden";
const FULL_ATTR = "data-ahb-full";

const style = document.createElement("style");
style.textContent = `
  [${HIDDEN_ATTR}] { display: none !important; }
  iframe[${FULL_ATTR}] {
    position: fixed !important; inset: 0 !important;
    width: 100vw !important; height: 100vh !important;
    max-width: none !important; max-height: none !important;
    border: 0 !important; border-radius: 0 !important;
    z-index: 2147483646 !important;
  }
`;
document.documentElement.appendChild(style);

let settings = null;
let lastUrl = "";

// The bar: the topmost, almost full-width, flat element that holds the Share button.
function findBar() {
  const buttons = [...document.querySelectorAll("button, a")].filter((el) =>
    /^(Teilen|Share|Chatten|Chat)$/i.test(el.textContent.trim())
  );
  for (const btn of buttons) {
    let bar = null;
    for (let el = btn.parentElement; el && el !== document.body; el = el.parentElement) {
      const r = el.getBoundingClientRect();
      if (r.top <= 4 && r.height > 0 && r.height <= 120 && r.width >= window.innerWidth * 0.8) bar = el;
      else if (bar) break;
    }
    if (bar) return bar;
  }
  return null;
}

function largestIframe() {
  let best = null, bestArea = 0;
  for (const f of document.querySelectorAll("iframe")) {
    const r = f.getBoundingClientRect();
    const area = r.width * r.height;
    if (area > bestArea) { best = f; bestArea = area; }
  }
  return best;
}

function reset() {
  document.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach((el) => el.removeAttribute(HIDDEN_ATTR));
  document.querySelectorAll(`[${FULL_ATTR}]`).forEach((el) => el.removeAttribute(FULL_ATTR));
}

function apply() {
  if (!settings) return;
  const id = artifactIdFromUrl(location.href);
  if (!id || !shouldHide(settings, id)) { reset(); return; }
  if (document.querySelector(`[${HIDDEN_ATTR}], [${FULL_ATTR}]`)) return;

  const bar = findBar();
  if (bar) { bar.setAttribute(HIDDEN_ATTR, ""); return; }
  const frame = largestIframe();
  if (frame) frame.setAttribute(FULL_ATTR, "");
}

// ---------- unsaved artifacts: badge on the toolbar icon and a one-time suggestion ----------

let reportedId;
let suggestion = null;

function report() {
  const id = artifactIdFromUrl(location.href);
  const unsaved = !!id && !settings.artifacts[id];
  if (id + unsaved !== reportedId) {
    reportedId = id + unsaved;
    chrome.runtime.sendMessage({ type: "artifact", unsaved }).catch(() => {});
  }
  if (!unsaved) { hideSuggestion(); return; }
  if (settings.suggestSave && suggestion?.dataset.id !== id) suggest(id);
}

function hideSuggestion() {
  suggestion?.remove();
  suggestion = null;
}

async function suggest(id) {
  hideSuggestion();
  const { dismissed = [] } = await chrome.storage.local.get("dismissed");
  if (dismissed.includes(id) || artifactIdFromUrl(location.href) !== id) return;
  const host = document.createElement("div");
  host.dataset.id = id;
  suggestion = host;
  const root = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = `    .box { position: fixed; right: 18px; bottom: 18px; z-index: 2147483647; display: flex; align-items: center; gap: 10px;
      max-width: min(420px, calc(100vw - 36px)); padding: 10px 10px 10px 14px; background: #1d1745; color: #f4f1ff;
      font: 500 14px/1.3 system-ui, "Segoe UI", sans-serif; box-shadow: 4px 4px 0 #7f6bff, 0 12px 30px rgba(0,0,0,.35);
      animation: in .2s ease-out; }
    img { width: 22px; height: 22px; image-rendering: pixelated; flex-shrink: 0; }
    span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    button { font: 600 13px system-ui, "Segoe UI", sans-serif; border: 0; cursor: pointer; padding: 6px 12px; }
    .save { background: #ff9466; color: #151034; }
    .close { background: none; color: #b3acd9; padding: 6px 8px; font-size: 16px; line-height: 1; }
    button:focus-visible { outline: 2px solid #f4f1ff; outline-offset: 2px; }
    @keyframes in { from { transform: translateY(8px); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .box { animation: none; } }
  `;
  const box = document.createElement("div");
  box.className = "box";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "FrameBuddy");
  const icon = document.createElement("img");
  icon.alt = "";
  icon.src = chrome.runtime.getURL("icons/icon32.png");
  const text = document.createElement("span");
  text.textContent = `Save "${cleanTitle(document.title)}"?`;
  const save = document.createElement("button");
  save.className = "save";
  save.textContent = "Save";
  const close = document.createElement("button");
  close.className = "close";
  close.setAttribute("aria-label", "Not now");
  close.textContent = "×";
  box.append(icon, text, save, close);
  root.append(style, box);
  const dismiss = async () => {
    hideSuggestion();
    const { dismissed = [] } = await chrome.storage.local.get("dismissed");
    await chrome.storage.local.set({ dismissed: [...dismissed.filter((d) => d !== id), id].slice(-300) });
  };
  save.addEventListener("click", async () => {
    hideSuggestion();
    await setArtifact(id, { title: cleanTitle(document.title), url: location.href.split(/[?#]/)[0], hide: shouldHide(settings, id) });
  });
  close.addEventListener("click", dismiss);
  // Gone after a while without a click; it then counts as seen.
  setTimeout(() => { if (suggestion === host) dismiss(); }, 9000);
  document.documentElement.appendChild(host);
}

loadSettings().then((s) => {
  settings = s;
  apply();
  // The page sets its title a moment after it opens.
  setTimeout(report, 1500);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  for (const [k, v] of Object.entries(changes)) settings[k] = v.newValue ?? DEFAULTS[k];
  reset();
  apply();
  report();
});

new MutationObserver(() => {
  if (location.href !== lastUrl) { lastUrl = location.href; reset(); if (settings) setTimeout(report, 1500); }
  apply();
}).observe(document.documentElement, { childList: true, subtree: true });
