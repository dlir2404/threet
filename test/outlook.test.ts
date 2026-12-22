import { describe, expect, it } from 'vitest';
import { dayHeadings, listTime, messageTime } from '../src/content/skins/outlook/time';

// A Wednesday; built from local parts so that the time zone does not matter.
const now = new Date(2026, 9, 14, 15, 0);
const at = (month: number, day: number, h = 9, m = 5, year = 2026) => new Date(year, month - 1, day, h, m).toISOString();

describe('outlook times', () => {
  it('shortens the list time with age', () => {
    expect(listTime(at(10, 14), now)).toBe('9:05 AM');
    expect(listTime(at(10, 14, 0, 0), now)).toBe('12:00 AM');
    expect(listTime(at(10, 13, 19, 45), now)).toBe('Tue 7:45 PM');
    expect(listTime(at(10, 1), now)).toBe('Thu 10/1');
    expect(listTime(at(12, 3, 9, 5, 2025), now)).toBe('12/3/2025');
    expect(listTime(undefined, now)).toBe('');
    expect(listTime('nope', now)).toBe('');
  });
  it('writes the full time of an open message', () => {
    expect(messageTime(at(10, 14, 12, 55))).toBe('Wed 10/14/2026 12:55 PM');
    expect(messageTime()).toBe('');
  });
  it('groups by day and never puts newer mail under an older heading', () => {
    const times = [at(10, 14), at(10, 14), at(10, 13), at(10, 14), undefined, at(10, 12), at(10, 6), at(9, 1)];
    expect(dayHeadings(times, now)).toEqual(['Today', undefined, undefined, undefined, undefined, 'This week', 'Last week', 'Earlier']);
    expect(dayHeadings([at(9, 1), at(10, 14), at(9, 1)], now)).toEqual([undefined, 'Today', 'Earlier']);
  });
});
