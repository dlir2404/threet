import type { ComponentChildren } from 'preact';
import type { Post } from '../../../shared/types';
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
import type { IconName } from '../../ui/icons';
import { Face, heading, itemsOf, likesOf, LoadMore, numberOf, repliesOf, useReading, useThread } from '../reading';
import { ago, fullTime, shortDate } from '../when';

const STATUSES = ['In progress', 'Not started', 'In progress', 'Done'];
const statusOf = (no: number) => STATUSES[no % STATUSES.length];
const Status = ({ no }: { no: number }) => (
  <span class={`nt-status ${statusOf(no).split(' ')[1] ?? 'done'}`}>
    <i />
    {statusOf(no)}
  </span>
);

type View = ReturnType<typeof useReading>;
function Side({ s, view }: { s: State; view: View }) {
  const item = (icon: IconName, name: string, go?: () => void, on = false) => (
    <button key={name} class={`nt-nav ${on ? 'on' : ''}`} onClick={go}>
      <I n={icon} /> <span>{name}</span>
    </button>
  );
  const hub = s.settings.skinTitles.notion;
  return (
    <aside class="nt-side">
      <div class="nt-space">
        <i>{(hub.trim()[0] || 'P').toUpperCase()}</i>
        <b>{hub}</b>
        <I n="chevronDown" />
        <span><I n="editSquare" /></span>
      </div>
      {item('search', 'Search', () => actions.openFind())}
      {item('home', 'Home')}
      {item('calendar', 'Meetings')}
      {item('inbox', 'Inbox', () => actions.refresh())}
      <h3>Private</h3>
      {view.lists.length ? view.lists.map((t) => item('doc', view.lists.length > 1 ? t.title : hub, () => t.id !== s.active && actions.activateTab(t.id), t.id === view.listId)) : item('doc', hub, undefined, true)}
      {item('doc', 'Meeting notes')}
      {item('checklist', 'Weekly to-do list')}
      {item('doc', 'Reading list')}
      <h3>Shared</h3>
      {item('doc', 'Team guidelines')}
      {item('calendar', 'Release calendar')}
      <hr />
      <SkinMenu s={s}>
        <span class="nt-nav">
          <I n="settings" /> <span>Settings</span>
        </span>
      </SkinMenu>
      {item('trash', 'Trash')}
      {item('help', 'Help', () => actions.toggleHelp())}
    </aside>
  );
}

function TopBar({ s, page, iso, toList }: { s: State; page?: string; iso?: string; toList: () => void }) {
  return (
    <header class="nt-top">
      <button class="nt-back" title="Back" aria-label="Back" onClick={() => actions.back()}><I n="arrowBack" /></button>
      <button class="nt-crumb" onClick={toList}>
        <I n="doc" /> <span>{s.settings.skinTitles.notion}</span>
      </button>
      {page && (
        <>
          <em>/</em>
          <span class="nt-crumb">
            <I n="article" /> <span>{page}</span>
          </span>
        </>
      )}
      <i />
      <small>Edited {ago(iso) || 'just now'}</small>
      <span class="nt-share">Share</span>
      <span class="nt-icon"><I n="chat" /></span>
      <span class="nt-icon"><I n="star" /></span>
      <SkinMenu s={s}>
        <I n="moreHoriz" />
      </SkinMenu>
    </header>
  );
}

function Database({ s, model, view }: { s: State; model: SheetModel; view: View }) {
  const scroll = useSelScroll(s, model);
  const items = itemsOf(s, model);
  return (
    <>
      <TopBar s={s} iso={items[0]?.iso} toList={view.toList} />
      <div class="nt-scroll scroller" tabIndex={0} {...scroll}>
        <div class="nt-page wide" style={{ zoom: s.settings.zoom }}>
          <span class="nt-emoji">📌</span>
          <div class="nt-title">
            <SkinTitle s={s} />
          </div>
          <div class="nt-views">
            <span class="on">
              <I n="tableView" /> All items
            </span>
            <span>
              <I n="board" /> Board
            </span>
            <span>
              <I n="calendar" /> Calendar
            </span>
            <i />
            <button title="Filter" aria-label="Filter" onClick={() => actions.openFind()}><I n="filterViews" /></button>
            <button title="Refresh" aria-label="Refresh" onClick={() => actions.refresh()}><I n="bolt" /></button>
            <button title="Search" aria-label="Search" onClick={() => actions.openFind()}><I n="search" /></button>
            <b>
              New <I n="chevronDown" />
            </b>
          </div>
          <div class="nt-table">
            <div class="nt-tr nt-th">
              <span><small>Aa</small> Name</span>
              <span><I n="person" /> Owner</span>
              <span><I n="circleDown" /> Status</span>
              <span><I n="clockIcon" /> Created</span>
              <span><I n="numbers" /> Notes</span>
            </div>
            {items.map((it, i) => (
              <div
                key={it.key}
                data-row={i + 1}
                class={`reading-item nt-tr ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.opened ? 'opened' : ''}`}
                onClick={() => view.open(i + 1)}
              >
                <span class="nt-name">
                  <I n="article" />
                  <b>{it.title}</b>
                </span>
                <span>
                  <Face s={s} name={it.author} src={it.avatar} /> <em>{it.author}</em>
                </span>
                <span>
                  <Status no={it.no} />
                </span>
                <span>{shortDate(it.iso) || it.timeLabel}</span>
                <span>{it.replies}</span>
              </div>
            ))}
            {!items.length && <EmptySheet s={s} n={5}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
          </div>
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </div>
      </div>
    </>
  );
}

const Property = ({ icon, name, children }: { icon: IconName; name: string; children: ComponentChildren }) => (
  <div class="nt-property">
    <span>
      <I n={icon} /> {name}
    </span>
    <div>{children}</div>
  </div>
);

function Page({ s, model, title, no, opener, toList }: { s: State; model: SheetModel; title: string; no: number; opener?: Post; toList: () => void }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const [first, ...replies] = entries;
  const name = first ? heading(first.post) : title;
  return (
    <>
      <TopBar s={s} page={name} iso={entries[entries.length - 1]?.post.time} toList={toList} />
      <div class="nt-scroll scroller" tabIndex={0} {...scroll}>
        <div class="nt-page" style={{ zoom: s.settings.zoom }}>
          <h1 class={name.length > 80 ? 'long' : ''}>{name}</h1>
          {first && (
            <>
              <Property icon="person" name="Owner">
                <Face s={s} name={first.post.author} src={first.post.avatar} /> {first.post.author}
              </Property>
              <Property icon="circleDown" name="Status">
                <Status no={no} />
              </Property>
              <Property icon="clockIcon" name="Created">
                {fullTime(first.post.time) || first.post.timeLabel}
              </Property>
              <Property icon="numbers" name="Notes">
                {repliesOf(first.post) ?? <s>Empty</s>}
              </Property>
              {likesOf(first.post) && (
                <Property icon="star" name="Votes">
                  {likesOf(first.post)}
                </Property>
              )}
              <hr />
              <section key={first.key} {...first.attrs} class={`nt-body ${first.attrs.class}`}>
                <PostBody post={first.post} row={first.row} titled />
              </section>
              <h2>Comments</h2>
            </>
          )}
          {replies.map(({ key, post, row, depth, parent, attrs }) => {
            const likes = likesOf(post);
            const level = Math.min(depth - 1, 4);
            return (
              <article key={key} {...attrs} class={`nt-comment ${level > 0 ? 'nested' : ''} ${attrs.class}`} style={{ marginLeft: Math.max(0, level) * 34 }}>
                <Face s={s} name={post.author} src={post.avatar} />
                <div>
                  <p>
                    <b>{post.author}</b> <time title={fullTime(post.time)}>{ago(post.time) || post.timeLabel}</time> {post.ordinal}
                  </p>
                  {parent && depth > 5 && <span class="nt-mention">@{parent.author} </span>}
                  <PostBody post={post} row={row} />
                  {likes && <span class="nt-react">👍 {likes}</span>}
                </div>
              </article>
            );
          })}
          {waiting && <Skeleton n={3} />}
          {note && <p class="reading-empty">{note}</p>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
          {!waiting && (
            <div class="nt-add">
              <span class="nt-me" /> Add a comment…
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function NotionApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  return (
    <>
      <div class="nt-frame">
        <Side s={s} view={view} />
        <main class="nt-main">
          {view.reading ? <Page key={s.active} s={s} model={model} title={view.tab.title} no={numberOf(view.tab.code ?? '')} opener={view.opener} toList={view.toList} /> : <Database key={s.boss ? '__boss' : s.active} s={s} model={model} view={view} />}
          {s.find && !s.boss && <FindBar s={s} />}
        </main>
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
