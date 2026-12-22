import { describe, expect, it } from 'vitest';
import { listDate, messageDate, recipients, subjectOf } from '../src/content/skins/gmail/mail';
import type { Post } from '../src/shared/types';

const at = (m: number, d: number, h: number, min: number, y = 2026) => new Date(y, m - 1, d, h, min).toISOString();
const now = new Date(2026, 11, 10, 18, 0);
const post = (text: string, title?: string): Post => ({ code: 'a', path: '/a', author: 'a', text, title, media: [], counts: {}, badges: [] });

describe('gmail dates', () => {
  it('shortens the list date with age', () => {
    expect(listDate(at(12, 10, 9, 5), now)).toBe('09:05');
    expect(listDate(at(12, 9, 9, 5), now)).toBe('9 thg 12');
    expect(listDate(at(12, 9, 9, 5, 2025), now)).toBe('09/12/2025');
    expect(listDate(undefined, now)).toBe('');
    expect(listDate('nonsense', now)).toBe('');
  });
  it('spells out the date of an open message', () => {
    expect(messageDate(at(12, 10, 17, 48), now)).toBe('17:48 (12 phút trước)');
    expect(messageDate(at(12, 10, 9, 5), now)).toBe('09:05 (8 giờ trước)');
    expect(messageDate(at(12, 8, 15, 20), now)).toBe('15:20 Thứ 3, 8 thg 12 (2 ngày trước)');
    expect(messageDate(at(12, 6, 15, 20), now)).toBe('15:20 CN, 6 thg 12 (4 ngày trước)');
    expect(messageDate(at(3, 2, 8, 0, 2025), now)).toBe('08:00 CN, 2 thg 3, 2025');
  });
});

describe('gmail subjects', () => {
  it('uses the title once', () => {
    expect(subjectOf(post('Hello\nFirst line', 'Hello'))).toEqual({ subject: 'Hello', snippet: 'First line' });
    expect(subjectOf(post('Hello', 'Hello'))).toEqual({ subject: 'Hello', snippet: '' });
  });
  it('borrows the first sentence or line, and loses no text', () => {
    expect(subjectOf(post('The draft is ready. Please review it.'))).toEqual({ subject: 'The draft is ready.', snippet: 'Please review it.' });
    expect(subjectOf(post('One line\nTwo'))).toEqual({ subject: 'One line', snippet: 'Two' });
    const long = 'word '.repeat(40).trim();
    const { subject, snippet } = subjectOf(post(long));
    expect(subject.length).toBeLessThanOrEqual(70);
    expect(`${subject} ${snippet}`).toBe(long);
  });
});

it('addresses nested replies to the message they answer', () => {
  const rows = (['a0', 'b1', 'c2', 'd3', 'e2', 'f1'] as const).map((x) => ({ depth: Number(x[1]), post: { ...post(''), author: x[0] } }));
  expect(recipients(rows)).toEqual([undefined, undefined, 'b', 'c', 'b', undefined]);
});
