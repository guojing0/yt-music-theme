// ==UserScript==
// @name         YouTube Music Appearance and Player
// @namespace    mr-x/yt-music-appearance-player
// @version      2.1.0
// @description  Switch YouTube Music between Light, Dark, and Device themes, and collapse the video or cover player while keeping the playback bar and queue active.
// @author       Mr. X
// @license      MIT
// @homepageURL  https://github.com/guojing0/yt-music-theme
// @supportURL   https://github.com/guojing0/yt-music-theme/issues
// @icon         https://music.youtube.com/img/favicon_144.png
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

  const THEME_KEY = 'appearance';
  const POS_KEY = 'pos';
  const MODES = [['system', 'Use device theme'], ['light', 'Light'], ['dark', 'Dark']];
  const darkMedia = matchMedia('(prefers-color-scheme: dark)');
  const validTheme = v => MODES.some(([k]) => k === v) ? v : 'system';
  const validPos = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) ? { x: p.x, y: p.y } : null;

  let pref = validTheme(GM_getValue(THEME_KEY, 'system'));
  let pos = validPos(GM_getValue(POS_KEY, null));
  let hidden = false;
  let queued = false;
  let controls, select, playerBtn, statusEl, layout, layoutObs;

  // Flip base --ytmusic-* primitives (cascading to ~200 tokens), keep artwork overlays
  // readable, and cover hardcoded/Paper tokens. :root[data-ytmap-theme] beats html rules.
  const lightVars = [
    ['#fff', 'color-black1 color-black4 opalescence-dark-grey background overlay-text-primary static-brand-white two-row-item-corner-thumbnail-border-color --paper-dialog-background-color --paper-menu-background-color'],
    ['#f9f9f9', 'player-bar-background'],
    ['#f5f5f5', 'color-black2 card-shelf-renderer-undercards-background'],
    ['#eee', 'dropdown-item-hover-background av-toggle-background settings-page-category-focus-background'],
    ['#e5e5e5', 'white-5'], ['#ccc', 'color-input-border'], ['#333', 'chip-cloud-chip-renderer-selected-focus-background'],
    ['#909090', 'color-grey4 color-grey5 av-toggle-ui-fixes-disabled-text-color'],
    ['#606060', 'color-grey2 color-grey3 color-white1-alpha50 color-white1-alpha70 overlay-text-secondary inline-badge-color'],
    ['#212121', 'static-brand-black'], ['#000', 'player-background'], ['#065fd4', 'call-to-action'],
    ['#0f0f0f', 'color-white1 text-primary --paper-menu-color'],
    ['#00000014', 'color-white1-alpha10'], ['#0000001a', 'color-white1-alpha15'],
    ['#00000026', 'color-white1-alpha20'], ['#00000038', 'color-white1-alpha30'],
    ['#fff2', 'overlay-button-secondary'], ['#fff5', 'overlay-text-disabled overlay-button-primary immersive-carousel-button-border'],
  ].flatMap(([v, ks]) => ks.split(' ').map(k => `${k.startsWith('--') ? k : `--ytmusic-${k}`}:${v};`)).join('');

  const style = document.createElement('style');
  style.id = 'ytmap-styles';
  style.textContent = `
html[data-ytmap-theme="dark"] { color-scheme: dark; }
html:root[data-ytmap-theme="light"] {
  ${lightVars}
  color-scheme: light; background: #fff;
  body { background: #fff; color: #0f0f0f; }
  :is(#background.ytmusic-app, #nav-bar-background, #mini-guide-background, #guide-wrapper, ytmusic-player-page #background) { background: #fff !important; }
  ytmusic-browse-response { > #background { opacity: 0 !important; } .background-gradient { background: none !important; } }
  ytmusic-logo {
    img.logo { filter: brightness(0); }
    picture { position: relative; display: block;
      &::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 24px; pointer-events: none;
        background: url('/img/on_platform_logo_dark.svg') left/auto 100% no-repeat; } }
  }
  :is(ytmusic-player, .thumbnail-overlay) { --ytmusic-overlay-text-secondary: #fffb; }
  ytmusic-nav-bar #guide-button, ytmusic-carousel-shelf-renderer :is(#previous-button, #next-button) { color: #0f0f0f !important; border-color: #ccc !important; }
  ytmusic-guide-signin-promo-renderer button { color: #065fd4 !important; border-color: #ccc !important; }
  .index.ytmusic-responsive-list-item-renderer, .ytmusic-reorder-handle { color: #606060; }
  ytmusic-card-shelf-renderer {
    .card-container { background: #202020; }
    .immersive-background::before { background-image: linear-gradient(#000c, #000 87%); }
    .card-content-container { --ytmusic-text-primary: #f1f1f1; --ytmusic-overlay-text-secondary: #ddd; .undercards-container-text { color: #ddd; } }
    #undercards ytmusic-message-renderer[render-style="RENDER_STYLE_SIMPLE_HEADER"] .text { color: #606060; }
  }
  ytmusic-immersive-header-renderer {
    .image ~ .content-container-wrapper .gradient-container {
      background-image: linear-gradient(transparent, #fff var(--ytmusic-immersive-header-gradient-padding-top, 60px)); }
    ytmusic-subscribe-button-renderer { --ytmusic-subscribe-button-color: #b51237; --ytmusic-subscribe-button-outline-color: #b51237;
      &[is-subscribed] { --ytmusic-subscribe-button-color: #606060; } }
  }
  :is(.subtitle, .third-title).ytmusic-two-row-item-renderer {
    color: #606060 !important; --yt-endpoint-color: #606060; --yt-endpoint-hover-color: #0f0f0f; --yt-endpoint-visited-color: #606060; }
  ytmusic-player-bar .byline { color: #606060 !important;
    a { color: #606060 !important; &:is(:hover, :focus-visible) { color: #0f0f0f !important; text-decoration: underline; } } }
  ytmusic-player-queue-item:is([play-button-state="loading"], [play-button-state="paused"], [play-button-state="playing"]) {
    background: #00000014; .thumbnail-overlay { background: #000a; } }
  .more-button.ytmusic-shelf-renderer .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextOutline { color: #0f0f0f !important; border-color: #767676 !important; }
  ytmusic-guide-renderer .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal:not(:disabled, [aria-disabled="true"]) {
    color: #0f0f0f !important; background: #eee !important; &:is(:hover, :focus-visible) { background: #ddd !important; } }
  .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextText { color: #0f0f0f !important; }
  .card-content-container .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextText { color: #f1f1f1 !important; }
  #ytmap-controls { --bg: #fffffff0; --fg: #0f0f0f; --bd: #d0d0d0; --btn: #f2f2f2; --btn-bd: #c8c8c8; }
}
html:root[data-ytmap-player-hidden] {
  ytmusic-player-page #main-panel {
    position: fixed; inset: 0 auto auto 0; width: 1px; height: 1px; margin: 0; padding: 0;
    overflow: hidden; clip-path: inset(50%); opacity: 0; visibility: hidden; pointer-events: none; }
  ytmusic-player-page #side-panel { width: 100%; max-width: 880px; margin: 0 auto; }
  ytmusic-player-page #main-panel :is(ytmusic-player, video, #av-id) { visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; }
}
#ytmap-controls {
  --bg: #212121e6; --fg: #f1f1f1; --bd: #444; --btn: #333; --btn-bd: #555;
  position: fixed; inset-inline-end: 16px; bottom: 16px; z-index: 10000; display: flex; align-items: center; gap: 8px;
  padding: 6px 8px; max-width: calc(100vw - 32px); border: 1px solid var(--bd); border-radius: 999px;
  background: var(--bg); color: var(--fg); backdrop-filter: blur(8px); box-shadow: 0 4px 16px #0004;
  font: 13px/1.3 Roboto, Arial, sans-serif; cursor: grab; touch-action: none; user-select: none;
  &[data-player-active] { bottom: calc(var(--ytmusic-player-bar-height, 72px) + 16px); }
  &[data-moved] { inset-inline-end: auto; bottom: auto; }
  &[data-dragging] { cursor: grabbing; }
  .ytmap-grip { padding: 0 2px 0 4px; opacity: .55; letter-spacing: -2px; font-weight: 700; }
  label { display: flex; align-items: center; gap: 6px; cursor: inherit; }
  :is(select, button) { font: inherit; color: inherit; background: var(--btn); border: 1px solid var(--btn-bd); border-radius: 999px; padding: 5px 10px; cursor: pointer; min-height: 32px; }
  button:disabled { opacity: .45; cursor: default; }
  :is(button, select):focus-visible { outline: 2px solid #3ea6ff; outline-offset: 2px; }
}
#ytmap-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 480px) {
  #ytmap-controls { gap: 6px; inset-inline-end: 8px; max-width: calc(100vw - 16px); .ytmap-label { display: none; } }
}`;
  root.append(style);

  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  function setTheme(val, save = false) {
    if (val !== undefined) pref = validTheme(val);
    if (save) GM_setValue(THEME_KEY, pref);
    const resolved = pref === 'system' ? (darkMedia.matches ? 'dark' : 'light') : pref;
    root.setAttribute('data-ytmap-theme', resolved);
    if (resolved === 'dark') root.setAttribute('dark', 'true');
    else root.removeAttribute('dark');
    if (select) select.value = pref;
  }

  function applyPos(next, save = false) {
    pos = validPos(next);
    if (save) GM_setValue(POS_KEY, pos);
    if (!controls) return;
    if (!pos) {
      controls.removeAttribute('data-moved');
      controls.style.left = controls.style.top = '';
      return;
    }
    const maxX = Math.max(8, innerWidth - controls.offsetWidth - 8);
    const maxY = Math.max(8, innerHeight - controls.offsetHeight - 8);
    const x = Math.round(Math.min(Math.max(8, pos.x), maxX));
    const y = Math.round(Math.min(Math.max(8, pos.y), maxY));
    controls.setAttribute('data-moved', '');
    controls.style.left = `${x}px`;
    controls.style.top = `${y}px`;
    pos = { x, y };
  }

  async function togglePlayer() {
    hidden = !hidden;
    if (hidden && document.fullscreenElement?.closest('ytmusic-player-page')) {
      try { await document.exitFullscreen(); } catch {}
    }
    root.toggleAttribute('data-ytmap-player-hidden', hidden);
    statusEl.textContent = hidden ? 'Video or cover hidden.' : 'Video or cover restored.';
    refresh();
    playerBtn.focus();
  }

  const queueRefresh = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };

  function refresh() {
    queued = false;
    if (!document.body) return;
    const mount = document.fullscreenElement || document.body;
    if (controls.parentNode !== mount) mount.append(controls);
    if (!layout?.isConnected) {
      layout = document.querySelector('ytmusic-app-layout');
      if (layout) {
        layoutObs?.disconnect();
        layoutObs = new MutationObserver(queueRefresh);
        layoutObs.observe(layout, { attributes: true, attributeFilter: ['player-ui-state', 'player-visible'] });
      }
    }
    const state = layout?.getAttribute('player-ui-state');
    const active = !!layout && (layout.hasAttribute('player-visible') || (!!state && state !== 'INACTIVE'));
    controls.toggleAttribute('data-player-active', active);
    playerBtn.disabled = !hidden && !active;
    playerBtn.textContent = hidden ? 'Reopen player' : 'Hide player';
    playerBtn.ariaExpanded = String(!hidden);
    playerBtn.title = `${hidden ? 'Restore' : 'Hide'} video or cover (Alt+Shift+P)`;
    if (pos) applyPos(pos);
  }

  function start() {
    const grip = el('span', { className: 'ytmap-grip', textContent: '⋮⋮', ariaHidden: 'true', title: 'Drag to move (double-click to reset)' });
    select = el('select', { id: 'ytmap-appearance', ariaLabel: 'Appearance', title: 'Appearance (Alt+Shift+T)', onchange: () => setTheme(select.value, true) },
      ...MODES.map(([value, textContent]) => el('option', { value, textContent })));
    select.value = pref;
    playerBtn = el('button', { type: 'button', id: 'ytmap-player-toggle', onclick: togglePlayer });
    statusEl = el('span', { id: 'ytmap-status', role: 'status' });
    controls = el('div', { id: 'ytmap-controls', role: 'group', ariaLabel: 'YouTube Music appearance and player' },
      grip, el('label', {}, el('span', { className: 'ytmap-label', textContent: 'Appearance' }), select), playerBtn, statusEl);

    let drag = null;
    controls.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('select,button')) return;
      e.preventDefault();
      const r = controls.getBoundingClientRect();
      drag = { id: e.pointerId, ox: e.clientX - r.left, oy: e.clientY - r.top, moved: false };
      controls.setAttribute('data-dragging', '');
      try { controls.setPointerCapture(e.pointerId); } catch {}
    });
    controls.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.moved = true;
      applyPos({ x: e.clientX - drag.ox, y: e.clientY - drag.oy });
    });
    const endDrag = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      controls.removeAttribute('data-dragging');
      try { controls.releasePointerCapture(e.pointerId); } catch {}
      if (moved && pos) applyPos(pos, true);
    };
    controls.addEventListener('pointerup', endDrag);
    controls.addEventListener('pointercancel', endDrag);
    controls.addEventListener('dblclick', e => { if (!e.target.closest('select,button')) applyPos(null, true); });

    setTheme();
    refresh();
    // Observe only direct body children and ytmusic-app-layout attributes (never full SPA subtree).
    new MutationObserver(queueRefresh).observe(document.body, { childList: true });
    document.addEventListener('fullscreenchange', queueRefresh);
    document.addEventListener('yt-navigate-finish', queueRefresh);
    addEventListener('resize', () => { if (pos) queueRefresh(); });
    addEventListener('keydown', e => {
      if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey || e.repeat || e.target?.closest?.('input,textarea,select,[contenteditable]')) return;
      const k = e.key.toLowerCase();
      if (k === 't') { e.preventDefault(); setTheme(MODES[(MODES.findIndex(([m]) => m === pref) + 1) % 3][0], true); }
      else if (k === 'p' && !playerBtn.disabled) { e.preventDefault(); togglePlayer(); }
    });
  }

  setTheme();
  darkMedia.addEventListener('change', () => { if (pref === 'system') setTheme(); });
  GM_addValueChangeListener(THEME_KEY, (_k, _o, v, remote) => { if (remote) setTheme(v); });
  GM_addValueChangeListener(POS_KEY, (_k, _o, v, remote) => { if (remote) applyPos(v); });
  for (const [val, label] of MODES) GM_registerMenuCommand(`Appearance: ${label}`, () => setTheme(val, true));
  GM_registerMenuCommand('Hide / reopen player (keep playback)', () => { if (playerBtn && !playerBtn.disabled) togglePlayer(); });
  GM_registerMenuCommand('Reset controls position', () => applyPos(null, true));
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
