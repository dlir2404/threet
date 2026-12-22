// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { parseGroups, parseStatus, parseThread, timeOfId } from '../src/sites/x/parser';
import { x } from '../src/sites/x';
import { siteForHost } from '../src/sites';

// Synthetic markup mirroring X's structure (no real user data).
const A = '2135098332821311956', B = '2135100014582263906', C = '2135101631008247874', D = '2135230281749872827', E = '2135230281749872900';
const bar = (r: string, t: string, l: string, v = '') => `<div role="group">
  <div data-engagement-action="reply"><button><span><svg></svg><span>${r}</span></span></button></div>
  <div data-engagement-action="retweet"><button><span><svg></svg><span>${t}</span></span></button></div>
  <div data-engagement-action="like"><button><span><svg></svg><span>${l}</span></span></button></div>
  ${v && `<div data-engagement-action="generic"><button><span>${v}</span></button></div>`}</div>`;
const who = (u: string) => `<a href="/${u}"><img alt="@${u}" src="https://pbs.twimg.com/profile_images/1/${u}_normal.jpg"></a>
  <div><span><a href="/${u}"><div dir="auto">${u} name</div></a></span><span><a href="/${u}"><span dir="ltr">@${u}</span></a></span></div>`;
const post = (u: string, id: string, text: string, more = '', pre = '') => `<div role="article" data-href="/${u}/status/${id}"><a aria-hidden="true" href="/${u}/status/${id}"></a>
  <article role="none">${pre}${who(u)}<a id="r-time" href="/${u}/status/${id}">11h</a>
  <div dir="auto" lang="en"><span id="r-text">${text}</span></div>${more}</article></div>`;
const quote = `<div data-slot="embedded-tweet-frame" role="link" data-href="/dave/status/${D}"><a aria-hidden="true" href="/dave/status/${D}"></a><article>
  <img alt="@dave" src="https://pbs.twimg.com/profile_images/2/dave_normal.jpg"><span dir="ltr">@dave</span><div dir="auto" lang="en"><span>Quoted words</span></div>
  <img src="https://pbs.twimg.com/media/QQ?format=jpg&name=large"></article></div>`;
const FEED = `<main><ul>
  <li>${post('alice', A, 'Hello <a href="/bob">@bob</a> there\nsecond line', `<img width="1920" height="1280" alt="Earth" src="https://pbs.twimg.com/media/AA?format=jpg&name=large">${bar('231', '4.1K', '19K', '1.4M')}`, '<div id="r-social"><span>Pinned</span></div>')}</li>
  <li>${post('shop', E, 'Buy now', bar('', '', ''), '<div id="r-promoted">Ad</div>')}</li>
  <li>${post('bob', B, 'Look at this', quote + bar('', '', '3'))}</li>
  <li>${post('carol', C, 'News', `<div><a href="https://t.co/abc" target="_blank"><img src="https://pbs.twimg.com/card_img/1/x?format=jpg"><div dir="auto">A headline</div></a><a href="https://t.co/abc" target="_blank"><div>From example.org</div></a></div>
     <div role="group"><video poster="https://pbs.twimg.com/amplify_video_thumb/9/img/p" src="blob:https://x.com/1"></video><img src="https://pbs.twimg.com/amplify_video_thumb/9/img/p"></div>${bar('1', '', '')}`)}</li>
  </ul></main>`;
const THREAD = `<main><section><ul>
  <li>${post('carol', C, 'The question', bar('1', '', ''))}</li>
  <li><article>${who('alice')}<div dir="auto" lang="en"><span>The answer</span></div><a href="/alice/status/${A}/photo/1">View media</a>
    <a href="/alice/status/${A}">2:41 AM · Dec 22, 2026</a><a href="/alice/status/${A}"><div>1.4M</div><div>Views</div></a>${bar('2', '1', '5')}</article></li>
  <li>${post('bob', B, 'A reply', bar('1', '', ''))}${post('alice', D, 'Answer to the reply', bar('', '', ''))}</li>
  <li><button>Show more replies</button></li>
  <li><h2>Discover more</h2></li>
  <li>${post('zed', E, 'Unrelated', bar('', '', ''))}</li>
  </ul></section></main>`;
const OLD = `<main><div>
  <div data-testid="cellInnerDiv"><article data-testid="tweet" role="article"><span data-testid="socialContext">Bob reposted</span>
    <img src="https://pbs.twimg.com/profile_images/3/a_normal.jpg"><div data-testid="User-Name"><a href="/alice"><span>Alice</span></a><a href="/alice"><span>@alice</span></a><a href="/alice/status/${A}"><time datetime="2026-12-21T19:41:00.000Z">11h</time></a></div>
    <div data-testid="tweetText" dir="auto" lang="vi"><span>Xin chào </span><img alt="👨‍👩‍👧"></div>
    <div role="link" tabindex="0"><div data-testid="User-Name"><span>@dave</span></div><div data-testid="tweetText" dir="auto" lang="en"><span>Old quote</span></div></div>
    <div role="group"><button data-testid="reply"><span>4</span></button><button data-testid="unretweet"><span>2</span></button><button data-testid="unlike"><span>9</span></button><a href="/alice/status/${A}/analytics"><span>1K</span></a></div></article></div>
  <div data-testid="cellInnerDiv"><article data-testid="tweet" role="article"><div data-testid="User-Name"><span>@shop</span></div><div data-testid="tweetText" lang="en" dir="auto">Ad text</div><a href="/shop/status/${E}/analytics">1</a></article></div>
  </div></main>`;
const doc = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe('x routes', () => {
  it('classifies paths', () => {
    expect(x.routeOf('/home')).toEqual({ kind: 'feed', path: '/' });
    expect(x.routeOf(`/alice/status/${A}/photo/1`)).toEqual({ kind: 'thread', path: `/alice/status/${A}`, code: A });
    expect(x.routeOf('/alice/with_replies').kind).toBe('profile');
    expect(x.routeOf('/i/bookmarks').kind).toBe('feed');
    for (const p of ['/messages', '/settings/account', '/i/flow/login', '/notifications']) expect(x.routeOf(p).kind).toBe('other');
    expect(parseStatus(`https://twitter.com/alice/status/${A}?s=20`)).toEqual({ user: 'alice', id: A });
    expect(parseStatus(`https://example.com/alice/status/${A}`)).toBeNull();
  });
  it('matches hosts', () => {
    expect(siteForHost('x.com')?.id).toBe('x');
    expect(siteForHost('netflix.com')).toBeUndefined();
  });
  it('reads the time from the id', () => {
    expect(timeOfId(A)?.slice(0, 13)).toBe('2026-12-21T19');
    expect(timeOfId('20')).toBeUndefined();
  });
});

describe('x feed', () => {
  const posts = parseGroups(doc(FEED)).flatMap((g) => g.posts);
  it('reads posts and leaves out ads', () => {
    expect(posts.map((p) => p.author)).toEqual(['alice', 'bob', 'carol']);
    expect(posts[0]).toMatchObject({ code: A, path: `/alice/status/${A}`, text: 'Hello @bob there\nsecond line', timeLabel: '11h', badges: ['Pinned'], counts: { reply: '231', repost: '4.1K', like: '19K', view: '1.4M' } });
    expect(posts[0].media).toMatchObject([{ kind: 'image', alt: 'Earth', width: 1920 }]);
    expect(posts[0].avatar).toContain('alice_normal');
  });
  it('keeps the quoted post apart', () => {
    expect(posts[1]).toMatchObject({ text: 'Look at this', media: [], quoted: { code: D, author: 'dave', text: 'Quoted words' } });
    expect(posts[1].quoted!.media).toHaveLength(1);
  });
  it('reads link previews and videos', () => {
    expect(posts[2].link).toEqual({ url: 'https://t.co/abc', title: 'A headline', domain: 'example.org' });
    expect(posts[2].media).toMatchObject([{ kind: 'video', vkey: `${C}:v0`, play: undefined, full: 'https://pbs.twimg.com/amplify_video_thumb/9/img/p' }]);
  });
});

describe('x thread', () => {
  it('orders ancestors, focal post and replies, and stops at suggestions', () => {
    const rows = parseThread(doc(THREAD), A);
    expect(rows.map((r) => [r.post.author, r.depth, !!r.ancestor, !!r.focal])).toEqual([
      ['carol', 0, true, false],
      ['alice', 0, false, true],
      ['bob', 1, false, false],
      ['alice', 2, false, false],
    ]);
    expect(rows[1].post.counts).toEqual({ reply: '2', repost: '1', like: '5', view: '1.4M' });
  });
});

describe('older x markup', () => {
  it('reads the same fields', () => {
    const posts = parseGroups(doc(OLD)).flatMap((g) => g.posts);
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatchObject({ code: A, author: 'alice', text: 'Xin chào 👨‍👩‍👧', badges: ['Bob reposted'], counts: { reply: '4', repost: '2', like: '9', view: '1K' }, quoted: { author: 'dave', text: 'Old quote' } });
  });
});
