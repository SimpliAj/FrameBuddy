// Firefox loads shared.js before this file (see build-zips.py), Chrome imports it here.
if (typeof importScripts === "function") importScripts("shared.js");

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== "toggle-bar" || !tab) return;
  const id = artifactIdFromUrl(tab.url);
  if (!id) return;
  const settings = await loadSettings();
  const entry = settings.artifacts[id] || { title: cleanTitle(tab.title), url: tab.url };
  await setArtifact(id, { ...entry, hide: !shouldHide(settings, id) });
});

chrome.runtime.onInstalled.addListener(async ({ reason, previousVersion }) => {
  const { version } = chrome.runtime.getManifest();
  // Reloading an unpacked copy also counts as an update, with the same version.
  if (reason === "update" && previousVersion !== version && (await loadSettings()).whatsNew) {
    chrome.tabs.create({ url: `https://framebuddy.simpliaj.xyz/updated/?v=${version}` });
  }
});

// The content script reports whether the open artifact is saved; unsaved ones get a "+" on the icon.
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== "artifact" || !sender.tab) return;
  chrome.action.setBadgeText({ tabId: sender.tab.id, text: msg.unsaved ? "+" : "" });
  chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: "#ff9466" });
  chrome.action.setTitle({ tabId: sender.tab.id, title: msg.unsaved ? "FrameBuddy: save this artifact" : "FrameBuddy" });
});
