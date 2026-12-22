import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Post } from '../../../shared/types';
import { actions, currentSel } from '../../actions';
import { buildModel, textColumn, type SheetModel } from '../../sheet';
import type { State, Tab } from '../../store';
import { FindBar } from '../../ui/FindBar';
import { EmptySheet, Skeleton, useWaiting } from '../../ui/Loading';
import { Pager } from '../../ui/Pager';
import { PostBody } from '../../ui/PostBody';
import { ReadingMenus, SkinMenu } from '../../ui/SkinControls';
import { I } from '../../ui/common';
import type { IconName } from '../../ui/icons';
import { useSelScroll } from '../../ui/useSelScroll';
import { recipients, subjectOf } from '../gmail/mail';
import { personKey, Picture } from '../slack/avatars';
import { BOSS_MAIL } from './boss';
import { dayHeadings, listTime, messageTime } from './time';

const count = (v?: string) => (v && v !== '0' ? v : undefined);

/* ---------- Frame ---------- */

function TopBar({ s }: { s: State }) {
  return (
    <header class="ol-top">
      <span class="ol-waffle">
        <I n="apps" />
      </span>
      <b>Outlook</b>
      <button class="ol-search" onClick={() => actions.openFind()}>
        <I n="search" />
        <span>{(!s.boss && s.find?.query) || 'Search'}</span>
      </button>
      <div class="ol-top-actions">
        <span><I n="chat" /></span>
        <span><I n="eventAvailable" /></span>
        <span><I n="notifications" /></span>
        <SkinMenu s={s}>
          <I n="settings" />
        </SkinMenu>
        <button title="Help (F1)" aria-label="Help" onClick={() => actions.toggleHelp()}>
          <I n="lightbulb" />
        </button>
        <span class="ol-me">
          <I n="person" />
        </span>
      </div>
    </header>
  );
}

/** App rail, drawn from basic shapes. */
function Rail() {
  return (
    <aside class="ol-rail" aria-hidden="true">
      <span class="on">
        <svg viewBox="0 0 24 24">
          <path d="M3 10l9-6 9 6v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#0f5ea8" />
          <path d="M6 6h12v9H6z" fill="#e3f1fd" />
          <path d="M3 10l9 6 9-6v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#2b88d8" />
        </svg>
      </span>
      <span>
        <svg viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="17" rx="2.5" fill="#2b88d8" />
          <path d="M3 9V6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5V9z" fill="#0f5ea8" />
          <path d="M7 13h2m2 0h2m2 0h2M7 17h2m2 0h2" stroke="#fff" stroke-width="2" />
        </svg>
      </span>
      <span>
        <svg viewBox="0 0 24 24">
          <circle cx="16.5" cy="9" r="3" fill="#69afe5" />
          <path d="M13 19c0-3.4 1-5.5 3.5-5.5S21.5 15 21.5 19z" fill="#69afe5" />
          <circle cx="9" cy="8" r="3.7" fill="#0f6cbd" />
          <path d="M2.5 19.5c0-4 2.2-6.3 6.5-6.3s6.5 2.3 6.5 6.3z" fill="#0f6cbd" />
        </svg>
      </span>
      <span>
        <svg viewBox="0 0 24 24" fill="none" stroke-width="4.2">
          <path d="M3.5 12l5.5 5.5" stroke="#0f5ea8" />
          <path d="M7.5 18.5L20.5 5.5" stroke="#3a96dd" />
        </svg>
      </span>
      <span>
        <svg viewBox="0 0 24 24">
          <circle cx="10" cy="11" r="5.5" fill="#0f5ea8" />
          <circle cx="16.5" cy="13.5" r="4.5" fill="#3a96dd" />
          <rect x="2" y="11.5" width="18" height="6.5" rx="3.25" fill="#1b7fd0" />
        </svg>
      </span>
      <span>
        <I n="gridView" />
      </span>
    </aside>
  );
}

type Tone = 'green' | 'red' | 'blue' | 'purple' | 'amber';
const Tool = ({ n, tone, more, label, title, onClick }: { n: IconName; tone?: Tone; more?: boolean; label?: string; title: string; onClick?: () => void }) => (
  <button class={`ol-tool ${label ? 'wide' : ''}`} title={title} aria-label={title} onClick={onClick}>
    <I n={n} class={tone} />
    {label && <span>{label}</span>}
    {more && <I n="chevronDown" class="more" />}
  </button>
);
function Ribbon() {
  return (
    <div class="ol-ribbon">
      <div class="ol-new">
        <span>
          <I n="editSquare" /> New mail
        </span>
        <i />
        <I n="chevronDown" />
      </div>
      <Tool n="trash" title="Delete" more />
      <Tool n="archive" title="Archive" tone="green" />
      <Tool n="shield" title="Report" tone="red" more />
      <Tool n="sweep" title="Sweep" />
      <Tool n="driveMove" title="Move to" tone="blue" more />
      <i />
      <Tool n="reply" title="Reply" tone="purple" />
      <Tool n="replyAll" title="Reply all" tone="purple" />
      <Tool n="forward" title="Forward" tone="blue" more />
      <i />
      <Tool n="bolt" title="Quick steps" label="Quick steps" tone="amber" more />
      <i />
      <Tool n="drafts" title="Read / Unread" label="Read / Unread" />
      <Tool n="tag" title="Categorize" more />
      <Tool n="flag" title="Flag" tone="red" more />
      <Tool n="pin" title="Pin" tone="blue" />
      <Tool n="snooze" title="Snooze" more />
      <Tool n="sync" title="Sync (R)" onClick={() => actions.refresh()} />
      <i />
      <Tool n="undo" title="Back" onClick={() => actions.back()} />
      <Tool n="moreHoriz" title="More options" />
    </div>
  );
}

function Folders({ s, listId, unread }: { s: State; listId?: string; unread: number }) {
  const [inbox, ...lists] = s.boss ? [] : s.tabs.filter((t) => t.kind === 'list');
  const threads = s.boss ? [] : s.tabs.filter((t) => t.kind === 'thread');
  const row = (icon: IconName, name: string, opts: { tab?: Tab; on?: boolean; n?: number; sub?: boolean; open?: boolean } = {}) => (
    <button
      key={opts.tab?.id ?? name}
      class={`ol-folder ${opts.on ? 'on' : ''} ${opts.sub ? 'sub' : ''} ${opts.open ? 'open' : ''}`}
      title={name}
      onClick={() => opts.tab && actions.activateTab(opts.tab.id)}
    >
      <I n={icon} />
      <span>{name}</span>
      {!!opts.n && <small>{opts.n}</small>}
    </button>
  );
  const heading = (name: string) => (
    <div class="ol-heading">
      <I n="chevronDown" />
      <b>{name}</b>
    </div>
  );
  return (
    <nav class="ol-folders">
      {heading('Favorites')}
      {threads.length ? threads.map((tab) => row('folder', tab.title, { tab, open: tab.id === s.active })) : row('folder', 'Projects')}
      {row('send', 'Sent Items')}
      {heading('Folders')}
      {row('inbox', 'Inbox', { tab: inbox, on: s.boss || !inbox || inbox.id === listId, n: unread })}
      {lists.map((tab) => row('folder', tab.title, { tab, on: tab.id === listId, sub: true }))}
      {row('draft', 'Drafts')}
      {row('send', 'Sent Items')}
      {row('trash', 'Deleted Items')}
      {row('report', 'Junk Email')}
      {row('archive', 'Archive')}
      {row('folder', 'Conversation History')}
    </nav>
  );
}

/* ---------- Messages ---------- */

interface Mail {
  key: string;
  from: string;
  avatar?: string;
  count?: string;
  subject: string;
  snippet: string;
  iso?: string;
  time: string;
  unread?: boolean;
  hit?: boolean;
  media?: boolean;
  code?: string;
}
function mailsOf(s: State, model: SheetModel): Mail[] {
  return model.rows.flatMap((row) => {
    const p = row.post;
    if (!p) return [];
    const { subject, snippet } = subjectOf(p);
    const time = listTime(p.time) || p.timeLabel || '';
    return {
      key: row.key,
      from: p.author,
      avatar: p.avatar,
      count: count(p.counts.reply) ?? count(p.counts.comment),
      subject: (row.depth ? 'Re: ' : '') + (subject || (p.media.length ? 'Photos' : p.link?.title || '(No subject)')),
      snippet,
      iso: p.time,
      time,
      // Not opened yet and from today: an inbox where everything is unread looks wrong.
      unread: !s.threads[p.code] && /^\d+:/.test(time),
      hit: !!row.hit,
      media: !!p.media.length,
      code: p.code,
    };
  });
}
const bossTime = ({ daysAgo, hour, minute }: (typeof BOSS_MAIL)[number]) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};
const bossMails = (): Mail[] =>
  BOSS_MAIL.map((m) => {
    const iso = bossTime(m);
    return { key: m.subject, from: m.from, subject: m.subject, snippet: m.body.replace(/\s+/g, ' '), iso, time: listTime(iso), unread: m.unread };
  });

const TINTS = [['#d1ebdf', '#0c5e2b'], ['#cfe4fa', '#0c3b5e'], ['#f9e2d2', '#7a2e0e'], ['#e4d9f5', '#4b2a86'], ['#fbd9e3', '#7d1335'], ['#d3e9ea', '#0a4e53'], ['#f6e6b8', '#5c4400'], ['#e2e4e8', '#3b4048']];
function Face({ s, name, src }: { s: State; name: string; src?: string }) {
  const id = personKey(name);
  const [background, color] = TINTS[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TINTS.length];
  const words = name.match(/[\p{L}\d]+/gu) ?? ['?'];
  const initials = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
  return (
    <span class="ol-face">
      <Picture id={id} sources={s.boss ? [] : [s.settings.slackAvatars[id], src]} fallback={<span style={{ background, color }}>{initials}</span>} />
    </span>
  );
}

const Empty = ({ s }: { s: State }) => <EmptySheet s={s} n={5}>Không có thư nào. Bấm R để tải lại.</EmptySheet>;
const LoadMore = ({ s }: { s: State }) => (
  <button class="reader-load" disabled={s.loading} onClick={() => actions.loadMore()}>
    Tải thêm
  </button>
);

function MessageList({ s, model, mails, active, selected, onOpen }: { s: State; model: SheetModel; mails: Mail[]; active: boolean; selected: number; onOpen: (row: number) => void }) {
  const scroll = useSelScroll(s, active ? model : { ...model, pageable: false });
  useEffect(() => {
    if (active && !s.find) scroll.ref.current?.focus({ preventScroll: true });
  }, [active, s.boss]);
  const headings = dayHeadings(mails.map((m) => m.iso));
  return (
    <section class="ol-list">
      <header>
        <b>Focused</b>
        <span>Other</span>
        <I n="filterViews" />
        <I n="swap" />
      </header>
      <div class={`ol-scroller ${active ? 'scroller' : ''}`} tabIndex={active ? 0 : -1} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          {mails.map((m, i) => (
            <div key={m.key}>
              {headings[i] && (
                <div class="ol-day">
                  <I n="chevronDown" /> {headings[i]}
                </div>
              )}
              <div
                data-row={active ? i + 1 : undefined}
                class={`reading-item ol-mail ${m.unread ? 'unread' : ''} ${selected === i + 1 ? 'selected' : ''} ${m.hit ? 'found' : ''}`}
                onClick={() => onOpen(i + 1)}
              >
                <Face s={s} name={m.from} src={m.avatar} />
                <div class="ol-mail-main">
                  <div class="ol-from">
                    <span>{m.from}</span>
                    {m.count && <small>{m.count}</small>}
                    {m.media && <I n="attach" />}
                  </div>
                  <div class="ol-subject">
                    <span>{m.subject}</span>
                    <time>{m.time}</time>
                  </div>
                  <div class="ol-snippet">{m.snippet || '\u00a0'}</div>
                </div>
              </div>
            </div>
          ))}
          {!mails.length && <Empty s={s} />}
          {active && model.pageable && !s.boss && !!mails.length && <LoadMore s={s} />}
        </div>
      </div>
      {active && <Pager s={s} />}
    </section>
  );
}

const Replies = () => (
  <div class="ol-replies" aria-hidden="true">
    <span><I n="reply" class="purple" /> Reply</span>
    <span><I n="replyAll" class="purple" /> Reply all</span>
    <span><I n="forward" class="blue" /> Forward</span>
  </div>
);
function Message({
  s,
  from,
  avatar,
  to = 'You',
  time,
  children,
  last,
  ...card
}: { s: State; from: string; avatar?: string; to?: string; time?: string; children: ComponentChildren; last?: boolean; row?: number; class?: string; onClick?: () => void; onDblClick?: () => void }) {
  return (
    <article data-row={card.row} class={`ol-message ${card.class ?? ''}`} onClick={card.onClick} onDblClick={card.onDblClick}>
      <div class="ol-message-head">
        <Face s={s} name={from} src={avatar} />
        <div class="ol-people">
          <b>{from}</b>
          <span>To: {to}</span>
        </div>
        <div class="ol-message-side">
          <div aria-hidden="true">
            <I n="mood" />
            <I n="reply" class="purple" />
            <I n="replyAll" class="purple" />
            <I n="forward" class="blue" />
            <I n="moreHoriz" />
          </div>
          <time>{time}</time>
        </div>
      </div>
      <div class="ol-body">{children}</div>
      {last && <Replies />}
    </article>
  );
}
function PostMessage({ s, post, row, titled, to, ...rest }: { s: State; post: Post; row: number; titled: boolean; to?: string; last?: boolean; class?: string; onClick?: () => void; onDblClick?: () => void; anchor?: boolean }) {
  const likes = count(post.counts.like) ?? count(post.counts.score);
  return (
    <Message
      s={s}
      from={post.author}
      avatar={post.avatar}
      to={to}
      time={[post.ordinal, messageTime(post.time) || post.timeLabel].filter(Boolean).join('  ')}
      row={rest.anchor ? row : undefined}
      last={rest.last}
      class={rest.class}
      onClick={rest.onClick}
      onDblClick={rest.onDblClick}
    >
      <PostBody post={post} row={row} titled={titled} />
      {likes && <span class="ol-reaction">👍 {likes}</span>}
    </Message>
  );
}
const Subject = ({ children }: { children: ComponentChildren }) => (
  <div class="ol-title">
    <h2>{children}</h2>
    <I n="print" />
    <I n="openInNew" />
  </div>
);

/** The selected message before it is opened: what the list already holds of it. */
function Preview({ s, model, mail, row }: { s: State; model: SheetModel; mail?: Mail; row: number }) {
  const post = s.boss ? undefined : model.rows[row - 1]?.post;
  const boss = s.boss ? BOSS_MAIL[row - 1] : undefined;
  if (!mail || !(post || boss)) return <section class="ol-reading" />;
  return (
    <section class="ol-reading">
      <div class="ol-scroller" key={mail.key}>
        <div style={{ zoom: s.settings.zoom }}>
          <Subject>{mail.subject}</Subject>
          {post && <PostMessage s={s} post={post} row={row} titled last onDblClick={() => actions.openCurrent()} />}
          {boss && (
            <Message s={s} from={boss.from} time={messageTime(mail.iso)} last>
              <div class="post-body">
                <div class="post-text">{boss.body}</div>
              </div>
            </Message>
          )}
        </div>
      </div>
    </section>
  );
}

function Conversation({ s, model, title, opener }: { s: State; model: SheetModel; title: string; opener?: Post }) {
  const waiting = useWaiting(s, model.rows.length);
  const scroll = useSelScroll(s, model);
  const sel = currentSel();
  const to = recipients(model.rows);
  // Until the thread arrives, show what the list already holds of it.
  const first = model.rows[0]?.post ?? opener;
  return (
    <section class="ol-reading">
      <div class="ol-scroller scroller" tabIndex={0} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          <Subject>{(first && subjectOf(first).subject) || title}</Subject>
          {model.rows.map(
            (row, i) =>
              row.post && (
                <PostMessage
                  key={row.key}
                  s={s}
                  post={row.post}
                  row={i + 1}
                  anchor
                  titled={i === 0}
                  to={to[i]}
                  last={i === model.rows.length - 1}
                  class={`reading-item ${sel.r === i + 1 ? 'selected' : ''} ${row.hit ? 'found' : ''}`}
                  onClick={() => {
                    actions.select({ r: i + 1, c: textColumn() });
                    actions.focusGrid();
                  }}
                  onDblClick={() => actions.openCurrent()}
                />
              ),
          )}
          {!model.rows.length && opener && <PostMessage s={s} post={opener} row={1} titled />}
          {waiting && (
            <div class="ol-pending">
              <Skeleton n={opener ? 2 : 3} />
            </div>
          )}
          {!model.rows.length && !waiting && <p class="reading-empty">{opener ? 'Không tải được phần trả lời.' : 'Không có thư nào.'} Bấm R để tải lại.</p>}
          {model.pageable && !!model.rows.length && <LoadMore s={s} />}
        </div>
      </div>
      <Pager s={s} />
    </section>
  );
}

export function OutlookApp({ s, model }: { s: State; model: SheetModel }) {
  const [wide, setWide] = useState(true);
  const at = s.tabs.findIndex((t) => t.id === s.active);
  const tab = s.tabs[at];
  const reading = !s.boss && tab?.kind === 'thread';
  // An open conversation stays beside the list it came from.
  const list = s.tabs.slice(0, at + 1).filter((t) => t.kind === 'list').pop() ?? s.tabs.find((t) => t.kind === 'list');
  const listId = reading ? list?.id ?? '/' : s.active;
  const listModel = useMemo(
    () => (reading ? buildModel({ ...s, active: listId, find: undefined }) : model),
    [reading, listId, model, s.lists, s.tabs, s.settings.colTitles, s.settings.colWidths],
  );
  const mails = s.boss ? bossMails() : mailsOf(s, listModel);
  const selected = reading ? mails.findIndex((m) => m.code === tab.code) + 1 : Math.max(1, Math.min(currentSel().r, mails.length));
  const open = (row: number) => {
    if (reading) {
      if (row === selected) return;
      actions.activateTab(listId);
    }
    actions.select({ r: row, c: textColumn() });
    actions.openCurrent();
    actions.focusGrid();
  };
  return (
    <>
      <TopBar s={s} />
      <div class="ol-frame">
        <Rail />
        <div class="ol-app">
          <div class="ol-tabs">
            <button class="ol-burger" title="Navigation pane" aria-label="Navigation pane" onClick={() => setWide(!wide)}>
              <I n="menu" />
            </button>
            <ReadingMenus s={s} names={['Home', 'View', 'Help']} skinsIn={null} />
          </div>
          <Ribbon />
          <div class="ol-panes">
            {wide && <Folders s={s} listId={listId} unread={mails.filter((m) => m.unread).length} />}
            <main class={`ol-main ${reading ? 'reading' : ''}`}>
              {/* A thread opened straight from its address has no list to sit beside. */}
              {(!reading || !!mails.length) && (
                <MessageList key={s.boss ? '__boss' : listId} s={s} model={listModel} mails={mails} active={!reading} selected={selected} onOpen={open} />
              )}
              {reading ? <Conversation key={s.active} s={s} model={model} title={tab.title} opener={listModel.rows.find((r) => r.post?.code === tab.code)?.post} /> : <Preview s={s} model={model} mail={mails[selected - 1]} row={selected} />}
              {s.find && !s.boss && <FindBar s={s} />}
            </main>
          </div>
        </div>
      </div>
      {s.loading && !s.boss && <div class="ol-progress" />}
    </>
  );
}
