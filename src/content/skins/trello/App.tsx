import { useEffect, useState } from 'preact/hooks';
import type { Post } from '../../../shared/types';
import { columnsMark } from '../../../shared/marks';
import { actions } from '../../actions';
import type { SheetModel } from '../../sheet';
import type { State } from '../../store';
import { FindBar } from '../../ui/FindBar';
import { EmptySheet, Skeleton } from '../../ui/Loading';
import { Pager } from '../../ui/Pager';
import { PostBody } from '../../ui/PostBody';
import { SkinMenu, SkinTitle } from '../../ui/SkinControls';
import { useSelScroll } from '../../ui/useSelScroll';
import { I } from '../../ui/common';
import { Face, heading, itemsOf, likesOf, LoadMore, useReading, useThread, type Item } from '../reading';
import { ago, fullTime } from '../when';

function TopBar() {
  return (
    <header class="tr-top">
      <I n="apps" />
      <svg class="tr-mark" viewBox={columnsMark.viewBox} dangerouslySetInnerHTML={{ __html: columnsMark.body }} />
      <button class="tr-search" onClick={() => actions.openFind()}>
        <I n="search" /> Search
      </button>
      <span class="tr-create">Create</span>
      <I n="campaign" />
      <button title="Refresh" aria-label="Refresh" onClick={() => actions.refresh()}><I n="notifications" /></button>
      <button title="Help" aria-label="Help" onClick={() => actions.toggleHelp()}><I n="help" /></button>
      <span class="tr-me" />
    </header>
  );
}

const LISTS = ['To do', 'In progress', 'In review', 'Waiting', 'Done', 'Later'];
/** As many lists as fit side by side. */
const fitting = (inbox: boolean) => Math.max(1, Math.min(LISTS.length, Math.floor((innerWidth - 36 - (inbox ? INBOX : 0)) / 284)));
/** Width of the inbox with the gap after it. */
const INBOX = 284;
const roomy = () => innerWidth >= 900;
/** Kept while the page is open, also when another skin is used in between. */
let inboxOpen = true;
function useLayout() {
  const [, redraw] = useState(0);
  useEffect(() => {
    const fit = () => redraw((n) => n + 1);
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);
  const inbox = inboxOpen && roomy();
  const toggle = () => {
    inboxOpen = !inboxOpen;
    redraw((n) => n + 1);
  };
  return { inbox, toggle, columns: fitting(inbox) };
}

/** Made-up errands: the feed itself is on the board. */
const ERRANDS = ['Review the weekly report', 'Approve leave requests', 'Update the onboarding guide', 'Prepare slides for Monday', 'Reply to the vendor'];
function Inbox() {
  return (
    <aside class="tr-inbox">
      <h2>
        <I n="inbox" /> Inbox
      </h2>
      <p class="tr-add">Add a card</p>
      {ERRANDS.map((x) => (
        <p key={x}>{x}</p>
      ))}
      <i />
      <div>
        <span><I n="drafts" /></span>
        <span><I n="chat" /></span>
        <span><I n="groupAdd" /></span>
        <span><I n="call" /></span>
      </div>
    </aside>
  );
}
function Nav({ s, inbox, toggle }: { s: State; inbox: boolean; toggle: () => void }) {
  return (
    <nav class="tr-nav">
      <button class={inbox ? 'on' : ''} aria-pressed={inbox} onClick={toggle}>
        <I n="inbox" /> Inbox
      </button>
      <span>
        <I n="calendar" /> Planner
      </span>
      <span class="on">
        <I n="viewColumn" /> Board
      </span>
      <i />
      <SkinMenu s={s} above>
        <I n="kanban" /> Switch boards
      </SkinMenu>
    </nav>
  );
}
const LABELS: Record<string, string> = { screenshot: 'green', recording: 'purple', reference: 'blue', planning: 'blue', bug: 'red', enhancement: 'green', documentation: 'yellow', operations: 'purple', performance: 'red' };

type View = ReturnType<typeof useReading>;
/** Cards run across the lists, so that every list grows when more posts arrive. */
function Lists({ s, view, items, columns }: { s: State; view: View; items: Item[]; columns: number }) {
  return (
    <div class="tr-lists">
      {LISTS.slice(0, columns).map((name, c) => (
        <section class="tr-list" key={name}>
          <h2>
            {name} <span>{items.filter((_, i) => i % columns === c).length}</span> <I n="moreHoriz" />
          </h2>
          {items.map((it, i) =>
            i % columns !== c ? null : (
              <div
                key={it.key}
                data-row={i + 1}
                class={`reading-item tr-card ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.opened ? 'opened' : ''}`}
                onClick={() => view.open(i + 1)}
              >
                {!!it.tags.length && (
                  <p class="tr-labels">
                    {it.tags.map((t) => (
                      <i key={t} class={LABELS[t] ?? 'blue'} />
                    ))}
                  </p>
                )}
                <b>{it.title}</b>
                <p class="tr-badges">
                  {it.rest && <I n="notes" />}
                  {it.replies && (
                    <span>
                      <I n="chat" /> {it.replies}
                    </span>
                  )}
                  {it.tags.some((t) => t === 'screenshot' || t === 'recording') && <I n="attach" />}
                  <em>{it.author}</em>
                  <Face s={s} name={it.author} src={it.avatar} />
                </p>
              </div>
            ),
          )}
          <p class="tr-new">
            <I n="add" /> Add a card
          </p>
        </section>
      ))}
      <p class="tr-another">
        <I n="add" /> Add another list
      </p>
    </div>
  );
}

function BoardHead({ s, view }: { s: State; view: View }) {
  return (
    <div class="tr-head">
      <SkinTitle s={s} />
      <span class="tr-tool tr-view"><I n="viewColumn" /><I n="chevronDown" /></span>
      {view.lists.length > 1 &&
        view.lists.map((t) => (
          <button key={t.id} class={`tr-tab ${t.id === view.listId ? 'on' : ''}`} onClick={() => t.id !== s.active && actions.activateTab(t.id)}>
            {t.title}
          </button>
        ))}
      <i />
      <button class="tr-tool" title="Filter" aria-label="Filter" onClick={() => actions.openFind()}><I n="filterViews" /></button>
      <span class="tr-tool"><I n="star" /></span>
      <span class="tr-tool"><I n="group" /></span>
      <span class="tr-share">
        <I n="personAdd" /> Share
      </span>
      <SkinMenu s={s}>
        <I n="moreHoriz" />
      </SkinMenu>
    </div>
  );
}

function Board({ s, model, view, items, columns }: { s: State; model: SheetModel; view: View; items: Item[]; columns: number }) {
  const scroll = useSelScroll(s, model);
  return (
    <div class="tr-scroll scroller" tabIndex={0} {...scroll}>
      <div style={{ zoom: s.settings.zoom }}>
        {items.length ? (
          <Lists s={s} view={view} items={items} columns={columns} />
        ) : (
          <div class="tr-list tr-empty">
            <EmptySheet s={s} n={4}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>
          </div>
        )}
        <LoadMore s={s} model={model} />
        <Pager s={s} />
      </div>
    </div>
  );
}

function Card({ s, model, title, list, opener }: { s: State; model: SheetModel; title: string; list: string; opener?: Post }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const [first, ...replies] = entries;
  const close = () => actions.back();
  return (
    <div class="tr-shade" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <section class="tr-open">
        <header>
          <span class="tr-in">
            {list} <I n="chevronDown" />
          </span>
          <i />
          <I n="image" />
          <I n="moreHoriz" />
          <button title="Close" aria-label="Close" onClick={close}><I n="close" /></button>
        </header>
        <div class="tr-panes">
          <div class="tr-left">
            <div style={{ zoom: s.settings.zoom }}>
              <h1>
                <i /> {first ? heading(first.post) : title}
              </h1>
              <p class="tr-buttons">
                <span>
                  <I n="add" /> Add
                </span>
                <span>
                  <I n="tag" /> Labels
                </span>
                <span>
                  <I n="clockIcon" /> Dates
                </span>
                <span>
                  <I n="checklist" /> Checklist
                </span>
              </p>
              {first && (
                <>
                  <h3>
                    <I n="person" /> Members
                  </h3>
                  <p class="tr-member">
                    <Face s={s} name={first.post.author} src={first.post.avatar} /> {first.post.author}
                    <time title={fullTime(first.post.time)}>{ago(first.post.time, 'on ') || first.post.timeLabel}</time>
                    {likesOf(first.post) && <span class="tr-react">👍 {likesOf(first.post)}</span>}
                  </p>
                  <h3>
                    <I n="notes" /> Description
                  </h3>
                  <section key={first.key} {...first.attrs} class={`tr-body ${first.attrs.class}`}>
                    <PostBody post={first.post} row={first.row} titled />
                  </section>
                </>
              )}
            </div>
          </div>
          <div class="tr-right scroller" tabIndex={0} {...scroll}>
            <div style={{ zoom: s.settings.zoom }}>
              <h3>
                <I n="chat" /> Comments and activity
              </h3>
              <p class="tr-write">Write a comment…</p>
              {replies.map(({ key, post, row, depth, parent, attrs }) => (
                <article key={key} {...attrs} class={`tr-comment ${attrs.class}`} style={{ marginLeft: Math.min(Math.max(0, depth - 1), 2) * 20 }}>
                  <Face s={s} name={post.author} src={post.avatar} />
                  <div>
                    <p>
                      <b>{post.author}</b> <time title={fullTime(post.time)}>{ago(post.time, 'on ') || post.timeLabel}</time> {post.ordinal}
                    </p>
                    <div class="tr-bubble">
                      {parent && <span class="tr-mention">@{parent.author}</span>}
                      <PostBody post={post} row={row} />
                    </div>
                    {likesOf(post) && <span class="tr-react">👍 {likesOf(post)}</span>}
                  </div>
                </article>
              ))}
              {waiting && <Skeleton n={3} />}
              {note && <p class="reading-empty">{note}</p>}
              <LoadMore s={s} model={model} />
              <Pager s={s} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function TrelloApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  const items = itemsOf(s, view.listModel);
  const { inbox, toggle, columns } = useLayout();
  return (
    <>
      <TopBar />
      <div class="tr-main">
      {inbox && <Inbox />}
      <div class="tr-board">
        <BoardHead s={s} view={view} />
        {view.reading ? (
          // The board stays behind the open card.
          <div class="tr-scroll" inert>
            <Lists s={s} view={view} items={items.slice(0, 60)} columns={columns} />
          </div>
        ) : (
          <Board key={s.boss ? '__boss' : s.active} s={s} model={model} view={view} items={items} columns={columns} />
        )}
      </div>
        <Nav s={s} inbox={inbox} toggle={toggle} />
        {view.reading && <Card key={s.active} s={s} model={model} title={view.tab.title} list={LISTS[Math.max(0, view.selected - 1) % columns]} opener={view.opener} />}
        {s.find && !s.boss && <FindBar s={s} />}
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
