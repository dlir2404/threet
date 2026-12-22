import type { Counts, Media, Post, PostGroup, ThreadRow } from '../../shared/types';
import { listOf, markInline, onScreen, textOf } from '../../content/dom';
import { registerVideo } from '../../content/media';

/**
 * Reads posts out of the live X DOM. Two generations of markup are understood:
 *  - the current one (checked on x.com, Dec 2026): <div role="article" data-href="/user/status/ID">,
 *    parts found by the end of their ids (-social, -promoted), buttons with data-engagement-action,
 *    quoted posts in [role="link"][data-href]. The focal post of a detail page is a bare <article>;
 *  - the older one: <article data-testid="tweet"> with data-testid on every part.
 * Class names are generated, so nothing relies on them.
 */

export const POST_SEL = '[role="article"], article';
const QUOTE_SEL = '[role="link"][data-href*="/status/"], [data-slot="embedded-tweet-frame"], div[role="link"]:has([data-testid="User-Name"])';
const TEXT_SEL = '[data-testid="tweetText"], [dir="auto"][lang]';

const STATUS_RE = /^(?:https?:\/\/(?:[\w-]+\.)?(?:x|twitter)\.com)?\/(?:i\/web|([A-Za-z0-9_]+))\/status\/(\d+)/;

export function parseStatus(href: string | null | undefined): { user: string; id: string } | null {
  const m = STATUS_RE.exec(href ?? '');
  return m ? { user: m[1] ?? 'i', id: m[2] } : null;
}
export const statusPath = (p: { user: string; id: string }) => `/${p.user}/status/${p.id}`;

/** Post ids hold the moment of posting; the page itself only says "11h". */
export function timeOfId(id: string): string | undefined {
  const ms = Number(BigInt(id) >> 22n);
  // Ids from before November 2010 were plain counters.
  return ms > 0 && id.length > 11 ? new Date(ms + 1288834974657).toISOString() : undefined;
}

/** "/ID" itself, not its photos, likes or analytics. */
const isPermalink = (a: Element) => /\/status\/\d+\/?(?:[?#].*)?$/.test(a.getAttribute('href') ?? '');

function refOf(root: Element): { user: string; id: string } | null {
  const own = parseStatus(root.getAttribute('data-href'));
  if (own) return own;
  const links = Array.from(root.querySelectorAll('a[href*="/status/"]')).filter((a) => a.closest(QUOTE_SEL) === root.closest(QUOTE_SEL));
  const timed = links.find((a) => a.querySelector('time'));
  if (timed) return parseStatus(timed.getAttribute('href'));
  // Older markup without a time: an ad.
  if (root.matches('[data-testid="tweet"]')) return null;
  return parseStatus(links.find((a) => isPermalink(a) && textOf(a))?.getAttribute('href'));
}

export function parsePost(root: Element, quotedIn?: Post): Post | null {
  if (!quotedIn && root.querySelector('[id$="-promoted"]')) return null;
  const quote = Array.from(root.querySelectorAll(QUOTE_SEL)).find((q) => q !== root);
  const own = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(sel)).filter((el) => !quote?.contains(el));

  const handle = own('span, div').find((e) => !e.children.length && /^@\w+$/.test(e.textContent?.trim() ?? '') && !e.closest(TEXT_SEL));
  const name = handle?.textContent?.trim().slice(1);
  let ref = refOf(root);
  // The older markup does not link quoted posts: show them, though they cannot be opened.
  if (!ref && quotedIn && name) ref = { user: name, id: '' };
  if (!ref) return null;
  const author = ref.user === 'i' ? name ?? 'i' : ref.user;

  const textEl = own(TEXT_SEL)[0];
  let text = '';
  if (textEl) {
    const clone = textEl.cloneNode(true) as Element;
    markInline(textEl, clone);
    text = textOf(clone);
  }

  // Link preview: an outbound link beside the text, with a picture and/or a title.
  const outside = own<HTMLAnchorElement>('a[href^="http"]').filter((a) => !a.closest(TEXT_SEL));
  const card = outside.find((a) => a.querySelector('img, [dir="auto"]') || a.closest('[data-testid="card.wrapper"]'));
  const cards = outside.filter((a) => a.getAttribute('href') === card?.getAttribute('href'));
  let link: Post['link'];
  if (cards.length) {
    const url = cards[0].getAttribute('href')!;
    const words = cards.map(textOf).join('\n').split('\n').map((t) => t.trim()).filter(Boolean);
    const domain = words.map((w) => /(?:^|\s)((?:[\w-]+\.)+[a-z]{2,})$/i.exec(w)?.[1]).filter(Boolean).pop() ?? new URL(url).hostname;
    link = { url, title: words.find((w) => !w.endsWith(domain)) ?? domain, domain };
  }

  const media: Media[] = [];
  const videos = own<HTMLVideoElement>('video');
  for (const img of own<HTMLImageElement>('img')) {
    const src = img.getAttribute('src') ?? '';
    if (!/\/\/pbs\.twimg\.com\/media\//.test(src) || cards.some((c) => c.contains(img))) continue;
    media.push({
      kind: 'image',
      src,
      alt: img.getAttribute('alt') || undefined,
      width: parseInt(img.getAttribute('width') ?? '', 10) || undefined,
      height: parseInt(img.getAttribute('height') ?? '', 10) || undefined,
    });
  }
  // A video the page has not mounted yet is only its thumbnail.
  const thumbs = own<HTMLImageElement>('img[src*="video_thumb/"]').map((i) => i.getAttribute('src')!);
  const count = Math.max(videos.length, new Set(thumbs).size);
  for (let i = 0; i < count; i++) {
    const v = videos[i];
    const vkey = `${ref.id}:v${i}`;
    if (v) registerVideo(vkey, v);
    const src = v?.getAttribute('src') || v?.querySelector('source')?.getAttribute('src') || '';
    media.push({ kind: 'video', src, full: v?.getAttribute('poster') || [...new Set(thumbs)][i], play: /^https:/.test(src) ? src : undefined, vkey });
  }

  const number = (sel: string) => {
    const t = textOf(own(sel)[0] ?? root.ownerDocument.createElement('i'));
    return /^\d/.test(t) ? t : '';
  };
  const button = (action: string) => number(`[data-engagement-action$="${action}"], button[data-testid$="${action}"]`);
  const counts: Counts = {
    like: button('like'),
    reply: button('reply'),
    repost: button('retweet'),
    view: number('[data-engagement-action="generic"], a[href$="/analytics"]') || (own('a[href*="/status/"]').filter(isPermalink).map((a) => /^\d[\d.,]*\s?\p{L}*(?=\n)/u.exec(textOf(a))?.[0]).find(Boolean) ?? ''),
  };

  const post: Post = {
    code: ref.id,
    path: ref.id ? statusPath(ref) : '',
    author,
    avatar: own('img[src*="/profile_images/"]')[0]?.getAttribute('src') ?? undefined,
    time: ref.id ? timeOfId(ref.id) : undefined,
    timeLabel: textOf(own('a[id$="-time"], time')[0] ?? root.ownerDocument.createElement('i')) || undefined,
    text,
    media,
    counts,
    link,
    badges: own('[id$="-social"], [data-testid="socialContext"]').map(textOf).filter(Boolean).slice(0, 1),
  };
  if (quote && !quotedIn) post.quoted = parsePost(quote, post) ?? undefined;
  return post;
}

/** Posts on screen, without the ones quoted inside them. */
function containers(scope: ParentNode): Element[] {
  return onScreen(Array.from(scope.querySelectorAll(POST_SEL)).filter((c) => !c.parentElement?.closest(`${POST_SEL}, ${QUOTE_SEL}`) && refOf(c)));
}

export function findList(scope: ParentNode): Element | null {
  return listOf(containers(scope));
}

export function parseGroups(scope: ParentNode, list: Element | null = findList(scope)): PostGroup[] {
  if (!list) return [];
  return Array.from(list.children).flatMap((item) => {
    const posts = postsIn(item);
    return posts.length ? [{ posts }] : [];
  });
}

const itemContainers = (item: Element) => (item.matches(POST_SEL) ? [item] : containers(item));
const postsIn = (item: Element) => itemContainers(item).flatMap((c) => parsePost(c) ?? []);

/** Posts above the focal one are what it answers; each item below is a reply, with answers to it. */
export function parseThread(scope: ParentNode, focalCode: string): ThreadRow[] {
  const all = containers(scope);
  const focalEl = all.find((c) => refOf(c)?.id === focalCode);
  const list = listOf(all);
  if (!focalEl || !list) return [];
  if (!list.contains(focalEl)) {
    const post = parsePost(focalEl);
    return post ? [{ post, depth: 0, focal: true }] : [];
  }
  const rows: ThreadRow[] = [];
  let seen = false;
  for (const item of Array.from(list.children)) {
    const posts = postsIn(item);
    // Below the replies X suggests other posts, under a heading of their own.
    if (!posts.length && seen && item.querySelector('h2, [role="heading"]')) break;
    let depth = 1;
    for (const post of posts) {
      if (post.code === focalCode) {
        seen = true;
        rows.push({ post, depth: 0, focal: true });
      } else if (!seen) rows.push({ post, depth: 0, ancestor: true });
      else {
        rows.push({ post, depth });
        depth = 2;
      }
    }
  }
  return rows;
}

export function indexItems(list: Element): Map<string, number> {
  const out = new Map<string, number>();
  Array.from(list.children).forEach((item, i) => {
    for (const c of itemContainers(item)) {
      const id = refOf(c)?.id;
      if (id) out.set(id, i);
    }
  });
  return out;
}
