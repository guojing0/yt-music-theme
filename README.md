# YouTube Music Appearance and Player

A self-contained Violentmonkey userscript for `https://music.youtube.com/*`.

- **Appearance:** Light, Dark, or Use device theme. The choice is saved in userscript storage and synchronized between open tabs. Device mode follows system appearance changes.
- **Hide player:** Hides the video or album cover while playback continues. The bottom playback bar and Up next, Lyrics, Comments, and Related tabs stay available.
- **Reopen player:** Restores the video or album cover in the current player view without restarting the track.

Controls appear at the bottom right, above the playback bar. They support keyboard navigation. The same actions are available in Violentmonkey's script menu. Before a track is selected, **Hide player** is disabled.

Theme preference persists across reloads. Player visibility is per tab and resets to visible on reload. Selecting another song while hidden leaves the player hidden until you reopen it. Dark mode uses YouTube Music's native styling. Light mode overrides site colors while retaining artwork and dark media overlays.

## Install in Firefox

1. Open Violentmonkey and edit the existing **YouTube Music Appearance and Player** script, or choose **Create a new script** for a first installation.
2. Replace the editor contents with the complete contents of [youtube-music-appearance-player.user.js](youtube-music-appearance-player.user.js), including its metadata block.
3. Save the script and ensure it is enabled.
4. Reload any open YouTube Music tabs.

No build step, external JavaScript libraries, remote executable code, or additional network permissions are required. The light logo uses YouTube Music's own logo asset. The script stores only the appearance preference and makes no analytics requests.

## Publish on Greasy Fork

Sign in to [Greasy Fork](https://greasyfork.org/) and choose **Post a script**. Upload the `.user.js` file or paste its complete contents into the code field. Use English as the script language. The metadata includes a name, namespace, version, description, author, match rule, explicit grants, and MIT license.

Suggested description

> Add Light, Dark, and Use device theme to YouTube Music. Remember your appearance choice across visits. Hide the center video or album cover while keeping the playback bar and queue available, then restore the media without restarting your track. Includes keyboard-accessible on-page controls and Violentmonkey menu commands.

Greasy Fork manages hosted update URLs. Increment `@version` before publishing a changed release. See [Greasy Fork metadata](https://greasyfork.org/en/help/meta-keys) and [script rules](https://greasyfork.org/en/help/code-rules). The userscript APIs follow [Violentmonkey's documentation](https://violentmonkey.github.io/api/gm/).

## Validation

Version 1.1.0 was checked on 2026-12-08.

- `node --check youtube-music-appearance-player.user.js` passed.
- On the live YouTube Music page in Firefox, Hide and Reopen toggled the center video area while keeping the queue and playback bar visible and interactive. Reopening preserved the media element. The artist link and active queue row had readable colors in Light mode.
- The [browser integration fixture](tests/browser-fixture.html) passed 35 assertions in Firefox. It checked Light and Dark colors, simulated storage and cross-tab sync, playback continuity in cover and video layouts, the bottom bar and queue, and native navigation while the media was hidden.

The live Firefox check used a separate profile and stand-ins for the Violentmonkey APIs. YouTube required sign-in for playback in that profile, so the fixture verified playback continuity with a locally generated video stream.

To rerun the integration test, open `tests/browser-fixture.html` in Firefox and run `await fixture.run()` in the browser console. It loads the exact userscript from this folder with GM stand-ins and creates a muted local video stream for playback assertions.

## License

[MIT](LICENSE), copyright 2026 Mr. X.
