import { Fragment } from 'preact';
import type { Post } from '../../../shared/types';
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
import { viAgo, viClock, viDay } from '../when';
import { BOSS_WORK_VI } from '../work';

function Rail({ s }: { s: State }) {
  const app = (icon: IconName, name: string, go?: () => void, on = false) => (
    <button class={`za-app ${on ? 'on' : ''}`} title={name} aria-label={name} onClick={go}>
      <I n={icon} />
    </button>
  );
  return (
    <nav class="za-rail">
      <span class="za-me" />
      {app('chat', 'Tin nhắn', () => actions.focusGrid(), true)}
      {app('contacts', 'Danh bạ')}
      {app('checklist', 'Việc cần làm')}
      <i />
      {app('cloud', 'Cloud của tôi', () => actions.refresh())}
      {app('help', 'Hướng dẫn', () => actions.toggleHelp())}
      <SkinMenu s={s} above>
        <I n="settings" />
      </SkinMenu>
    </nav>
  );
}

type View = ReturnType<typeof useReading>;
function Chats({ s, view, items }: { s: State; view: View; items: Item[] }) {
  const scroll = useSelScroll(s, view.listModel, view.listId);
  return (
    <section class="za-list">
      <div class="za-find">
        <button onClick={() => actions.openFind()}>
          <I n="search" /> Tìm kiếm
        </button>
        <span><I n="personAdd" /></span>
        <span><I n="groupAdd" /></span>
      </div>
      <div class="za-tabs">
        {view.lists.length > 1 ? (
          view.lists.map((t) => (
            <button key={t.id} class={t.id === view.listId ? 'on' : ''} onClick={() => actions.activateTab(t.id)}>
              {t.title}
            </button>
          ))
        ) : (
          <>
            <span class="on">Tất cả</span>
            <span>Chưa đọc</span>
          </>
        )}
        <i />
        <span>
          Phân loại <I n="chevronDown" />
        </span>
        <span><I n="moreHoriz" /></span>
      </div>
      <div class="za-scroll scroller" tabIndex={0} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          {items.map((it, i) => (
            <div
              key={it.key}
              data-row={view.reading ? undefined : i + 1}
              class={`reading-item za-chat ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.fresh ? 'fresh' : ''}`}
              onClick={() => view.open(i + 1)}
            >
              <Face s={s} name={it.author} src={it.avatar} />
              <div>
                <p>
                  <b>{it.author}</b>
                  <time>{viAgo(it.iso) || it.timeLabel}</time>
                </p>
                <p>
                  <span>{it.title}</span>
                  {it.fresh && <em>{it.replies && it.replies.length < 2 ? it.replies : it.replies ? '5+' : 'N'}</em>}
                </p>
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

function Head({ s, name, src, sub }: { s: State; name: string; src?: string; sub: string }) {
  return (
    <header class="za-head">
      <button class="za-back" title="Quay lại" aria-label="Quay lại" onClick={() => actions.back()}><I n="arrowBack" /></button>
      <Face s={s} name={name} src={src} />
      <div>
        <h1>{name}</h1>
        <p>{sub}</p>
      </div>
      <span><I n="groupAdd" /></span>
      <span><I n="videocam" /></span>
      <span><I n="search" /></span>
      <span><I n="dockRight" /></span>
    </header>
  );
}

const Compose = ({ name }: { name: string }) => (
  <footer class="za-compose">
    <div>
      {(['mood', 'image', 'attach', 'contacts', 'formatColorText', 'bolt', 'moreHoriz'] as const).map((n) => (
        <I key={n} n={n} />
      ))}
    </div>
    <p>
      <span>Nhập @, tin nhắn tới {name}</span>
      <I n="mood" />
      <I n="thumbUp" />
    </p>
  </footer>
);

/** `mine`: later messages of whoever started the thread sit on the right, as one's own do. */
function Message({ s, post, row, parent, mine, attrs }: { s: State; post: Post; row: number; parent?: Post; mine: boolean; attrs: { class: string } }) {
  const likes = likesOf(post);
  return (
    <article {...attrs} class={`za-message ${mine ? 'mine' : ''} ${attrs.class}`}>
      {!mine && <Face s={s} name={post.author} src={post.avatar} />}
      <div class="za-bubble">
        {!mine && <p class="za-name">{post.author}</p>}
        {post.title && <h4>{post.title}</h4>}
        {parent && !post.quotes?.length && (
          <blockquote>
            <b>{parent.author}</b>
            <span>{headline(parent).title}</span>
          </blockquote>
        )}
        <PostBody post={post} row={row} titled />
        <time>
          {viClock(post.time) || post.timeLabel} {post.ordinal}
        </time>
        {likes && <span class="za-react">👍 {likes}</span>}
      </div>
    </article>
  );
}
const Day = ({ iso }: { iso?: string }) => <p class="za-day"><span>{`${viClock(iso)} ${viDay(iso)}`}</span></p>;

function Conversation({ s, model, title, opener }: { s: State; model: SheetModel; title: string; opener?: Post }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const first = entries[0]?.post;
  const people = peopleOf(entries).length;
  return (
    <>
      <Head s={s} name={first?.author ?? title} src={first?.avatar} sub={people > 1 ? `${people} thành viên` : 'Vừa truy cập'} />
      <div class="za-scroll za-talk scroller" tabIndex={0} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          {entries.map(({ key, post, row, parent, attrs }, i) => (
            <Fragment key={key}>
              {!!viDay(post.time) && viDay(post.time) !== viDay(entries[i - 1]?.post.time) && <Day iso={post.time} />}
              <Message s={s} post={post} row={row} parent={parent} mine={!!i && post.author === first?.author} attrs={attrs} />
            </Fragment>
          ))}
          {waiting && <Skeleton n={3} />}
          {note && <p class="reading-empty">{note}</p>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </div>
      </div>
      <Compose name={first?.author ?? title} />
    </>
  );
}

/** The selected chat before it is opened: its first message. */
function Preview({ s, item, post, row }: { s: State; item?: Item; post?: Post; row: number }) {
  if (!item) return <div class="za-scroll za-talk" />;
  const shown: Post = post ?? { code: item.key, path: '', author: item.author, title: item.title, text: item.rest, time: item.iso, media: [], counts: {}, badges: [] };
  return (
    <>
      <Head s={s} name={item.author} src={item.avatar} sub="Vừa truy cập" />
      <div class="za-scroll za-talk" key={item.key}>
        <div style={{ zoom: s.settings.zoom }}>
          {item.iso && <Day iso={item.iso} />}
          <Message s={s} post={shown} row={row} mine={false} attrs={{ class: '' }} />
          {!s.boss && (
            <button class="za-more" onClick={() => actions.openCurrent()}>
              {item.replies ? `Xem ${item.replies} tin nhắn` : 'Mở cuộc trò chuyện'}
            </button>
          )}
        </div>
      </div>
      <Compose name={item.author} />
    </>
  );
}

export function ZaloApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  const items = itemsOf(s, view.listModel, BOSS_WORK_VI);
  return (
    <>
      <div class="za-frame">
        <Rail s={s} />
        {(!view.reading || !!items.length) && <Chats key={s.boss ? '__boss' : view.listId} s={s} view={view} items={items} />}
        <main class={`za-main ${view.reading ? 'reading' : ''}`}>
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
