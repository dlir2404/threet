import { useMemo } from 'preact/hooks';
import type { Post } from '../../shared/types';
import { actions, currentSel } from '../actions';
import { canLoadMore } from '../driver';
import { buildModel, textColumn, type SheetModel } from '../sheet';
import type { State } from '../store';
import { useWaiting } from '../ui/Loading';
import { withoutTitle } from '../ui/PostBody';
import { subjectOf } from './gmail/mail';
import { personKey, Picture } from './slack/avatars';
import { BOSS_WORK, type Work } from './work';

/** Shared by the skins that show a list of items and one open item (GitHub, Teams, Jira, Notion, ChatGPT, Zalo, Confluence, Linear, Trello, legal library). */

const count = (v?: string) => (v && v !== '0' ? v : undefined);
export const likesOf = (p: Post) => count(p.counts.like) ?? count(p.counts.score);
export const repliesOf = (p: Post) => count(p.counts.reply) ?? count(p.counts.comment);

const hash = (t: string) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** A made-up item number that stays the same for a post. */
export const numberOf = (code: string) => 1000 + (hash(code) % 9000);

export interface Item {
  /** Not opened yet, and less than a day old. */
  fresh?: boolean;
  key: string;
  no: number;
  author: string;
  avatar?: string;
  title: string;
  /** What the title leaves out. */
  rest: string;
  iso?: string;
  timeLabel?: string;
  replies?: string;
  tags: string[];
  opened?: boolean;
  hit?: boolean;
}

const TITLE_MAX = 180;
/** One line that stands for a post in a list. */
export function headline(post: Post): { title: string; rest: string } {
  const flat = (t: string) => t.replace(/\s+/g, ' ').trim();
  if (post.title) return { title: flat(post.title), rest: flat(withoutTitle(post)) };
  const text = flat(post.text);
  if (!text) return { title: post.link?.title || (post.media.some((m) => m.kind === 'video') ? 'Screen recording' : post.media.length ? 'Screenshot' : 'Untitled'), rest: '' };
  if (text.length <= TITLE_MAX) return { title: text, rest: '' };
  const cut = text.lastIndexOf(' ', TITLE_MAX);
  const at = cut > 60 ? cut : TITLE_MAX;
  return { title: `${text.slice(0, at)}…`, rest: text.slice(at).trim() };
}
/** Title of an open item: shorter than in the list, as the whole text follows. */
export const heading = (post: Post) => subjectOf(post).subject || headline(post).title;
function tagsOf(p: Post): string[] {
  const tags: string[] = [];
  if (p.media.some((m) => m.kind === 'video')) tags.push('recording');
  if (p.media.some((m) => m.kind !== 'video')) tags.push('screenshot');
  if (p.link) tags.push('reference');
  return tags;
}

export function itemsOf(s: State, model: SheetModel, work: Work[] = BOSS_WORK): Item[] {
  if (s.boss)
    return work.map((w, i) => {
      const d = new Date();
      d.setDate(d.getDate() - w.daysAgo);
      d.setHours(w.hour, w.minute, 0, 0);
      // Never in the future, however early the day.
      const iso = new Date(Math.min(d.getTime(), Date.now() - (i + 1) * 60_000)).toISOString();
      return { key: w.title, no: numberOf(w.title), author: w.author, title: w.title, rest: w.body, iso, replies: w.replies, tags: w.tag ? [w.tag] : [], fresh: i < 2 };
    });
  return model.rows.flatMap(({ key, post, hit }) =>
    post
      ? { key, no: numberOf(post.code), author: post.author, avatar: post.avatar, ...headline(post), iso: post.time, timeLabel: post.timeLabel, replies: repliesOf(post), tags: tagsOf(post), opened: !!s.threads[post.code], fresh: !s.threads[post.code] && Date.now() - Date.parse(post.time ?? '') < 86_400_000, hit: !!hit }
      : [],
  );
}

/** Which list is shown, whether an item is open, and how to open one. */
export function useReading(s: State, model: SheetModel) {
  const at = s.tabs.findIndex((t) => t.id === s.active);
  const tab = s.tabs[at];
  const reading = !s.boss && tab?.kind === 'thread';
  // An open item belongs to the list it came from.
  const list = s.tabs.slice(0, at + 1).filter((t) => t.kind === 'list').pop() ?? s.tabs.find((t) => t.kind === 'list');
  const listId = reading ? list?.id ?? '/' : s.active;
  const listModel = useMemo(
    () => (reading ? buildModel({ ...s, active: listId, find: undefined }) : model),
    [reading, listId, model, s.lists, s.tabs, s.settings.colTitles, s.settings.colWidths],
  );
  const openerRow = reading ? listModel.rows.findIndex((r) => r.post?.code === tab.code) : -1;
  const size = s.boss ? BOSS_WORK.length : listModel.rows.length;
  const selected = reading ? openerRow + 1 : Math.max(1, Math.min(currentSel().r, size));
  return {
    tab,
    reading,
    listId,
    listModel,
    lists: s.boss ? [] : s.tabs.filter((t) => t.kind === 'list'),
    opener: listModel.rows[openerRow]?.post,
    selected,
    toList: () => !s.boss && listId !== s.active && actions.activateTab(listId),
    open: (row: number) => {
      if (reading) {
        if (row === selected) return;
        actions.activateTab(listId);
      }
      actions.select({ r: row, c: textColumn() });
      actions.openCurrent();
      actions.focusGrid();
    },
  };
}

export interface Entry {
  key: string;
  post: Post;
  row: number;
  depth: number;
  /** The post a nested reply answers. */
  parent?: Post;
  /** For the element that shows it. */
  attrs: { 'data-row'?: number; class: string; onClick?: () => void; onDblClick?: () => void };
}
/** Posts of the open item. Until it arrives, the opening post that the list already holds. */
export function useThread(s: State, model: SheetModel, opener?: Post) {
  const waiting = useWaiting(s, model.rows.length);
  const sel = currentSel();
  const path: (Post | undefined)[] = [];
  const entries: Entry[] = model.rows.flatMap(({ key, post, depth, hit }, i) => {
    if (!post) return [];
    const parent = depth > 1 ? path.slice(0, depth).filter(Boolean).pop() : undefined;
    path.length = depth;
    path[depth] = post;
    const row = i + 1;
    return {
      key,
      post,
      row,
      depth,
      parent,
      attrs: {
        'data-row': row,
        class: `reading-item ${sel.r === row ? 'selected' : ''} ${hit ? 'found' : ''}`,
        onClick: () => {
          actions.select({ r: row, c: textColumn() });
          actions.focusGrid();
        },
        onDblClick: () => actions.openCurrent(),
      },
    };
  });
  if (!entries.length && opener) entries.push({ key: 'opener', post: opener, row: 1, depth: 0, attrs: { class: '' } });
  const failed = !model.rows.length && !waiting;
  return { entries, waiting, note: failed ? `${opener ? 'Không tải được phần trả lời.' : 'Chưa có nội dung.'} Bấm R để tải lại.` : undefined };
}
export const peopleOf = (entries: Entry[]) => [...new Map(entries.map((e) => [e.post.author, e.post])).values()];

const TINTS = ['#1f845a', '#1868db', '#c25100', '#6e5dc6', '#ae4787', '#227d9b', '#946f00', '#626f86'];
/** Round picture of a person: the user's own choice, the site's, else initials. */
export function Face({ s, name, src, class: cls = '' }: { s: State; name: string; src?: string; class?: string }) {
  const id = personKey(name);
  const words = name.match(/[\p{L}\d]+/gu) ?? ['?'];
  const initials = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
  return (
    <span class={`face ${cls}`}>
      <Picture id={id} sources={s.boss ? [] : [s.settings.slackAvatars[id], src]} fallback={<b style={{ background: TINTS[hash(id) % TINTS.length] }}>{initials}</b>} />
    </span>
  );
}

export function LoadMore({ s, model, sheet = s.active }: { s: State; model: SheetModel; sheet?: string }) {
  if (s.boss || !model.pageable || !model.rows.length || (sheet !== s.active && !canLoadMore(sheet))) return null;
  return (
    <button class="reader-load" disabled={s.loading} onClick={() => actions.loadMore(false, sheet)}>
      {s.loading ? 'Đang tải…' : 'Tải thêm'}
    </button>
  );
}
