import { describe, expect, it } from 'vitest';
import { dayOf, isArrival } from '../src/shared/donate';

describe('isArrival', () => {
  const base = { shownInTab: false, referrer: '', host: 'voz.vn', hiddenOn: '', today: '2026-12-22' };
  it('asks when the site is opened, directly or from elsewhere', () => {
    expect(isArrival(base)).toBe(true);
    expect(isArrival({ ...base, referrer: 'https://www.google.com/' })).toBe(true);
  });
  it('does not ask again in the tab, or for links inside the site', () => {
    expect(isArrival({ ...base, shownInTab: true })).toBe(false);
    expect(isArrival({ ...base, referrer: 'https://voz.vn/f/1' })).toBe(false);
  });
  it('stays away only on the day it was hidden', () => {
    expect(isArrival({ ...base, hiddenOn: '2026-12-22' })).toBe(false);
    expect(isArrival({ ...base, hiddenOn: '2026-12-21' })).toBe(true);
  });
  it('uses the local day', () => {
    expect(dayOf(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
