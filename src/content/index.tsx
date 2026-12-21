import { render } from 'preact';
import css from './ui/styles.css';
import fontsCss from '../../build/fonts.css';
import { App } from './ui/App';
import { SHEETS_FAVICON } from './ui/common';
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
  style.textContent = css;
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
let originalIcons: HTMLLinkElement[] = [];

function disguiseTab() {
  const s = store.state;
  const on = s.settings.enabled && s.visible;
  const want = `${s.settings.title} - Google Sheets`;
  if (on) {
    if (document.title !== want) {
      if (!document.title.endsWith(' - Google Sheets')) originalTitle = document.title;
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
      l.href = SHEETS_FAVICON;
      l.dataset.threet = '1';
      head.appendChild(l);
    }
  } else {
    if (document.title.endsWith(' - Google Sheets') && originalTitle) document.title = originalTitle;
    const head = document.head;
    head?.querySelector('link[data-threet]')?.remove();
    if (head && originalIcons.length) {
      originalIcons.forEach((l) => head.appendChild(l));
      originalIcons = [];
    }
  }
}

/** Column prefs used to be keyed by column only (Threads was the only site): prefix them. */
function migrateSettings(saved: Partial<Settings>): Partial<Settings> {
  const prefix = (o?: Record<string, any>) =>
    o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k.includes('.') ? k : `threads.${k}`, v]));
  return { ...saved, colTitles: prefix(saved.colTitles), colWidths: prefix(saved.colWidths) } as Partial<Settings>;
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
    const merged = { ...DEFAULT_SETTINGS, ...migrateSettings(settings ?? {}) };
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
  const sync = () => {
    const s = store.state;
    const on = s.settings.enabled && s.visible;
    writeHidden(!s.visible);
    host.hidden = !on;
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
    if (changes.settings?.newValue) store.set({ settings: { ...DEFAULT_SETTINGS, ...changes.settings.newValue } });
  });
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === 'threet:toggle') store.set((s) => ({ visible: !s.visible }));
  });
  startUpdates();
  log('mounted', location.href);
}

main().catch((e) => logError('boot failed', e));
