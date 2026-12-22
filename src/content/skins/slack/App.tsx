import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Post } from '../../../shared/types';
import { actions } from '../../actions';
import { buildModel, textColumn, type SheetModel } from '../../sheet';
import type { State, Tab } from '../../store';
import { SkinMenu, SkinTitle } from '../../ui/SkinControls';
import { EmptySheet } from '../../ui/Loading';
import { PostBody } from '../../ui/PostBody';
import { Pager } from '../../ui/Pager';
import { FindBar } from '../../ui/FindBar';
import { useSelScroll } from '../../ui/useSelScroll';
import { SlackAssistantIcon, SlackIcon, type SlackIconName } from './icons';
import { Avatar, ProfileCard, personKey, SELF_KEY, teamKey } from './avatars';
import { SLACK_MESSAGES } from './boss';
import { clock, dayLabel, daySections, fullStamp } from './time';

/** Channels past this index go under the "Channels" section; the first ones are the team's own. */
const TEAM_CHANNELS = 5;
const isPrivate = (name: string) => /(^|-)private($|-)/.test(name);
const BOSS_CHANNELS = ['general', 'q4-planning', 'announcements', 'leads-private', 'design-review', 'engineering', 'help-desk', 'random'];
const BOSS_DMS = ['Alex Morgan', 'Sam Taylor', 'Jordan Lee'];
/** A member count that stays the same for a channel. */
const members = (channel: string) => 12 + ([...channel].reduce((n, c) => n + c.charCodeAt(0), 0) % 60);
/** Consecutive messages of one author fold together only when they are close in time. */
const FOLD_MS = 5 * 60_000;
function folds(prev: Post | undefined, post: Post): boolean {
  if (!prev || prev.author !== post.author || post.title) return false;
  if (!prev.time || !post.time) return true;
  return Math.abs(Date.parse(post.time) - Date.parse(prev.time)) < FOLD_MS;
}
const count = (v?: string) => (v && v !== '0' ? v : undefined);

/** Mentions and links, coloured like Slack's. */
function messageText(text: string): ComponentChildren {
  return text.split(/(https?:\/\/[^\s<>"]+|(?<![\w@/.])@[\p{L}\d_][\p{L}\d_.-]*)/u).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part[0] === '@') return <span class="slack-mention">{part}</span>;
    return (
      <a class="slack-link" href={part} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
        {part}
      </a>
    );
  });
}

function IconButton({ name, label, onClick }: { name: SlackIconName; label: string; onClick?: () => void }) {
  return (
    <button class="slack-icon-button" title={label} aria-label={label} onClick={onClick}>
      <SlackIcon name={name} />
    </button>
  );
}
function RailItem({
  icon,
  label,
  active = false,
  children,
}: {
  icon?: SlackIconName;
  label: string;
  active?: boolean;
  children?: ComponentChildren;
}) {
  return (
    <div class={`slack-rail-item ${active ? 'active' : ''}`}>
      <span>
        {icon ? <SlackIcon name={icon} /> : <SlackAssistantIcon />}
        {children}
      </span>
      <small>{label}</small>
    </div>
  );
}
function SidebarSection({ icon, label, children }: { icon: SlackIconName; label: string; children: ComponentChildren }) {
  return (
    <section class="slack-sidebar-section">
      <div class="slack-section-label">
        <SlackIcon name={icon} />
        <span>{label}</span>
      </div>
      {children}
    </section>
  );
}
function ReplyBar({ replies, people, onClick }: { replies: string; people: { id: string; name: string; src?: string }[]; onClick?: () => void }) {
  return (
    <button
      class="slack-replies"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
    >
      {people.map((p) => (
        <Avatar key={p.id} id={p.id} name={p.name} src={p.src} small />
      ))}
      <b>
        {replies} {replies === '1' ? 'reply' : 'replies'}
      </b>
      <span>View thread</span>
    </button>
  );
}
function Reactions({ likes }: { likes?: string }) {
  if (!likes) return null;
  return (
    <div class="slack-reactions" aria-label={`${likes} reactions`}>
      <span>👍 {likes}</span>
      <span class="slack-reaction-add">
        <SlackIcon name="reaction-add" />
      </span>
    </div>
  );
}
function HoverActions() {
  return (
    <div class="slack-hover-actions" aria-hidden="true">
      <SlackIcon name="reaction-add" />
      <SlackIcon name="share-message" />
      <SlackIcon name="check-circle" />
      <SlackAssistantIcon />
      <SlackIcon name="ellipsis-vertical-filled" />
    </div>
  );
}
function DayDivider({ label }: { label: string }) {
  if (!label) return null;
  return (
    <div class="slack-date">
      <span>
        {label}
        <SlackIcon name="caret-down" />
      </span>
    </div>
  );
}

const FORMATTING: (SlackIconName | '|')[] = [
  'bold', 'italic', 'underline', 'strikethrough', 'paragraph', '|',
  'link', 'numbered-list', 'bulleted-list', '|',
  'quote', 'code', 'code-block', 'divider',
];
function Composer({ channel, thread = false, dim = false }: { channel: string; thread?: boolean; dim?: boolean }) {
  const mark = <SlackIcon name={isPrivate(channel) ? 'lock' : 'channel'} />;
  return (
    <div class={`slack-composer ${dim ? 'dim' : ''}`} aria-disabled="true">
      <div class="slack-formatting" aria-hidden="true">
        {FORMATTING.map((name, i) =>
          name === '|' ? (
            <i key={i} />
          ) : (
            <span key={name}>
              <SlackIcon name={name} />
              {name === 'paragraph' && <SlackIcon name="caret-down" />}
            </span>
          ),
        )}
      </div>
      <div class="slack-composer-placeholder">
        {thread ? 'Reply to thread…' : <>Message {mark}{channel}</>}
      </div>
      {thread && (
        <div class="slack-broadcast" aria-hidden="true">
          <i /> Also send to {mark}
          <b>{channel}</b>
        </div>
      )}
      <div class="slack-compose-actions" aria-hidden="true">
        <span class="slack-attach">
          <SlackIcon name="plus" />
        </span>
        <span class="slack-formatting-on">
          <SlackIcon name="formatting" />
        </span>
        <span>
          <SlackIcon name="emoji" />
        </span>
        <span>
          <SlackIcon name="mentions" />
        </span>
        <i />
        <span>
          <SlackIcon name="video" />
        </span>
        <span>
          <SlackIcon name="microphone" />
        </span>
        <i />
        <span>
          <SlackIcon name="slash-box" />
        </span>
        <span class="slack-send">
          <SlackIcon name="send-filled" />
        </span>
        <span class="slack-send-options">
          <SlackIcon name="caret-down" />
        </span>
      </div>
    </div>
  );
}

/**
 * One column of messages. The pane of the active sheet handles selection, keys and loading; the
 * channel shown beside an open thread is passive until one of its threads or quotes is opened.
 */
function MessagePane({ s, model, id, active, thread }: { s: State; model: SheetModel; id: string; active: boolean; thread: boolean }) {
  const scroll = useSelScroll(s, active ? model : { ...model, pageable: false });
  useEffect(() => {
    if (active) scroll.ref.current?.focus({ preventScroll: true });
  }, [active]);
  const selected = active ? (s.sel[s.boss ? '__boss' : id]?.r ?? 1) : 0;
  const pick = (row: number) => {
    if (!active) actions.activateTab(id);
    actions.select({ r: row, c: textColumn() });
  };
  const people = (post: Post) => {
    const loaded = (s.threads[post.code] ?? []).filter((r) => r.post.code !== post.code).map((r) => r.post);
    const seen = new Map(loaded.map((p) => [p.author, { id: personKey(p.author), name: p.author, src: p.avatar }]));
    // Until the thread is loaded its writers are unknown: show blank profile pictures.
    const n = Math.min(3, parseInt(post.counts.reply ?? post.counts.comment ?? '0', 10) || 1);
    return seen.size ? [...seen.values()].slice(0, 3) : Array.from({ length: n }, (_, i) => ({ id: `${post.code}-${i}`, name: '' }));
  };
  const message = (post: Post, i: number, prev: Post | undefined, day: string) => {
    const row = model.rows[i];
    const folded = folds(prev, post);
    const replies = count(post.counts.reply) ?? count(post.counts.comment);
    const stamp = (thread || dayLabel(post.time) !== day ? fullStamp(post.time) : clock(post.time)) || post.timeLabel;
    return (
      <article
        key={row.key}
        data-row={active ? i + 1 : undefined}
        class={`slack-message reading-item ${folded ? 'collapsed' : ''} ${selected === i + 1 ? 'selected' : ''} ${row.hit ? 'found' : ''}`}
        onClickCapture={(e) => {
          // Quotes jump within the active sheet.
          if (!active && (e.target as Element).closest('.qblock')) pick(i + 1);
        }}
        onClick={() => {
          if (!active) return;
          pick(i + 1);
          actions.focusGrid();
        }}
        onDblClick={() => {
          pick(i + 1);
          actions.openCurrent();
        }}
      >
        <HoverActions />
        {folded ? (
          <time class="slack-avatar-space">{clock(post.time).replace(/ .M$/, '')}</time>
        ) : (
          <Avatar id={personKey(post.author)} name={post.author} src={post.avatar} editable />
        )}
        <div class="slack-message-main">
          {!folded && (
            <div class="slack-byline">
              <b>{post.author}</b>
              <time>{stamp}</time>
              {post.ordinal && <small>{post.ordinal}</small>}
            </div>
          )}
          {post.title && <strong class="slack-post-title">{post.title}</strong>}
          <PostBody post={post} row={i + 1} renderText={messageText} titled={!!post.title} />
          <Reactions likes={count(post.counts.like) ?? count(post.counts.score)} />
          {!thread && replies && (
            <ReplyBar
              replies={replies}
              people={people(post)}
              onClick={() => {
                pick(i + 1);
                actions.openCurrent();
              }}
            />
          )}
        </div>
      </article>
    );
  };
  const rows = model.rows.filter((r) => r.post);
  return (
    <div class="reading-wrap">
      <div
        class={`slack-scroller ${active ? 'scroller' : ''}`}
        tabIndex={active ? 0 : -1}
        ref={scroll.ref}
        onScroll={scroll.onScroll}
        style={{ fontSize: 15 * s.settings.zoom }}
      >
        {!rows.length && (
          <EmptySheet s={s} n={4}>Chưa có tin nhắn. Bấm R để tải lại.</EmptySheet>
        )}
        {thread
          ? model.rows.map((row, i) => (
              <div key={row.key}>
                {i === 1 && (
                  <div class="slack-reply-divider">
                    {model.rows.length - 1} {model.rows.length === 2 ? 'reply' : 'replies'}
                  </div>
                )}
                {row.post && message(row.post, i, i > 1 ? model.rows[i - 1].post : undefined, '')}
              </div>
            ))
          : daySections(model.rows, (r) => r.post?.time).map((day) => (
              <section key={day.label || 'undated'}>
                <DayDivider label={day.label} />
                {day.rows.map(({ row, index }, j) => row.post && message(row.post, index, day.rows[j - 1]?.row.post, day.label))}
              </section>
            ))}
        {active && model.pageable && !!rows.length && (
          <button class="reader-load" disabled={s.loading} onClick={() => actions.loadMore()}>
            Tải thêm
          </button>
        )}
      </div>
      {active && s.find && <FindBar s={s} />}
    </div>
  );
}

function BossPane({ s, model }: { s: State; model: SheetModel }) {
  const scroll = useSelScroll(s, model);
  return (
    <div class="reading-wrap">
      <div class="slack-scroller scroller" tabIndex={0} {...scroll} style={{ fontSize: 15 * s.settings.zoom }}>
        <DayDivider label="Today" />
        {SLACK_MESSAGES.map((m, i) => (
          <article class="slack-message" key={i}>
            <HoverActions />
            <Avatar id={teamKey(m.author)} name={m.author} editable />
            <div class="slack-message-main">
              <div class="slack-byline">
                <b>{m.author}</b>
                <time>{m.time}</time>
              </div>
              <div class="post-text">{m.text}</div>
              {i === 0 && <ReplyBar replies="2" people={['Sam Taylor', 'Jordan Lee'].map((name) => ({ id: teamKey(name), name }))} />}
              {i === 3 && <Reactions likes="3" />}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/** The channel a thread was opened from: the nearest list sheet before it. */
function parentList(tabs: Tab[], active: string): Tab | undefined {
  const at = tabs.findIndex((t) => t.id === active);
  const before = tabs.slice(0, at + 1).reverse().find((t) => t.kind === 'list');
  return before ?? tabs.find((t) => t.kind === 'list');
}

function Sidebar({ s, listId, channels }: { s: State; listId: string; channels: string[] }) {
  const [closed, setClosed] = useState(false);
  const lists = s.tabs.filter((t) => t.kind === 'list');
  const threads = s.boss ? [] : s.tabs.filter((t) => t.kind === 'thread');
  const dms = s.boss ? BOSS_DMS : s.settings.slackDMs;
  const channelRow = (name: string, i: number) => {
    const tab = s.boss ? undefined : lists[i];
    const on = s.boss ? name === 'q4-planning' : tab?.id === listId;
    // Decoration only: some of the channels that hold nothing look unread.
    const unread = !tab && !on && (i % 3 === 2 || i % 5 === 0);
    const Row = tab ? 'button' : 'div';
    return (
      <Row
        key={tab?.id ?? name + i}
        class={`slack-channel ${on ? 'on' : ''} ${unread ? 'unread' : ''}`}
        onClick={tab ? () => actions.activateTab(tab.id) : undefined}
      >
        <SlackIcon name={isPrivate(name) ? 'lock' : unread ? 'channel-filled' : 'channel'} />
        <span>{name}</span>
      </Row>
    );
  };
  return (
    <aside class="slack-sidebar">
      <div class="workspace-heading">
        <SkinTitle s={s} />
        <SlackIcon name="caret-down" />
        <div class="slack-workspace-settings">
          <SkinMenu s={s}>
            <SlackIcon name="settings" />
          </SkinMenu>
        </div>
        <IconButton name="compose" label="New message" />
      </div>
      <button class="slack-sidebar-search" onClick={() => actions.openFind()}>
        <SlackIcon name="quick-switch" />
        <span>Find a conversation…</span>
      </button>
      <div class="slack-sidebar-scroll">
        <div class="slack-tools">
          <button class="slack-tools-strong" onClick={() => threads[0] && actions.activateTab(threads[threads.length - 1].id)}>
            <SlackIcon name="threads" />
            Threads
          </button>
          <div>
            <SlackIcon name="headphones" />
            Huddles
          </div>
          <div>
            <SlackIcon name="send" />
            Drafts &amp; sent
            <span class="slack-drafts">
              <SlackIcon name="edit" />2
            </span>
          </div>
          <div>
            <SlackIcon name="bookmark" />
            Saved
          </div>
          <div>
            <SlackIcon name="user-directory" />
            Directories
          </div>
        </div>
        <SidebarSection icon="section" label="Team">
          {channels.slice(0, TEAM_CHANNELS).map(channelRow)}
        </SidebarSection>
        {!!threads.length && (
          <SidebarSection icon="star" label="Starred">
            {threads.map((t, i) => (
              <button
                class={`slack-channel ${t.id === s.active ? 'open' : ''}`}
                key={t.id}
                onClick={() => actions.activateTab(t.id)}
              >
                <SlackIcon name="threads" />
                <span>thread-{i + 1}</span>
              </button>
            ))}
          </SidebarSection>
        )}
        {channels.length > TEAM_CHANNELS && (
          <SidebarSection icon="channel-section" label="Channels">
            {channels.slice(TEAM_CHANNELS).map((name, i) => channelRow(name, i + TEAM_CHANNELS))}
          </SidebarSection>
        )}
        {!!dms.length && (
          <SidebarSection icon="direct-messages" label="Direct messages">
            {dms.map((name, i) => (
              <div key={name + i} class="slack-channel slack-dm">
                <span class="slack-dm-face">
                  <Avatar id={teamKey(name)} name={name} small editable />
                  <i class={i % 3 === 2 ? 'away' : ''} />
                </span>
                <span>{name}</span>
              </div>
            ))}
          </SidebarSection>
        )}
      </div>
      {!closed && (
        <button class="slack-more-unreads" onClick={() => setClosed(true)}>
          <SlackIcon name="arrow-left" />
          More unreads
        </button>
      )}
    </aside>
  );
}

export function SlackApp({ s, model }: { s: State; model: SheetModel }) {
  const tab = s.tabs.find((t) => t.id === s.active);
  const showThread = tab?.kind === 'thread' && !s.boss;
  const list = parentList(s.tabs, s.active);
  const listId = showThread ? list?.id ?? '/' : s.active;
  const listModel = useMemo(
    () => (showThread ? buildModel({ ...s, active: listId, find: undefined }) : model),
    [showThread, listId, model, s.lists, s.tabs, s.settings.colTitles, s.settings.colWidths],
  );
  // A thread opened straight from its URL has no channel content to sit beside.
  const alone = showThread && !listModel.rows.length;
  const lists = s.tabs.filter((t) => t.kind === 'list');
  const named = s.boss ? BOSS_CHANNELS : s.settings.slackChannels;
  const channels = s.boss
    ? named
    : Array.from({ length: Math.max(named.length, lists.length) }, (_, i) => named[i] || `channel-${i + 1}`);
  const channel = s.boss
    ? 'q4-planning'
    : channels[Math.max(0, lists.findIndex((t) => t.id === listId))] || 'general';
  const pager = !s.boss && s.pager[s.active] && (
    <div class="slack-pager">
      <Pager s={s} />
    </div>
  );
  return (
    <>
      <header class="slack-top">
        <div class="slack-history">
          <IconButton name="arrow-left" label="Back" onClick={() => actions.back()} />
          <IconButton name="arrow-right" label="Forward" />
          <IconButton name="clock" label="History" />
        </div>
        <button class="slack-search" onClick={() => actions.openFind()}>
          <SlackIcon name="search" />
          <span>Describe what you are looking for</span>
        </button>
        <div class="slack-top-actions">
          <span class="slack-assistant">
            <SlackAssistantIcon />
          </span>
          <span class="slack-top-app">
            <SlackIcon name="ai-agents" />
            <SlackIcon name="caret-down" />
          </span>
          <IconButton name="help-icon" label="Help (F1)" onClick={() => actions.toggleHelp()} />
        </div>
      </header>
      <div class="slack-layout">
        <aside class="slack-rail" aria-label="Workspace navigation">
          <div class="workspace-mark" aria-label="Workspace">
            {(s.settings.skinTitles.slack.trim()[0] || 'P').toUpperCase()}
          </div>
          <RailItem label="Slackbot" />
          <RailItem icon="home-filled" label="Home" active>
            <i class="slack-dot" />
          </RailItem>
          <RailItem icon="direct-messages" label="DMs" />
          <RailItem icon="notifications" label="Activity">
            <i class="slack-count">1</i>
          </RailItem>
          <RailItem icon="canvas-browser" label="Files" />
          <RailItem icon="check-circle" label="To-dos" />
          <RailItem icon="ellipsis-horizontal-filled" label="More" />
          <div class="slack-rail-bottom">
            <span>
              <SlackIcon name="plus" />
            </span>
            <span>
              <SlackIcon name="moon" />
            </span>
            <div class="slack-self">
              <Avatar id={SELF_KEY} name="You" editable />
              <i />
            </div>
          </div>
        </aside>
        <Sidebar s={s} listId={listId} channels={channels} />
        <main class="slack-main">
          <header class="slack-channel-head">
            <span class="slack-head-section">
              <SlackIcon name="section" />
            </span>
            <b>
              <SlackIcon name={isPrivate(channel) ? 'lock' : 'channel-filled'} />
              {channel}
            </b>
            <div class="slack-channel-actions">
              <span class="slack-members">
                <SlackIcon name="user" />
                {members(channel)}
              </span>
              <span class="slack-members">
                <SlackIcon name="ai-agents" />3
              </span>
              <span class="slack-huddle">
                <SlackIcon name="headphones" />
                <SlackIcon name="caret-down" />
              </span>
              <IconButton name="notifications" label="Notifications" />
              <IconButton name="search" label="Find (⌘F)" onClick={() => actions.openFind()} />
              <IconButton name="ellipsis-vertical-filled" label="Channel details" />
            </div>
          </header>
          <div class="slack-channel-tabs">
            <b>
              <SlackIcon name="message-filled" />
              Messages
            </b>
            <span>
              <SlackIcon name="add-channel-canvas" />
              Add canvas
            </span>
            <span>
              <SlackIcon name="canvas-browser" />
              Files &amp; links
            </span>
            <span>
              <SlackIcon name="pin" />
              Pins
            </span>
            <SlackIcon name="plus" />
          </div>
          <div class={`slack-panes ${showThread ? 'with-thread' : ''}`}>
            {!alone && (
              <section class="slack-primary" key="channel">
                {s.boss ? (
                  <BossPane s={s} model={model} />
                ) : (
                  <MessagePane s={s} model={listModel} id={listId} active={!showThread} thread={false} />
                )}
                {!showThread && pager}
                <Composer channel={channel} dim={showThread} />
              </section>
            )}
            {showThread && (
              <section class="slack-flexpane" key={s.active}>
                <header>
                  <b>Thread</b>
                  <IconButton name="ellipsis-vertical-filled" label="More actions" />
                  <IconButton name="close" label="Close" onClick={() => actions.activateTab(listId)} />
                </header>
                <MessagePane s={s} model={model} id={s.active} active thread />
                {pager}
                <Composer channel={channel} thread />
              </section>
            )}
          </div>
        </main>
      </div>
      {s.profile && <ProfileCard key={s.profile.key} card={s.profile} saved={s.settings.slackAvatars[s.profile.key]} />}
    </>
  );
}
