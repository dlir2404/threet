import { Fragment, type ComponentChildren } from 'preact';
import type { Post } from '../../../shared/types';
import { stripesMark } from '../../../shared/marks';
import { actions } from '../../actions';
import type { SheetModel } from '../../sheet';
import type { State } from '../../store';
import { FindBar } from '../../ui/FindBar';
import { EmptySheet, Skeleton } from '../../ui/Loading';
import { Pager } from '../../ui/Pager';
import { PostBody } from '../../ui/PostBody';
import { SkinMenu } from '../../ui/SkinControls';
import { useSelScroll } from '../../ui/useSelScroll';
import { I } from '../../ui/common';
import type { IconName } from '../../ui/icons';
import { Face, heading, itemsOf, likesOf, LoadMore, numberOf, useReading, useThread, type Entry } from '../reading';
import { ago, fullTime, shortDate } from '../when';

const STATUS_NAMES = { progress: 'In Progress', todo: 'Todo', backlog: 'Backlog' };
type Status = keyof typeof STATUS_NAMES;
/** The list keeps its order, so its groups are made by position. */
const GROUPS: { from: number; status: Status }[] = [
  { from: 0, status: 'progress' },
  { from: 4, status: 'todo' },
  { from: 14, status: 'backlog' },
];
const statusAt = (i: number): Status => GROUPS.filter((g) => g.from <= Math.max(0, i)).pop()!.status;
const StatusIcon = ({ status }: { status: Status }) => (
  <svg class={`ln-status ${status}`} viewBox="0 0 14 14" fill="none">
    <circle cx="7" cy="7" r="6" stroke-width="1.5" stroke-dasharray={status === 'backlog' ? '1.4 1.74' : undefined} />
    {status === 'progress' && <path d="M7 3.5a3.5 3.5 0 0 1 0 7z" />}
  </svg>
);
const PRIORITIES = ['No priority', 'Low', 'Medium', 'High'];
const priorityOf = (no: number) => no % PRIORITIES.length;
const Priority = ({ no }: { no: number }) => {
  const level = priorityOf(no);
  return (
    <svg class="ln-priority" viewBox="0 0 16 16">
      {level ? (
        [0, 1, 2].map((b) => <rect key={b} x={1.5 + b * 5} y={8 - b * 3} width="3" height={6 + b * 3} rx="1" opacity={b < level ? 1 : 0.4} />)
      ) : (
        [0, 1, 2].map((b) => <rect key={b} x={1.5 + b * 5} y="7.2" width="3" height="1.6" rx=".5" />)
      )}
    </svg>
  );
};
const LABEL_NAMES: Record<string, string> = { screenshot: 'Design', recording: 'Demo', reference: 'Docs', bug: 'Bug', enhancement: 'Improvement', planning: 'Planning', documentation: 'Docs', operations: 'Operations', performance: 'Performance' };
const LABEL_COLORS = ['#5e6ad2', '#4cb782', '#f2994a', '#eb5757', '#26b5ce'];
const Label = ({ tag }: { tag: string }) => (
  <span class="ln-label">
    <i style={{ background: LABEL_COLORS[tag.length % LABEL_COLORS.length] }} />
    {LABEL_NAMES[tag] ?? tag}
  </span>
);

type View = ReturnType<typeof useReading>;
function Side({ s, view }: { s: State; view: View }) {
  const nav = (icon: IconName, name: string, go?: () => void, on = false) => (
    <button key={name} class={`ln-nav ${on ? 'on' : ''}`} onClick={go}>
      <I n={icon} /> <span>{name}</span>
    </button>
  );
  return (
    <aside class="ln-side">
      <div class="ln-space">
        <svg viewBox={stripesMark.viewBox} dangerouslySetInnerHTML={{ __html: stripesMark.body }} />
        <b>{s.settings.skinTitles.linear}</b>
        <I n="chevronDown" />
        <button title="Search" aria-label="Search" onClick={() => actions.openFind()}><I n="search" /></button>
        <span><I n="editSquare" /></span>
      </div>
      {nav('inbox', 'Inbox', () => actions.refresh())}
      {nav('focus', 'My issues', view.toList, view.lists.length < 2)}
      <h3>Workspace</h3>
      {nav('gridView', 'Projects')}
      {nav('layers', 'Views')}
      {nav('moreHoriz', 'More', () => actions.toggleHelp())}
      <h3>{view.lists.length > 1 ? 'Favorites' : 'Your teams'}</h3>
      {view.lists.length > 1
        ? view.lists.map((t) => nav('layers', t.title, () => t.id !== s.active && actions.activateTab(t.id), t.id === view.listId))
        : [nav('work', 'Product'), nav('focus', 'Issues'), nav('sync', 'Cycles'), nav('gridView', 'Projects')]}
    </aside>
  );
}

function Issues({ s, model, view }: { s: State; model: SheetModel; view: View }) {
  const scroll = useSelScroll(s, model);
  const items = itemsOf(s, model);
  return (
    <>
      <header class="ln-top">
        <b>My issues</b>
        <span class="on">Assigned</span>
        <span>Created</span>
        <span>Subscribed</span>
        <span>Activity</span>
        <i />
        <SkinMenu s={s}>
          <I n="moreHoriz" />
        </SkinMenu>
      </header>
      <div class="ln-filter">
        <button onClick={() => actions.openFind()}>
          <I n="filterViews" /> Filter
        </button>
        <i />
        <span>
          <I n="tune" /> Display
        </span>
      </div>
      <div class="ln-scroll scroller" tabIndex={0} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          {items.map((it, i) => {
            const g = GROUPS.findIndex((x) => x.from === i);
            return (
              <Fragment key={it.key}>
                {g >= 0 && (
                  <div class="ln-group">
                    <StatusIcon status={GROUPS[g].status} /> {STATUS_NAMES[GROUPS[g].status]} <small>{Math.min(items.length, GROUPS[g + 1]?.from ?? items.length) - i}</small>
                    <I n="add" />
                  </div>
                )}
                <div
                  data-row={i + 1}
                  class={`reading-item ln-row ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.opened ? 'opened' : ''}`}
                  onClick={() => view.open(i + 1)}
                >
                  <Priority no={it.no} />
                  <span class="ln-id">PRO-{it.no}</span>
                  <StatusIcon status={statusAt(i)} />
                  <b>{it.title}</b>
                  <span class="ln-tags">
                    {it.tags.map((t) => (
                      <Label key={t} tag={t} />
                    ))}
                    {it.replies && (
                      <span class="ln-label">
                        <I n="chat" /> {it.replies}
                      </span>
                    )}
                  </span>
                  <Face s={s} name={it.author} src={it.avatar} />
                  <time>{shortDate(it.iso) || it.timeLabel}</time>
                </div>
              </Fragment>
            );
          })}
          {!items.length && <EmptySheet s={s} n={6}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </div>
      </div>
    </>
  );
}

const Field = ({ name, children }: { name: string; children: ComponentChildren }) => (
  <div class="ln-field">
    <h3>{name}</h3>
    <p>{children}</p>
  </div>
);

function Issue({ s, model, title, no, status, opener, toList }: { s: State; model: SheetModel; title: string; no: number; status: Status; opener?: Post; toList: () => void }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const [first, ...replies] = entries;
  const name = first ? heading(first.post) : title;
  // A comment and the replies below it share one card.
  const cards: Entry[][] = [];
  for (const e of replies) {
    if (e.depth > 1 && cards.length) cards[cards.length - 1].push(e);
    else cards.push([e]);
  }
  return (
    <>
      <header class="ln-top">
        <button class="ln-back" title="Back" aria-label="Back" onClick={() => actions.back()}><I n="arrowBack" /></button>
        <button onClick={toList}>My issues</button>
        <em>›</em>
        <b>PRO-{no}</b>
        <span class="ln-name">{name}</span>
        <I n="star" />
        <i />
        <SkinMenu s={s}>
          <I n="moreHoriz" />
        </SkinMenu>
      </header>
      <div class="ln-split">
        <div class="ln-scroll scroller" tabIndex={0} {...scroll}>
          <div class="ln-issue" style={{ zoom: s.settings.zoom }}>
            <h1>{name}</h1>
            {first && (
              <>
                <section key={first.key} {...first.attrs} class={`ln-body ${first.attrs.class}`}>
                  <PostBody post={first.post} row={first.row} titled />
                </section>
                <p class="ln-reacts">
                  {likesOf(first.post) && <span>👍 {likesOf(first.post)}</span>}
                  <I n="addReaction" /> <I n="attach" />
                </p>
                <h2>Activity</h2>
                <p class="ln-event">
                  <Face s={s} name={first.post.author} src={first.post.avatar} /> <b>{first.post.author}</b> created the issue · {ago(first.post.time) || first.post.timeLabel}
                </p>
              </>
            )}
            {cards.map((card) => (
              <div class="ln-card" key={card[0].key}>
                {card.map(({ key, post, row, depth, parent, attrs }) => (
                  <article key={key} {...attrs} class={`ln-comment ${attrs.class}`}>
                    <p>
                      <Face s={s} name={post.author} src={post.avatar} />
                      <b>{post.author}</b> <time title={fullTime(post.time)}>{ago(post.time) || post.timeLabel}</time> {post.ordinal}
                    </p>
                    {parent && depth > 2 && <span class="ln-mention">@{parent.author}</span>}
                    <PostBody post={post} row={row} />
                    {likesOf(post) && <span class="ln-react">👍 {likesOf(post)}</span>}
                  </article>
                ))}
              </div>
            ))}
            {waiting && <Skeleton n={3} />}
            {note && <p class="reading-empty">{note}</p>}
            <LoadMore s={s} model={model} />
            <Pager s={s} />
            {!waiting && (
              <div class="ln-add">
                Leave a comment…
                <span>
                  <I n="attach" /> <I n="send" />
                </span>
              </div>
            )}
          </div>
        </div>
        <aside class="ln-props">
          <Field name="Properties">
            <StatusIcon status={status} /> {STATUS_NAMES[status]}
          </Field>
          <Field name="">
            <Priority no={no} /> {PRIORITIES[priorityOf(no)]}
          </Field>
          {first && (
            <Field name="">
              <Face s={s} name={first.post.author} src={first.post.avatar} /> {first.post.author}
            </Field>
          )}
          <Field name="Labels">
            <I n="tag" /> Add label
          </Field>
          <Field name="Project">
            <I n="gridView" /> Add to project
          </Field>
        </aside>
      </div>
    </>
  );
}

export function LinearApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  return (
    <>
      <div class="ln-frame">
        <Side s={s} view={view} />
        <main class="ln-main">
          {view.reading ? (
            <Issue key={s.active} s={s} model={model} title={view.tab.title} no={numberOf(view.tab.code ?? '')} status={statusAt(view.selected - 1)} opener={view.opener} toList={view.toList} />
          ) : (
            <Issues key={s.boss ? '__boss' : s.active} s={s} model={model} view={view} />
          )}
          {s.find && !s.boss && <FindBar s={s} />}
        </main>
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
