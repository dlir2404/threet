import { Fragment } from 'preact';
import { useEffect, useState } from 'preact/hooks';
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
import { Face, headline, itemsOf, likesOf, LoadMore, peopleOf, useReading, useThread, type Item } from '../reading';
import { viAgo, viClock, viDay } from '../when';
import { BOSS_WORK_VI } from '../work';
import { Z, type ZaIcon } from './icons';

function Rail({ s }: { s: State }) {
  const app = (icon: ZaIcon, name: string, go?: () => void, on = false) => (
    <button class={`za-app ${on ? 'on' : ''}`} title={name} aria-label={name} onClick={go}>
      <Z n={icon} />
    </button>
  );
  return (
    <nav class="za-rail">
      <span class="za-me" />
      {app('chat', 'Tin nhắn', () => actions.focusGrid(), true)}
      {app('book', 'Danh bạ')}
      <i />
      {app('cloud', 'Cloud của tôi', () => actions.refresh())}
      {app('docs', 'Tài liệu của tôi')}
      {app('tools', 'Hướng dẫn', () => actions.toggleHelp())}
      <SkinMenu s={s} above>
        <Z n="gear" />
      </SkinMenu>
    </nav>
  );
}

/** Some conversations are muted, always the same ones. */
const muted = (key: string) => key.charCodeAt(key.length - 1) % 3 > 0;
const unread = (replies?: string) => (!replies ? '1' : /^[1-5]$/.test(replies) ? replies : '5+');

type View = ReturnType<typeof useReading>;
function Chats({ s, view, items }: { s: State; view: View; items: Item[] }) {
  const scroll = useSelScroll(s, view.listModel, view.listId);
  return (
    <section class="za-list">
      <div class="za-find">
        <button onClick={() => actions.openFind()}>
          <Z n="search" /> Tìm kiếm
        </button>
        <span><Z n="addFriend" /></span>
        <span><Z n="addGroup" /></span>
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
          Phân loại <Z n="down" />
        </span>
        <span><Z n="more" /></span>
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
                  {it.replies && <Z n="group" />}
                  <b>{it.author}</b>
                  {muted(it.key) && <Z n="mute" />}
                  <time>{viAgo(it.iso) || it.timeLabel}</time>
                </p>
                <p>
                  <span>{it.title}</span>
                  {it.fresh && muted(it.key) && <Z n="mention" />}
                  {it.fresh && <em class={muted(it.key) ? 'quiet' : ''}>{unread(it.replies)}</em>}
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

/** The info pane: kept while the page is open. */
let infoOpen = true;
function useInfo() {
  const [, redraw] = useState(0);
  useEffect(() => {
    const fit = () => redraw((n) => n + 1);
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);
  return {
    open: infoOpen && innerWidth >= 1240,
    toggle: () => {
      infoOpen = !infoOpen;
      redraw((n) => n + 1);
    },
  };
}
type Info = ReturnType<typeof useInfo>;

function Head({ s, name, src, people, info }: { s: State; name: string; src?: string; people: number; info: Info }) {
  return (
    <header class="za-head">
      <button class="za-back" title="Quay lại" aria-label="Quay lại" onClick={() => actions.back()}><Z n="back" /></button>
      <Face s={s} name={name} src={src} />
      <div>
        <h1>{name}</h1>
        <p>
          {people > 1 ? (
            <>
              Cộng đồng <u /> <Z n="person" /> {people} thành viên
            </>
          ) : (
            'Vừa truy cập'
          )}
          <s /> <Z n="tag" />
        </p>
      </div>
      <span><Z n="addMembers" /></span>
      <button title="Tìm kiếm" aria-label="Tìm kiếm" onClick={() => actions.openFind()}><Z n="search" /></button>
      <button class={`za-toggle ${info.open ? 'on' : ''}`} title="Thông tin hội thoại" aria-label="Thông tin hội thoại" aria-pressed={info.open} onClick={info.toggle}>
        <Z n="panel" />
      </button>
    </header>
  );
}

function InfoPane({ s, name, src, people, media }: { s: State; name: string; src?: string; people: number; media: string[] }) {
  return (
    <aside class="za-info">
      <h2>{people > 1 ? 'Thông tin cộng đồng' : 'Thông tin hội thoại'}</h2>
      <div class="za-scroll scroller">
        <section class="za-who">
          <Face s={s} name={name} src={src} />
          <b>{name}</b>
          <p>
            {(
              [
                ['bell', 'Tắt thông báo'],
                ['pin', 'Ghim hội thoại'],
                ['addMembers', 'Thêm thành viên'],
                ['gear', 'Quản lý cộng đồng'],
              ] as const
            ).map(([icon, label]) => (
              <span key={icon}>
                <i><Z n={icon} /></i>
                {label}
              </span>
            ))}
          </p>
        </section>
        <section>
          <h3>Thành viên <Z n="fold" /></h3>
          <p><Z n="members" /> {people > 1 ? `${people} thành viên` : 'Xem thành viên'}</p>
        </section>
        <section>
          <h3>Bảng tin cộng đồng <Z n="fold" /></h3>
          <p><Z n="alarm" /> Danh sách nhắc hẹn</p>
          <p><Z n="note" /> Ghi chú, ghim, bình chọn</p>
        </section>
        <section>
          <h3>Ảnh/Video <Z n="fold" /></h3>
          {media.length ? (
            <div class="za-shots">
              {media.slice(0, 8).map((x) => (
                <img key={x} src={x} alt="" loading="lazy" referrerpolicy="origin-when-cross-origin" />
              ))}
            </div>
          ) : (
            <p class="za-none">Chưa có Ảnh/Video được chia sẻ trong hội thoại này</p>
          )}
        </section>
      </div>
    </aside>
  );
}
/** Stills of the pictures and videos in these posts. */
const stills = (posts: Post[]) => [...new Set(posts.flatMap((p) => p.media.map((m) => (m.kind === 'image' ? m.src : m.full)).filter((x): x is string => !!x)))];

const Compose = ({ name }: { name: string }) => (
  <footer class="za-compose">
    <div>
      {(['sticker', 'photo', 'clip', 'card', 'capture', 'format', 'quick', 'pay', 'more'] as const).map((n) => (
        <Z key={n} n={n} />
      ))}
    </div>
    <p>
      <span>Nhập @, tin nhắn tới {name}</span>
      <Z n="smile" />
      <i>👍</i>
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

function Conversation({ s, model, title, opener, info }: { s: State; model: SheetModel; title: string; opener?: Post; info: Info }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const first = entries[0]?.post;
  const people = peopleOf(entries).length;
  const who = { name: first?.author ?? title, src: first?.avatar, people };
  return (
    <>
      <main class="za-main reading">
      <Head s={s} {...who} info={info} />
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
      <Compose name={who.name} />
      </main>
      {info.open && <InfoPane s={s} {...who} media={stills(entries.map((e) => e.post))} />}
    </>
  );
}

/** The selected chat before it is opened: its first message. */
function Preview({ s, item, post, row, info }: { s: State; item?: Item; post?: Post; row: number; info: Info }) {
  if (!item)
    return (
      <main class="za-main">
        <div class="za-scroll za-talk" />
      </main>
    );
  const shown: Post = post ?? { code: item.key, path: '', author: item.author, title: item.title, text: item.rest, time: item.iso, media: [], counts: {}, badges: [] };
  return (
    <>
      <main class="za-main">
      <Head s={s} name={item.author} src={item.avatar} people={1} info={info} />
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
      </main>
      {info.open && <InfoPane s={s} name={item.author} src={item.avatar} people={1} media={stills([shown])} />}
    </>
  );
}

export function ZaloApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  const items = itemsOf(s, view.listModel, BOSS_WORK_VI);
  const info = useInfo();
  return (
    <>
      <div class="za-frame">
        <Rail s={s} />
        {(!view.reading || !!items.length) && <Chats key={s.boss ? '__boss' : view.listId} s={s} view={view} items={items} />}
          {view.reading ? (
            <Conversation key={s.active} s={s} model={model} title={view.tab.title} opener={view.opener} info={info} />
          ) : (
            <Preview s={s} item={items[view.selected - 1]} post={s.boss ? undefined : view.listModel.rows[view.selected - 1]?.post} row={view.selected} info={info} />
          )}
        {s.find && !s.boss && <FindBar s={s} />}
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
