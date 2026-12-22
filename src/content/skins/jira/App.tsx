import type { ComponentChildren } from 'preact';
import type { Post } from '../../../shared/types';
import { ticketMark } from '../../../shared/marks';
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
import { Face, heading, itemsOf, likesOf, LoadMore, numberOf, peopleOf, useReading, useThread, type Item } from '../reading';
import { ago, fullTime, shortDate } from '../when';

const TYPES = [
  { name: 'Task', color: '#1868db', path: 'M4.5 8.3l2.3 2.3 4.7-5' },
  { name: 'Story', color: '#6a9a23', path: 'M5.5 4.5h5v7L8 9.3l-2.5 2.2z' },
  { name: 'Bug', color: '#c9372c', path: 'M8 5.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z' },
];
const STATUSES = ['In progress', 'To do', 'In review', 'To do', 'Done'];
const typeOf = (no: number) => TYPES[no % TYPES.length];
const statusOf = (no: number) => STATUSES[no % STATUSES.length];
/** "TP-1234", from the words of the space name. */
const keyOf = (s: State, no: number) => {
  const words = s.settings.skinTitles.jira.match(/[\p{L}\d]+/gu) ?? ['Work'];
  return `${(words.length > 1 ? words.slice(0, 3).map((w) => w[0]).join('') : words[0].slice(0, 3)).toUpperCase()}-${no}`;
};

function Type({ no }: { no: number }) {
  const t = typeOf(no);
  return (
    <svg class="ji-type" viewBox="0 0 16 16" aria-label={t.name}>
      <rect width="16" height="16" rx="3" fill={t.color} />
      <path d={t.path} fill={t.name === 'Task' ? 'none' : '#fff'} stroke="#fff" stroke-width={t.name === 'Task' ? 1.8 : 0} stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
const Status = ({ no }: { no: number }) => <span class={`ji-status ${statusOf(no).split(' ')[1] ?? 'done'}`}>{statusOf(no)}</span>;
function Priority({ no }: { no: number }) {
  const high = no % 4 === 0;
  return (
    <span class="ji-priority">
      <svg viewBox="0 0 16 16">
        <path d={high ? 'M3 9.5 8 5l5 4.5' : 'M3 6h10M3 10h10'} fill="none" stroke={high ? '#c9372c' : '#e06c00'} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      {high ? 'High' : 'Medium'}
    </span>
  );
}

function TopBar({ s }: { s: State }) {
  return (
    <header class="ji-top">
      <span class="ji-icon"><I n="dockLeft" /></span>
      <span class="ji-icon"><I n="apps" /></span>
      <svg class="ji-mark" viewBox={ticketMark.viewBox} dangerouslySetInnerHTML={{ __html: ticketMark.body }} />
      <b>Jira</b>
      <div>
        <button class="ji-search" onClick={() => actions.openFind()}>
          <I n="search" /> Search
        </button>
        <span class="ji-create">
          <I n="add" /> Create
        </span>
      </div>
      <button class="ji-icon" title="Refresh" aria-label="Refresh" onClick={() => actions.refresh()}><I n="notifications" /></button>
      <button class="ji-icon" title="Help" aria-label="Help" onClick={() => actions.toggleHelp()}><I n="help" /></button>
      <SkinMenu s={s}>
        <span class="ji-icon"><I n="settings" /></span>
      </SkinMenu>
      <span class="ji-me" />
    </header>
  );
}

type View = ReturnType<typeof useReading>;
function Side({ s, view }: { s: State; view: View }) {
  const item = (icon: IconName, name: string) => (
    <button key={name} class="ji-nav">
      <I n={icon} /> <span>{name}</span>
    </button>
  );
  return (
    <aside class="ji-side">
      {item('person', 'For you')}
      {item('clockIcon', 'Recent')}
      {item('star', 'Starred')}
      {item('apps', 'Apps')}
      <h3>Spaces</h3>
      <button class={`ji-nav ${view.lists.length > 1 ? '' : 'on'}`} onClick={view.toList}>
        <i class="ji-space" /> <span>{s.settings.skinTitles.jira}</span>
      </button>
      {view.lists.length > 1 &&
        view.lists.map((t) => (
          <button key={t.id} class={`ji-nav sub ${t.id === view.listId ? 'on' : ''}`} onClick={() => t.id !== s.active && actions.activateTab(t.id)}>
            <I n="board" /> <span>{t.title}</span>
          </button>
        ))}
      <hr />
      {item('filterViews', 'Filters')}
      {item('gridView', 'Dashboards')}
      {item('group', 'Teams')}
    </aside>
  );
}

function List({ s, model, view }: { s: State; model: SheetModel; view: View }) {
  const scroll = useSelScroll(s, model);
  const items = itemsOf(s, model);
  const faces = [...new Map(items.map((i) => [i.author, i])).values()].slice(0, 4);
  return (
    <main class="ji-main">
      <div class="ji-head">
        <p>Spaces</p>
        <div class="ji-name">
          <i class="ji-space" />
          <SkinTitle s={s} />
          <span class="ji-icon"><I n="moreHoriz" /></span>
        </div>
        <nav>
          {['Summary', 'Timeline', 'Board', 'Calendar', 'List', 'Forms', 'Goals', 'All work', 'Reports'].map((n) => (
            <span key={n} class={n === 'List' ? 'on' : ''}>
              {n}
            </span>
          ))}
        </nav>
      </div>
      <div class="ji-tools">
        <button class="ji-find" onClick={() => actions.openFind()}>
          <I n="search" /> {(!s.boss && s.find?.query) || 'Search list'}
        </button>
        <div class="ji-stack">
          {faces.map((i) => (
            <Face key={i.author} s={s} name={i.author} src={i.avatar} />
          ))}
        </div>
        <span class="ji-button">
          <I n="filterViews" /> Filter
        </span>
        <i />
        <span class="ji-button">Group</span>
        <span class="ji-icon"><I n="moreHoriz" /></span>
      </div>
      <div class="ji-scroll scroller" tabIndex={0} {...scroll}>
        <div class="ji-table" style={{ zoom: s.settings.zoom }}>
          <div class="ji-tr ji-th">
            <span>Work</span>
            <span>Reporter</span>
            <span>Priority</span>
            <span>Status</span>
            <span>Comments</span>
            <span>Created</span>
          </div>
          {items.map((it, i) => (
            <Row key={it.key} s={s} it={it} row={i + 1} selected={view.selected === i + 1} onOpen={() => view.open(i + 1)} />
          ))}
          {!items.length && <EmptySheet s={s} n={5}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </div>
      </div>
    </main>
  );
}

function Row({ s, it, row, selected, onOpen }: { s: State; it: Item; row: number; selected: boolean; onOpen: () => void }) {
  return (
    <div data-row={row} class={`reading-item ji-tr ${selected ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.opened ? 'opened' : ''}`} onClick={onOpen}>
      <span class="ji-work">
        <Type no={it.no} />
        <u>{keyOf(s, it.no)}</u>
        <b title={it.title}>{it.title}</b>
      </span>
      <span>
        <Face s={s} name={it.author} src={it.avatar} /> <em>{it.author}</em>
      </span>
      <span>
        <Priority no={it.no} />
      </span>
      <span>
        <Status no={it.no} />
      </span>
      <span>{it.replies && <><I n="chat" /> {it.replies}</>}</span>
      <span>{shortDate(it.iso) || it.timeLabel}</span>
    </div>
  );
}

const Field = ({ name, children }: { name: string; children: ComponentChildren }) => (
  <div class="ji-field">
    <b>{name}</b>
    <div>{children}</div>
  </div>
);

function Issue({ s, model, title, no, opener, toList }: { s: State; model: SheetModel; title: string; no: number; opener?: Post; toList: () => void }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const [first, ...replies] = entries;
  const likes = first && likesOf(first.post);
  return (
    <main class="ji-main">
      <div class="ji-scroll scroller" tabIndex={0} {...scroll}>
        <div class="ji-issue" style={{ zoom: s.settings.zoom }}>
          <div class="ji-crumbs">
            <button class="ji-icon ji-back" title="Quay lại (Backspace)" aria-label="Quay lại" onClick={() => actions.back()}><I n="arrowBack" /></button>
            <button onClick={toList}>Spaces</button> / <i class="ji-space" /> <button onClick={toList}>{s.settings.skinTitles.jira}</button>
            {first && (
              <>
                {' '}
                / <Type no={no} /> <span>{keyOf(s, no)}</span>
              </>
            )}
            <i class="gap" />
            <span class="ji-icon"><I n="eye" /> {peopleOf(entries).length || 1}</span>
            <span class="ji-icon"><I n="share" /></span>
            <span class="ji-icon"><I n="moreHoriz" /></span>
          </div>
          <div class="ji-cols">
            <div class="ji-content">
              <h1>{first ? heading(first.post) : title}</h1>
              <span class="ji-plus"><I n="add" /></span>
              {first && (
                <section key={first.key} {...first.attrs} class={`ji-description ${first.attrs.class}`}>
                  <h2>
                    <I n="chevronDown" /> Description
                  </h2>
                  <PostBody post={first.post} row={first.row} titled />
                  {likes && <span class="ji-react">👍 {likes}</span>}
                </section>
              )}
              <h2>Activity</h2>
              <div class="ji-filter">
                <span>All</span>
                <span class="on">Comments</span>
                <span>History</span>
                <span>Work log</span>
              </div>
              <div class="ji-add">
                <span class="ji-me" />
                <span>Add a comment…</span>
              </div>
              {replies.map(({ key, post, row, depth, parent, attrs }) => {
                const n = likesOf(post);
                return (
                  <article key={key} {...attrs} class={`ji-comment ${attrs.class}`} style={{ marginLeft: Math.min(depth - 1, 3) * 40 }}>
                    <Face s={s} name={post.author} src={post.avatar} />
                    <div>
                      <p>
                        <b>{post.author}</b> <time title={fullTime(post.time)}>{ago(post.time) || post.timeLabel}</time> {post.ordinal}
                      </p>
                      {parent && depth > 4 && <span class="ji-mention">@{parent.author}</span>}
                      <PostBody post={post} row={row} />
                      <div class="ji-actions">
                        <I n="reply" />
                        <I n="mood" />
                        {n && <span class="ji-react">👍 {n}</span>}
                      </div>
                    </div>
                  </article>
                );
              })}
              {waiting && <Skeleton n={3} />}
              {note && <p class="reading-empty">{note}</p>}
              <LoadMore s={s} model={model} />
              <Pager s={s} />
            </div>
            <aside>
              <div class="ji-buttons">
                <span class={`ji-state ${statusOf(no).split(' ')[1] ?? 'done'}`}>
                  {statusOf(no)} <I n="chevronDown" />
                </span>
                <span class="ji-button"><I n="bolt" /></span>
              </div>
              <div class="ji-card">
                <h2>
                  <I n="chevronDown" /> Details
                </h2>
                <Field name="Assignee">
                  <I n="person" /> Unassigned
                </Field>
                <Field name="Reporter">
                  {first && (
                    <>
                      <Face s={s} name={first.post.author} src={first.post.avatar} /> {first.post.author}
                    </>
                  )}
                </Field>
                <Field name="Priority">
                  <Priority no={no} />
                </Field>
                <Field name="Labels">None</Field>
                <Field name="Due date">None</Field>
                <Field name="Team">None</Field>
                <Field name="Parent">None</Field>
              </div>
              {first && <p class="ji-dates">Created {fullTime(first.post.time) || first.post.timeLabel}</p>}
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}

export function JiraApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  return (
    <>
      <TopBar s={s} />
      <div class="ji-body">
        <Side s={s} view={view} />
        {view.reading ? <Issue key={s.active} s={s} model={model} title={view.tab.title} no={numberOf(view.tab.code ?? '')} opener={view.opener} toList={view.toList} /> : <List key={s.boss ? '__boss' : s.active} s={s} model={model} view={view} />}
        {s.find && !s.boss && <FindBar s={s} />}
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
