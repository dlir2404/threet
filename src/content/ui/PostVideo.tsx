import { useEffect, useState } from 'preact/hooks';
import type { Media } from '../../shared/types';
import { actions } from '../actions';
import { frameOf, videoFor } from '../media';
import { I } from './common';
import { DirectVideo, VideoMirror } from './Video';

/** A video inside a post: its poster with a play button; plays in place when clicked. */
export function PostVideo({ media, index, code }: { media: Media[]; index: number; code: string }) {
  const m = media[index];
  const [playing, setPlaying] = useState(false);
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
  if (playing && m.play) return <DirectVideo src={m.play} poster={poster} />;
  if (playing && m.vkey) return <VideoMirror vkey={m.vkey} code={code} poster={poster} />;
  return (
    <button
      class={`post-video ${poster || m.play ? '' : 'blank'}`}
      title="Play video"
      aria-label="Play video"
      onClick={(e) => {
        e.stopPropagation();
        if (m.play || m.vkey) setPlaying(true);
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
