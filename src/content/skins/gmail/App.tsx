import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { Post } from '../../../shared/types';
import { actions, currentSel } from '../../actions';
import { textColumn, type SheetModel, type SheetRow } from '../../sheet';
import type { State, Tab } from '../../store';
import { FindBar } from '../../ui/FindBar';
import { EmptySheet } from '../../ui/Loading';
import { Pager } from '../../ui/Pager';
import { PostBody } from '../../ui/PostBody';
import { SkinMenu } from '../../ui/SkinControls';
import { I } from '../../ui/common';
import type { IconName } from '../../ui/icons';
import { useSelScroll } from '../../ui/useSelScroll';
import { personKey, Picture } from '../slack/avatars';
import { BOSS_MAIL } from './boss';
import { CalendarMark, ContactsMark, MailMark, NotesMark, TasksMark } from './marks';
import { listDate, messageDate, recipients, subjectOf } from './mail';

const count = (v?: string) => (v && v !== '0' ? v : undefined);
const pick = (row: number) => actions.select({ r: row, c: textColumn() });

function Round({ n, title, onClick, small }: { n: IconName; title: string; onClick?: () => void; small?: boolean }) {
  return (
    <button class={`gm-round ${small ? 'small' : ''}`} title={title} aria-label={title} onClick={onClick}>
      <I n={n} />
    </button>
  );
}
const Caret = () => <i class="gm-caret" />;

function TopBar({ s, onMenu }: { s: State; onMenu: () => void }) {
  return (
    <header class="gm-top">
      <Round n="menu" title="Trình đơn chính" onClick={onMenu} />
      <div class="gm-brand">
        <MailMark />
        <span>Gmail</span>
      </div>
      <button class="gm-search" onClick={() => actions.openFind()}>
        <I n="search" />
        <span>{(!s.boss && s.find?.query) || 'Tìm kiếm trong thư'}</span>
        <I n="tune" />
      </button>
      <div class="gm-top-actions">
        <Round n="help" title="Hỗ trợ" onClick={() => actions.toggleHelp()} />
        <SkinMenu s={s}>
          <I n="settings" />
        </SkinMenu>
        <Round n="apps" title="Các ứng dụng" />
        <span class="gm-me">
          <I n="person" />
        </span>
      </div>
    </header>
  );
}

const FOLDERS: [IconName, string][] = [
  ['star', 'Có gắn dấu sao'],
  ['snooze', 'Đã tạm ẩn'],
  ['send', 'Đã gửi'],
  ['draft', 'Thư nháp'],
  ['shoppingBag', 'Giao dịch mua'],
  ['chevronDown', 'Hiện thêm'],
];
const LABEL_COLORS = ['#a2dcc1', '#1e53b8', '#f2b2a8', '#b694e8', '#fbd75b', '#7a7f85'];

function Sidebar({ s, folder, unread, mini }: { s: State; folder?: string; unread: number; mini: boolean }) {
  // Lists only: a label for every conversation ever opened would fill the column.
  const [inbox, ...rest] = s.boss ? [] : s.tabs.filter((t) => t.kind === 'list');
  const inInbox = s.boss || !inbox || folder === inbox.id;
  const labels: { title: string; tab?: Tab }[] = rest.length ? rest.map((tab) => ({ title: tab.title, tab })) : [{ title: 'Dự án' }, { title: 'Báo cáo' }];
  return (
    <nav class={`gm-side ${mini ? 'mini' : ''}`}>
      <button class="gm-compose">
        <I n="edit" />
        <span>Soạn thư</span>
      </button>
      <button class={`gm-folder strong ${inInbox ? 'on' : ''}`} onClick={() => inbox && actions.activateTab(inbox.id)}>
        <I n={inInbox ? 'inboxFill' : 'inbox'} />
        <span>{s.settings.skinTitles.gmail}</span>
        {!!unread && <small>{unread}</small>}
      </button>
      {FOLDERS.map(([icon, name]) => (
        <button class="gm-folder" key={name}>
          <I n={icon} />
          <span>{name}</span>
        </button>
      ))}
      <div class="gm-labels">
        <span>Nhãn</span>
        <Round n="add" title="Tạo nhãn mới" small />
      </div>
      {labels.map(({ title, tab }, i) => (
        <button
          key={tab?.id ?? title}
          class={`gm-folder gm-label ${tab && tab.id === folder ? 'on' : ''}`}
          style={{ '--label': LABEL_COLORS[i % LABEL_COLORS.length] }}
          title={title}
          onClick={() => tab && actions.activateTab(tab.id)}
        >
          <I n="label" />
          <span>{title}</span>
        </button>
      ))}
    </nav>
  );
}

function Position({ s, children }: { s: State; children: ComponentChildren }) {
  if (!s.boss && s.pager[s.active]) return <Pager s={s} />;
  return (
    <div class="gm-position">
      <span>{children}</span>
      <Round n="chevronLeft" title="Mới hơn" small />
      <Round n="chevronRight" title="Cũ hơn" small onClick={() => !s.boss && actions.loadMore()} />
    </div>
  );
}

interface Mail {
  key: string;
  from: string;
  count?: string | number;
  subject: string;
  snippet: string;
  date: string;
  unread?: boolean;
  hit?: boolean;
  post?: Post;
}
function mailOf(s: State, row: SheetRow): Mail[] {
  if (!row.post) return [];
  const p = row.post;
  const { subject, snippet } = subjectOf(p);
  const date = listDate(p.time) || p.timeLabel || '';
  return [
    {
      key: row.key,
      from: p.author,
      count: count(p.counts.reply) ?? count(p.counts.comment),
      subject: (row.depth ? 'Re: ' : '') + (subject || (p.media.length ? 'Ảnh đính kèm' : p.link?.title || '(không có chủ đề)')),
      snippet,
      date,
      // Not opened yet and from today: an inbox where everything is bold looks wrong.
      unread: !s.threads[p.code] && date.includes(':'),
      hit: !!row.hit,
      post: p,
    },
  ];
}

function bossMails(): Mail[] {
  return BOSS_MAIL.map(({ daysAgo, time, ...m }) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return { ...m, key: m.subject, date: daysAgo ? listDate(d.toISOString()) : time };
  });
}

const HOVER: [IconName, string][] = [
  ['archive', 'Lưu trữ'],
  ['trash', 'Xoá'],
  ['markUnread', 'Đánh dấu là chưa đọc'],
  ['snooze', 'Tạm ẩn'],
];

function Inbox({ s, model, mails, scroll }: { s: State; model: SheetModel; mails: Mail[]; scroll: ReturnType<typeof useSelScroll> }) {
  const sel = currentSel();
  return (
    <>
      <div class="gm-bar">
        <span class="gm-check-all">
          <I n="checkbox" />
          <Caret />
        </span>
        <Round n="refresh" title="Làm mới" small onClick={() => actions.refresh()} />
        <Round n="moreVert" title="Thao tác khác" small />
        <Position s={s}>{mails.length ? `1–${mails.length} trong số nhiều` : ''}</Position>
      </div>
      <div class="scroller gm-scroller" tabIndex={0} {...scroll}>
        <div class="gm-categories" aria-hidden="true">
          <span class="on"><I n="inboxFill" /> Chính</span>
          <span><I n="tag" /> Quảng cáo</span>
          <span><I n="group" /> Mạng xã hội</span>
          <span><I n="info" /> Nội dung cập nhật</span>
        </div>
        <div style={{ zoom: s.settings.zoom }}>
          {mails.map((m, i) => (
            <div
              key={m.key}
              data-row={i + 1}
              class={`reading-item gm-row ${m.unread ? 'unread' : ''} ${sel.r === i + 1 ? 'selected' : ''} ${m.hit ? 'found' : ''}`}
              onClick={() => {
                pick(i + 1);
                actions.openCurrent();
                actions.focusGrid();
              }}
            >
              <I n="checkbox" />
              <I n="star" />
              <span class="gm-from">
                <b>{m.from}</b>
                {m.count && <small>{m.count}</small>}
              </span>
              <span class="gm-line">
                <b>{m.subject}</b>
                {m.snippet && <span> - {m.snippet}</span>}
              </span>
              {!!m.post?.media.length && (
                <button
                  class="gm-clip"
                  title="Tệp đính kèm"
                  onClick={(e) => {
                    e.stopPropagation();
                    pick(i + 1);
                    actions.openMedia(m.post!.media, 0, m.post!.code);
                  }}
                >
                  <I n="attach" />
                </button>
              )}
              <time>{m.date}</time>
              <span class="gm-hover" aria-hidden="true">
                {HOVER.map(([n]) => (
                  <I n={n} key={n} />
                ))}
              </span>
            </div>
          ))}
        </div>
        {!mails.length && <EmptySheet s={s} n={4}>Không có thư nào. Bấm R để tải lại.</EmptySheet>}
        {model.pageable && !s.boss && !!mails.length && <LoadMore s={s} />}
      </div>
    </>
  );
}

function LoadMore({ s }: { s: State }) {
  return (
    <button class="reader-load" disabled={s.loading} onClick={() => actions.loadMore()}>
      Tải thêm
    </button>
  );
}

/** Colour of a letter avatar: fixed for a person. */
const COLORS = ['#00897b', '#5c6bc0', '#ef6c00', '#7b1fa2', '#0277bd', '#558b2f', '#c2185b', '#6d4c41'];
function Face({ s, post }: { s: State; post: Post }) {
  const id = personKey(post.author);
  const color = COLORS[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];
  const letter = (post.author.match(/[\p{L}\d]/u)?.[0] ?? '?').toUpperCase();
  return (
    <span class="gm-face">
      <Picture id={id} sources={[s.settings.slackAvatars[id], post.avatar]} fallback={<span style={{ background: color }}>{letter}</span>} />
    </span>
  );
}

function Conversation({ s, model, title, folder, scroll }: { s: State; model: SheetModel; title: string; folder: string; scroll: ReturnType<typeof useSelScroll> }) {
  const sel = currentSel();
  const to = recipients(model.rows);
  const first = model.rows[0]?.post;
  return (
    <>
      <div class="gm-bar">
        <Round n="arrowBack" title="Quay lại" small onClick={() => actions.back()} />
        <span class="gm-bar-group">
          <Round n="archive" title="Lưu trữ" small />
          <Round n="report" title="Báo cáo thư rác" small />
          <Round n="trash" title="Xoá" small />
        </span>
        <span class="gm-bar-group">
          <Round n="markUnread" title="Đánh dấu là chưa đọc" small />
          <Round n="moveTo" title="Di chuyển tới" small />
          <Round n="moreVert" title="Thao tác khác" small />
        </span>
        <Position s={s}>{model.rows.length ? `${Math.min(sel.r, model.rows.length)} trong tổng số ${model.rows.length}` : ''}</Position>
      </div>
      <div class="scroller gm-scroller" tabIndex={0} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          <div class="gm-subject">
            <h2>
              {(first && subjectOf(first).subject) || title}
              <small>
                {folder} <I n="close" />
              </small>
            </h2>
            <I n="unfoldLess" />
            <I n="print" />
            <I n="openInNew" />
          </div>
          {model.rows.map(
            (row, i) =>
              row.post && (
                <article
                  key={row.key}
                  data-row={i + 1}
                  class={`reading-item gm-message ${sel.r === i + 1 ? 'selected' : ''} ${row.hit ? 'found' : ''}`}
                  onClick={() => {
                    pick(i + 1);
                    actions.focusGrid();
                  }}
                  onDblClick={() => actions.openCurrent()}
                >
                  <Face s={s} post={row.post} />
                  <div class="gm-message-main">
                    <div class="gm-message-head">
                      <b>{row.post.author}</b>
                      <time>{messageDate(row.post.time) || row.post.timeLabel}</time>
                      <I n="star" />
                      <I n="mood" />
                      <I n="reply" />
                      <I n="moreVert" />
                    </div>
                    <div class="gm-to">
                      đến {to[i] ?? 'tôi'} <Caret />
                      {row.post.ordinal && <span>{row.post.ordinal}</span>}
                    </div>
                    <PostBody post={row.post} row={i + 1} titled={i === 0} />
                    {(count(row.post.counts.like) ?? count(row.post.counts.score)) && (
                      <span class="gm-reaction">👍 {count(row.post.counts.like) ?? row.post.counts.score}</span>
                    )}
                  </div>
                </article>
              ),
          )}
          {!model.rows.length && <EmptySheet s={s} n={4}>Không có thư nào. Bấm R để tải lại.</EmptySheet>}
          {model.pageable && !!model.rows.length && <LoadMore s={s} />}
        </div>
      </div>
      <div class="gm-reply" aria-hidden="true">
        <span><I n="reply" /> Trả lời</span>
        <span><I n="replyAll" /> Trả lời tất cả</span>
        <span><I n="forward" /> Chuyển tiếp</span>
        <span class="round"><I n="mood" /></span>
      </div>
    </>
  );
}

export function GmailApp({ s, model }: { s: State; model: SheetModel }) {
  const [mini, setMini] = useState(false);
  const scroll = useSelScroll(s, model);
  // The pane below is remounted per list and conversation; keep keyboard focus in it.
  useEffect(() => {
    if (!s.find) scroll.ref.current?.focus({ preventScroll: true });
  }, [s.active, s.boss]);
  const at = s.tabs.findIndex((t) => t.id === s.active);
  const tab = s.tabs[at];
  // An open conversation keeps the list it came from highlighted.
  const folder = s.tabs.slice(0, at + 1).filter((t) => t.kind === 'list').pop() ?? s.tabs.find((t) => t.kind === 'list');
  const reading = !s.boss && tab?.kind === 'thread';
  const mails: Mail[] = s.boss ? bossMails() : reading ? [] : model.rows.flatMap((r) => mailOf(s, r));
  return (
    <>
      <TopBar s={s} onMenu={() => setMini(!mini)} />
      <div class="gm-body">
        <Sidebar s={s} folder={folder?.id} unread={mails.filter((m) => m.unread).length} mini={mini} />
        <main class="gm-main reading-wrap">
          {/* Separate scrollers, so that a list never inherits the scroll position of a conversation. */}
          <div class="gm-pane" key={s.boss ? '__boss' : s.active}>
            {reading ? (
              <Conversation
                s={s}
                model={model}
                title={tab.title}
                folder={!folder || folder.id === s.tabs[0]?.id ? s.settings.skinTitles.gmail : folder.title}
                scroll={scroll}
              />
            ) : (
              <Inbox s={s} model={model} mails={mails} scroll={scroll} />
            )}
          </div>
          {s.find && !s.boss && <FindBar s={s} />}
        </main>
        <aside class="gm-apps" aria-hidden="true">
          <span><CalendarMark /></span>
          <span><NotesMark /></span>
          <span><TasksMark /></span>
          <span><ContactsMark /></span>
          <i />
          <span><I n="add" /></span>
          <span class="end"><I n="chevronRight" /></span>
        </aside>
      </div>
      {s.loading && !s.boss && !s.toast && <div class="gm-loading">Đang tải…</div>}
    </>
  );
}
