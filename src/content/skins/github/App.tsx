import type { ComponentChildren } from 'preact';
import type { Post } from '../../../shared/types';
import { codeMark } from '../../../shared/marks';
import { actions } from '../../actions';
import type { SheetModel } from '../../sheet';
import type { State } from '../../store';
import { FindBar } from '../../ui/FindBar';
import { EmptySheet, Skeleton } from '../../ui/Loading';
import { Pager } from '../../ui/Pager';
import { PostBody } from '../../ui/PostBody';
import { SkinMenu, SkinTitle } from '../../ui/SkinControls';
import { useSelScroll } from '../../ui/useSelScroll';
import { Face, heading, itemsOf, likesOf, LoadMore, numberOf, peopleOf, useReading, useThread, type Item } from '../reading';
import { ago } from '../when';
import { G, type GhIcon } from './icons';

const Label = ({ name }: { name: string }) => <span class={`gh-label ${name}`}>{name}</span>;

function Header({ s, open, toList }: { s: State; open: number; toList: () => void }) {
  const tab = (icon: GhIcon, name: string, extra: { on?: boolean; n?: number; go?: () => void } = {}) => (
    <button class={`gh-tab ${extra.on ? 'on' : ''}`} onClick={extra.go}>
      <span>
        <G n={icon} /> {name}
        {!!extra.n && <small>{extra.n}</small>}
      </span>
    </button>
  );
  return (
    <header class="gh-head">
      <div class="gh-bar">
        <span class="gh-box"><G n="menu" /></span>
        <svg class="gh-mark" viewBox={codeMark.viewBox} dangerouslySetInnerHTML={{ __html: codeMark.body }} />
        <SkinTitle s={s} />
        <button class="gh-search" onClick={() => actions.openFind()}>
          <G n="search" />
          <span>
            Type <kbd>/</kbd> to search
          </span>
        </button>
        <i class="gh-sep" />
        <span class="gh-box wide"><G n="plus" /><G n="down" /></span>
        <span class="gh-box"><G n="issue" /></span>
        <span class="gh-box"><G n="pull" /></span>
        <span class="gh-box"><G n="inbox" /></span>
        {/* Also here: the Settings tab does not fit in a narrow window. */}
        <SkinMenu s={s}>
          <span class="gh-me" />
        </SkinMenu>
      </div>
      <nav class="gh-tabs">
        {tab('code', 'Code')}
        {tab('issue', 'Issues', { on: true, n: open, go: toList })}
        {tab('pull', 'Pull requests', { n: 6 })}
        {tab('discussion', 'Discussions')}
        {tab('play', 'Actions')}
        {tab('table', 'Projects')}
        {tab('book', 'Wiki', { go: () => actions.toggleHelp() })}
        {tab('shield', 'Security and quality')}
        {tab('graph', 'Insights')}
        <SkinMenu s={s}>
          <span>
            <G n="gear" /> Settings
          </span>
        </SkinMenu>
      </nav>
    </header>
  );
}

function Row({ item, row, selected, onOpen }: { item: Item; row: number; selected: boolean; onOpen: () => void }) {
  return (
    <div data-row={row} class={`reading-item gh-row ${selected ? 'selected' : ''} ${item.hit ? 'found' : ''} ${item.opened ? 'opened' : ''}`} onClick={onOpen}>
      <G n="issue" />
      <div class="gh-row-main">
        <div class="gh-row-title">
          <b>{item.title}</b> {item.tags.map((t) => <Label key={t} name={t} />)}
        </div>
        <div class="gh-row-sub">
          #{item.no} · <u>{item.author}</u> opened {ago(item.iso, 'on ') || item.timeLabel}
        </div>
      </div>
      <span class="gh-count">
        {item.replies && (
          <>
            <G n="comment" /> {item.replies}
          </>
        )}
      </span>
    </div>
  );
}

function Issues({ s, model, view }: { s: State; model: SheetModel; view: ReturnType<typeof useReading> }) {
  const scroll = useSelScroll(s, model);
  const items = itemsOf(s, model);
  const side = (icon: GhIcon, name: string, on = false, go?: () => void) => (
    <button key={name} class={`gh-side-item ${on ? 'on' : ''}`} onClick={go}>
      <G n={icon} /> <span>{name}</span>
    </button>
  );
  const [first, ...more] = view.lists;
  return (
    <div class="gh-body">
      <aside class="gh-side">
        {side('issue', 'Issues', !first || first.id === s.active || s.boss, () => first && actions.activateTab(first.id))}
        {side('people', 'Assigned to me')}
        {side('smile', 'Created by me')}
        {side('at', 'Mentioned')}
        {side('clock', 'Recent activity', false, () => actions.refresh())}
        <hr />
        {side('bookmark', 'Views')}
        {more.map((t) => side('bookmark', t.title, t.id === s.active, () => actions.activateTab(t.id)))}
        {side('table', 'Projects')}
        {side('milestone', 'Milestones')}
        {side('tag', 'Labels')}
      </aside>
      <div class="gh-scroll scroller" tabIndex={0} {...scroll}>
        <div class="gh-list" style={{ zoom: s.settings.zoom }}>
          <div class="gh-list-top">
            <h1>Issues</h1>
            <span class="gh-new">New issue</span>
          </div>
          <button class="gh-query" onClick={() => actions.openFind()}>
            <span>
              is:<em>issue</em> state:<em>open</em> {!s.boss && s.find?.query}
            </span>
            <i>
              <G n="search" />
            </i>
          </button>
          <div class="gh-table">
            <div class="gh-table-head">
              <b>
                Open <small>{items.length}</small>
              </b>
              <span>
                Closed <small>{items.length * 7 + 12}</small>
              </span>
              <div>
                {['Author', 'Labels', 'Projects', 'Milestones', 'Assignees', 'Types'].map((n) => (
                  <span key={n}>
                    {n} <G n="down" />
                  </span>
                ))}
              </div>
            </div>
            {items.map((item, i) => (
              <Row key={item.key} item={item} row={i + 1} selected={view.selected === i + 1} onOpen={() => view.open(i + 1)} />
            ))}
            {!items.length && <EmptySheet s={s} n={5}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
          </div>
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </div>
      </div>
    </div>
  );
}

const Meta = ({ name, children }: { name: string; children: ComponentChildren }) => (
  <div class="gh-meta">
    <b>{name}</b>
    <div>{children}</div>
  </div>
);

function Issue({ s, model, title, no, opener }: { s: State; model: SheetModel; title: string; no: number; opener?: Post }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const first = entries[0]?.post;
  const people = peopleOf(entries);
  return (
    <div class="gh-scroll scroller" tabIndex={0} {...scroll}>
      <div class="gh-issue" style={{ zoom: s.settings.zoom }}>
        <button class="gh-back" title="Quay lại (Backspace)" onClick={() => actions.back()}>
          <G n="back" /> Back
        </button>
        <div class="gh-title">
          <h1>
            {first ? heading(first) : title} {first && <span>#{no}</span>}
          </h1>
          <span class="gh-new">New issue</span>
          <G n="copy" />
        </div>
        <span class="gh-state">
          <G n="issue" /> Open
        </span>
        <div class="gh-cols">
          <div class="gh-timeline">
            {entries.map(({ key, post, row, parent, attrs }, i) => {
              const likes = likesOf(post);
              return (
                <article key={key} {...attrs} class={`gh-comment ${attrs.class}`}>
                  <header>
                    <Face s={s} name={post.author} src={post.avatar} />
                    <b>{post.author}</b>
                    <span>
                      {i ? '' : 'opened '}
                      {ago(post.time, 'on ') || post.timeLabel}
                    </span>
                    <i />
                    {post.ordinal && <span>{post.ordinal}</span>}
                    {!!i && post.author === first?.author && <small>Author</small>}
                    <G n="dots" />
                  </header>
                  <div class="gh-text">
                    {parent && <p class="gh-to">@{parent.author}</p>}
                    <PostBody post={post} row={row} titled={!i} />
                    {likes && <span class="gh-react">👍 {likes}</span>}
                  </div>
                </article>
              );
            })}
            {waiting && <div class="gh-comment"><Skeleton n={2} /></div>}
            {note && <p class="reading-empty">{note}</p>}
            <LoadMore s={s} model={model} />
            <Pager s={s} />
          </div>
          <aside>
            <Meta name="Assignees">No one assigned</Meta>
            <Meta name="Labels">{first && itemLabels(first)}</Meta>
            <Meta name="Type">No type</Meta>
            <Meta name="Projects">No projects</Meta>
            <Meta name="Milestone">No milestone</Meta>
            <Meta name="Relationships">None yet</Meta>
            <Meta name="Development">No branches or pull requests</Meta>
            <Meta name="Participants">
              <div class="gh-faces">
                {people.slice(0, 12).map((p) => (
                  <Face key={p.author} s={s} name={p.author} src={p.avatar} />
                ))}
                {people.length > 12 && <span>+{people.length - 12}</span>}
              </div>
            </Meta>
          </aside>
        </div>
      </div>
    </div>
  );
}
const itemLabels = (post: Post) => {
  const tags = [...(post.media.some((m) => m.kind === 'video') ? ['recording'] : []), ...(post.media.some((m) => m.kind !== 'video') ? ['screenshot'] : []), 'question'];
  return tags.map((t) => <Label key={t} name={t} />);
};

export function GithubApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  return (
    <>
      <Header s={s} open={s.boss ? 10 : view.listModel.rows.length} toList={view.toList} />
      <main class="gh-main">
        {view.reading ? <Issue key={s.active} s={s} model={model} title={view.tab.title} no={numberOf(view.tab.code ?? '')} opener={view.opener} /> : <Issues key={s.boss ? '__boss' : s.active} s={s} model={model} view={view} />}
        {s.find && !s.boss && <FindBar s={s} />}
      </main>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
