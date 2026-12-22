import { useMemo } from 'preact/hooks';
import { actions } from '../actions';
import { buildModel } from '../sheet';
import { store, type State } from '../store';
import { skins, type SkinId } from '../skins';
import { isDark } from '../theme';
import { Donate } from './Donate';
import { Guide } from './Guide';
import { UpdateDialog } from './Update';
import { DirectVideo, VideoMirror } from './Video';
import { I, useStore, type MenuItem } from './common';

const OWN_PROGRESS: SkinId[] = ['outlook', 'github', 'teams', 'jira', 'notion', 'chatgpt', 'zalo', 'confluence', 'linear', 'trello', 'law'];

export function App() {
  const s = useStore();
  const model = useMemo(
    () => buildModel(s),
    [s.boss, s.active, s.tabs, s.lists, s.threads, s.settings.colWidths, s.settings.colTitles, s.find?.query, s.find?.user, s.find?.filter],
  );

  if (!s.settings.enabled || !s.visible) return null;

  const skin = skins[s.settings.skin];
  return (
    <div
      class={`app skin-${s.settings.skin} ${isDark(s.settings, s.systemDark) ? 'dark' : ''}`}
      onMouseDown={(e) => {
        if (s.menu && !(e.target as HTMLElement).closest('.menu, .mi, .tb, .stab, .round-btn')) store.set({ menu: undefined });
      }}
    >
      <skin.App s={s} model={model} />
      {s.menu && <Menu />}
      {/* These skins show a progress line instead. */}
      {s.toast && !s.boss && !(s.toast === 'Working…' && OWN_PROGRESS.includes(s.settings.skin)) && <div class="toast">{s.toast}</div>}
      {s.help && <Guide s={s} />}
      {s.updateOpen && s.update && !s.boss && <UpdateDialog info={s.update} current={chrome.runtime.getManifest().version} />}
      {s.donateOpen && !s.boss && <Donate />}
      {s.lightbox && <Lightbox lb={s.lightbox} />}
    </div>
  );
}

function Lightbox({ lb }: { lb: NonNullable<State['lightbox']> }) {
  const cur = lb.items[lb.index];
  const many = lb.items.length > 1;
  const stop = (e: Event) => e.stopPropagation();
  return (
    <div class="lightbox" onMouseDown={() => store.set({ lightbox: undefined })}>
      <div class="lb-stage" onMouseDown={stop}>
        {cur.video && cur.play ? (
          <DirectVideo key={cur.play} src={cur.play} poster={cur.src || undefined} />
        ) : cur.video && cur.vkey && cur.code ? (
          <VideoMirror key={cur.vkey} vkey={cur.vkey} code={cur.code} poster={cur.src || undefined} />
        ) : (
          <img src={cur.src} alt={cur.alt ?? ''} referrerpolicy="origin-when-cross-origin" />
        )}
      </div>
      {many && (
        <>
          <button class="round-btn lb-nav prev" title="Previous (←)" onMouseDown={(e) => { stop(e); actions.stepMedia(-1); }}><I n="chevronLeft" /></button>
          <button class="round-btn lb-nav next" title="Next (→)" onMouseDown={(e) => { stop(e); actions.stepMedia(1); }}><I n="chevronRight" /></button>
          <div class="lb-count">{lb.index + 1} / {lb.items.length}</div>
          <div class="lb-strip" onMouseDown={stop}>
            {lb.items.map((it, i) => (
              <button class={`lb-thumb ${i === lb.index ? 'on' : ''}`} onMouseDown={() => store.set({ lightbox: { ...lb, index: i } })}>
                {it.src ? <img src={it.src} referrerpolicy="origin-when-cross-origin" /> : <span class="lb-noimg" />}
                {it.video && <I n="playCircle" />}
              </button>
            ))}
          </div>
        </>
      )}
      {cur.alt && <div class="lb-cap">{cur.alt}</div>}
      <button class="round-btn x" title="Close (Esc)"><I n="close" /></button>
    </div>
  );
}

function Menu() {
  const m = store.state.menu!;
  const style: Record<string, string> = { left: `${m.x}px` };
  if (m.y != null) style.top = `${m.y}px`;
  if (m.bottom != null) style.bottom = `${m.bottom}px`;
  return (
    <div class={`menu ${m.compact ? 'compact' : ''}`} style={style} onMouseDown={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
      {(m.items as MenuItem[]).map((it) =>
        it.sep ? (
          <div class="hr" />
        ) : (
          <div
            class={`it ${it.disabled ? 'dis' : ''}`}
            onClick={() => {
              if (it.disabled) return;
              store.set({ menu: undefined });
              it.action?.();
              actions.focusGrid();
            }}
          >
            <span class="ic">{it.checked ? <I n="check" /> : it.icon ? <I n={it.icon} /> : null}</span>
            <span class="lb">{it.label}</span>
            {it.shortcut && <span class="sc">{it.shortcut}</span>}
            {it.sub && <span class="sub"><I n="arrowRight" /></span>}
          </div>
        ),
      )}
    </div>
  );
}
