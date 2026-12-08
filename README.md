# YouTube Music Appearance and Player

This is an user script compatible with Violentmonkey, Tampermonkey, and Greasemonkey.

On YouTube Music, it allows you to:

1. Toggle between light and dark themes, or follow your device's theme automatically;

2. Collapse the video or album cover player without pausing or restarting playback;

3. You can move the control bar anywhere on the page!

**Welcome any [donations](https://ko-fi.com/guojing0) and thank you for your help!**

## Demo

[![YouTube Music demo 1](https://raw.githubusercontent.com/guojing0/yt-music-theme/main/demo/yt-music-1.png)](https://raw.githubusercontent.com/guojing0/yt-music-theme/main/demo/yt-music-1.png)

[![YouTube Music demo 2](https://raw.githubusercontent.com/guojing0/yt-music-theme/main/demo/yt-music-2.png)](https://raw.githubusercontent.com/guojing0/yt-music-theme/main/demo/yt-music-2.png)

## Installation

### From Greasy Fork (Recommended)

1. Install [Violentmonkey](https://violentmonkey.github.io/) in Firefox (or another compatible userscript manager).
2. Open the [script page on Greasy Fork](https://greasyfork.org/en/scripts/609763-youtube-music-appearance-and-player) and click **Install this script**.
3. Reload any open YouTube Music tabs.

### Manual Install from GitHub

1. Open Violentmonkey and create a new script (or edit the existing **YouTube Music Appearance and Player** script).
2. Paste the full contents of [youtube-music-appearance-player.user.js](https://raw.githubusercontent.com/guojing0/yt-music-theme/main/youtube-music-appearance-player.user.js).
3. Save, ensure the script is enabled, and reload YouTube Music.

## Usage

| Action | On-page control | Keyboard shortcut | Script menu |
| --- | --- | --- | --- |
| Switch appearance | **Appearance** selector (`Use device theme`, `Light`, `Dark`) | `Alt+Shift+T` (cycles modes) | `Appearance: ...` |
| Hide / reopen player | **Hide player** / **Reopen player** button | `Alt+Shift+P` | `Hide / reopen player (keep playback)` |
| Move / reset controls | Drag grip (`⋮⋮`) or pill edge; double-click to reset | - | `Reset controls position` |

Notes on behavior:
- Shortcuts are ignored while typing in search boxes or other text inputs.
- Appearance preference and moved control position are saved in userscript storage, clamped inside the viewport on resize, and synchronized across tabs.
- Player visibility is per tab and resets to visible on reload. Switching tracks while hidden keeps the player hidden until you reopen it.
- Before playback starts, **Hide player** is disabled.

## Privacy and Permissions

- `@grant GM_getValue`, `GM_setValue`, `GM_addValueChangeListener`: store and synchronize only the `appearance` setting (`system`, `light`, or `dark`) and optional `pos` coordinates for the floating pill.
- `@grant GM_registerMenuCommand`: expose theme, player, and position-reset actions in Violentmonkey's menu.
- Runs only on `https://music.youtube.com/*` (`@noframes`). No external network access, tracking, or remote code.
