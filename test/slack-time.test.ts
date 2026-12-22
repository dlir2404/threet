import { describe, expect, it } from 'vitest';
import { clock, dayLabel, daySections, fullStamp } from '../src/content/skins/slack/time';

const now = new Date(2026, 11, 22, 11, 0);
const at = (mo: number, d: number, h: number, m = 0, y = 2026) => new Date(y, mo - 1, d, h, m).toISOString();

describe('Slack dates', () => {
  it('formats clock times and days like Slack', () => {
    expect(clock(at(12, 22, 0, 5))).toBe('12:05 AM');
    expect(clock(at(12, 22, 15, 20))).toBe('3:20 PM');
    expect(dayLabel(at(12, 22, 1), now)).toBe('Today');
    expect(dayLabel(at(12, 21, 23), now)).toBe('Yesterday');
    expect(dayLabel(at(12, 11, 9), now)).toBe('Friday, December 11th');
    expect(dayLabel(at(6, 1, 9, 0, 2020), now)).toBe('Monday, June 1st, 2020');
    expect(fullStamp(at(12, 21, 16, 5), now)).toBe('Yesterday at 4:05 PM');
    expect(fullStamp(at(11, 3, 9), now)).toBe('Nov 3rd at 9:00 AM');
    expect([clock(), dayLabel('nope'), fullStamp()]).toEqual(['', '', '']);
  });
  it('shows each day divider once and keeps every row in order', () => {
    const times = [at(12, 22, 9), at(12, 21, 9), at(12, 22, 8), undefined, at(12, 20, 1)];
    const s = daySections(times, (t) => t, now);
    expect(s.map((x) => x.label)).toEqual(['Today', 'Yesterday', 'Sunday, December 20th']);
    expect(s.flatMap((x) => x.rows.map((r) => r.index))).toEqual([0, 1, 2, 3, 4]);
  });
});
