import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('../src/content/driver', () => ({
  loadMore: vi.fn(),
  openThread: vi.fn(),
  jumpToPost: vi.fn(),
  activateTab: vi.fn(),
}));
import * as driver from '../src/content/driver';
import { actions, currentSel } from '../src/content/actions';
import { store } from '../src/content/store';
import { normalizeSettings } from '../src/shared/settings';
import { setSite } from '../src/content/site';
import { threads } from '../src/sites/threads';
import { textColumn } from '../src/content/sheet';

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(actions, 'focusGrid').mockImplementation(() => {});
  vi.clearAllMocks();
  setSite(threads);
  store.set({
    settings: normalizeSettings(),
    boss: false,
    active: '/',
    tabs: [{ id: '/', kind: 'list', title: 'Overview' }],
    sel: {},
    reading: undefined,
    find: undefined,
    lists: {
      '/': {
        keys: ['a', 'b'],
        groups: Object.fromEntries(
          ['a', 'b'].map((code) => [
            code,
            {
              posts: [
                {
                  code,
                  path: '/@example/post/' + code,
                  author: 'Example',
                  text: 'Planning',
                  media: [],
                  counts: {},
                  badges: [],
                },
              ],
            },
          ]),
        ),
      },
    },
  });
});
afterEach(() => {
  vi.runAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
describe('skin interaction invariants', () => {
  it('clamps document navigation to real posts and ignores horizontal movement', () => {
    actions.setSkin('docs');
    actions.move(500, 0);
    expect(currentSel()).toEqual({ r: 2, c: textColumn() });
    actions.move(0, -1);
    expect(currentSel().c).toBe(textColumn());
    actions.move(-500, 0);
    expect(currentSel().r).toBe(1);
    actions.toggleReader();
    expect(store.state.reading).toBeUndefined();
  });
  it('retains loaded posts, active tab, and find across skin changes', () => {
    const lists = store.state.lists;
    actions.openFind();
    actions.setFind({ query: 'planning' });
    actions.setSkin('slack');
    actions.setSkin('excel');
    expect(store.state.lists).toBe(lists);
    expect(store.state.active).toBe('/');
    expect(store.state.find?.query).toBe('planning');
    actions.move(0, 1);
    expect(currentSel().c).toBe(textColumn() + 1);
  });
  it('opens the post in document layouts even after a grid selected an attachment column', () => {
    actions.select({ r: 1, c: threads.columns.findIndex((c) => c.key === 'media') });
    store.set({ settings: { ...store.state.settings, skin: 'docs' } }); // popup storage update
    actions.openCurrent();
    expect(driver.openThread).toHaveBeenCalledWith(
      '/@example/post/a',
      expect.objectContaining({ code: 'a' }),
      {},
    );
  });
  it('renames only the active skin', () => {
    actions.setSkin('slack');
    actions.setTitle('Example Team');
    expect(store.state.settings.skinTitles.slack).toBe('Example Team');
    expect(store.state.settings.skinTitles.sheets).toBe('Q4 Planning - Tracker');
  });
  it('sets and removes a picture, and Escape closes the profile card before the boss key', () => {
    actions.setAvatar('threads:Example', 'https://example.com/a.png');
    expect(store.state.settings.slackAvatars).toEqual({ 'threads:Example': 'https://example.com/a.png' });
    actions.setAvatar('threads:Example');
    expect(store.state.settings.slackAvatars).toEqual({});
    store.set({ profile: { key: 'self', name: 'You', x: 0, y: 0 } });
    expect(actions.closeOverlays()).toBe(true);
    expect(store.state.profile).toBeUndefined();
    expect(actions.closeOverlays()).toBe(false);
  });
});
