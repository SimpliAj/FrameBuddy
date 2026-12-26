<p align="center"><img src="icons/icon128.png" width="120" alt=""></p>
<h1 align="center">ArtiBuddy</h1>
<p align="center">Hides the top bar on claude.ai artifacts, so an artifact fills the whole tab.<br>Save the artifacts you use and choose for each one whether the bar is hidden.</p>

## Features

- **Hide the bar automatically** on every artifact you open on claude.ai.
- **Save artifacts** from the popup and open them again with one click.
- **Choose per artifact.** Saved artifacts override the default, so you can hide the bar everywhere except on a few, or the other way round.
- **Toggle it with one key.** Alt+Shift+H shows or hides the bar on the open artifact, for example to reach its menu.
- **Synced** between your computers through your browser account.

## How to use it

1. Open an artifact on claude.ai. The bar is hidden by default.
2. Click the toolbar icon and press **Save** to keep the artifact in your list.
3. Use the switch next to an artifact to choose whether its bar is hidden.

## Privacy

Everything stays in your browser. There is no server and no tracking.

| Permission | Why |
|---|---|
| `storage` | Keep your saved artifacts and settings |
| `activeTab` | Read the address and title of the open tab when you use the popup or the shortcut |
| Access to `claude.ai` | Hide the bar on artifact pages |

## Install from source

1. Download the zip from the newest [release](https://github.com/SimpliAj/ArtiBuddy/releases) and unpack it, or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the folder.

## Releases

Publishing a GitHub release builds the zips, attaches them to the release and submits the extension to the Chrome Web Store and Firefox Add-ons (see `.github/workflows/release.yml`). The version in `manifest.json` must match the release tag.

## License

MIT
