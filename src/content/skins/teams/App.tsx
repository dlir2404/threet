import type { Post } from '../../../shared/types';
import { teamMark } from '../../../shared/marks';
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
import { Face, headline, itemsOf, likesOf, LoadMore, peopleOf, useReading, useThread, type Item } from '../reading';
import { chatListTime, chatTime } from '../when';

function TopBar({ s }: { s: State }) {
  return (
    <header class="tm-top">
      <svg class="tm-mark" viewBox={teamMark.viewBox} dangerouslySetInnerHTML={{ __html: teamMark.body }} />
      <button title="Back" aria-label="Back" onClick={() => actions.back()}><I n="chevronLeft" /></button>
      <span class="tm-off"><I n="chevronRight" /></span>
      <button class="tm-search" onClick={() => actions.openFind()}>
        <I n="search" /> Search
      </button>
      <SkinMenu s={s}>
        <I n="moreHoriz" />
      </SkinMenu>
      <span class="tm-me" />
    </header>
  );
}

function Rail() {
  const app = (icon: IconName, name: string, go?: () => void, on = false) => (
    <button class={`tm-app ${on ? 'on' : ''}`} onClick={go}>
      <I n={icon} />
      <span>{name}</span>
    </button>
  );
  return (
    <nav class="tm-rail">
      {app('notifications', 'Activity', () => actions.refresh())}
      {app('chat', 'Chat', () => actions.focusGrid(), true)}
      {app('calendar', 'Calendar')}
      {app('call', 'Calls')}
      {app('cloud', 'OneDrive')}
      {app('moreHoriz', '')}
      {app('addBox', 'Apps', () => actions.toggleHelp())}
    </nav>
  );
}

type View = ReturnType<typeof useReading>;
function Chats({ s, view, items }: { s: State; view: View; items: Item[] }) {
  const scroll = useSelScroll(s, view.listModel, view.listId);
  return (
    <section class="tm-list">
      <div class="tm-list-top">
        <h2>Chat</h2>
        <button title="Refresh" aria-label="Refresh" onClick={() => actions.refresh()}><I n="moreHoriz" /></button>
        <button title="Find" aria-label="Find" onClick={() => actions.openFind()}><I n="search" /></button>
        <span><I n="editSquare" /></span>
      </div>
      <div class="tm-pills">
        {view.lists.length > 1 ? (
          view.lists.map((t) => (
            <button key={t.id} class={t.id === view.listId ? 'on' : ''} onClick={() => actions.activateTab(t.id)}>
              {t.title}
            </button>
          ))
        ) : (
          <>
            <span>Unread</span>
            <span>Channels</span>
            <span>Chats</span>
          </>
        )}
      </div>
      <div class="tm-scroll scroller" tabIndex={0} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          <h3>Recent</h3>
          {items.map((it, i) => (
            <div
              key={it.key}
              data-row={view.reading ? undefined : i + 1}
              class={`reading-item tm-chat ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.fresh ? 'fresh' : ''}`}
              onClick={() => view.open(i + 1)}
            >
              <Face s={s} name={it.author} src={it.avatar} />
              <div>
                <p>
                  <b>{it.author}</b>
                  <time>{chatListTime(it.iso) || it.timeLabel}</time>
                </p>
                <span>{it.title}</span>
              </div>
            </div>
          ))}
          {!items.length && <EmptySheet s={s} n={6}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
          <LoadMore s={s} model={view.listModel} sheet={view.listId} />
          <Pager s={s} />
        </div>
      </div>
    </section>
  );
}

function Head({ s, name, src, people }: { s: State; name: string; src?: string; people: number }) {
  return (
    <header class="tm-head">
      <Face s={s} name={name} src={src} />
      <h1>{name}</h1>
      <b class="tm-tab">Chat</b>
      <span class="tm-tab">Shared</span>
      <span class="tm-icon"><I n="add" /></span>
      <i />
      <span class="tm-meet"><I n="meet" /> Meet now</span>
      <span class="tm-icon"><I n="groupAdd" /> {people}</span>
      <span class="tm-icon"><I n="moreHoriz" /></span>
    </header>
  );
}

const Compose = () => (
  <div class="tm-compose">
    <span>Type a message</span>
    {(['formatColorText', 'mood', 'attach', 'add', 'send'] as const).map((n) => (
      <I key={n} n={n} />
    ))}
  </div>
);

/** `mine`: later messages of whoever started the thread sit on the right, as one's own do. */
function Message({ s, post, row, parent, mine, attrs }: { s: State; post: Post; row: number; parent?: Post; mine: boolean; attrs: { class: string } }) {
  const likes = likesOf(post);
  return (
    <article {...attrs} class={`tm-message ${mine ? 'mine' : ''} ${attrs.class}`}>
      {!mine && <Face s={s} name={post.author} src={post.avatar} />}
      <div>
        <p>
          <span>{post.author}</span> <time>{chatTime(post.time) || post.timeLabel}</time> {post.ordinal}
        </p>
        <div class="tm-bubble">
          {post.title && <h4>{post.title}</h4>}
          {parent && !post.quotes?.length && (
            <blockquote>
              <b>{parent.author}</b>
              <span>{headline(parent).title}</span>
            </blockquote>
          )}
          <PostBody post={post} row={row} titled />
        </div>
        {likes && <span class="tm-react">👍 {likes}</span>}
      </div>
    </article>
  );
}

function Conversation({ s, model, title, opener }: { s: State; model: SheetModel; title: string; opener?: Post }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const first = entries[0]?.post;
  return (
    <>
      <Head s={s} name={first?.author ?? title} src={first?.avatar} people={Math.max(2, peopleOf(entries).length)} />
      <div class="tm-scroll scroller" tabIndex={0} {...scroll}>
        <div class="tm-talk" style={{ zoom: s.settings.zoom }}>
          {entries.map(({ key, post, row, parent, attrs }, i) => (
            <Message key={key} s={s} post={post} row={row} parent={parent} mine={!!i && post.author === first?.author} attrs={attrs} />
          ))}
          {waiting && <Skeleton n={3} />}
          {note && <p class="reading-empty">{note}</p>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </div>
      </div>
      <Compose />
    </>
  );
}

/** The selected chat before it is opened: its first message. */
function Preview({ s, item, post, row }: { s: State; item?: Item; post?: Post; row: number }) {
  if (!item) return <div class="tm-scroll" />;
  const shown: Post = post ?? { code: item.key, path: '', author: item.author, title: item.title, text: item.rest, time: item.iso, media: [], counts: {}, badges: [] };
  return (
    <>
      <Head s={s} name={item.author} src={item.avatar} people={2} />
      <div class="tm-scroll" key={item.key}>
        <div class="tm-talk" style={{ zoom: s.settings.zoom }}>
          <Message s={s} post={shown} row={row} mine={false} attrs={{ class: '' }} />
          {!s.boss && (
            <button class="tm-replies" onClick={() => actions.openCurrent()}>
              {item.replies ? `${item.replies} replies` : 'Open conversation'}
            </button>
          )}
        </div>
      </div>
      <Compose />
    </>
  );
}

export function TeamsApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  const items = itemsOf(s, view.listModel);
  return (
    <>
      <TopBar s={s} />
      <div class="tm-body">
        <Rail />
        {/* A thread opened straight from its address has no list to sit beside. */}
        {(!view.reading || !!items.length) && <Chats key={s.boss ? '__boss' : view.listId} s={s} view={view} items={items} />}
        <main class={`tm-main ${view.reading ? 'reading' : ''}`}>
          {view.reading ? (
            <Conversation key={s.active} s={s} model={model} title={view.tab.title} opener={view.opener} />
          ) : (
            <Preview s={s} item={items[view.selected - 1]} post={s.boss ? undefined : view.listModel.rows[view.selected - 1]?.post} row={view.selected} />
          )}
        </main>
        {s.find && !s.boss && <FindBar s={s} />}
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
