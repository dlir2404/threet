/** Slack-style dates: "3:20 PM", "Yesterday", "Monday, December 14th", "Dec 14th at 3:20 PM". */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parse(iso?: string): Date | undefined {
  const d = iso ? new Date(iso) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
}
function ordinal(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}
function relative(d: Date, now: Date): string | undefined {
  const day = (x: Date) => Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 86_400_000;
  return ['Today', 'Yesterday'][day(now) - day(d)];
}

export function clock(iso?: string): string {
  const d = parse(iso);
  if (!d) return '';
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
}
/** Label of the day divider. */
export function dayLabel(iso?: string, now = new Date()): string {
  const d = parse(iso);
  if (!d) return '';
  const year = d.getFullYear() === now.getFullYear() ? '' : `, ${d.getFullYear()}`;
  return relative(d, now) ?? `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${ordinal(d.getDate())}${year}`;
}
/** Date and time, for messages that are not under a divider of their own day. */
export function fullStamp(iso?: string, now = new Date()): string {
  const d = parse(iso);
  if (!d) return '';
  const year = d.getFullYear() === now.getFullYear() ? '' : `, ${d.getFullYear()}`;
  return `${relative(d, now) ?? `${MONTHS[d.getMonth()].slice(0, 3)} ${ordinal(d.getDate())}${year}`} at ${clock(iso)}`;
}
/**
 * Split rows into day sections. Feeds are not chronological, so a day gets a divider only the
 * first time it appears; later stragglers stay in the current section and show a full stamp.
 */
export function daySections<T>(rows: T[], time: (row: T) => string | undefined, now = new Date()): { label: string; rows: { row: T; index: number }[] }[] {
  const seen = new Set<string>();
  const out: { label: string; rows: { row: T; index: number }[] }[] = [];
  rows.forEach((row, index) => {
    const label = dayLabel(time(row), now);
    if (!out.length || (label && !seen.has(label))) out.push({ label, rows: [] });
    seen.add(label);
    out[out.length - 1].rows.push({ row, index });
  });
  return out;
}
