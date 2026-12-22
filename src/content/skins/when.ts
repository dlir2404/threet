const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function parseTime(iso?: string): Date | undefined {
  const d = iso ? new Date(iso) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
}
export const clock = (d: Date) => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
const dayNo = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;

/** "Dec 3" this year, "Dec 3, 2025" before. */
export function shortDate(iso?: string, now = new Date()): string {
  const d = parseTime(iso);
  return d ? `${MONTHS[d.getMonth()]} ${d.getDate()}${d.getFullYear() === now.getFullYear() ? '' : `, ${d.getFullYear()}`}` : '';
}

/** "5 minutes ago" up to a month, then the date after `on`. */
export function ago(iso?: string, on = '', now = new Date()): string {
  const d = parseTime(iso);
  if (!d) return '';
  const minutes = Math.floor((now.getTime() - d.getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return plural(minutes, 'minute');
  if (minutes < 24 * 60) return plural(Math.floor(minutes / 60), 'hour');
  const days = Math.floor(minutes / (24 * 60));
  if (days < 7) return plural(days, 'day');
  if (days < 30) return plural(Math.floor(days / 7), 'week');
  return on + shortDate(iso, now);
}

/** "December 3, 2026 9:05 AM", short month. */
export function fullTime(iso?: string): string {
  const d = parseTime(iso);
  return d ? `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} ${clock(d)}` : '';
}

/** Chat list: the time today, the weekday this week, else month/day (and year). */
export function chatListTime(iso?: string, now = new Date()): string {
  const d = parseTime(iso);
  if (!d) return '';
  const days = dayNo(now) - dayNo(d);
  if (days <= 0) return clock(d);
  if (days === 1) return 'Yesterday';
  if (days < 7) return DAYS[d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}${d.getFullYear() === now.getFullYear() ? '' : `/${d.getFullYear()}`}`;
}

/** Above a chat message: "9:05 AM", "Yesterday 9:05 AM", "Monday 9:05 AM", "12/3 9:05 AM". */
export function chatTime(iso?: string, now = new Date()): string {
  const d = parseTime(iso);
  if (!d) return '';
  const day = chatListTime(iso, now);
  return day === clock(d) ? day : `${day} ${clock(d)}`;
}

const two = (n: number) => String(n).padStart(2, '0');
/** Vietnamese chat list: "5 phút", "2 giờ", "Hôm qua", "3 ngày", then day/month (and year). */
export function viAgo(iso?: string, now = new Date()): string {
  const d = parseTime(iso);
  if (!d) return '';
  const minutes = Math.floor((now.getTime() - d.getTime()) / 60_000);
  if (minutes < 1) return 'Vài giây';
  if (minutes < 60) return `${minutes} phút`;
  const days = dayNo(now) - dayNo(d);
  if (days <= 0) return `${Math.floor(minutes / 60)} giờ`;
  if (days === 1) return 'Hôm qua';
  if (days < 7) return `${days} ngày`;
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}${d.getFullYear() === now.getFullYear() ? '' : `/${two(d.getFullYear() % 100)}`}`;
}
/** "09:05" */
export function viClock(iso?: string): string {
  const d = parseTime(iso);
  return d ? `${two(d.getHours())}:${two(d.getMinutes())}` : '';
}
/** Between messages of different days: "Hôm nay", "Hôm qua" or "20/12/2026". */
export function viDay(iso?: string, now = new Date()): string {
  const d = parseTime(iso);
  if (!d) return '';
  const days = dayNo(now) - dayNo(d);
  return days <= 0 ? 'Hôm nay' : days === 1 ? 'Hôm qua' : `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
}
