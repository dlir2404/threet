import hosts from '../hosts.json';
import type { Route, Site } from '../types';
import { findList, indexItems, parseGroups, parseStatus, parseThread, POST_SEL, statusPath } from './parser';

/** X (x.com, twitter.com). */

/** First path segments that are not user names. */
const PAGES = new Set(['i', 'home', 'explore', 'search', 'notifications', 'messages', 'settings', 'compose', 'login', 'signup', 'logout', 'account', 'jobs', 'tos', 'privacy', 'about', 'download', 'hashtag', 'intent', 'share', 'oauth', 'following', 'followers']);

const FEEDS: Record<string, string> = { '/': 'Overview', '/explore': 'Explore', '/search': 'Search', '/i/bookmarks': 'Bookmarks' };

function routeOf(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/';
  const ref = parseStatus(path);
  if (ref) return { kind: 'thread', path: statusPath(ref), code: ref.id };
  // The home feed is the first sheet, whose id is "/".
  if (path === '/home') return { kind: 'feed', path: '/' };
  if (path in FEEDS || /^\/(hashtag\/[^/]+|i\/lists\/\d+|i\/communities\/\d+)$/.test(path)) return { kind: 'feed', path };
  const m = /^\/(\w+)(\/(with_replies|media|likes|highlights|articles|reposts))?$/.exec(path);
  if (m && !PAGES.has(m[1].toLowerCase())) return { kind: 'profile', path };
  return { kind: 'other', path };
}

export const x: Site = {
  id: 'x',
  name: hosts.x.name,
  domains: hosts.x.domains,
  mode: 'live',
  // X lets its own pages frame each other.
  frames: true,

  routeOf,
  tabTitle(route, post) {
    if (route.kind === 'thread') return post ? `@${post.author}` : `#${route.code?.slice(-6)}`;
    if (route.kind === 'profile') return `@${route.path.slice(1)}`;
    return FEEDS[route.path] ?? (route.path.startsWith('/hashtag/') ? `#${decodeURIComponent(route.path.slice(9))}` : 'List');
  },
  postRoute(href) {
    const ref = parseStatus(href);
    return ref ? { kind: 'thread', path: statusPath(ref), code: ref.id } : null;
  },

  columns: [
    { key: 'no', header: 'No', width: 52, align: 'right', kind: 'num' },
    { key: 'author', header: 'Reporter', width: 140 },
    { key: 'time', header: 'Updated', width: 118 },
    { key: 'text', header: 'Description', width: 600, wrap: true },
    { key: 'like', header: 'Votes', width: 68, align: 'right', kind: 'num', metric: 'like' },
    { key: 'reply', header: 'Comments', width: 86, align: 'right', kind: 'num', metric: 'reply' },
    { key: 'repost', header: 'Reposts', width: 74, align: 'right', kind: 'num', metric: 'repost' },
    { key: 'view', header: 'Views', width: 68, align: 'right', kind: 'num', metric: 'view' },
    { key: 'media', header: 'Attachment', width: 150, kind: 'media' },
    { key: 'ref', header: 'Ticket ID', width: 170, kind: 'link' },
  ],
  replyMetric: 'reply',

  postSelector: POST_SEL,
  findList,
  parseGroups,
  parseThread,
  indexItems,

  refresh(doc) {
    doc.querySelector<HTMLAnchorElement>('a[href="/home"]')?.click();
  },
};
