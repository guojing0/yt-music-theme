# YouTube Music Appearance and Player

A fast, lightweight userscript for `https://music.youtube.com/*` built for [Violentmonkey](https://violentmonkey.github.io/) (Firefox and Chromium).

- **Light, Dark, and Device Appearance:** Switch between Light mode, YouTube Music's native Dark mode, or **Use device theme** to follow your operating system automatically. Your preference applies at `document-start` (no flash), persists across reloads, and stays synced across open tabs.
- **Collapse and Reopen the Video / Cover Player:** Hide the video or album cover without pausing or restarting playback. On the player page, the empty video panel collapses out of flow so **Up next**, **Lyrics**, and **Related** expand cleanly into the available space. While browsing, the floating miniplayer stays hidden and the bottom playback bar remains visible and interactive.
- **On-Page Controls, Shortcuts, and Menu Commands:** Compact, movable bottom-right pill above the playback bar (drag anywhere outside the selector/button to reposition inside the window, double-click to reset), Violentmonkey script menu entries, and keyboard shortcuts.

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

## Installation

### From Greasy Fork (Recommended)
1. Install [Violentmonkey](https://violentmonkey.github.io/) in Firefox (or another compatible userscript manager).
2. Open the script page on [Greasy Fork](https://greasyfork.org/en/scripts/609763-youtube-music-appearance-and-player) and click **Install this script**.
3. Reload any open YouTube Music tabs.

### Manual Install from GitHub
1. Open Violentmonkey and create a new script (or edit the existing **YouTube Music Appearance and Player** script).
2. Paste the full contents of [youtube-music-appearance-player.user.js](https://raw.githubusercontent.com/guojing0/yt-music-theme/main/youtube-music-appearance-player.user.js).
3. Save, ensure the script is enabled, and reload YouTube Music.

## Performance and Architecture (v2.1.0)

Version 2.x shrinks the script dramatically compared to v1.1.1 (422 lines) while eliminating major runtime overhead and adding movable controls:

- **Zero subtree DOM observation:** Replaces full-body `subtree: true` `MutationObserver` scanning with a direct-child observer on `document.body` and an attribute-only observer (`player-ui-state`, `player-visible`) on the cached `ytmusic-app-layout` node.
- **Zero universal CSS selectors:** Removes `*` descendant selectors when hiding the player, avoiding per-element style checks across the page.
- **Primitive-level theming:** Toggles YouTube Music's native `html[dark]` attribute (unlocking 210 built-in `--yt-sys-*` light tokens) and flips base `--ytmusic-*` color primitives on `:root` once instead of duplicating 94 `!important` overrides across four ancestor elements, while preserving artwork and dark media overlays.
- **Movable floating controls:** Pointer-capture dragging keeps movement smooth across fast cursor sweeps, clamps strictly within the window on drag and resize, persists coordinates across reloads and tabs, and resets on double-click or via the script menu.
- **Trusted Types safe and zero dependencies:** Uses native DOM APIs only (`createElement`, `textContent`, `append`), requires no build step or external libraries, and makes no network or analytics requests.

## Privacy and Permissions

- `@grant GM_getValue`, `GM_setValue`, `GM_addValueChangeListener`: store and synchronize only the `appearance` setting (`system`, `light`, or `dark`) and optional `pos` coordinates for the floating pill.
- `@grant GM_registerMenuCommand`: expose theme, player, and position-reset actions in Violentmonkey's menu.
- Runs only on `https://music.youtube.com/*` (`@noframes`). No external network access, tracking, or remote code.

## Verification

Version 2.1.0 was validated on 2026-12-08:

- `node --check youtube-music-appearance-player.user.js` passed.
- The [browser integration fixture](https://github.com/guojing0/yt-music-theme/blob/main/tests/browser-fixture.html) passed all 61 assertions, covering Light/Dark/Device theming, `html[dark]` toggling, cross-tab storage sync, uninterrupted playback with a live video stream, collapsed `#main-panel` and expanded `#side-panel` layout, miniplayer/native collapse compatibility, DOM replacement recovery, `Alt+Shift+T` / `Alt+Shift+P` keyboard shortcuts, and pointer dragging with viewport clamping and double-click reset.

To rerun the integration test locally, serve the repository root over HTTP and open `tests/browser-fixture.html?autorun=1` (or open `tests/browser-fixture.html` and run `await fixture.run()` in the browser console).

## License

MIT License, copyright 2026 Mr. X.
