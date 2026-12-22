import { useEffect, useRef, useState } from 'preact/hooks';
import { liveVideo } from '../driver';
import { playing } from '../media';
import { I } from './common';

/**
 * Plays a Threads video inside the sheet. Threads streams video through MediaSource (blob: URL
 * that can't be reused), so we mirror the page's own <video> with captureStream() and drive that
 * element (play, pause, seek). Sound comes from that source element (the mirror stays muted, so
 * audio never doubles); it starts muted — it's a work sheet after all — and is re-muted on close.
 */

const HOLD = 'data-threet-hold';
type Status = 'loading' | 'ready' | 'missing';

/** Where the last player stopped: when the page or the sheet replaces a video mid-play, the next one goes on from there. */
let left: { key: string; at: number; when: number } | undefined;

function leave(key: string, el: HTMLVideoElement) {
  left = el.ended ? undefined : { key, at: el.currentTime, when: Date.now() };
}

function resume(key: string, el: HTMLVideoElement) {
  if (left?.key === key && Date.now() - left.when < 8000 && el.currentTime < left.at) el.currentTime = left.at;
  left = undefined;
}

function fmt(s: number): string {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function mirror(out: HTMLVideoElement, el: HTMLVideoElement): boolean {
  try {
    out.srcObject = (el as any).captureStream() as MediaStream;
  } catch {
    return false;
  }
  out.play().catch(() => {});
  return true;
}

export function VideoMirror({ vkey, code, poster, compact }: { vkey: string; code: string; poster?: string; compact?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [time, setTime] = useState({ cur: 0, dur: 0, ended: false });
  const [muted, setMuted] = useState(true);
  const [wanted, setWanted] = useState(true);
  const [stuck, setStuck] = useState(false);
  /** Bumped to look the page's video up again after the page has replaced it. */
  const [lookup, setLookup] = useState(0);

  useEffect(() => {
    let alive = true;
    if (!lookup) setStatus('loading');
    setSrc(null);
    liveVideo(vkey, code).then((el) => {
      if (!alive) return;
      if (!el || !ref.current) return setStatus('missing');
      if (!mirror(ref.current, el)) return setStatus('missing');
      // The page may have played it to the end already.
      if (el.ended) el.currentTime = 0;
      resume(vkey, el);
      if (!lookup) setWanted(true);
      setSrc(el);
      setStatus('ready');
    });
    return () => {
      alive = false;
      if (ref.current) ref.current.srcObject = null;
    };
  }, [vkey, lookup]);

  // Give the page's player back as it was, muted and paused, whenever we stop showing it.
  useEffect(() => {
    if (!src) return;
    return () => {
      leave(vkey, src);
      src.removeAttribute(HOLD);
      src.muted = true;
      src.pause();
    };
  }, [src]);

  // The page has its own idea of when a covered video may play. src/page/hold.ts makes it leave the
  // held one alone; if it still stops, start it again, and say so when that gets nowhere.
  useEffect(() => {
    if (!src) return;
    setStuck(false);
    if (!wanted) {
      src.removeAttribute(HOLD);
      src.pause();
      return;
    }
    src.setAttribute(HOLD, '');
    const stopped = ref.current ? playing(ref.current) : undefined;
    let last = src.currentTime;
    let still = 0;
    const keep = () => {
      if (!src.isConnected) return setLookup((n) => n + 1);
      if (src.ended) return setWanted(false);
      if (ref.current?.paused) ref.current.play().catch(() => {});
      still = src.currentTime === last ? still + 1 : 0;
      last = src.currentTime;
      if (src.paused) src.play().catch(() => {});
      setStuck(still >= 12);
    };
    keep();
    // A video that is loaded anew (often on the first play) leaves the mirror frozen: capture it again.
    const reloaded = () => {
      if (ref.current) mirror(ref.current, src);
      keep();
    };
    src.addEventListener('loadeddata', reloaded);
    const id = window.setInterval(keep, 500);
    return () => {
      stopped?.();
      src.removeEventListener('loadeddata', reloaded);
      window.clearInterval(id);
    };
  }, [src, wanted]);

  useEffect(() => {
    if (!src) return;
    const tick = () => setTime({ cur: src.currentTime, dur: src.duration || 0, ended: src.ended });
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [src]);

  useEffect(() => {
    if (src) src.muted = muted;
  }, [muted, src]);

  const stop = (e: Event) => e.stopPropagation();
  const toggle = (e: Event) => {
    stop(e);
    if (!src) return;
    if (!wanted && time.ended) src.currentTime = 0;
    setWanted(!wanted);
  };

  return (
    <div class={`vm ${compact ? 'compact' : ''}`} onClick={stop} onMouseDown={stop}>
      <video ref={ref} poster={poster} muted playsInline onClick={toggle} />
      {status === 'loading' && <div class="vm-status">Đang tải video…</div>}
      {status === 'missing' && (
        <button class="vm-status" onClick={(e) => { stop(e); setStatus('loading'); setLookup((n) => n + 1); }}>
          Chưa lấy được video. Bấm để thử lại, hoặc bấm ⌥T để xem ở trang gốc.
        </button>
      )}
      {status === 'ready' && stuck && <div class="vm-status">Video đang tải chậm hoặc bị trang gốc chặn. Bấm ⌥T để xem ở trang gốc.</div>}
      {status === 'ready' && (
        <div class="vm-bar">
          <button class="vm-btn" title={wanted ? 'Pause' : 'Play'} onClick={toggle}>
            <I n={wanted ? 'pause' : 'playArrow'} />
          </button>
          <input
            class="vm-seek"
            type="range"
            min={0}
            max={time.dur || 0}
            step={0.1}
            value={time.cur}
            onInput={(e) => {
              if (src) src.currentTime = Number((e.target as HTMLInputElement).value);
            }}
          />
          <span class="vm-time">{fmt(time.cur)} / {fmt(time.dur)}</span>
          <button class="vm-btn" title={muted ? 'Unmute' : 'Mute'} onClick={(e) => { stop(e); setMuted(!muted); }}>
            <I n={muted ? 'volumeOff' : 'volumeUp'} />
          </button>
        </div>
      )}
    </div>
  );
}

/** A video the site serves as a plain file (e.g. Reddit's mp4s): native player, muted by default. */
export function DirectVideo({ src, poster, compact }: { src: string; poster?: string; compact?: boolean }) {
  const stop = (e: Event) => e.stopPropagation();
  return (
    <div class={`vm ${compact ? 'compact' : ''}`} onClick={stop} onMouseDown={stop}>
      <video src={src} poster={poster} controls muted autoPlay playsInline preload="metadata" />
    </div>
  );
}
