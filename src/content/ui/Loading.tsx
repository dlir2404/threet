import { useEffect, useState } from 'preact/hooks';
import type { State } from '../store';

/** A thread loads in a hidden frame that reports nothing back: call it empty only after this long. */
const PATIENCE_MS = 12_000;

/** Whether an empty sheet is still being fetched, rather than really empty. */
export function useWaiting(s: State, rows: number): boolean {
  const [gaveUp, setGaveUp] = useState<string>();
  useEffect(() => {
    setGaveUp(undefined);
    if (rows) return;
    const timer = setTimeout(() => setGaveUp(s.active), PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [s.active, !rows]);
  return !rows && !s.boss && (s.loading || gaveUp !== s.active);
}

const WIDTHS = [[92, 78, 45], [84, 60], [95, 88, 70], [55]];
/** Grey outlines of messages that are on their way. */
export function Skeleton({ n = 3 }: { n?: number }) {
  return (
    <div class="skeleton" role="status" aria-label="Đang tải">
      {Array.from({ length: n }, (_, i) => (
        <div class="sk-item" key={i}>
          <i class="sk-face" />
          <div>
            <i style={{ width: 130 }} />
            {WIDTHS[i % WIDTHS.length].map((w) => (
              <i key={w} style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** What an empty sheet shows: outlines while loading, then a hint. */
export function EmptySheet({ s, n, children }: { s: State; n?: number; children: string }) {
  return useWaiting(s, 0) ? <Skeleton n={n} /> : <p class="reading-empty">{children}</p>;
}
