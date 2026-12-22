import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import type { Media } from '../../shared/types';
import { actions } from '../actions';
import { store } from '../store';
import { frameOf, videoFor } from '../media';
import { I } from './common';
import { DirectVideo, VideoMirror } from './Video';

interface Size {
  width: number;
  height: number;
}
/**
 * The video being played. A post is drawn anew when its thread arrives, or changes: the new copy
 * takes the player over from the old one.
 */
let current: { id: string; size: Size; leftAt?: number } | undefined;
/** The post may come back without its video at first. */
const HANDOVER_MS = 8000;

/** A video inside a post: its poster with a play button; plays in place when clicked. */
export function PostVideo({ media, index, code }: { media: Media[]; index: number; code: string }) {
  const m = media[index];
  // Per sheet: leaving a thread stops its video.
  const id = `${store.state.active} ${m.vkey ?? m.play ?? ''}`;
  /** Size of the still, kept by the player that replaces it. */
  const [playing, setPlaying] = useState<Size | undefined>(() =>
    current?.id === id && current.leftAt && Date.now() - current.leftAt < HANDOVER_MS ? current.size : undefined,
  );
  useLayoutEffect(() => {
    if (!playing) return;
    const mine = (current = { id, size: playing });
    return () => {
      if (current === mine) current = { ...mine, leftAt: Date.now() };
    };
  }, [playing, id]);
  const [frame, setFrame] = useState<string>();
  const [broken, setBroken] = useState<string>();
  const poster = [m.full, frame].find((x) => x && x !== broken);
  // The site drops the poster of a video that has started: take a frame of it instead.
  useEffect(() => {
    if (poster || m.play || !m.vkey) return;
    let tries = 0;
    const timer = setInterval(() => {
      const el = videoFor(m.vkey!);
      const got = el && frameOf(el);
      if (got) setFrame(got);
      if (got || ++tries >= 20) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [m.vkey, !m.play, !poster]);
  if (playing)
    return (
      <div class="post-player" style={{ width: Math.max(playing.width, 240), height: playing.height }}>
        {m.play ? <DirectVideo src={m.play} poster={poster} /> : <VideoMirror vkey={m.vkey!} code={code} poster={poster} />}
      </div>
    );
  return (
    <button
      class={`post-video ${poster || m.play ? '' : 'blank'}`}
      title="Play video"
      aria-label="Play video"
      onClick={(e) => {
        e.stopPropagation();
        const { offsetWidth: width, offsetHeight: height } = e.currentTarget;
        if (m.play || m.vkey) setPlaying({ width, height });
        else actions.openMedia(media, index, code);
      }}
    >
      {poster && <img src={poster} alt={m.alt || ''} referrerpolicy="origin-when-cross-origin" onError={() => setBroken(poster)} />}
      {/* No poster: a still from the start of the file, past the usual black first frames. */}
      {!poster && m.play && <video src={`${m.play}#t=1`} muted playsInline preload="metadata" />}
      <i>
        <I n="playArrow" />
      </i>
    </button>
  );
}
