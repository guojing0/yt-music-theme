// ==UserScript==
// @name         YouTube Music Appearance and Player
// @namespace    mr-x/yt-music-appearance-player
// @version      1.1.1
// @description  Choose light, dark, or device appearance and hide the center video or cover while keeping the playback bar visible.
// @author       Mr. X
// @license      MIT
// @match        https://music.youtube.com/*
// @run-at       document-start
// @inject-into  content
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_addValueChangeListener
// ==/UserScript==

(() => {
  'use strict';

  const root = document.documentElement;
  if (root.hasAttribute('data-ytmap-installed')) return;
  root.setAttribute('data-ytmap-installed', '');

  const themeKey = 'appearance';
  const themes = ['system', 'light', 'dark'];
  const deviceTheme = matchMedia('(prefers-color-scheme: dark)');
  const validTheme = value => themes.includes(value) ? value : 'system';
  let preference = validTheme(GM_getValue(themeKey, 'system'));
  // Visibility is deliberately per-tab. A new tab/reload starts with a usable player.
  let playerHidden = false;
  let controls;
  let appearance;
  let playerButton;
  let status;
  let refreshQueued = false;

  // Keep static and overlay colors by default for artwork and video controls.
  const lightTokens = {
    '--ytmusic-background': '#fff',
    '--ytmusic-brand-background-solid': '#fff',
    '--ytmusic-general-background-a': '#f5f5f5',
    '--ytmusic-general-background-c': '#fff',
    '--ytmusic-nav-bar': '#fff',
    '--ytmusic-text-primary': '#0f0f0f',
    '--ytmusic-text-secondary': '#606060',
    '--ytmusic-text-disabled': '#909090',
    '--ytmusic-text-primary-inverse': '#fff',
    '--ytmusic-wordmark-text': '#0f0f0f',
    '--ytmusic-call-to-action': '#065fd4',
    '--ytmusic-brand-link-text': '#c00',
    '--ytmusic-icon-inactive': '#606060',
    '--ytmusic-icon-disabled': '#909090',
    '--ytmusic-inactive-tab': '#606060',
    '--ytmusic-divider': '#dedede',
    '--ytmusic-guide-divider': '#dedede',
    '--ytmusic-color-close-button': '#606060',
    '--ytmusic-color-input-border': '#ccc',
    '--ytmusic-ten-percent-layer': 'rgba(0,0,0,.08)',
    '--ytmusic-touch-response': '#0f0f0f',
    '--ytmusic-menu-popup-background': '#fff',
    '--ytmusic-dialog-background-color': '#fff',
    '--ytmusic-dropdown-background': '#fff',
    '--ytmusic-dropdown-item-hover-background': '#eee',
    '--ytmusic-menu-item-focus-background-color': '#eee',
    '--ytmusic-menu-renderer-button-hover-background': '#eee',
    '--ytmusic-search-background': '#fff',
    '--ytmusic-search-bar-background-bauhaus': '#f2f2f2',
    '--ytmusic-search-box-text-secondary': '#606060',
    '--ytmusic-search-suggestion-text-secondary': '#606060',
    '--ytmusic-search-suggestion-focus-active-background': '#eee',
    '--ytmusic-player-page-background': '#fff',
    '--ytmusic-player-bar-background': '#f9f9f9',
    '--ytmusic-player-bar-ink-color': '#606060',
    '--ytmusic-player-bar-container-color': '#ddd',
    '--ytmusic-player-bar-disabled-secondary-color': '#909090',
    '--ytmusic-player-bar-repeat-disabled': '#909090',
    '--ytmusic-player-controls-button-disabled': '#909090',
    '--ytmusic-player-page-tab-text-color': '#606060',
    '--ytmusic-player-page-tab-disabled-text-color': '#909090',
    '--ytmusic-player-page-top-bar-border-color': '#ddd',
    '--ytmusic-progress-container': '#ddd',
    '--ytmusic-play-pause-button-background': '#0f0f0f',
    '--ytmusic-av-toggle-background': '#eee',
    '--ytmusic-av-toggle-inactive-text-color': '#606060',
    '--ytmusic-av-toggle-disabled-text-color': '#909090',
    '--ytmusic-av-toggle-ui-fixes-disabled-text-color': '#909090',
    '--ytmusic-badge-chip-background': '#eee',
    '--ytmusic-badge-chip-inactive-hover': '#ddd',
    '--ytmusic-explore-chip-background': '#f2f2f2',
    '--ytmusic-chip-cloud-chip-renderer-focus-background': '#ddd',
    '--ytmusic-chip-cloud-chip-renderer-selected-focus-background': '#333',
    '--ytmusic-toggle-button-chip-active-background': '#0f0f0f',
    '--ytmusic-responsive-list-item-checked-background-bauhaus': '#ddd',
    '--ytmusic-card-shelf-renderer-undercards-background': '#f5f5f5',
    '--ytmusic-horizontal-action-card-background': '#f5f5f5',
    '--ytmusic-footer-background': '#f5f5f5',
    '--ytmusic-tabs-stuck-background': '#fff',
    '--ytmusic-settings-page-category-selected-background': '#ddd',
    '--ytmusic-settings-page-category-focus-background': '#eee',
    '--ytmusic-setting-single-option-menu-dropdown-background': '#f5f5f5',
    '--ytmusic-alert-with-actions-background': '#f5f5f5',
    '--ytmusic-alert-with-actions-header-text': '#0f0f0f',
    '--ytmusic-multiselect-form-footer-background': '#f5f5f5',
    '--ytmusic-multiselect-form-item-hover-background-color': '#eee',
    '--ytmusic-multiselect-form-item-focus-background-color': '#eee',
    '--ytmusic-guide-signin-promo-text-secondary': '#606060',
    '--yt-primary-text-color': '#0f0f0f',
    '--paper-dialog-background-color': '#fff',
    '--paper-menu-background-color': '#fff',
    '--paper-menu-color': '#0f0f0f',
    '--paper-menu-disabled-color': '#909090',
    '--paper-listbox-background-color': '#fff',
    '--ytd-searchbox-background': '#fff',
    '--ytd-searchbox-text-color': '#0f0f0f',
    '--yt-spec-text-primary': '#0f0f0f',
    '--yt-spec-text-secondary': '#606060',
    '--yt-spec-base-background': '#fff',
    '--yt-spec-raised-background': '#fff',
    '--yt-spec-menu-background': '#fff',
    '--yt-sys-color-baseline--base-background': '#fff',
    '--yt-sys-color-baseline--raised-background': '#fff',
    '--yt-sys-color-baseline--menu-background': '#fff',
    '--yt-sys-color-baseline--text-primary': '#0f0f0f',
    '--yt-sys-color-baseline--text-secondary': '#606060',
    '--yt-sys-color-baseline--text-disabled': '#909090',
    '--yt-sys-color-baseline--text-primary-inverse': '#fff',
    '--yt-sys-color-baseline--inverted-background': '#0f0f0f',
    '--yt-sys-color-baseline--solid-background': '#eee',
    '--yt-sys-color-baseline--additive-background': 'rgba(0,0,0,.05)',
    '--yt-sys-color-baseline--tonal-background': 'rgba(0,0,0,.05)',
    '--yt-sys-color-baseline--button-chip-background-hover': '#ddd',
    '--yt-sys-color-baseline--wordmark-text': '#0f0f0f',
  };
  const declarations = Object.entries(lightTokens)
    .map(([name, value]) => `${name}:${value} !important;`).join('\n');
  const style = document.createElement('style');
  style.id = 'ytmap-styles';
  style.textContent = `
    html[data-ytmap-theme="light"],
    html[data-ytmap-theme="light"] body,
    html[data-ytmap-theme="light"] ytmusic-app,
    html[data-ytmap-theme="light"] ytmusic-popup-container { ${declarations} }
    html[data-ytmap-theme="light"] { color-scheme: light; background: #fff; }
    html[data-ytmap-theme="dark"] { color-scheme: dark; }
    html[data-ytmap-theme="light"] body { background: #fff; color: #0f0f0f; }
    html[data-ytmap-theme="light"] #background.ytmusic-app,
    html[data-ytmap-theme="light"] #nav-bar-background.ytmusic-app-layout,
    html[data-ytmap-theme="light"] #mini-guide-background.ytmusic-app-layout,
    html[data-ytmap-theme="light"] #guide-wrapper.ytmusic-app,
    html[data-ytmap-theme="light"] ytmusic-player-page #background {
      background: #fff !important;
    }
    html[data-ytmap-theme="light"] ytmusic-browse-response > #background {
      opacity: 0 !important;
    }
    html[data-ytmap-theme="light"] .background-gradient.ytmusic-browse-response {
      background: none !important;
    }
    html[data-ytmap-theme="light"] ytmusic-logo img.logo {
      filter: brightness(0);
    }
    html[data-ytmap-theme="light"] ytmusic-logo picture { position: relative; display: block; }
    /* Restore the original red icon over the black wordmark, using the site's
       own already-loaded logo asset. */
    html[data-ytmap-theme="light"] ytmusic-logo picture::after {
      content: ''; position: absolute; inset: 0 auto 0 0; width: 24px;
      background: url('/img/on_platform_logo_dark.svg') left center / auto 100% no-repeat;
      pointer-events: none;
    }
    html[data-ytmap-theme="light"] ytmusic-nav-bar #guide-button,
    html[data-ytmap-theme="light"] ytmusic-carousel-shelf-renderer #previous-button,
    html[data-ytmap-theme="light"] ytmusic-carousel-shelf-renderer #next-button {
      color: #0f0f0f !important; border-color: #ccc !important;
    }
    html[data-ytmap-theme="light"] ytmusic-guide-signin-promo-renderer button {
      color: #065fd4 !important; border-color: #ccc !important;
    }
    /* These components also use overlay tokens for metadata on flat surfaces. */
    html[data-ytmap-theme="light"] :is(ytmusic-guide-renderer, ytmusic-responsive-list-item-renderer,
      ytmusic-responsive-header-renderer, ytmusic-detail-header-renderer,
      ytmusic-description-shelf-renderer, ytmusic-immersive-header-renderer, ytmusic-player-bar) {
      --ytmusic-overlay-text-secondary: var(--ytmusic-text-secondary);
      --ytmusic-inline-badge-color: var(--ytmusic-text-secondary);
    }
    html[data-ytmap-theme="light"] .index.ytmusic-responsive-list-item-renderer {
      color: var(--ytmusic-text-secondary);
    }
    /* The featured search result keeps its artwork backdrop. Its recommendations
       use the light surface and the normal list-row colors. */
    html[data-ytmap-theme="light"] .card-container.ytmusic-card-shelf-renderer {
      background-color: #202020;
    }
    html[data-ytmap-theme="light"] .immersive-background.ytmusic-card-shelf-renderer::before {
      background-image: linear-gradient(#000c, #000 87%);
    }
    html[data-ytmap-theme="light"] .card-content-container.ytmusic-card-shelf-renderer {
      --ytmusic-text-primary: #f1f1f1;
      --ytmusic-overlay-text-secondary: #ddd;
    }
    html[data-ytmap-theme="light"] .card-content-container.ytmusic-card-shelf-renderer .undercards-container-text {
      color: var(--ytmusic-overlay-text-secondary);
    }
    html[data-ytmap-theme="light"] ytmusic-card-shelf-renderer #undercards
      ytmusic-message-renderer[render-style="RENDER_STYLE_SIMPLE_HEADER"] .text {
      color: var(--ytmusic-text-secondary);
    }
    /* The artist banner's top padding is the space reserved for the fade. */
    html[data-ytmap-theme="light"] .image.ytmusic-immersive-header-renderer ~ .content-container-wrapper
      .gradient-container.ytmusic-immersive-header-renderer {
      background-image: linear-gradient(transparent,
        var(--ytmusic-background) var(--ytmusic-immersive-header-gradient-padding-top, 60px));
    }
    html[data-ytmap-theme="light"] ytmusic-immersive-header-renderer ytmusic-subscribe-button-renderer {
      --ytmusic-subscribe-button-color: #b51237;
      --ytmusic-subscribe-button-outline-color: var(--ytmusic-subscribe-button-color);
    }
    html[data-ytmap-theme="light"] ytmusic-immersive-header-renderer ytmusic-subscribe-button-renderer[is-subscribed] {
      --ytmusic-subscribe-button-color: var(--ytmusic-text-secondary);
    }
    html[data-ytmap-theme="light"] .more-button.ytmusic-shelf-renderer
      :is(.ytSpecButtonShapeNextMono.ytSpecButtonShapeNextOutline,
      .yt-spec-button-shape-next--mono.yt-spec-button-shape-next--outline) {
      color: var(--ytmusic-text-primary) !important;
      border-color: #767676 !important;
    }
    html[data-ytmap-theme="light"] :is(.subtitle, .third-title).ytmusic-two-row-item-renderer {
      color: #606060 !important;
      --yt-endpoint-color: #606060;
      --yt-endpoint-hover-color: #0f0f0f;
      --yt-endpoint-visited-color: #606060;
    }
    html[data-ytmap-theme="light"] ytmusic-player-bar .byline {
      color: var(--ytmusic-text-secondary) !important;
    }
    /* The formatted-string component sets its own endpoint colors. */
    html[data-ytmap-theme="light"] ytmusic-player-bar .byline a {
      color: var(--ytmusic-text-secondary) !important;
    }
    html[data-ytmap-theme="light"] ytmusic-player-bar .byline a:is(:hover, :focus-visible) {
      color: var(--ytmusic-text-primary) !important;
      text-decoration: underline;
    }
    html[data-ytmap-theme="light"] ytmusic-guide-renderer
      :is(.ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal,
      .yt-spec-button-shape-next--mono.yt-spec-button-shape-next--tonal):not(:disabled, [aria-disabled="true"]) {
      color: var(--ytmusic-text-primary) !important;
      background-color: #eee !important;
    }
    html[data-ytmap-theme="light"] ytmusic-guide-renderer
      :is(.ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal,
      .yt-spec-button-shape-next--mono.yt-spec-button-shape-next--tonal):not(:disabled, [aria-disabled="true"]):is(:hover, :focus-visible) {
      background-color: #ddd !important;
    }
    html[data-ytmap-theme="light"] ytmusic-player-queue-item:is(
      [play-button-state="loading"], [play-button-state="paused"], [play-button-state="playing"]) {
      background-color: var(--ytmusic-ten-percent-layer);
    }
    html[data-ytmap-theme="light"] ytmusic-player-queue-item:is(
      [play-button-state="loading"], [play-button-state="paused"], [play-button-state="playing"]) .thumbnail-overlay {
      background-color: #000a;
    }
    html[data-ytmap-theme="light"] :is(ytmusic-player-queue-item, ytmusic-responsive-list-item-renderer)
      .ytmusic-reorder-handle {
      color: var(--ytmusic-text-secondary);
    }
    html[data-ytmap-theme="light"] :is(ytmusic-nav-bar, ytmusic-player-bar,
      ytmusic-popup-container, ytmusic-guide-renderer, ytmusic-responsive-header-renderer,
      ytmusic-immersive-header-renderer .actions,
      ytmusic-search-page ytmusic-message-renderer[render-style="RENDER_STYLE_PANEL"])
      :is(.ytSpecButtonShapeNextMono.ytSpecButtonShapeNextText,
      .yt-spec-button-shape-next--mono.yt-spec-button-shape-next--text) {
      color: #0f0f0f !important;
    }
    /* Keep the media mounted and override explicit visibility on its descendants. */
    html[data-ytmap-player-hidden] ytmusic-player-page #main-panel :is(ytmusic-player, #av-id),
    html[data-ytmap-player-hidden] ytmusic-player-page #main-panel :is(ytmusic-player, #av-id) * {
      visibility: hidden !important;
      pointer-events: none !important;
    }
    #ytmap-controls {
      position: fixed; inset-inline-end: 16px; bottom: 16px; z-index: 10000;
      display: flex; align-items: center; gap: 10px; padding: 8px 10px;
      max-width: calc(100vw - 32px); box-sizing: border-box;
      border: 1px solid #555; border-radius: 12px;
      background: #212121; color: #f1f1f1;
      box-shadow: 0 2px 12px #0003; font: 13px/1.4 Arial, sans-serif;
    }
    #ytmap-controls[data-player-active] {
      bottom: calc(var(--ytmusic-player-bar-height, 72px) + 16px);
    }
    #ytmap-controls label { display: flex; align-items: center; gap: 6px; }
    #ytmap-controls select, #ytmap-controls button {
      font: inherit; color: inherit; background: #303030;
      border: 1px solid #777; border-radius: 6px; padding: 6px 8px;
      cursor: pointer; min-height: 34px;
    }
    #ytmap-controls button:disabled { opacity: .5; cursor: default; }
    #ytmap-controls :is(button, select):focus-visible { outline: 2px solid #3ea6ff; outline-offset: 2px; }
    html[data-ytmap-theme="light"] #ytmap-controls {
      color: #0f0f0f; background: #fff; border-color: #ccc;
    }
    html[data-ytmap-theme="light"] #ytmap-controls :is(button, select) {
      background: #f5f5f5; border-color: #bbb;
    }
    #ytmap-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    @media (max-width: 480px) {
      #ytmap-controls { gap: 6px; inset-inline-end: 8px; max-width: calc(100vw - 16px); }
      #ytmap-controls .ytmap-label { display: none; }
    }
  `;
  root.append(style);

  function applyTheme() {
    root.setAttribute('data-ytmap-theme', preference === 'system'
      ? (deviceTheme.matches ? 'dark' : 'light') : preference);
    if (appearance) appearance.value = preference;
  }

  function chooseTheme(value) {
    preference = validTheme(value);
    GM_setValue(themeKey, preference);
    applyTheme();
  }

  async function togglePlayer() {
    playerHidden = !playerHidden;
    // Leave the fullscreen top layer so the playback bar is accessible again.
    if (playerHidden && document.fullscreenElement?.closest('ytmusic-player-page')) {
      try { await document.exitFullscreen(); } catch { /* Continue hiding. */ }
    }
    root.toggleAttribute('data-ytmap-player-hidden', playerHidden);
    status.textContent = playerHidden ? 'Video or cover hidden.' : 'Video or cover restored.';
    refresh();
    playerButton.focus();
  }

  function refresh() {
    refreshQueued = false;
    if (!document.body) return;
    // Keep recovery controls reachable even when native fullscreen is entered.
    const mount = document.fullscreenElement || document.body;
    if (controls.parentNode !== mount) mount.append(controls);
    const layout = document.querySelector('ytmusic-app-layout');
    const nativeState = layout?.getAttribute('player-ui-state');
    const hasPlayer = !!layout && (layout.hasAttribute('player-visible') ||
      (!!nativeState && nativeState !== 'INACTIVE'));
    controls.toggleAttribute('data-player-active', hasPlayer);
    playerButton.disabled = !playerHidden && !hasPlayer;
    const label = playerHidden ? 'Reopen player' : 'Hide player';
    if (playerButton.textContent !== label) playerButton.textContent = label;
    playerButton.setAttribute('aria-expanded', String(!playerHidden));
    playerButton.title = playerHidden ? 'Restore the center video or cover'
      : 'Hide the center video or cover while playback continues';
  }

  function scheduleRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(refresh);
  }

  function startControls() {
    controls = document.createElement('div');
    controls.id = 'ytmap-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'YouTube Music appearance and player');
    const label = document.createElement('label');
    const caption = document.createElement('span');
    caption.className = 'ytmap-label';
    caption.textContent = 'Appearance';
    appearance = document.createElement('select');
    appearance.id = 'ytmap-appearance';
    appearance.setAttribute('aria-label', 'Appearance');
    for (const [value, text] of [['system', 'Use device theme'], ['light', 'Light'], ['dark', 'Dark']]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      appearance.append(option);
    }
    appearance.value = preference;
    appearance.addEventListener('change', () => chooseTheme(appearance.value));
    label.append(caption, appearance);
    playerButton = document.createElement('button');
    playerButton.type = 'button';
    playerButton.id = 'ytmap-player-toggle';
    playerButton.addEventListener('click', togglePlayer);
    status = document.createElement('span');
    status.id = 'ytmap-status';
    status.setAttribute('role', 'status');
    controls.append(label, playerButton, status);
    refresh();
    // Only structural and player-state changes matter. Ignore style mutations
    // generated by playback/progress animations, and our own control updates.
    new MutationObserver(records => {
      if (records.some(record => !controls.contains(record.target))) scheduleRefresh();
    }).observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['player-ui-state', 'player-visible', 'player-page-open'],
    });
    document.addEventListener('fullscreenchange', scheduleRefresh);
    document.addEventListener('yt-navigate-finish', scheduleRefresh);
  }

  applyTheme();
  deviceTheme.addEventListener('change', () => {
    if (preference === 'system') applyTheme();
  });
  GM_addValueChangeListener(themeKey, (_key, _oldValue, value, remote) => {
    if (!remote) return;
    preference = validTheme(value);
    applyTheme();
  });
  for (const [value, label] of [['light', 'Light'], ['dark', 'Dark'], ['system', 'Use device theme']]) {
    GM_registerMenuCommand(`Appearance: ${label}`, () => chooseTheme(value));
  }
  GM_registerMenuCommand('Hide / reopen player (keep playback)', () => {
    if (playerButton && !playerButton.disabled) togglePlayer();
  });
  if (document.body) startControls();
  else document.addEventListener('DOMContentLoaded', startControls, { once: true });
})();
