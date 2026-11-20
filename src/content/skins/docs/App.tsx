import type { State } from '../../store';
import { actions, currentSel } from '../../actions';
import { formatTime, textColumn, type SheetModel } from '../../sheet';
import { SkinMark, SkinTitle, ReadingMenus, ReaderStatus } from '../../ui/SkinControls';
import { PostBody } from '../../ui/PostBody';
import { Pager } from '../../ui/Pager';
import { FindBar } from '../../ui/FindBar';
import { useSelScroll } from '../../ui/useSelScroll';
import { I } from '../../ui/common';
import { DOC_POLICY } from './boss';
export function DocsApp({ s, model }: { s: State; model: SheetModel }) {
  const scroll = useSelScroll(s, model);
  const sel = currentSel();
  const page = s.pager[s.active];
  return (
    <>
      <header class="docs-header">
        <SkinMark s={s} />
        <div>
          <SkinTitle s={s} />
          <ReadingMenus s={s} />
        </div>
        <span class="docs-saved">
          <I n="cloudDone" /> All changes saved
        </span>
        <button class="docs-share">
          <I n="lock" /> Share
        </button>
        <span class="docs-avatar">A</span>
      </header>
      <div class="docs-toolbar">
        <button title="Back" onClick={() => actions.back()}>
          <I n="undo" />
        </button>
        <button title="Redo">
          <I n="redo" />
        </button>
        <button title="Print">
          <I n="print" />
        </button>
        <span class="docs-sep" />
        <button onClick={() => actions.zoomBy(s.settings.zoom >= 1.5 ? -0.5 : 0.1)}>
          {Math.round(s.settings.zoom * 100)}% ▾
        </button>
        <span class="docs-sep" />
        <button>Normal text ▾</button>
        <span class="docs-sep" />
        <button>Arial ▾</button>
        <span class="docs-sep" />
        <button onClick={() => actions.zoomBy(-0.1)}>−</button>
        <span class="docs-size">11</span>
        <button onClick={() => actions.zoomBy(0.1)}>+</button>
        <span class="docs-sep" />
        {(
          ['bold', 'italic', 'formatColorText', 'link', 'addComment', 'alignLeft', 'valignBottom'] as const
        ).map((n) => (
          <button>
            <I n={n} />
          </button>
        ))}
        <button onClick={() => actions.openFind()} title="Find">
          <I n="search" />
        </button>
      </div>
      <div class="docs-ruler">
        <span>1</span>
        <span>2</span>
        <span>3</span>
        <span>4</span>
        <span>5</span>
        <span>6</span>
      </div>
      <div class="reading-wrap docs-workspace">
        <aside class="docs-outline">
          <button class="docs-outline-heading">
            Tab tài liệu <span>＋</span>
          </button>
          {(s.boss ? [{ id: 'policy', title: 'Document review policy' }] : s.tabs).map((t) => (
            <button
              class={`doc-tab ${t.id === s.active || s.boss ? 'on' : ''}`}
              onClick={() => !s.boss && actions.activateTab(t.id)}
            >
              ▤ <span>{t.title}</span>
            </button>
          ))}
          <div class="doc-outline-items">
            {s.boss
              ? DOC_POLICY.map(([title]) => <div>{title}</div>)
              : model.rows.map((row, i) => (
                  <button
                    class={sel.r === i + 1 ? 'active' : ''}
                    onClick={() => {
                      actions.select({ r: i + 1, c: textColumn() });
                      actions.focusGrid();
                    }}
                  >
                    {(row.post?.title || row.post?.text || row.post?.author || '').slice(0, 40)}
                  </button>
                ))}
          </div>
        </aside>
        <div class="scroller docs-scroller" tabIndex={0} {...scroll}>
          <article class="docs-page" style={{ zoom: s.settings.zoom }}>
            {s.boss ? (
              <>
                <h1>Document review policy</h1>
                <p class="docs-subtitle">Operations · Quarterly planning</p>
                {DOC_POLICY.map(([title, text], i) => (
                  <section>
                    <h2>
                      {i + 1}. {title}
                    </h2>
                    <p>{text}</p>
                  </section>
                ))}
              </>
            ) : (
              <>
                {!model.rows.length && (
                  <p class="reading-empty">
                    {s.loading ? 'Đang tải nội dung…' : 'Chưa có nội dung. Bấm R để tải lại.'}
                  </p>
                )}
                {model.rows.map(
                  (row, i) =>
                    row.post && (
                      <section
                        data-row={i + 1}
                        class={`reading-item ${sel.r === i + 1 ? 'selected' : ''} ${row.hit ? 'found' : ''}`}
                        style={{ marginLeft: Math.min(row.depth, 6) * 24 }}
                        onClick={() => {
                          actions.select({ r: i + 1, c: textColumn() });
                          actions.focusGrid();
                        }}
                        onDblClick={() => actions.openCurrent()}
                      >
                        {row.post.title && (row.tone === 'strong' || i === 0) && <h1>{row.post.title}</h1>}
                        <div class="doc-byline">
                          {row.post.author} · {formatTime(row.post.time) || row.post.timeLabel} ·{' '}
                          {row.post.ordinal || row.no}
                        </div>
                        <PostBody post={row.post} row={i + 1} />
                      </section>
                    ),
                )}
                {model.pageable && (
                  <button class="reader-load" disabled={s.loading} onClick={() => actions.loadMore()}>
                    Tải thêm
                  </button>
                )}
              </>
            )}
            <div class="docs-page-number">{page && !s.boss ? `Trang ${page.page} / ${page.total}` : '1'}</div>
          </article>
        </div>
        {s.find && !s.boss && <FindBar s={s} />}
      </div>
      {!s.boss && page && (
        <div class="docs-pager">
          <Pager s={s} />
        </div>
      )}
      <ReaderStatus s={s} count={s.boss ? DOC_POLICY.length : model.rows.length} />
    </>
  );
}
