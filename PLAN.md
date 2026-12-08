# YouTube Music Appearance and Player

## Confirmed behavior

- Provide a visible Appearance menu with Light, Dark, and Use device theme.
- Remember the theme selection across reloads, and follow device changes in device mode.
- Hide player hides the center video or cover and leaves the bottom playback bar and queue accessible.
- Reopen player restores the center media in place. The toggle preserves playback and the native player page state.
- Work for album covers and music videos, including navigation within YouTube Music.
- Deliver a readable, self-contained `.user.js` file suitable for uploading to Greasy Fork.

## Implementation plan

1. Inspect the current YouTube Music DOM and userscript manager documentation.
2. Use scoped CSS for light appearance and restore native styling in dark mode.
3. Keep the existing appearance and visibility controls and saved theme preference.
4. Scope the visibility rule to the center media panel, preserving the queue and bottom playback controls.
5. Correct light-theme contrast for playback metadata links, the New Playlist button, and related controls confirmed in Firefox.
6. Update the integration fixture and release instructions. Verify the live selectors in Firefox, then stage the project files in their own Git repository.

## Validation

Check theme persistence, device theme changes, navigation, menus, player hide/reopen for covers and videos, playback continuity, keyboard controls, and narrow layouts. Report any unavailable live coverage explicitly.

