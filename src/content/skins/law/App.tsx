import { useState } from 'preact/hooks';
import type { Post } from '../../../shared/types';
import { columnsHallMark } from '../../../shared/marks';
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
import { type Entry, Face, heading, type Item, itemsOf, likesOf, LoadMore, numberOf, useReading, useThread } from '../reading';
import { parseTime, viAgo, viClock } from '../when';
import { BOSS_WORK_VI } from '../work';

const two = (n: number) => String(n).padStart(2, '0');
const day = (iso?: string) => {
  const d = parseTime(iso);
  return d ? `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}` : '';
};
const longDay = (iso?: string) => {
  const d = parseTime(iso) ?? new Date();
  return `ngày ${two(d.getDate())} tháng ${two(d.getMonth() + 1)} năm ${d.getFullYear()}`;
};

function Header({ s }: { s: State }) {
  return (
    <header class="lw-top">
      <div class="lw-bar">
        <svg class="lw-mark" viewBox={columnsHallMark.viewBox} dangerouslySetInnerHTML={{ __html: columnsHallMark.body }} />
        <div class="lw-name">
          <SkinTitle s={s} />
          <small>Trang tra cứu văn bản tổng hợp</small>
        </div>
        <nav>
          <button title="Làm mới" aria-label="Làm mới" onClick={() => actions.refresh()}><I n="home" /></button>
          <span><I n="article" /> Chính sách Pháp luật mới</span>
          <span><I n="edit" /> Pháp Luật</span>
          <button onClick={() => actions.toggleHelp()}><I n="drafts" /> Liên hệ</button>
          <span class="lw-flag">
            <svg viewBox="0 0 26 18" aria-hidden="true">
              <path fill="#24408e" d="M0 0h26v18H0z" />
              <path stroke="#fff" stroke-width="3.6" d="m0 0 26 18M26 0 0 18" />
              <path stroke="#cf142b" stroke-width="1.4" d="m0 0 26 18M26 0 0 18" />
              <path stroke="#fff" stroke-width="6" d="M13 0v18M0 9h26" />
              <path stroke="#cf142b" stroke-width="3.4" d="M13 0v18M0 9h26" />
            </svg>
          </span>
        </nav>
      </div>
      <div class="lw-sub">
        <em>...tra cứu nhanh, nắm chắc quy định...</em>
        <span><I n="shoppingBag" /> Các gói dịch vụ</span>
        <SkinMenu s={s}><I n="gridView" /> Giao diện</SkinMenu>
        <span><I n="info" /> Giới thiệu</span>
        <button onClick={() => actions.toggleHelp()}><I n="article" /> Hướng dẫn sử dụng</button>
      </div>
    </header>
  );
}

function Search() {
  return (
    <div class="lw-searching">
    <Tabs names={['Văn bản Pháp Luật', 'Dự thảo', 'Công văn', 'Tiêu Chuẩn Việt Nam', 'Tra cứu bản án', 'Tư vấn Pháp luật']} on={0} />
    <div class="lw-search">
      <p>
        Từ khoá: <b>Số hiệu, Tiêu đề</b> hoặc <b>Nội dung ngắn gọn</b> của Văn bản...
      </p>
      <button class="lw-find" onClick={() => actions.openFind()}>
        <span>&lt; Tìm Văn bản Pháp luật &gt;</span>
        <b class="lw-btn">Tìm kiếm</b>
      </button>
      <p class="lw-quick">
        <em>Tra cứu nhanh :</em> <span>Thời điểm Áp dụng</span> <span>Tình trạng Hiệu lực</span> <span>Lĩnh vực, Ngành</span> <span>Thời gian Ban hành</span> <b>Lịch sử xem</b>
      </p>
    </div>
    </div>
  );
}

const Panel = ({ title, cls = '', children }: { title: string; cls?: string; children: preact.ComponentChildren }) => (
  <section class={`lw-panel ${cls}`}>
    <h3>{title}</h3>
    {children}
  </section>
);

/** Next to the search box. Only drawn: nothing here takes input. */
const Desk = () => (
  <>
    <ul class="lw-support">
      <li><I n="chat" /> Hỗ trợ qua Zalo</li>
      <li><I n="mood" /> Hỗ trợ trực tuyến</li>
      <li class="blue"><I n="call" /> Tổng đài</li>
      <li class="red"><I n="call" /> Đường dây nóng</li>
      <li class="lw-ideas"><I n="editSquare" /> MỜI GÓP Ý</li>
    </ul>
    <Panel title="Thành viên" cls="lw-member">
      <p>Theo dõi hiệu lực, nhận văn bản mới qua Email.</p>
      <p>Lưu trữ và ghi chú văn bản.</p>
      <b>Đăng nhập</b>
    </Panel>
  </>
);

const stamp = (iso?: string) => (day(iso) ? `(${day(iso).slice(0, 5)} ${viClock(iso)})` : '');
/** The first posts again, as the two news boxes on top of the page. */
function News({ s, items, open }: { s: State; items: Item[]; open: (row: number) => void }) {
  const box = (title: string, from: number) => (
    <Panel title={title} cls="lw-news">
      {items.slice(from, from + 4).map((it, i) => (
        <button key={it.key} onClick={() => open(from + i + 1)}>
          <Face s={s} name={it.author} src={it.avatar} />
          <span>
            <span>{it.title}</span> <small>{stamp(it.iso)}</small>
          </span>
        </button>
      ))}
    </Panel>
  );
  return (
    <div class="lw-row1 lw-second">
      {box('Chính sách pháp luật mới', 0)}
      {box('Chỉ đạo - Điều hành', 4)}
      <Panel title="Luật Sư Tư Vấn" cls="lw-advice">
        <b><I n="person" /> Nghỉ phép năm chưa hết có được trả tiền không?</b>
        <p>Thời hạn nộp hồ sơ được tính như thế nào?</p>
        <p>Có phải thông báo khi đổi địa chỉ không?</p>
      </Panel>
    </div>
  );
}

const Right = () => (
  <aside class="lw-right">
    <section>
      <h4>PHÁP LUẬT DOANH NGHIỆP</h4>
      <p>Mẫu báo cáo tình hình sử dụng lao động định kỳ</p>
      <p>Hướng dẫn nộp hồ sơ trực tuyến trong năm mới</p>
      <p>Những điểm cần lưu ý khi ký hợp đồng thuê văn phòng</p>
    </section>
    <section class="lw-tax">
      <h5>Tra cứu Mã số thuế</h5>
      <button onClick={() => actions.openFind()}>
        <span>Nhập mã số thuế</span>
        <i><I n="search" /></i>
      </button>
    </section>
    <section>
      <h4>HỎI ĐÁP PHÁP LUẬT</h4>
      <p>Thử việc có được đóng bảo hiểm không?</p>
      <p>Hóa đơn sai thông tin thì xử lý ra sao?</p>
    </section>
  </aside>
);

const TOPICS = ['Doanh nghiệp', 'Lao động - Tiền lương', 'Thuế - Phí - Lệ phí', 'Bảo hiểm', 'Đất đai - Nhà ở', 'Xây dựng - Đô thị', 'Giao thông', 'Giáo dục', 'Công nghệ thông tin', 'Tài chính', 'Bộ máy hành chính'];

type View = ReturnType<typeof useReading>;
function Side({ s, view }: { s: State; view: View }) {
  return (
    <aside class="lw-aside">
      <p class="lw-banner"><I n="shoppingBag" /> CÁC GÓI DỊCH VỤ</p>
      <p class="lw-banner"><I n="star" /> TRẢI NGHIỆM CÁC TIỆN ÍCH KHI XEM VĂN BẢN</p>
      <p class="lw-banner"><I n="share" /> CÓ VĂN BẢN HAY CÙNG CHIA SẺ NGAY</p>
      <div class="lw-side">
      <h3>Văn bản và Tra cứu</h3>
      {(view.lists.length ? view.lists : [undefined]).map((t) => (
        <button class={!t || t.id === view.listId ? 'on' : ''} onClick={() => t && t.id !== s.active && actions.activateTab(t.id)}>
          {t && view.lists.length > 1 && t.id !== '/' ? t.title : 'Văn bản mới cập nhật'}
        </button>
      ))}
      <h3>Lĩnh vực</h3>
      {TOPICS.map((t) => (
        <span>{t}</span>
      ))}
      </div>
    </aside>
  );
}

const Tabs = ({ names, on }: { names: string[]; on: number }) => (
  <div class="lw-tabs">
    {names.map((n, i) => (
      <span class={i === on ? 'on' : ''}>{n}</span>
    ))}
  </div>
);

function List({ s, model, view }: { s: State; model: SheetModel; view: View }) {
  return (
    <div class="lw-list">
      <Tabs names={['Văn bản Pháp luật mới', 'Công văn mới', 'Tiêu chuẩn (TCVN) mới', 'Dự thảo mới']} on={0} />
      {itemsOf(s, model, BOSS_WORK_VI).map((it, i) => (
        <div
          key={it.key}
          data-row={i + 1}
          class={`reading-item lw-row ${view.selected === i + 1 ? 'selected' : ''} ${it.hit ? 'found' : ''} ${it.opened ? 'opened' : ''}`}
          onClick={() => view.open(i + 1)}
        >
          <i class={it.fresh ? 'hot' : ''}>{it.fresh ? 'HOT' : i + 1}</i>
          <div>
            <b>{it.title}</b>
            <p>
              <span class="by">{it.author}</span>
              <span>Lược đồ</span>
              <span>Liên quan hiệu lực</span>
              <span>Ý kiến{it.replies ? ` (${it.replies})` : ''}</span>
              <span>Tải về</span>
            </p>
          </div>
          <dl>
            <dd>Ban hành: {day(it.iso) || it.timeLabel}</dd>
            <dd>
              Hiệu lực: <u>Đã biết</u>
            </dd>
            <dd>
              Tình trạng: <em>{it.opened ? 'Đã xem' : 'Đã biết'}</em>
            </dd>
            <dd>Cập nhật: {viAgo(it.iso) || it.timeLabel}</dd>
          </dl>
        </div>
      ))}
      {!model.rows.length && !s.boss && <EmptySheet s={s} n={5}>Chưa có bài nào. Bấm R để tải lại.</EmptySheet>}
      <LoadMore s={s} model={model} />
      <Pager s={s} />
    </div>
  );
}

/** Replies as articles: "Điều 3" answers the document, "3.1" answers that article. */
function numbered(replies: Entry[]) {
  let article = 0;
  let clause = 0;
  return replies.map((e) => {
    if (e.depth <= 1 || !article) {
      clause = 0;
      return { ...e, no: `Điều ${++article}.` };
    }
    return { ...e, no: `${article}.${++clause}.` };
  });
}

function Document({ s, model, title, opener, toList }: { s: State; model: SheetModel; title: string; opener?: Post; toList: () => void }) {
  const [toc, setToc] = useState(false);
  const { entries, waiting, note } = useThread(s, model, opener);
  // Posts above the opened one are what it answers: the grounds of the document.
  const at = Math.max(0, entries.findIndex((e) => e.post.code === s.tabs.find((t) => t.id === s.active)?.code));
  const first = entries[at];
  const articles = numbered(entries.slice(at + 1));
  const section = ({ key, post, row, attrs }: Entry, cls: string, head?: preact.ComponentChildren) => (
    <section key={key} {...attrs} class={`${cls} ${attrs.class}`}>
      {head}
      <PostBody post={post} row={row} titled={cls === 'lw-base'} />
    </section>
  );
  return (
    <div class="lw-list lw-doc">
      <nav class="lw-crumbs">
        <button onClick={() => actions.back()}>
          <I n="arrowBack" /> Quay lại
        </button>
        <button onClick={toList}>Văn bản mới</button> › <span>{title}</span>
      </nav>
      <Tabs names={['Tóm tắt nội dung', 'Nội dung', 'Văn bản gốc/PDF', 'Lược đồ', 'Liên quan hiệu lực', 'Tải về']} on={1} />
      <button class="lw-toc" onClick={() => setToc(!toc)}>MỤC LỤC VĂN BẢN</button>
      {toc && (
        <div class="lw-index">
          {articles.map((e) => (
            <button
              key={e.key}
              onClick={() => {
                e.attrs.onClick?.();
                setToc(false);
              }}
            >
              <b>{e.no}</b> {e.post.author}
            </button>
          ))}
          {!articles.length && 'Chưa có điều khoản nào.'}
        </div>
      )}
      <div class="lw-cols">
        <article class="lw-text">
          {entries.slice(0, at).map((e) => section(e, 'lw-ground', <h4>Căn cứ ý kiến của {e.post.author}:</h4>))}
          {first && (
            <>
              <div class="lw-head">
                <p>
                  <b>{first.post.author}</b>
                  <i>--------</i>
                  <span>Số: {numberOf(first.post.code)}/VB-TH</span>
                </p>
                <p>
                  <b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b>
                  <b>Độc lập - Tự do - Hạnh phúc</b>
                  <i>---------------</i>
                  <em>{longDay(first.post.time)}</em>
                </p>
              </div>
              <h1>
                VĂN BẢN<span>{heading(first.post)}</span>
              </h1>
              {section(first, 'lw-base')}
              {!!articles.length && <h2>NHỮNG QUY ĐỊNH CHUNG</h2>}
            </>
          )}
          {articles.map((e) =>
            section(
              e,
              e.depth > 1 ? 'lw-clause' : 'lw-article',
              <h4>
                {e.no} {e.post.author} {e.post.ordinal}
                <small>
                  {e.post.timeLabel ?? viAgo(e.post.time)}
                  {likesOf(e.post) && ` · ${likesOf(e.post)} đồng ý`}
                </small>
              </h4>,
            ),
          )}
          {waiting && <Skeleton n={3} />}
          {note && <p class="reading-empty">{note}</p>}
          <LoadMore s={s} model={model} />
          <Pager s={s} />
        </article>
        <aside class="lw-tools">
          {(
            [
              ['star', 'Lưu trữ'],
              ['edit', 'Ghi chú'],
              ['chat', 'Ý kiến'],
              ['link', 'Liên kết'],
              ['send', 'Email'],
              ['print', 'In'],
            ] as const
          ).map(([icon, name]) => (
            <span>
              <i><I n={icon} /></i>
              {name}
            </span>
          ))}
          <b class="lw-btn">Theo dõi hiệu lực VB</b>
          <b class="lw-btn">So sánh VB thay thế</b>
        </aside>
      </div>
    </div>
  );
}

export function LawApp({ s, model }: { s: State; model: SheetModel }) {
  const view = useReading(s, model);
  // The whole page scrolls, header included.
  const scroll = useSelScroll(s, model);
  return (
    <>
      <div key={s.boss ? '__boss' : s.active} class="lw-scroll scroller" tabIndex={0} {...scroll}>
        <div class="lw-page" style={{ zoom: s.settings.zoom }}>
          <Header s={s} />
          <div class={`lw-row1 ${view.reading ? 'reading' : ''}`}>
            <Search />
            <Desk />
          </div>
          {!view.reading && <News s={s} items={itemsOf(s, model, BOSS_WORK_VI)} open={view.open} />}
          <div class="lw-body">
            <Side s={s} view={view} />
            <main>
              {view.reading ? <Document s={s} model={model} title={view.tab.title} opener={view.opener} toList={view.toList} /> : <List s={s} model={model} view={view} />}
            </main>
            {!view.reading && <Right />}
          </div>
        </div>
      </div>
      {s.find && !s.boss && <FindBar s={s} />}
      {s.loading && !s.boss && <div class="reading-progress" />}
    </>
  );
}
