const $ = (id) => document.getElementById(id);
let tab = null;

function el(tag, props = {}, children = []) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
}

function switchBtn(on, label, onChange) {
  const b = el("button", { className: "switch", role: "switch", ariaLabel: label });
  b.setAttribute("aria-checked", on);
  b.addEventListener("click", () => onChange(b.getAttribute("aria-checked") !== "true"));
  return b;
}

function stateText(hidden) {
  return hidden ? "Bar hidden" : "Bar visible";
}

async function render() {
  const settings = await loadSettings();
  $("defaultHide").setAttribute("aria-checked", settings.defaultHide);
  $("whatsNew").setAttribute("aria-checked", settings.whatsNew);
  $("suggestSave").setAttribute("aria-checked", settings.suggestSave);

  const id = artifactIdFromUrl(tab?.url);
  const current = $("current");
  current.replaceChildren();
  current.className = "hero";
  if (!id) {
    current.classList.add("empty");
    current.textContent = "Open an artifact on claude.ai";
  } else {
    const saved = settings.artifacts[id];
    const entry = saved || { title: cleanTitle(tab.title), url: tab.url };
    const hidden = shouldHide(settings, id);
    current.classList.toggle("on", hidden);
    const actions = el("div", { className: "actions" });
    if (saved) {
      actions.append(el("span", { className: "saved", textContent: "Saved" }));
    } else {
      const save = el("button", { className: "btn main", textContent: "Save" });
      save.addEventListener("click", () => setArtifact(id, { ...entry, hide: hidden }));
      actions.append(save);
    }
    actions.append(switchBtn(hidden, "Hide the bar", (on) => setArtifact(id, { ...entry, hide: on })));
    current.append(
      el("div", { className: "text" }, [
        el("strong", { textContent: entry.title, title: entry.title }),
        el("small", { textContent: stateText(hidden) + (saved ? "" : " · default") }),
      ]),
      actions
    );
  }

  const list = $("list");
  list.replaceChildren();
  const entries = Object.entries(settings.artifacts);
  $("count").textContent = entries.length || "";
  if (!entries.length) {
    list.append(el("div", { className: "empty-list", textContent: "Nothing saved yet" }));
  }
  for (const [aid, entry] of entries) {
    const hidden = shouldHide(settings, aid);
    const link = el("a", { textContent: entry.title, title: entry.url, href: entry.url });
    link.addEventListener("click", (e) => { e.preventDefault(); chrome.tabs.create({ url: entry.url }); });
    const del = el("button", { className: "icon", title: "Remove", ariaLabel: "Remove" });
    del.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    del.addEventListener("click", async () => {
      const { artifacts } = await loadSettings();
      delete artifacts[aid];
      await chrome.storage.sync.set({ artifacts });
    });
    list.append(el("div", { className: "row" + (aid === id ? " current" : "") }, [
      el("div", { className: "text" }, [link, el("small", { textContent: stateText(hidden) })]),
      del,
      switchBtn(hidden, "Hide the bar: " + entry.title, (on) => setArtifact(aid, { ...entry, hide: on })),
    ]));
  }
}

$("defaultHide").addEventListener("click", (e) =>
  chrome.storage.sync.set({ defaultHide: e.currentTarget.getAttribute("aria-checked") !== "true" })
);
$("suggestSave").addEventListener("click", (e) =>
  chrome.storage.sync.set({ suggestSave: e.currentTarget.getAttribute("aria-checked") !== "true" })
);
$("whatsNew").addEventListener("click", (e) =>
  chrome.storage.sync.set({ whatsNew: e.currentTarget.getAttribute("aria-checked") !== "true" })
);
$("shortcuts").addEventListener("click", () => (chrome.commands?.openShortcutSettings ? chrome.commands.openShortcutSettings() : chrome.tabs.create({ url: "chrome://extensions/shortcuts" })));
chrome.storage.onChanged.addListener(render);

chrome.tabs.query({ active: true, currentWindow: true }).then(([t]) => { tab = t; render(); });
