import { defaultTitles, isSkin, SKIN_IDS, type SkinId } from './skins';
export const THEMES = ['light', 'dark', 'system'] as const;
export type Theme = (typeof THEMES)[number];
export interface Settings {
  enabled: boolean;
  /** Legacy Sheets title, kept for backwards compatibility. */
  title: string;
  skin: SkinId;
  /** Colours of the skins that have both; "system" follows the computer. */
  theme: Theme;
  skinTitles: Record<SkinId, string>;
  slackChannels: string[];
  slackDMs: string[];
  /** Profile pictures picked by the user: image URL per person, keyed as in skins/slack/avatars.ts. */
  slackAvatars: Record<string, string>;
  formulaExpanded: boolean;
  showPreviews: boolean;
  /** Column widths, keyed "<site>.<column>". */
  colWidths: Record<string, number>;
  /** User-renamed column titles, keyed "<site>.<column>" (see prefKey in sheet.ts). */
  colTitles: Record<string, string>;
  zoom: number;
  /** The guide pops up once on first use. */
  seenGuide: boolean;
  /** Daily check of GitHub Releases for a newer version. */
  checkUpdates: boolean;
  /** "Remind me later": don't pop the update dialog again before this time. */
  updateSnoozeUntil: number;
  /** "Skip this version". */
  skipVersion: string;
  /** Day ("2026-12-22") on which the donation dialog was told to stay away. */
  donateHiddenOn: string;
}

/** Defaults of the first Slack skin; settings still holding them get the current list. */
const OLD_CHANNELS = 'general,project-updates,planning';

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  skin: 'sheets',
  theme: 'system',
  skinTitles: defaultTitles(),
  slackChannels: [
    'general',
    'project-updates',
    'planning',
    'leads-private',
    'announcements',
    'design-review',
    'engineering',
    'help-desk',
    'random',
    'release-notes',
  ],
  slackDMs: ['Alex Morgan', 'Sam Taylor', 'Jordan Lee'],
  slackAvatars: {},
  title: 'Q4 Planning - Tracker',
  formulaExpanded: false,
  showPreviews: true,
  colWidths: {},
  colTitles: {},
  zoom: 1,
  seenGuide: false,
  checkUpdates: true,
  updateSnoozeUntil: 0,
  skipVersion: '',
  donateHiddenOn: '',
};

/** A usable picture link, or undefined. Only https: the supported sites block plain-http images. */
export function avatarUrl(v: unknown): string | undefined {
  if (typeof v !== 'string' || v.length > 2048) return undefined;
  try {
    const u = new URL(v.trim());
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : undefined;
  } catch {
    return undefined;
  }
}

/** Normalize old settings without dropping unrelated preferences. */
export function normalizeSettings(saved: Partial<Settings> = {}): Settings {
  const skin =
    isSkin(saved.skin) && SKIN_IDS.includes(saved.skin as (typeof SKIN_IDS)[number])
      ? saved.skin
      : 'sheets';
  const titles = defaultTitles();
  if (saved.title?.trim()) titles.sheets = saved.title;
  for (const id of SKIN_IDS)
    if (typeof saved.skinTitles?.[id] === 'string' && saved.skinTitles[id].trim())
      titles[id] = saved.skinTitles[id];
  const prefix = <T>(o: Record<string, T> = {}) =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k.includes('.') ? k : `threads.${k}`, v]));
  const names = (v: unknown, defaults: string[]) =>
    Array.isArray(v)
      ? v
          .filter((x): x is string => typeof x === 'string')
          .map((x) => x.trim().slice(0, 80))
          .filter(Boolean)
          .slice(0, 20)
      : [...defaults];
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    skin,
    theme: THEMES.includes(saved.theme as Theme) ? (saved.theme as Theme) : DEFAULT_SETTINGS.theme,
    skinTitles: titles,
    title: titles.sheets,
    colTitles: prefix(saved.colTitles),
    colWidths: prefix(saved.colWidths),
    slackChannels: names(String(saved.slackChannels) === OLD_CHANNELS ? undefined : saved.slackChannels, DEFAULT_SETTINGS.slackChannels),
    slackDMs: names(saved.slackDMs, DEFAULT_SETTINGS.slackDMs),
    slackAvatars: Object.fromEntries(
      Object.entries(saved.slackAvatars ?? {}).flatMap(([k, v]) => {
        const url = avatarUrl(v);
        return url ? [[k, url]] : [];
      }),
    ),
  };
}

export type SettingsPatch = Omit<Partial<Settings>, 'skinTitles'> & {
  skinTitles?: Partial<Record<SkinId, string>>;
};
/** Merge nested titles against the latest storage value, not a stale popup snapshot. */
export function patchSettings(saved: Partial<Settings> | undefined, patch: SettingsPatch): Settings {
  const current = normalizeSettings(saved);
  return normalizeSettings({
    ...current,
    ...patch,
    skinTitles: { ...current.skinTitles, ...patch.skinTitles },
  });
}
