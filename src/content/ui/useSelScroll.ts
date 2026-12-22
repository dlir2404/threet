import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { actions, currentSel } from '../actions';
import type { State } from '../store';
import type { SheetModel } from '../sheet';
import { site } from '../site';

/**
 * Selection and loading for document/message layouts; grid keeps its frozen-cell geometry.
 * `sheet` is the one shown here: a list beside an open thread is not the active sheet.
 */
export function useSelScroll(s: State, model: SheetModel, sheet = s.active) {
  const ref = useRef<HTMLDivElement>(null);
  const sel = currentSel();
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => {
    const sc = ref.current;
    const row = sc?.querySelector<HTMLElement>(`[data-row="${sel.r}"]`);
    if (!sc || !row) return;
    const a = sc.getBoundingClientRect(),
      b = row.getBoundingClientRect();
    if (b.top < a.top + 12) sc.scrollTop += b.top - a.top - 12;
    else if (b.bottom > a.bottom - 12) sc.scrollTop += Math.min(b.bottom - a.bottom + 12, b.top - a.top - 12);
  }, [sel.r, s.active, s.boss, s.settings.zoom]);
  const onScroll = () => {
    const sc = ref.current;
    if (!sc || site().mode === 'pages' || s.boss || s.loading || !model.pageable || !model.rows.length)
      return;
    // Start a screen early, so there usually is more by the time the end is reached.
    if (sc.scrollHeight - sc.scrollTop - sc.clientHeight < Math.max(400, sc.clientHeight)) actions.loadMore(true, sheet);
  };
  useEffect(() => {
    const timer = setTimeout(onScroll, 400);
    return () => clearTimeout(timer);
  }, [s.active, s.loading, model.rows.length, s.boss]);
  return { ref, onScroll, onWheel: actions.userActivity, onPointerDown: actions.userActivity };
}
