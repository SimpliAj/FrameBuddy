importScripts("shared.js");

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== "toggle-bar" || !tab) return;
  const id = artifactIdFromUrl(tab.url);
  if (!id) return;
  const settings = await loadSettings();
  const entry = settings.artifacts[id] || { title: cleanTitle(tab.title), url: tab.url };
  await setArtifact(id, { ...entry, hide: !shouldHide(settings, id) });
});
