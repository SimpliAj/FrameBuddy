const DEFAULTS = { defaultHide: true, whatsNew: true, suggestSave: true, artifacts: {} };

function artifactIdFromUrl(url) {
  const m = /^https:\/\/claude\.ai\/artifact\/([^/?#]+)/.exec(url || "");
  return m ? m[1] : null;
}

function cleanTitle(title) {
  return (title || "").replace(/\s*[-|–]\s*Claude\s*$/i, "").trim() || "Artifact";
}

async function loadSettings() {
  return chrome.storage.sync.get(DEFAULTS);
}

function shouldHide(settings, id) {
  const entry = settings.artifacts[id];
  return entry && typeof entry.hide === "boolean" ? entry.hide : settings.defaultHide;
}

async function setArtifact(id, patch) {
  const { artifacts } = await loadSettings();
  artifacts[id] = { ...artifacts[id], ...patch };
  await chrome.storage.sync.set({ artifacts });
}
