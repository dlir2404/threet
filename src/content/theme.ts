import type { Settings } from '../shared/settings';
import { skinInfo, type SkinId } from '../shared/skins';

/** Whether the current skin is drawn dark. Apps without a dark mode of their own stay light. */
export function isDark(settings: Pick<Settings, 'skin' | 'theme'>, systemDark: boolean): boolean {
  return skinInfo[settings.skin].dark && (settings.theme === 'dark' || (settings.theme === 'system' && systemDark));
}

type Rgb = [number, number, number];
export interface Palette {
  /** Replaces white. */
  base: string;
  /** Replaces black. */
  ink: string;
  /** Exact replacements; "ink:#…" applies to text and icons only. */
  map?: Record<string, string>;
  /** Rules added at the end. */
  extra?: string;
}

/** Dark colours of each app, as published or estimated from pictures. Whatever is not listed is derived. */
export const palettes: Partial<Record<SkinId, Palette>> = {
  github: {
    base: '#0d1117',
    ink: '#f0f6fc',
    map: {
      '#f6f8fa': '#151b23', '#d1d9e0': '#3d444d', '#59636e': '#9198a1', '#1f2328': '#f0f6fc', '#eff2f5': '#212830',
      'ink:#0969da': '#4493f8', '#0969da': '#1f6feb', '#1f883d': '#238636', 'ink:#1a7f37': '#3fb950', '#fd8c73': '#f78166',
    },
    extra: '.gh-head { background: #010409; } .gh-mark { filter: invert(1); } .gh-label { color: #f0f6fc; } .gh-label:is(.question, .performance) { background: #5a2a63; color: #f0b6f7; }',
  },
  teams: {
    base: '#1f1f1f',
    ink: '#ffffff',
    map: {
      '#ebebeb': '#0f0f0f', '#f5f5f5': '#2e2e2e', '#e8ebfa': '#383966', '#616161': '#adadad', '#424242': '#d6d6d6',
      'ink:#5b5fc7': '#9299f7', 'ink:#4f52b2': '#9299f7', '#e0e0e0': '#3a3a3a',
    },
    extra: '.tm-list { background: #171717; } .skin-teams .tm-chat:hover { background: #262626; } .skin-teams .tm-chat.selected { background: #333333; }',
  },
  jira: {
    base: '#1f1f21',
    ink: '#e2e3e6',
    map: {
      '#f8f8f8': '#26272a', '#f0f1f2': '#303134', '#dddee1': '#3d3f43', '#505258': '#a9abaf', '#6b6e76': '#96999e', '#292a2e': '#cecfd2',
      '#8c8f97': '#7e8188', 'ink:#1868db': '#669df1', '#e9f2fe': '#1c2b42',
    },
  },
  notion: {
    base: '#191919',
    ink: '#f0efed',
    map: { '#f9f8f7': '#202020', '#e9e9e7': '#303030', '#37352f': '#e6e5e3', '#7d7a75': '#9b9a97', '#5f5e5b': '#a8a7a4', '#91918e': '#8d8c89', '#e3e2e0': '#454442' },
  },
  gmail: {
    base: '#1f1f1f',
    ink: '#e8eaed',
    map: { '#f8fafd': '#111111', '#f2f6fc': '#161616', '#e9eef6': '#2d2e30', '#eaebef': '#262729', '#d3e3fd': '#004a77', '#c2e7ff': '#004a77', 'ink:#001d35': '#c2e7ff', 'ink:#0b57d0': '#a8c7fa', '#0b57d0': '#a8c7fa' },
  },
  // Measured on a picture of the new Outlook in dark mode: the header loses its blue.
  outlook: {
    base: '#303030',
    ink: '#ffffff',
    map: { '#f5f5f5': '#3a3a3a', '#f0f0f0': '#3d3d3d', '#ebebeb': '#161616', '#e6e6e6': '#2b2b2b', '#fafafa': '#1b1b1b', '#e0e0e0': '#141414', '#616161': '#adadad', '#424242': '#d6d6d6', '#cfe4fa': '#042846', '#0f6cbd': '#63adf3', 'ink:#0f548c': '#63adf3', '#6aa5d8': '#4a8cc4' },
    extra: `.skin-outlook { background: #1b1b1b; } .ol-top { background: #161616; } .ol-top b { color: #63adf3; } .ol-search svg { color: #adadad; }
      .ol-top-actions > button:hover { background: #2b2b2b; } .ol-new { background: #115ea3; }
      .ol-ribbon > i, .ol-title, .ol-list > header { border-color: #4a4a4a; } .ol-ribbon > i { background: #4a4a4a; }
      .skin-outlook .ol-mail.selected { background: #4d5865; } .skin-outlook .ol-mail.selected small { color: #d6d6d6; }
      .ol-face span { background: var(--tint-ink); color: var(--tint); }`,
  },
  excel: {
    base: '#1c1c1c',
    ink: '#f2f2f2',
    map: { '#f0f0f0': '#0f0f0f', '#f5f5f5': '#262626', '#e0e0e0': '#3a3a3a', '#caead8': '#0f4a2a', '#0e5c2f': '#9fd8b8', '#616161': '#adadad', 'ink:#107c41': '#4cc38a' },
    extra: '.skin-excel { --sel: #21a366; } .xl-share { background: #107c41; }',
  },
};

const hexRgb = (h: string): Rgb => {
  const x = h.length < 6 ? [...h.slice(1)].map((c) => c + c).join('') : h.slice(1);
  return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)) as Rgb;
};
const toHex = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t))) as Rgb;
const WHITE: Rgb = [255, 255, 255];

/** Viewers and players are dark in both modes, and pictures of people keep their colours. */
const KEEP = /lightbox|\.lb-|\.vm|\.post-video|\.post-player|\.hc-(badge|count)|\.scrim|\.face b|\.skin-check/;
const COLOR = /#[0-9a-f]{3,8}\b|rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/gi;

function darken(prop: string, found: string, rgba: (string | undefined)[], p: Palette): string {
  const text = /^(color|fill|stroke|text-decoration-color)$/.test(prop);
  const background = prop.startsWith('background');
  if (rgba[0] !== undefined) {
    const [r, g, b] = rgba.map(Number);
    const alpha = Number(rgba[3]);
    if (prop === 'box-shadow' || Math.max(r, g, b) - Math.min(r, g, b) > 20) return found;
    return r < 128 ? `rgba(255, 255, 255, ${alpha})` : `rgba(255, 255, 255, ${+(alpha * 0.08).toFixed(3)})`;
  }
  const key = found.toLowerCase();
  if (key.length === 9 || key.length === 5) return found;
  const exact = (text && p.map?.[`ink:${key}`]) || p.map?.[key];
  if (exact) return exact;
  const c = hexRgb(key);
  const light = (Math.max(...c) + Math.min(...c)) / 510;
  const [base, ink] = [hexRgb(p.base), hexRgb(p.ink)];
  if (Math.max(...c) - Math.min(...c) <= 24) {
    // White text sits on a coloured surface, and a dark surface is dark already.
    if ((text && light > 0.9) || (background && light < 0.4)) return found;
    return toHex(mix(base, ink, 1 - light + (light < 0.6 ? 0.1 : 0)));
  }
  if (text) return light < 0.5 ? toHex(mix(c, WHITE, 0.65)) : found;
  if (light <= 0.7) return found;
  // A pale tint becomes a deep one of the same hue.
  const low = Math.min(...c);
  const pure = c.map((v) => ((v - low) / (Math.max(...c) - low)) * 220) as Rgb;
  return toHex(mix(base, pure, 0.28));
}

/** The dark version of a light style sheet. */
export function darkCss(css: string, p: Palette): string {
  const out = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{([^{}]*)\}/g, (rule, selector: string, body: string) => {
    if (KEEP.test(selector)) return rule;
    return `${selector}{${body.replace(/([\w-]+)(\s*:\s*)([^;]+)/g, (_, prop: string, colon: string, value: string) => prop + colon + value.replace(COLOR, (found: string, ...rgba) => darken(prop, found, rgba.slice(0, 4), p)))}}`;
  });
  return `${out}\n${p.extra ?? ''}`;
}
