import type { Post } from '../../../shared/types';
import { wikiMark } from '../../../shared/marks';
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
import { Face, heading, itemsOf, likesOf, LoadMore, useReading, useThread } from '../reading';
import { ago, fullTime } from '../when';

function TopBar({ s }: { s: State }) {
  return (
    <header class="cf-top">
      <span class="cf-icon"><I n="dockLeft" /></span>
      <span class="cf-icon"><I n="apps" /></span>
      <svg class="cf-mark" viewBox={wikiMark.viewBox} dangerouslySetInnerHTML={{ __html: wikiMark.body }} />
      <b>Confluence</b>
      <button class="cf-search" onClick={() => actions.openFind()}>
        <I n="search" /> Search
      </button>
      <span class="cf-create">
        <I n="add" /> Create
      </span>
      <i />
      <button class="cf-icon" title="Refresh" aria-label="Refresh" onClick={() => actions.refresh()}><I n="notifications" /></button>
      <button class="cf-icon" title="Help" aria-label="Help" onClick={() => actions.toggleHelp()}><I n="help" /></button>
      <SkinMenu s={s}>
        <I n="settings" />
      </SkinMenu>
      <span class="cf-me" />
    </header>
  );
}

type View = ReturnType<typeof useReading>;
function Side({ s, view }: { s: State; view: View }) {
  const nav = (icon: IconName, name: string, more = false, go?: () => void) => (
    <button key={name} class="cf-nav" onClick={go}>
      <I n={icon} /> <span>{name}</span> {more && <I n="chevronRight" />}
    </button>
  );
  const page = (name: string, go?: () => void, on = false) => (
    <button key={name} class={`cf-nav cf-leaf ${on ? 'on' : ''}`} onClick={go}>
      <I n="chevronRight" /> <I n="doc" /> <span>{name}</span>
    </button>
  );
  const space = s.settings.skinTitles.confluence;
  return (
    <aside class="cf-side">
      {nav('person', 'For you')}
      {nav('clockIcon', 'Recent', true)}
      {nav('star', 'Starred', true)}
      {nav('globe', 'Spaces', true)}
      {nav('apps', 'Apps')}
      <hr />
      <button class="cf-nav cf-space" onClick={view.toList}>
        <i /> <span>{space}</span>
      </button>
      {nav('link', 'Shortcuts')}
      {nav('article', 'Content')}
      {view.lists.length ? view.lists.map((t) => page(view.lists.length > 1 ? t.title : 'Recent updates', () => t.id !== s.active && actions.activateTab(t.id), t.id === view.listId)) : page('Recent updates', undefined, true)}
      {['Team charter', 'Meeting notes', 'Onboarding guide', 'Quarterly goals', 'Decision log', 'How-to articles'].map((n) => page(n))}
    </aside>
  );
}

const Crumbs = ({ s, page, toList }: { s: State; page?: string; toList: () => void }) => (
  <nav class="cf-crumbs">
    {page && <button class="cf-icon" title="Back" aria-label="Back" onClick={() => actions.back()}><I n="arrowBack" /></button>}
    <button onClick={toList}>{s.settings.skinTitles.confluence}</button>
    {page && (
      <>
        <em>/</em> <button onClick={toList}>Recent updates</button>
      </>
    )}
    <i />
    <span class="cf-icon"><I n="edit" /></span>
    <span class="cf-icon"><I n="chat" /></span>
    <span class="cf-icon"><I n="star" /></span>
    <span class="cf-share">
      <I n="lock" /> Share
    </span>
    <span class="cf-icon"><I n="moreHoriz" /></span>
  </nav>
);

function Updates({ s, model, view }: { s: State; model: SheetModel; view: View }) {
  const scroll = useSelScroll(s, model);
  const items = itemsOf(s, model);
  return (
    <>
      <Crumbs s={s} toList={view.toList} />
      <div class="cf-scroll scroller" tabIndex={0} {...scroll}>
        <div class="cf-page" style={{ zoom: s.settings.zoom }}>
          <SkinTitle s={s} />
          <h2 class="cf-h">Recently updated</h2>
          {items.map((it, i) => (
            <div
              key={it.key}
              data-row={i + 1}
              class={`reading-item cf-row ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.opened ? 'opened' : ''}`}
              onClick={() => view.open(i + 1)}
            >
              <I n="doc" />
              <div>
                <b>{it.title}</b>
                <p>
                  <Face s={s} name={it.author} src={it.avatar} /> {it.author} <span>updated {ago(it.iso, 'on ') || it.timeLabel}</span>
                </p>
              </div>
              {it.replies && (
                <span class="cf-count">
                  <I n="chat" /> {it.replies}
                </span>
              )}
            </div>
          ))}
          {!items.length && <EmptySheet s={s} n={5}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </div>
      </div>
    </>
  );
}

/** Reading time at 200 words a minute, as Confluence shows it. */
const minutes = (post: Post) => Math.max(1, Math.round(post.text.split(/\s+/).length / 200));

function Page({ s, model, title, opener, toList }: { s: State; model: SheetModel; title: string; opener?: Post; toList: () => void }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const [first, ...replies] = entries;
  const name = first ? heading(first.post) : title;
  return (
    <>
      <Crumbs s={s} page={name} toList={toList} />
      <div class="cf-scroll scroller" tabIndex={0} {...scroll}>
        <div class="cf-page" style={{ zoom: s.settings.zoom }}>
          <h1>{name}</h1>
          {first && (
            <>
              <p class="cf-byline">
                <Face s={s} name={first.post.author} src={first.post.avatar} />
                <span>
                  By {first.post.author}
                  <small>
                    <time title={fullTime(first.post.time)}>{ago(first.post.time, 'on ') || first.post.timeLabel}</time> · {minutes(first.post)} min read
                  </small>
                </span>
              </p>
              <section key={first.key} {...first.attrs} class={`cf-body ${first.attrs.class}`}>
                <PostBody post={first.post} row={first.row} titled />
              </section>
              <p class="cf-reacts">
                {likesOf(first.post) && <span>👍 {likesOf(first.post)}</span>}
                <I n="addReaction" /> Add a reaction
              </p>
              <h2 class="cf-h">{replies.length ? `${replies.length} comments` : 'Comments'}</h2>
            </>
          )}
          {replies.map(({ key, post, row, depth, parent, attrs }) => (
            <article key={key} {...attrs} class={`cf-comment ${attrs.class}`} style={{ marginLeft: Math.min(Math.max(0, depth - 1), 4) * 40 }}>
              <Face s={s} name={post.author} src={post.avatar} />
              <div>
                <p>
                  <b>{post.author}</b> {post.ordinal}
                  <time title={fullTime(post.time)}>{ago(post.time, 'on ') || post.timeLabel}</time>
                </p>
                {parent && depth > 5 && <span class="cf-mention">@{parent.author}</span>}
                <PostBody post={post} row={row} />
                <p class="cf-acts">
                  <span>Reply</span> · {likesOf(post) ? <em>👍 {likesOf(post)}</em> : <I n="addReaction" />}
                </p>
              </div>
            </article>
          ))}
          {waiting && <Skeleton n={3} />}
          {note && <p class="reading-empty">{note}</p>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
          {!waiting && (
            <div class="cf-add">
              <span class="cf-me" /> <span>Write a comment…</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function ConfluenceApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  return (
    <>
      <TopBar s={s} />
      <div class="cf-frame">
        <Side s={s} view={view} />
        <main class="cf-main">
          {view.reading ? <Page key={s.active} s={s} model={model} title={view.tab.title} opener={view.opener} toList={view.toList} /> : <Updates key={s.boss ? '__boss' : s.active} s={s} model={model} view={view} />}
          {s.find && !s.boss && <FindBar s={s} />}
        </main>
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
