import { render } from 'preact';
import css from './ui/base.css';
import cardsCss from '../shared/skin-cards.css';
import { skins, styleOf } from './skins';
import { isDark } from './theme';
import { normalizeSettings } from '../shared/settings';
import fontsCss from '../../build/fonts.css';
import { App } from './ui/App';
import { DEFAULT_SETTINGS, store, type Settings } from './store';
import { setSite } from './site';
import { siteForHost } from '../sites';
import { startDriver } from './driver';
import { installKeys } from './keys';
import { installDevBridge } from './devbridge';
import { log, logError } from './log';
import { restoreCache, startCache } from './cache';
import { syncFrames } from './frames';
import { startUpdates } from './update';
import { startDonate } from './donate';
import { actions } from './actions';

/**
 * Runs at document_start on threads.com. Covers the page immediately (no flash of Threads),
 * then mounts the Sheets UI in a shadow root once settings are loaded.
 */

const HOST_TAG = 'threet-root';

function mountHost(): HTMLElement {
  document.querySelector(HOST_TAG)?.remove(); // extension reload in dev
  const host = document.createElement(HOST_TAG);
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.dataset.skin = '1';
  style.textContent = css + cardsCss;
  shadow.appendChild(style);
  const cover = document.createElement('div');
  cover.className = 'cover';
  shadow.appendChild(cover);
  document.documentElement.appendChild(host);
  // React/Threads may re-render <body>; keep the host attached and last.
  new MutationObserver(() => {
    if (!host.isConnected || host.nextSibling) document.documentElement.appendChild(host);
  }).observe(document.documentElement, { childList: true });
  return host;
}

function injectFonts() {
  const base = chrome.runtime.getURL('fonts/');
  const style = document.createElement('style');
  style.textContent = fontsCss.replaceAll('__FONT_BASE__', base);
  (document.head ?? document.documentElement).appendChild(style);
}

/**
 * The on/off switch (popup, ⌥T) is per tab, not a saved setting. Multi-page sites (voz, old
 * Reddit) reload the content script on every link, so keep it in sessionStorage: it survives
 * navigation inside the tab and goes away when the tab closes.
 */
const HIDDEN_KEY = 'threet:hidden';
function readHidden(): boolean {
  try {
    return sessionStorage.getItem(HIDDEN_KEY) === '1';
  } catch {
    return false;
  }
}
function writeHidden(hidden: boolean) {
  try {
    if (hidden) sessionStorage.setItem(HIDDEN_KEY, '1');
    else sessionStorage.removeItem(HIDDEN_KEY);
  } catch {
    /* storage blocked */
  }
}

let originalTitle = '';
let disguisedTitle = '';
let originalIcons: HTMLLinkElement[] = [];

function disguiseTab() {
  const s = store.state;
  const on = s.settings.enabled && s.visible;
  const skin = skins[s.settings.skin];
  const want = `${s.settings.skinTitles[s.settings.skin]} - ${skin.name}`;
  if (on) {
    if (document.title !== want) {
      if (document.title !== disguisedTitle) originalTitle = document.title;
      disguisedTitle = want;
      document.title = want;
    }
    const head = document.head;
    if (!head) return;
    for (const l of Array.from(head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]'))) {
      if (l.dataset.threet) continue;
      originalIcons.push(l);
      l.remove();
    }
    if (!head.querySelector('link[data-threet]')) {
      const l = document.createElement('link');
      l.rel = 'icon';
      l.type = 'image/svg+xml';
      l.href = skin.favicon;
      l.dataset.threet = '1';
      head.appendChild(l);
    }
    const icon = head.querySelector<HTMLLinkElement>('link[data-threet]');
    if (icon && icon.getAttribute('href') !== skin.favicon) icon.href = skin.favicon;
  } else {
    if (document.title === disguisedTitle && originalTitle) document.title = originalTitle;
    const head = document.head;
    head?.querySelector('link[data-threet]')?.remove();
    if (head && originalIcons.length) {
      originalIcons.forEach((l) => head.appendChild(l));
      originalIcons = [];
    }
  }
}

async function main() {
  const adapter = siteForHost(location.hostname);
  if (!adapter) return; // not a supported site
  setSite(adapter);
  const hidden = readHidden();
  if (hidden) store.set({ visible: false });
  const host = mountHost();
  host.hidden = hidden; // no flash of the cover when this tab has the disguise off
  const shadow = host.shadowRoot!;

  try {
    const { settings } = (await chrome.storage.local.get('settings')) as { settings?: Partial<Settings> };
    const merged = normalizeSettings(settings);
    store.set({ settings: merged });
    if (settings && JSON.stringify(merged.colTitles) !== JSON.stringify(settings.colTitles ?? {})) chrome.storage.local.set({ settings: merged });
  } catch (e) {
    logError('settings load failed', e);
  }

  if (!store.state.settings.seenGuide) store.set({ help: true });
  injectFonts();
  installKeys(host);
  restoreCache();
  startCache();
  startDriver();
  if (__DEV__) installDevBridge();

  const root = document.createElement('div');
  shadow.appendChild(root);
  render(<App />, root);
  shadow.querySelector('.cover')?.remove();

  const pageStyle = document.createElement('style');
  pageStyle.textContent = 'html,body{scrollbar-width:none!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important}';
  let wasOn = true;
  let activeStyle = '';
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  store.set({ systemDark: systemDark.matches });
  systemDark.addEventListener('change', () => store.set({ systemDark: systemDark.matches }));
  const skinStyle = shadow.querySelector<HTMLStyleElement>('style[data-skin]')!;
  const sync = () => {
    const s = store.state;
    const on = s.settings.enabled && s.visible;
    writeHidden(!s.visible);
    host.hidden = !on;
    const skinCss = styleOf(s.settings.skin, isDark(s.settings, s.systemDark), css + cardsCss);
    if (activeStyle !== skinCss) {
      activeStyle = skinCss;
      skinStyle.textContent = skinCss;
      if (on) setTimeout(() => actions.focusGrid(), 0);
    }
    syncFrames();
    // Coming back from the real page (maybe focused inside a thread frame): take focus back.
    if (on && !wasOn) window.setTimeout(() => actions.focusGrid(), 0);
    wasOn = on;
    // The page scrollbar would show at the right edge, next to the sheet's own.
    if (on && !pageStyle.isConnected) (document.head ?? document.documentElement).appendChild(pageStyle);
    if (!on && pageStyle.isConnected) pageStyle.remove();
    // Threads keeps scrolling/focus state; hand focus back to it when we hide.
    disguiseTab();
  };
  store.subscribe(sync);
  sync();
  // Threads rewrites <title> on navigation; re-apply.
  const titleObs = new MutationObserver(() => disguiseTab());
  const watchHead = () => document.head && titleObs.observe(document.head, { childList: true, subtree: true, characterData: true });
  if (document.head) watchHead();
  else document.addEventListener('DOMContentLoaded', watchHead, { once: true });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.settings?.newValue) store.set({ settings: normalizeSettings(changes.settings.newValue) });
  });
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (!['threet:toggle','threet:status','threet:help'].includes(msg?.type)) return;
    if (msg.type === 'threet:toggle') actions.toggleVisible();
    if (msg.type === 'threet:help') {
      if (!store.state.settings.enabled) actions.saveSettings({enabled:true});
      store.set({visible:true, boss:false, help:true});
    }
    const s = store.state;
    reply({visible:s.visible && s.settings.enabled,skin:s.settings.skin,site:adapter.name});
  });
  startDonate();
  startUpdates();
  log('mounted', location.href);
}

main().catch((e) => logError('boot failed', e));
