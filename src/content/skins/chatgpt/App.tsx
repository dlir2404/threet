import { Fragment } from 'preact';
import type { Post } from '../../../shared/types';
import { knotMark } from '../../../shared/marks';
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
import { itemsOf, likesOf, LoadMore, useReading, useThread, type Entry, type Item } from '../reading';
import { viAgo } from '../when';
import { BOSS_WORK_VI } from '../work';

type View = ReturnType<typeof useReading>;
function Side({ s, view, items }: { s: State; view: View; items: Item[] }) {
  const scroll = useSelScroll(s, view.listModel, view.listId);
  const nav = (icon: IconName, name: string, go?: () => void, on = false) => (
    <button key={name} class={`cg-nav ${on ? 'on' : ''}`} onClick={go}>
      <I n={icon} /> <span>{name}</span>
    </button>
  );
  return (
    <aside class="cg-side">
      <div class="cg-side-top">
        <svg viewBox={knotMark.viewBox} dangerouslySetInnerHTML={{ __html: knotMark.body }} />
        <I n="dockLeft" />
      </div>
      {nav('editSquare', 'Đoạn chat mới', () => actions.refresh())}
      {nav('search', 'Tìm kiếm đoạn chat', () => actions.openFind())}
      {nav('photoLibrary', 'Thư viện')}
      {view.lists.length > 1 && (
        <>
          <h3>Dự án</h3>
          {view.lists.map((t) => nav('folder', t.title, () => t.id !== s.active && actions.activateTab(t.id), t.id === view.listId))}
        </>
      )}
      <div class="cg-scroll scroller" tabIndex={0} {...scroll}>
        <div style={{ zoom: s.settings.zoom }}>
          <h3>Đoạn chat của bạn</h3>
          {items.map((it, i) => (
            <div
              key={it.key}
              data-row={view.reading ? undefined : i + 1}
              class={`reading-item cg-chat ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''}`}
              title={it.title}
              onClick={() => view.open(i + 1)}
            >
              <span>{it.title}</span>
              <I n="moreHoriz" />
            </div>
          ))}
          {!items.length && <EmptySheet s={s} n={4}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
          <LoadMore s={s} model={view.listModel} sheet={view.listId} />
          <Pager s={s} />
        </div>
      </div>
      <button class="cg-user" onClick={() => actions.toggleHelp()}>
        <i /> <span>Tài khoản<small>Plus</small></span>
      </button>
    </aside>
  );
}

const Top = ({ s }: { s: State }) => (
  <header class="cg-top">
    <button class="cg-back" title="Back" aria-label="Back" onClick={() => actions.back()}><I n="arrowBack" /></button>
    <b>
      ChatGPT <I n="chevronDown" />
    </b>
    <span>
      <I n="iosShare" /> Chia sẻ
    </span>
    <SkinMenu s={s}>
      <I n="moreHoriz" />
    </SkinMenu>
  </header>
);

const Tools = () => (
  <p class="cg-tools">
    {(['contentCopy', 'thumbUp', 'thumbDown', 'volumeUp', 'iosShare', 'refresh', 'moreHoriz'] as const).map((n) => (
      <I key={n} n={n} />
    ))}
  </p>
);

const Compose = () => (
  <footer class="cg-foot">
    <div class="cg-compose">
      <I n="add" />
      <span>Hỏi bất kỳ điều gì</span>
      <I n="mic" />
      <i>
        <I n="meet" />
      </i>
    </div>
    <small>ChatGPT có thể mắc lỗi. Hãy kiểm tra các thông tin quan trọng.</small>
  </footer>
);

const By = ({ post, name }: { post: Post; name?: string }) => (
  <p class="cg-by">
    <b>{name ?? post.author}</b> <time>{viAgo(post.time) || post.timeLabel}</time> {post.ordinal} {likesOf(post) && <span>· {likesOf(post)} thích</span>}
  </p>
);

/** What the opener writes is a prompt; what others write in between makes up one answer. */
function Talk({ s, model, opener }: { s: State; model: SheetModel; opener?: Post }) {
  const scroll = useSelScroll(s, model);
  const { entries, waiting, note } = useThread(s, model, opener);
  const asker = entries[0]?.post.author;
  const turns: { ask: boolean; entries: Entry[] }[] = [];
  entries.forEach((e, i) => {
    const ask = !i || (e.post.author === asker && e.depth <= 1);
    const last = turns[turns.length - 1];
    if (!ask && last && !last.ask) last.entries.push(e);
    else turns.push({ ask, entries: [e] });
  });
  return (
    <div class="cg-scroll scroller" tabIndex={0} {...scroll}>
      <div class="cg-talk" style={{ zoom: s.settings.zoom }}>
        {turns.map((t) =>
          t.ask ? (
            <article key={t.entries[0].key} {...t.entries[0].attrs} class={`cg-ask ${t.entries[0].attrs.class}`}>
              <By post={t.entries[0].post} />
              <div>
                {t.entries[0].post.title && <h4>{t.entries[0].post.title}</h4>}
                <PostBody post={t.entries[0].post} row={t.entries[0].row} titled />
              </div>
            </article>
          ) : (
            <Fragment key={t.entries[0].key}>
              {t.entries.map(({ key, post, row, depth, parent, attrs }) => (
                <article key={key} {...attrs} class={`cg-part ${depth > 1 ? 'nested' : ''} ${attrs.class}`} style={{ marginLeft: Math.min(Math.max(0, depth - 1), 4) * 24 }}>
                  <By post={post} />
                  {parent && depth > 5 && <span class="cg-mention">@{parent.author} </span>}
                  <PostBody post={post} row={row} />
                </article>
              ))}
              <Tools />
            </Fragment>
          ),
        )}
        {waiting && <Skeleton n={3} />}
        {note && <p class="reading-empty">{note}</p>}
        <LoadMore s={s} model={model} />
        <Pager s={s} />
      </div>
    </div>
  );
}

/** The selected chat before it is opened. */
function Preview({ s, item, post, row }: { s: State; item?: Item; post?: Post; row: number }) {
  return (
    <div class="cg-scroll" key={item?.key}>
      {item && (
        <div class="cg-talk" style={{ zoom: s.settings.zoom }}>
          <article class="cg-ask">
            {post && <By post={post} />}
            <div>
              {(post ? post.title : item.title) && <h4 class={post ? '' : 'plain'}>{post ? post.title : item.title}</h4>}
              {post && <PostBody post={post} row={row} titled />}
            </div>
          </article>
          {post ? (
            <button class="cg-more" onClick={() => actions.openCurrent()}>
              {item.replies ? `Xem ${item.replies} phản hồi` : 'Mở đoạn chat'}
            </button>
          ) : (
            <>
              <article class="cg-part">{item.rest}</article>
              <Tools />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function ChatgptApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  const items = itemsOf(s, view.listModel, BOSS_WORK_VI);
  return (
    <>
      <div class="cg-frame">
        {(!view.reading || !!items.length) && <Side key={s.boss ? '__boss' : view.listId} s={s} view={view} items={items} />}
        <main class={`cg-main ${view.reading ? 'reading' : ''}`}>
          <Top s={s} />
          {view.reading ? (
            <Talk key={s.active} s={s} model={model} opener={view.opener} />
          ) : (
            <Preview s={s} item={items[view.selected - 1]} post={s.boss ? undefined : view.listModel.rows[view.selected - 1]?.post} row={view.selected} />
          )}
          <Compose />
        </main>
        {s.find && !s.boss && <FindBar s={s} />}
      </div>
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
