<p align="center">
  <img src="screenshots/banner.png" alt="FrameBuddy: your Claude artifact, the whole tab" width="100%">
</p>

<p align="center">
  <img src="screenshots/hero.png" alt="FrameBuddy popup with saved artifacts and a switch for each one" width="100%">
</p>

# FrameBuddy

FrameBuddy is a browser extension for Chrome, Firefox, Brave, Opera, Opera GX and other Chromium browsers that hides the top bar on **claude.ai artifacts**, so an artifact fills the whole tab. Save the artifacts you use and choose for each one whether the bar is hidden.

**Website:** [framebuddy.simpliaj.xyz](https://framebuddy.simpliaj.xyz)

Formerly **ArtiBuddy**.

## Features
- **Hide the bar automatically** on every artifact you open on claude.ai.
- **Save artifacts** from the popup and open them again with one click.
- **Never miss one.** A new artifact gets a "+" on the toolbar icon and a small Save prompt on the page (you can turn the prompt off).
- **Choose per artifact.** Saved artifacts override the default, so you can hide the bar everywhere except on a few, or the other way round.
- **Toggle it with one key.** Alt+Shift+H shows or hides the bar on the open artifact, for example to reach its menu.
- **Synced** between your computers through your browser account.

<p align="center">
  <img src="screenshots/before-after.png" alt="The same artifact with the bar and with FrameBuddy, filling the whole tab" width="100%">
</p>

## How to use it
1. Open an artifact on claude.ai. The bar is hidden by default.
2. Click the toolbar icon and press **Save** to keep the artifact in your list.
3. Use the switch next to an artifact to choose whether its bar is hidden.

<p align="center">
  <img src="screenshots/popup.png" alt="The popup: the open artifact, saved artifacts and the general settings" width="360">
</p>

## Installation

### Chrome Web Store and Firefox Add-ons
- **Chrome, Brave, Opera, Vivaldi:** [Chrome Web Store](https://chromewebstore.google.com/detail/framebuddy/lamhlahngncgmohomdcaoagfjgakcanm)
- **Firefox:** the Add-ons listing is in review. Until then, use the Firefox zip from the newest [release](https://github.com/SimpliAj/FrameBuddy/releases).

### From source
1. Download the zip from the newest [release](https://github.com/SimpliAj/FrameBuddy/releases) and unpack it, or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the folder.

The code is plain JavaScript without dependencies or a build step.

## Files
| File | Content |
|---|---|
| `content.js` | Finds the bar on artifact pages and hides it |
| `shared.js` | Settings and saved artifacts, used by every part |
| `popup.html`, `popup.js`, `popup.css` | The popup |
| `background.js` | The Alt+Shift+H shortcut |

## Privacy
Everything stays in your browser. There is no server and no tracking.

| Permission | Why |
|---|---|
| `storage` | Keep your saved artifacts and settings |
| `activeTab` | Read the address and title of the open tab when you use the popup or the shortcut |
| Access to `claude.ai` | Hide the bar on artifact pages |

## Releases
Publishing a GitHub release builds the zips, attaches them to the release and submits the extension to the Chrome Web Store and Firefox Add-ons (see `.github/workflows/release.yml`). The version in `manifest.json` must match the release tag.

## License
MIT. This is an independent project. It is not affiliated with Anthropic.
