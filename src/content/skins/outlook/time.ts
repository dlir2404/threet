const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function parse(iso?: string): Date | undefined {
  const d = iso ? new Date(iso) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
}
const clock = (d: Date) => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
const dayNo = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;

/** Time in the message list: "9:05 AM" today, "Thu 7:45 PM" this week, "Thu 12/3" this year, "12/3/2025" before. */
export function listTime(iso?: string, now = new Date()): string {
  const d = parse(iso);
  if (!d) return '';
  const ago = dayNo(now) - dayNo(d);
  if (ago <= 0) return clock(d);
  if (ago < 7) return `${DAYS[d.getDay()]} ${clock(d)}`;
  const date = `${d.getMonth() + 1}/${d.getDate()}`;
  return d.getFullYear() === now.getFullYear() ? `${DAYS[d.getDay()]} ${date}` : `${date}/${d.getFullYear()}`;
}

/** Time of an open message: "Wed 5/15/2026 12:55 PM". */
export function messageTime(iso?: string): string {
  const d = parse(iso);
  return d ? `${DAYS[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} ${clock(d)}` : '';
}

const GROUPS = ['Today', 'Yesterday', 'This week', 'Last week', 'Earlier'];
function groupOf(iso: string | undefined, now: Date): number | undefined {
  const d = parse(iso);
  if (!d) return undefined;
  const ago = dayNo(now) - dayNo(d);
  if (ago <= 1) return Math.max(0, ago);
  const weekStart = dayNo(now) - now.getDay();
  return dayNo(d) >= weekStart ? 2 : dayNo(d) >= weekStart - 7 ? 3 : 4;
}
/**
 * Heading above each message, if any. Feeds are not in order of time, so a heading appears only
 * where everything below it is at least that old: today's mail never sits under
 * "Last week", and an old pinned post on top does not count as today's.
 */
export function dayHeadings(times: (string | undefined)[], now = new Date()): (string | undefined)[] {
  const groups = times.map((t) => groupOf(t, now));
  const newest: number[] = [];
  let min = Infinity;
  for (let i = times.length - 1; i >= 0; i--) newest[i] = min = Math.min(min, groups[i] ?? Infinity);
  let last = -1;
  return newest.map((group, i) => {
    if (groups[i] !== group || group === Infinity || group <= last) return undefined;
    last = group;
    return GROUPS[group];
  });
}
