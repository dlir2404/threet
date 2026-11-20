import { defaultTitles, isSkin, AVAILABLE_SKIN_IDS, SKIN_IDS, type SkinId } from './skins';
export interface Settings {
  enabled: boolean;
  /** Legacy Sheets title, kept for backwards compatibility. */
  title: string;
  skin: SkinId;
  skinTitles: Record<SkinId, string>;
  slackChannels: string[];
  slackDMs: string[];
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
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  skin: 'sheets',
  skinTitles: defaultTitles(),
  slackChannels: ['general', 'project-updates', 'planning'],
  slackDMs: ['Alex Morgan', 'Sam Taylor', 'Jordan Lee'],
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
};

/** Normalize old settings without dropping unrelated preferences. */
export function normalizeSettings(saved: Partial<Settings> = {}): Settings {
  const skin =
    isSkin(saved.skin) && AVAILABLE_SKIN_IDS.includes(saved.skin as (typeof AVAILABLE_SKIN_IDS)[number])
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
    skinTitles: titles,
    title: titles.sheets,
    colTitles: prefix(saved.colTitles),
    colWidths: prefix(saved.colWidths),
    slackChannels: names(saved.slackChannels, DEFAULT_SETTINGS.slackChannels),
    slackDMs: names(saved.slackDMs, DEFAULT_SETTINGS.slackDMs),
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
