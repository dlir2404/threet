import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { State } from '../../store';
import { actions, currentSel } from '../../actions';
import { formatTime, textColumn, type SheetModel } from '../../sheet';
import { SkinTitle, ReadingMenus } from '../../ui/SkinControls';
import { EmptySheet } from '../../ui/Loading';
import { PostBody } from '../../ui/PostBody';
import { Pager } from '../../ui/Pager';
import { FindBar } from '../../ui/FindBar';
import { useSelScroll } from '../../ui/useSelScroll';
import { I, openMenu } from '../../ui/common';
import type { IconName } from '../../ui/icons';
import { DOC_POLICY } from './boss';

const ZOOMS = [0.5, 0.75, 0.9, 1, 1.25, 1.5, 2];
/** Width of the text column at 100%, as in a pageless document. */
const COLUMN = 689;

/** The document mark, drawn from scratch. */
function DocsMark() {
  return (
    <svg class="docs-mark" viewBox="0 0 24 33" aria-hidden="true">
      <path d="M3 0h12l9 9v21a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3z" fill="#3086f6" />
      <path d="M15 0l9 9h-7a2 2 0 0 1-2-2z" fill="#a8cbfb" />
      <path d="M5.5 18.5h13M5.5 24h8.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
    </svg>
  );
}

function Tool({ n, title, drop, onClick }: { n: IconName; title: string; drop?: boolean; onClick?: () => void }) {
  return (
    <button class={drop ? 'has-drop' : ''} title={title} aria-label={title} onClick={onClick}>
      <I n={n} />
      {drop && <Caret />}
    </button>
  );
}
const Caret = () => <i class="docs-caret" />;
const Sep = () => <span class="docs-sep" />;

function Toolbar({ s }: { s: State }) {
  return (
    <div class="docs-toolbar">
      <div class="docs-tools">
        <Tool n="search" title="Find" onClick={() => actions.openFind()} />
        <Tool n="undo" title="Back" onClick={() => actions.back()} />
        <Tool n="redo" title="Redo" />
        <Tool n="print" title="Print" />
        <Tool n="spellcheck" title="Spelling and grammar check" />
        <Tool n="formatPaint" title="Paint format" />
        <button
          class="docs-select docs-zoom"
          title="Zoom"
          onMouseDown={(e) => {
            e.preventDefault();
            openMenu(
              ZOOMS.map((z) => ({ label: `${z * 100}%`, checked: z === s.settings.zoom, action: () => actions.setZoom(z) })),
              e.currentTarget,
              { id: 'zoom' },
            );
          }}
        >
          <span>{Math.round(s.settings.zoom * 100)}%</span>
          <Caret />
        </button>
        <Sep />
        <button class="docs-select docs-style">
          <span>Normal text</span>
          <Caret />
        </button>
        <Sep />
        <button class="docs-select docs-font">
          <span>Arial</span>
          <Caret />
        </button>
        <Sep />
        <Tool n="remove" title="Decrease font size" onClick={() => actions.zoomBy(-0.1)} />
        <span class="docs-size">11</span>
        <Tool n="add" title="Increase font size" onClick={() => actions.zoomBy(0.1)} />
        <Sep />
        <Tool n="bold" title="Bold" />
        <Tool n="italic" title="Italic" />
        <Tool n="underline" title="Underline" />
        <Tool n="formatColorText" title="Text color" />
        <Tool n="highlighter" title="Highlight color" />
        <Sep />
        <Tool n="link" title="Insert link" />
        <Tool n="addComment" title="Add comment" />
        <Tool n="image" title="Insert image" />
        <Sep />
        <Tool n="alignLeft" title="Align" drop />
        <Tool n="lineSpacing" title="Line & paragraph spacing" />
        <Tool n="checklist" title="Checklist" drop />
        <Tool n="listBulleted" title="Bulleted list" drop />
        <Tool n="listNumbered" title="Numbered list" drop />
        <Tool n="moreVert" title="More" />
      </div>
      <div class="docs-modes">
        <button class="docs-transform">
          <I n="transform" />
          <span>Transform</span>
        </button>
        <Tool n="edit" title="Editing mode" drop />
        <Sep />
        <Tool n="chevronUp" title="Hide the menus" />
      </div>
    </div>
  );
}

function Header({ s }: { s: State }) {
  return (
    <header class="docs-header">
      <DocsMark />
      <div class="docs-heading">
        <div class="docs-title-row">
          <SkinTitle s={s} />
          <span class="docs-badge"><I n="star" /></span>
          <span class="docs-badge"><I n="addToDrive" /></span>
          <span class="docs-badge"><I n="cloudDone" /></span>
          {s.loading && !s.boss && <span class="docs-saving">Saving…</span>}
        </div>
        <ReadingMenus s={s} skinsIn="Extensions" />
      </div>
      <div class="docs-actions">
        <button class="docs-round" title="Version history"><I n="history" /></button>
        <button class="docs-round" title="Comments"><I n="comment" /></button>
        <button class="docs-round docs-meet" title="Join a call">
          <I n="videocam" />
          <Caret />
        </button>
        <div class="docs-share">
          <button>
            <I n="domain" />
            Share
          </button>
          <button aria-label="Quick sharing actions">
            <Caret />
          </button>
        </div>
        <span class="docs-avatar"><I n="person" /></span>
      </div>
    </header>
  );
}

function Outline({ s, model, onClose }: { s: State; model: SheetModel; onClose: () => void }) {
  const sel = currentSel();
  const tabs = s.boss ? [{ id: s.active, title: 'Document review policy' }] : s.tabs;
  const items: { label: string; on: boolean; go?: () => void }[] = s.boss
    ? DOC_POLICY.map(([title]) => ({ label: title, on: false }))
    : model.rows.flatMap((row, i) => {
        const label = (row.post?.title || row.post?.text || row.post?.author || '').slice(0, 60);
        const go = () => {
          actions.select({ r: i + 1, c: textColumn() });
          actions.focusGrid();
        };
        return label ? [{ label, on: sel.r === i + 1, go }] : [];
      });
  return (
    <aside class="docs-outline">
      <button class="docs-round docs-outline-close" title="Close tabs & outlines" onClick={onClose}>
        <I n="arrowBack" />
      </button>
      <div class="docs-outline-heading">
        Document tabs
        <button class="docs-round" title="Add tab"><I n="add" /></button>
      </div>
      {tabs.map((t) => (
        <>
          <button class={`doc-tab ${t.id === s.active ? 'on' : ''}`} onClick={() => !s.boss && actions.activateTab(t.id)}>
            <I n="article" />
            <span>{t.title}</span>
            {t.id === s.active && <I n="moreVert" />}
          </button>
          {t.id === s.active && (
            <div class="doc-outline-items">
              {items.map((x) => (
                <button class={x.on ? 'active' : ''} onClick={x.go}>
                  {x.label}
                </button>
              ))}
            </div>
          )}
        </>
      ))}
    </aside>
  );
}

function BossDocument() {
  return (
    <>
      <h1>Document review policy</h1>
      {DOC_POLICY.map(([title, text], i) => (
        <section>
          <h2>
            {i + 1}. {title}
          </h2>
          <p>{text}</p>
        </section>
      ))}
    </>
  );
}

const titled = (row: SheetModel['rows'][number], i: number) => !!row.post?.title && (row.tone === 'strong' || i === 0);

function Items({ s, model }: { s: State; model: SheetModel }) {
  const sel = currentSel();
  const rows: ComponentChildren = model.rows.map(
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
          {titled(row, i) && <h1>{row.post.title}</h1>}
          <div class="doc-byline">
            <span class="doc-chip">
              <I n="person" />
              {row.post.author}
            </span>
            {formatTime(row.post.time) || row.post.timeLabel} · {row.post.ordinal || row.no}
          </div>
          <PostBody post={row.post} row={i + 1} titled={titled(row, i)} />
        </section>
      ),
  );
  return (
    <>
      {!model.rows.length && (
        <EmptySheet s={s}>Chưa có nội dung. Bấm R để tải lại.</EmptySheet>
      )}
      {rows}
      {model.pageable && !!model.rows.length && (
        <button class="reader-load" disabled={s.loading} onClick={() => actions.loadMore()}>
          Tải thêm
        </button>
      )}
    </>
  );
}

export function DocsApp({ s, model }: { s: State; model: SheetModel }) {
  const scroll = useSelScroll(s, model);
  const [outline, setOutline] = useState(true);
  return (
    <>
      <Header s={s} />
      <Toolbar s={s} />
      <div class={`docs-body ${outline ? '' : 'no-outline'}`} style={{ '--column': `${COLUMN * s.settings.zoom}px` }}>
        <div class="docs-ruler">
          <div>
            <i class="docs-indent-first" />
            <i class="docs-indent" />
            <i class="docs-indent right" />
          </div>
        </div>
        <div class="reading-wrap">
          {outline ? (
            <Outline s={s} model={model} onClose={() => setOutline(false)} />
          ) : (
            <button class="docs-round docs-outline-open" title="Show tabs & outlines" onClick={() => setOutline(true)}>
              <I n="listBulleted" />
            </button>
          )}
          <div class="scroller docs-scroller" tabIndex={0} {...scroll}>
            <article class="docs-page">
              {/* Zoom the text, not the column: the ruler markers sit at the column's edges. */}
              <div style={{ zoom: s.settings.zoom }}>{s.boss ? <BossDocument /> : <Items s={s} model={model} />}</div>
            </article>
          </div>
          {s.find && !s.boss && <FindBar s={s} />}
          {!s.boss && s.pager[s.active] && (
            <div class="docs-pager">
              <Pager s={s} />
            </div>
          )}
          <button class="docs-side-panel" title="Show side panel">
            <I n="chevronLeft" />
          </button>
        </div>
      </div>
    </>
  );
}
