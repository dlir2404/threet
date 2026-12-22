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

/** Atlassian's published dark tokens. */
const atlassian: Record<string, string> = {
  '#f8f8f8': '#242528', '#f0f1f2': '#303134', '#dddee1': '#37383b', '#505258': '#a9abaf', '#6b6e76': '#96999e', '#292a2e': '#cecfd2',
  '#8c8f97': '#7e8188', '#1868db': '#669df1', '#e9f2fe': '#1c2b42', '#cfe1fd': '#123263', 'ink:#123263': '#cfe1fd', '#baf3db': '#164b35', 'ink:#164b35': '#baf3db',
  '#5b7f24': '#94c748',
};

/** Dark colours of each app, read from the app itself, its published design tokens or pictures of it. Whatever is not listed is derived. */
export const palettes: Partial<Record<SkinId, Palette>> = {
  // Read from github.com in dark mode.
  github: {
    base: '#0d1117',
    ink: '#f0f6fc',
    map: {
      '#f6f8fa': '#151b23', '#d1d9e0': '#3d444d', '#59636e': '#9198a1', '#1f2328': '#f0f6fc', '#eff2f5': '#212830', '#ddf4ff': '#121d2f',
      'ink:#0969da': '#4493f8', '#0969da': '#1f6feb', '#1f883d': '#238636', 'ink:#1a7f37': '#3fb950', '#fd8c73': '#f78166',
    },
    // Labels: a faint fill with bright text and a thin outline.
    extra: `.gh-head { background: #010409; } .gh-mark { filter: invert(1); }
      .gh-label { --hue: 84, 174, 255; line-height: 18px; border: 1px solid rgba(var(--hue), 0.3); color: #a8d1ff; }
      .skin-github .gh-label.gh-label { background: rgba(var(--hue), 0.18); }
      .gh-label:is(.screenshot, .documentation) { --hue: 86, 211, 100; color: #9be9a8; }
      .gh-label:is(.recording, .enhancement) { --hue: 162, 238, 239; color: #a2eeef; }
      .gh-label:is(.question, .performance) { --hue: 216, 118, 227; color: #dd8ae7; }
      .gh-label.bug { --hue: 215, 58, 74; color: #f2a5ad; }`,
  },
  // Fluent's published Teams dark tokens; which surface uses which was read from a picture.
  teams: {
    base: '#292929',
    ink: '#ffffff',
    map: {
      '#ebebeb': '#141414', '#f5f5f5': '#292929', '#e8ebfa': '#2f2f4a', '#dedede': '#292929', '#e6e6e6': '#383838', '#616161': '#adadad', '#424242': '#d6d6d6',
      '#d1d1d1': '#525252', '#e0e0e0': '#3d3d3d', 'ink:#5b5fc7': '#7f85f5', 'ink:#4f52b2': '#7f85f5', '#5b5fc7': '#7f85f5', '#bdbdbd': '#5c5c5c', '#a4a6dc': '#7f85f5',
    },
    extra: `.tm-list { background: #1a1a1a; } .tm-main { background: #1f1f1f; } .tm-search { background: #1f1f1f; box-shadow: 0 0 0 1px #3d3d3d; }
      .skin-teams .tm-chat:hover { background: #242424; } .skin-teams .tm-chat.selected { background: #2e2e2e; }
      .tm-pills > * { background: none; } .tm-pills .on { background: #4f52b2; border-color: #4f52b2; } .tm-compose { background: #292929; }`,
  },
  jira: {
    base: '#1f1f21',
    ink: '#cecfd2',
    map: atlassian,
    // Bold buttons are bright, with dark text.
    extra: `.ji-create, .ji-state:is(.progress, .review, .done) { color: #1f1f21; } .ji-status:not(.progress, .review, .done) { background: #4b4d51; }
      .ji-search, .ji-find { background: #242528; }`,
  },
  // Read from a public Notion page in dark mode.
  notion: {
    base: '#191919',
    ink: '#f0efed',
    map: {
      '#f9f8f7': '#202020', '#eeeeec': '#2c2c2b', '#e9e9e7': '#2c2c2b', '#37352f': '#f0efed', '#7d7a75': '#ada9a3', '#5f5e5b': '#ada9a3', '#73726e': '#ada9a3',
      '#91918e': '#7d7a75', '#a4a4a2': '#7d7a75', '#c7c6c4': '#5f5e59', '#e8e7e4': '#383836', '#f1f1ef': '#2c2c2b', '#fafaf9': '#202020', '#eff6fd': '#1e2834',
      '#e3e2e0': '#383836', '#d3e5ef': '#233850', 'ink:#183347': '#e5f2fc', '#5b97bd': '#5e9fe8', '#dbeddb': '#263d30', 'ink:#1c3829': '#e8f1ec', '#6c9b7d': '#46a171',
      '#2383e2': '#2783de',
    },
    extra: '.nt-nav.on, .nt-views .on { background: #2c2c2b; } .nt-status i { background: #8e8b86; }',
  },
  // Measured on a picture of Gmail's Dark theme: Compose stays white, the open folder and the search box are grey.
  gmail: {
    base: '#2c2c2c',
    ink: '#ffffff',
    map: {
      '#f8fafd': '#111111', '#f2f6fc': '#161616', '#e9eef6': '#474747', '#eaebef': '#2b2b2b', '#d3e3fd': '#595959', 'ink:#001d35': '#ffffff', '#0b57d0': '#ffffff',
      '#444746': '#dedede', '#5e5e5e': '#bdbdbd', '#5f6368': '#a8a8a8',
    },
    extra: `.gm-compose { background: #ffffff; color: #5f6368; } .skin-gmail { --sel: #8ab4f8; } .skin-gmail .reader-load { color: #8ab4f8; }
      .skin-gmail .post-link { color: #8ab4f8; } .skin-gmail .dialog { --sel: #8ab4f8; }`,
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
  // Measured on a picture of Excel for Windows with dark cells.
  excel: {
    base: '#000000',
    ink: '#ffffff',
    map: {
      '#f0f0f0': '#131313', '#f5f5f5': '#131313', '#e1e1e1': '#262626', '#d6d6d6': '#333333', '#e0e0e0': '#454545', '#ebebeb': '#3d3d3d', '#c7c7c7': '#666666',
      '#caead8': '#5c5c5c', '#0e5c2f': '#ffffff', '#616161': '#bdbdbd', '#424242': '#d6d6d6', 'ink:#107c41': '#4cc38a',
    },
    extra: `.skin-excel { --sel: #21a366; } .xl-share { background: #107c41; } .xl-ribbon, .xl-collapse { background: #292929; }
      .skin-excel .fbar :is(.namebox, .fx, .content, .expand) { background: #282828; } .xl-search, .xl-out { background: #1f1f1f; }
      .skin-excel :is(.menu, .findbar, .dialog, .hovercard, .notecard, .reader) { background: #242424; } .skin-excel .stab.on { color: #ffffff; }`,
  },
  confluence: {
    base: '#1f1f21',
    ink: '#cecfd2',
    map: atlassian,
    extra: '.cf-create { color: #1f1f21; } .cf-search { background: #242528; }',
  },
  // Lists darker than their cards; the board keeps its colour.
  trello: {
    base: '#242528',
    ink: '#cecfd2',
    map: { ...atlassian, '#f1f2f4': '#18191a', '#9f8fef': '#8f7ee7', '#f8f8f8': '#1f1f21' },
    extra: `.skin-trello, .tr-top { background: #1f1f21; } .tr-inbox { background: linear-gradient(160deg, #1c2b42, #123263); } .tr-inbox h2 { background: rgba(0, 0, 0, .16); }
      .tr-nav { background: #2b2c2f; } .tr-create { color: #1f1f21; } .tr-share { background: #cecfd2; color: #1f1f21; }
      .tr-open { background: #2b2c2f; } .skin-trello .tr-body.selected { background: #303134; }`,
  },
  // Read from public pictures of the dark theme.
  chatgpt: {
    base: '#212121',
    ink: '#ffffff',
    map: {
      '#f9f9f9': '#181818', '#ededed': '#2a2a2a', '#efefef': '#2a2a2a', '#ececec': '#303030', '#e6e6e6': '#303030', '#f4f4f4': '#303030', '#e3e3e3': '#424242',
      '#c8c8c8': '#676767', '#5d5d5d': '#cdcdcd', '#8f8f8f': '#afafaf', 'ink:#0d0d0d': '#ffffff',
    },
    extra: `.cg-side-top > svg { filter: invert(1); } .cg-compose { background: #303030; } .cg-compose i { background: #ffffff; color: #0d0d0d; }
      .skin-chatgpt .cg-part.selected { background: #282828; } .skin-chatgpt { --sel: #ffffff; }`,
  },
  // From the dark theme in the web app's own stylesheet.
  zalo: {
    base: '#22262b',
    ink: '#dfe2e7',
    map: {
      '#ebecf0': '#16191d', '#f1f2f4': '#2d3136', '#e5f1ff': '#1f344d', '#dbebff': '#1f344d', '#d9d9d9': '#3c4045', '#5a6981': '#9facbc', '#8b96a7': '#596473',
      '#081b3a': '#dfe2e7', '#e5e7eb': '#38404a', 'ink:#005ae0': '#66a6ff',
    },
    extra: `.za-rail { background: #121416; } .za-app.on { background: rgba(255, 255, 255, 0.08); } .za-i-chat .cut { stroke: #121416; } .za-day span { background: rgba(255, 255, 255, 0.14); }
      .skin-zalo .post-body { color: #dfe2e7; }`,
  },
  // Read from public pictures of the dark theme.
  linear: {
    base: '#0f1011',
    ink: '#e6e7ea',
    map: {
      '#eeeeee': '#080808', '#fcfcfd': '#0f1011', '#dcdcde': '#23252a', '#e6e6e8': '#23252a', '#f0f0f2': '#17181b', '#f3f4f6': '#17181b', '#e4e4e5': '#17181b',
      '#dfdfe1': '#1f2024', '#edeef1': '#1f2024', '#f6f6f8': '#151618', '#edeefa': '#1b1d37', '#f5f5f7': '#17181b', '#f7f7fc': '#1b1c24', '#6b6f76': '#8a8f98',
      '#9a9da3': '#62666d', '#f2be00': '#f2be00', '#b0b3b8': '#62666d', '#23252a': '#e6e7ea', 'ink:#5e6ad2': '#8b95f0',
    },
    extra: '.ln-card, .ln-add { background: #151618; } .ln-space > span:last-child { background: #1f2024; }',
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
