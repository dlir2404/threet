import { withoutTitle } from '../src/content/ui/PostBody';
import { describe, expect, it } from 'vitest';
import { SKIN_IDS, skinInfo } from '../src/shared/skins';
import { normalizeSettings, patchSettings } from '../src/shared/settings';
import { store } from '../src/content/store';
import { buildModel } from '../src/content/sheet';
import { setSite } from '../src/content/site';
import { threads } from '../src/sites/threads';

describe('skin settings', () => {
  it('migrates the legacy title and column keys without losing other preferences', () => {
    const s = normalizeSettings({ title: 'My tracker', zoom: 1.5, colWidths: { text: 600 } });
    expect(s.skinTitles.sheets).toBe('My tracker');
    expect(s.skinTitles.docs).toBe('Quarterly planning');
    expect(s.zoom).toBe(1.5);
    expect(s.colWidths['threads.text']).toBe(600);
  });
  it('keeps per-skin titles and falls back safely for an unknown skin', () => {
    const s = normalizeSettings();
    s.skinTitles.docs = 'My doc';
    expect(normalizeSettings(s).skinTitles.docs).toBe('My doc');
    expect(normalizeSettings({ ...s, skin: 'unknown' as never }).skin).toBe('sheets');
    expect(Object.keys(skinInfo)).toEqual([...SKIN_IDS]);
  });
  it('builds the same rows regardless of skin, including find filtering', () => {
    setSite(threads);
    const s = {
      ...store.state,
      settings: normalizeSettings(),
      lists: {
        '/': {
          keys: ['example'],
          groups: {
            example: {
              posts: [
                {
                  code: 'example',
                  path: '/example',
                  author: 'Example',
                  text: 'Planning',
                  media: [],
                  counts: {},
                  badges: [],
                },
              ],
            },
          },
        },
      },
      find: { query: 'planning', user: '', filter: true },
    };
    const baseline = buildModel(s);
    expect(baseline.rows).toHaveLength(1);
    for (const skin of SKIN_IDS)
      expect(buildModel({ ...s, settings: { ...s.settings, skin } })).toEqual(baseline);
  });
  it('merges a popup title change without overwriting other skin names or preferences', () => {
    const latest = normalizeSettings({ zoom: 1.25 });
    latest.skinTitles.excel = 'Budget.xlsx';
    const next = patchSettings(latest, { skinTitles: { docs: 'Notes' } });
    expect(next.skinTitles.excel).toBe('Budget.xlsx');
    expect(next.skinTitles.docs).toBe('Notes');
    expect(next.zoom).toBe(1.25);
  });
  it('uses synthetic Slack defaults and accepts only bounded lists of names', () => {
    const s = normalizeSettings({ slackChannels: ['  roadmap  ', '', 123] as never, slackDMs: [] });
    expect(s.slackChannels).toEqual(['roadmap']);
    expect(s.slackDMs).toEqual([]);
    const defaults = normalizeSettings().slackChannels;
    expect(defaults[0]).toBe('general');
    expect(defaults.length).toBeGreaterThan(5);
    expect(normalizeSettings({ slackChannels: ['general', 'project-updates', 'planning'] }).slackChannels).toEqual(defaults);
  });
  it('keeps only https avatar links and survives unrelated popup changes', () => {
    const s = normalizeSettings({
      slackAvatars: { 'voz:a': ' https://example.com/a.png ', b: 'http://example.com/b.png', c: 'javascript:alert(1)', d: 'data:image/png;base64,AA', e: 5 as never },
    });
    expect(s.slackAvatars).toEqual({ 'voz:a': 'https://example.com/a.png' });
    expect(patchSettings(s, { zoom: 1.5 }).slackAvatars).toEqual(s.slackAvatars);
    expect(normalizeSettings().slackAvatars).toEqual({});
  });
  it('drops a title repeated as the first line, and nothing else', () => {
    expect(withoutTitle({ title: 'Hello', text: 'Hello\nFirst line' })).toBe('First line');
    expect(withoutTitle({ title: 'Hello', text: 'Hello' })).toBe('');
    expect(withoutTitle({ title: 'Hello', text: 'Hello there' })).toBe('Hello there');
    expect(withoutTitle({ text: 'Plain' })).toBe('Plain');
  });
});
