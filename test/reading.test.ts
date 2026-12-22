import { describe, expect, it } from 'vitest';
import { headline, heading, likesOf, numberOf, repliesOf } from '../src/content/skins/reading';
import { ago, chatListTime, chatTime, shortDate } from '../src/content/skins/when';
import type { Post } from '../src/shared/types';

// A Wednesday; built from local parts so that the time zone does not matter.
const now = new Date(2026, 9, 14, 15, 0);
const at = (month: number, day: number, h = 9, m = 5, year = 2026) => new Date(year, month - 1, day, h, m).toISOString();
const post = (p: Partial<Post>): Post => ({ code: 'a', path: '/a', author: 'Example', text: '', media: [], counts: {}, badges: [], ...p });

describe('times of the list skins', () => {
  it('counts back up to a month, then gives the date', () => {
    expect(ago(at(10, 14, 14, 59), 'on ', now)).toBe('1 minute ago');
    expect(ago(at(10, 14, 12, 0), 'on ', now)).toBe('3 hours ago');
    expect(ago(at(10, 12), 'on ', now)).toBe('2 days ago');
    expect(ago(at(10, 1), 'on ', now)).toBe('1 week ago');
    expect(ago(at(8, 3), 'on ', now)).toBe('on Aug 3');
    expect(ago(at(12, 3, 9, 5, 2025), '', now)).toBe('Dec 3, 2025');
    expect(ago(at(10, 14, 15, 1), '', now)).toBe('just now');
    expect(ago('nope', 'on ', now)).toBe('');
    expect(shortDate(undefined, now)).toBe('');
  });
  it('shortens chat times with age', () => {
    expect(chatListTime(at(10, 14, 0, 5), now)).toBe('12:05 AM');
    expect(chatListTime(at(10, 13, 23, 0), now)).toBe('Yesterday');
    expect(chatListTime(at(10, 9), now)).toBe('Friday');
    expect(chatListTime(at(12, 3, 9, 5, 2025), now)).toBe('12/3/2025');
    expect(chatTime(at(10, 14, 13, 7), now)).toBe('1:07 PM');
    expect(chatTime(at(10, 13), now)).toBe('Yesterday 9:05 AM');
    expect(chatTime(undefined, now)).toBe('');
  });
});

describe('items of the list skins', () => {
  it('uses the title, else the start of the text', () => {
    expect(headline(post({ title: 'Plan', text: 'Plan\nDetails' }))).toEqual({ title: 'Plan', rest: 'Details' });
    expect(headline(post({ text: 'Two\nlines' })).title).toBe('Two lines');
    const long = headline(post({ text: 'word '.repeat(80) }));
    expect(long.title.length).toBeLessThanOrEqual(181);
    expect(long.title.endsWith('word…')).toBe(true);
  });
  it('names posts without any text after what they hold', () => {
    const media = [{ kind: 'image' as const, src: 'https://example.com/a.png' }];
    expect(headline(post({ media })).title).toBe('Screenshot');
    expect(heading(post({ media }))).toBe('Screenshot');
    expect(headline(post({})).title).toBe('Untitled');
  });
  it('keeps the same made-up number for a post, and hides zero counts', () => {
    expect(numberOf('abc')).toBe(numberOf('abc'));
    expect(numberOf('abc')).toBeGreaterThanOrEqual(1000);
    expect(numberOf('abc')).toBeLessThan(10000);
    expect(likesOf(post({ counts: { like: '0' } }))).toBeUndefined();
    expect(repliesOf(post({ counts: { comment: '7' } }))).toBe('7');
  });
});
