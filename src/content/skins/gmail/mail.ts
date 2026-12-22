import type { Post } from '../../../shared/types';
import type { SheetRow } from '../../sheet';
import { withoutTitle } from '../../ui/PostBody';

const pad = (n: number) => String(n).padStart(2, '0');
function parse(iso?: string): Date | undefined {
  const d = iso ? new Date(iso) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
}
const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const dayNo = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;

/** Date column of the inbox: "09:05" today, "9 thg 12" this year, "21/12/2025" before. */
export function listDate(iso?: string, now = new Date()): string {
  const d = parse(iso);
  if (!d) return '';
  if (dayNo(d) === dayNo(now)) return clock(d);
  if (d.getFullYear() === now.getFullYear()) return `${d.getDate()} thg ${d.getMonth() + 1}`;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Date of an open message: "15:20 Thứ 3, 8 thg 12 (2 ngày trước)". */
export function messageDate(iso?: string, now = new Date()): string {
  const d = parse(iso);
  if (!d) return '';
  const days = dayNo(now) - dayNo(d);
  const minutes = Math.floor((now.getTime() - d.getTime()) / 60_000);
  const ago =
    minutes < 0 ? '' : minutes < 60 ? `${Math.max(1, minutes)} phút trước` : days === 0 ? `${Math.floor(minutes / 60)} giờ trước` : days <= 14 ? `${days} ngày trước` : '';
  if (days === 0) return `${clock(d)}${ago && ` (${ago})`}`;
  const weekday = d.getDay() ? `Thứ ${d.getDay() + 1}` : 'CN';
  const year = d.getFullYear() === now.getFullYear() ? '' : `, ${d.getFullYear()}`;
  return `${clock(d)} ${weekday}, ${d.getDate()} thg ${d.getMonth() + 1}${year}${ago && ` (${ago})`}`;
}

const SUBJECT_MAX = 70;
/** Subject and preview of a post. Posts without a title lend their first line or sentence. */
export function subjectOf(post: Post): { subject: string; snippet: string } {
  const flat = (t: string) => t.replace(/\s+/g, ' ').trim();
  if (post.title) return { subject: flat(post.title), snippet: flat(withoutTitle(post)) };
  const text = post.text.trim();
  const line = text.split('\n', 1)[0];
  const sentence = line.match(/^.{12,}?[.!?…](?=\s)/u)?.[0] ?? line;
  let subject = sentence;
  if (subject.length > SUBJECT_MAX) {
    const cut = subject.lastIndexOf(' ', SUBJECT_MAX);
    subject = subject.slice(0, cut > 20 ? cut : SUBJECT_MAX);
  }
  return { subject: flat(subject), snippet: flat(text.slice(subject.length)) };
}

/** Who each message of a thread answers: the nearest shallower message above it. */
export function recipients(rows: Pick<SheetRow, 'depth' | 'post'>[]): (string | undefined)[] {
  const path: (string | undefined)[] = [];
  return rows.map((row) => {
    const to = row.depth > 1 ? path.slice(0, row.depth).filter(Boolean).pop() : undefined;
    path.length = row.depth;
    path[row.depth] = row.post?.author;
    return to;
  });
}
