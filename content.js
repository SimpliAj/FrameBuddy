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

// Die Leiste: oberstes, fast bildschirmbreites, flaches Element, das den Teilen-Knopf enthält.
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

loadSettings().then((s) => { settings = s; apply(); });

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  for (const [k, v] of Object.entries(changes)) settings[k] = v.newValue ?? DEFAULTS[k];
  reset();
  apply();
});

new MutationObserver(() => {
  if (location.href !== lastUrl) { lastUrl = location.href; reset(); }
  apply();
}).observe(document.documentElement, { childList: true, subtree: true });
