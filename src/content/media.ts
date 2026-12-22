/**
 * Live <video> registry shared by site adapters. Sites stream video through MediaSource (blob:
 * URLs) that can't be reused, but a live element can be mirrored with captureStream()
 * (ui/Video.tsx). Adapters register each video under a media key ("<postId>:v<n>").
 */
const videoEls = new Map<string, WeakRef<HTMLVideoElement>[]>();

/** The same post can be on the page twice (feed and the iframe of its thread): `doc` says which is preferred. */
export function videoFor(vkey: string, doc?: Document | null): HTMLVideoElement | null {
  const live = (videoEls.get(vkey) ?? []).map((r) => r.deref()).filter((el): el is HTMLVideoElement => !!el?.isConnected);
  return live.find((el) => el.ownerDocument === doc) ?? live[live.length - 1] ?? null;
}

/** Frames grabbed from playing videos, used as their poster once Threads drops the poster image. */
const frames = new WeakMap<HTMLVideoElement, string>();

export function frameOf(v: HTMLVideoElement): string | undefined {
  const done = frames.get(v);
  if (done) return done;
  if (v.readyState < 2 || !v.videoWidth) return undefined;
  try {
    const scale = Math.min(1, 480 / v.videoWidth);
    const c = v.ownerDocument.createElement('canvas');
    c.width = Math.round(v.videoWidth * scale);
    c.height = Math.round(v.videoHeight * scale);
    c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', 0.7);
    frames.set(v, url);
    return url;
  } catch {
    return undefined; // tainted canvas: no poster
  }
}

export function registerVideo(vkey: string, el: HTMLVideoElement) {
  const others = (videoEls.get(vkey) ?? []).filter((r) => r.deref()?.isConnected && r.deref() !== el);
  videoEls.set(vkey, [...others, new WeakRef(el)]);
}
