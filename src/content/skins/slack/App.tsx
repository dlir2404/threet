import type { ComponentChildren } from 'preact';
import { actions, currentSel } from '../../actions';
import { chipColor, formatTime, textColumn, type SheetModel } from '../../sheet';
import type { State } from '../../store';
import { SkinMenu, SkinTitle } from '../../ui/SkinControls';
import { PostBody } from '../../ui/PostBody';
import { Pager } from '../../ui/Pager';
import { FindBar } from '../../ui/FindBar';
import { useSelScroll } from '../../ui/useSelScroll';
import { SlackIcon, type SlackIconName } from './icons';
import { SLACK_MESSAGES } from './boss';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
function IconButton({ name, label, onClick }: { name: SlackIconName; label: string; onClick?: () => void }) {
  return (
    <button class="slack-icon-button" title={label} aria-label={label} onClick={onClick}>
      <SlackIcon name={name} />
    </button>
  );
}
function RailItem({ icon, label, active = false }: { icon: SlackIconName; label: string; active?: boolean }) {
  return (
    <div class={`slack-rail-item ${active ? 'active' : ''}`}>
      <span>
        <SlackIcon name={icon} />
      </span>
      <small>{label}</small>
    </div>
  );
}
function SidebarSection({
  icon,
  label,
  children,
}: {
  icon: SlackIconName;
  label: string;
  children: ComponentChildren;
}) {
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
function ReplyLabel({ count }: { count: string }) {
  return (
    <>
      <span class="slack-reply-glyph">
        <SlackIcon name="threads" />
      </span>
      <span>{count} replies</span>
    </>
  );
}
export function SlackApp({ s, model }: { s: State; model: SheetModel }) {
  const scroll = useSelScroll(s, model),
    sel = currentSel();
  const lists = s.tabs.filter((t) => t.kind === 'list'),
    threads = s.tabs.filter((t) => t.kind === 'thread');
  const tab = s.tabs.find((t) => t.id === s.active),
    thread = tab?.kind === 'thread';
  const channels = s.boss ? ['general', 'q4-planning', 'announcements'] : s.settings.slackChannels;
  const dms = s.boss ? ['Alex Morgan', 'Sam Taylor', 'Jordan Lee'] : s.settings.slackDMs;
  const listIndex = Math.max(
    0,
    lists.findIndex((t) => t.id === s.active),
  );
  const channel = s.boss ? 'q4-planning' : channels[listIndex] || `channel-${listIndex + 1}`;
  const channelRows = s.boss
    ? channels
    : Array.from(
        { length: Math.max(channels.length, lists.length) },
        (_, i) => channels[i] || `channel-${i + 1}`,
      );
  const showThread = thread && !s.boss;
  const viewThreads = () => {
    if (!s.boss && threads[0]) actions.activateTab(threads[0].id);
  };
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
            <SlackIcon name="ai-sparkle-alt-filled" />
          </span>
          <IconButton name="help-icon" label="Help (F1)" onClick={() => actions.toggleHelp()} />
        </div>
      </header>
      <div class="slack-layout">
        <aside class="slack-rail" aria-label="Workspace navigation">
          <div class="workspace-mark" aria-label="Workspace">
            P
          </div>
          <RailItem icon="ai-sparkle-alt-filled" label="Slackbot" />
          <RailItem icon="home-filled" label="Home" active />
          <RailItem icon="direct-messages" label="DMs" />
          <RailItem icon="notifications" label="Activity" />
          <RailItem icon="canvas-browser" label="Files" />
          <RailItem icon="check-circle" label="To-dos" />
          <RailItem icon="ellipsis-horizontal-filled" label="More" />
          <div class="slack-rail-bottom">
            <span class="slack-rail-add">
              <SlackIcon name="plus" />
            </span>
            <span>
              <SlackIcon name="moon" />
            </span>
            <div class="slack-self">
              A<i />
            </div>
          </div>
        </aside>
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
            <span>Find in conversation…</span>
          </button>
          <div class="slack-sidebar-scroll">
            <div class="slack-tools">
              <button class="slack-tools-strong" onClick={viewThreads}>
                <SlackIcon name="threads" />
                Threads{!s.boss && threads.length > 0 && <span class="slack-badge">{threads.length}</span>}
              </button>
              <div>
                <SlackIcon name="headphones" />
                Huddles
              </div>
              <div>
                <SlackIcon name="send" />
                Drafts &amp; sent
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
            <SidebarSection icon="section" label="Channels">
              {channelRows.map((name, i) => {
                const active = s.boss ? name === 'q4-planning' : lists[i]?.id === s.active;
                const content = (
                  <>
                    <SlackIcon name="channel-filled" />
                    <span>{name}</span>
                  </>
                );
                return !s.boss && lists[i] ? (
                  <button
                    key={lists[i].id}
                    class={`slack-channel ${active ? 'on' : ''}`}
                    onClick={() => actions.activateTab(lists[i].id)}
                  >
                    {content}
                  </button>
                ) : (
                  <div key={name + i} class={`slack-channel ${active ? 'on' : ''}`}>
                    {content}
                  </div>
                );
              })}
            </SidebarSection>
            {!s.boss && threads.length > 0 && (
              <SidebarSection icon="star" label="Threads">
                {threads.map((t, i) => (
                  <button
                    class={`slack-channel ${t.id === s.active ? 'on' : ''}`}
                    key={t.id}
                    onClick={() => actions.activateTab(t.id)}
                  >
                    <SlackIcon name="threads" />
                    <span>Thread {i + 1}</span>
                  </button>
                ))}
              </SidebarSection>
            )}
            {!!dms.length && (
              <SidebarSection icon="direct-messages" label="Direct messages">
                {dms.map((name, i) => (
                  <div key={name + i} class="slack-dm">
                    <i />
                    {name}
                  </div>
                ))}
              </SidebarSection>
            )}
          </div>
          <div class="slack-sidebar-bottom">
            <SkinMenu s={s} above />
            <button onClick={() => actions.toggleHelp()}>Help</button>
          </div>
        </aside>
        <main class="slack-main">
          <header class="slack-channel-head">
            <span class="slack-head-section">
              <SlackIcon name={showThread ? 'threads' : 'section'} />
            </span>
            <b>
              {showThread ? (
                'Thread'
              ) : (
                <>
                  <SlackIcon name="channel-filled" />
                  {channel}
                </>
              )}
            </b>
            {showThread && <span class="slack-parent-channel">in #{channels[0] || 'general'}</span>}
            <div class="slack-channel-actions">
              <span class="slack-members">
                <SlackIcon name="user" />
                {s.boss ? 5 : model.rows.length}
              </span>
              <IconButton name="pin" label="Pins" />
              <IconButton name="headphones" label="Start huddle" />
              <IconButton name="notifications" label="Notifications" />
              <IconButton name="search" label="Find (⌘F)" onClick={() => actions.openFind()} />
              <IconButton name="ellipsis-vertical-filled" label="Channel details" />
            </div>
          </header>
          <div class="slack-channel-tabs">
            <b>
              <SlackIcon name="message-filled" />
              {showThread ? 'Replies' : 'Messages'}
            </b>
            <span>
              <SlackIcon name="canvas-browser" />
              Add canvas
            </span>
            <span>
              <SlackIcon name="folder" />
              Files &amp; links
            </span>
            <span>
              <SlackIcon name="pin" />
              Pins
            </span>
            <SlackIcon name="plus" />
          </div>
          <div class="reading-wrap">
            <div
              class="scroller slack-scroller"
              tabIndex={0}
              {...scroll}
              style={{ fontSize: 15 * s.settings.zoom }}
            >
              <div class="slack-date">
                <span>
                  Today
                  <SlackIcon name="caret-down" />
                </span>
              </div>
              {s.boss ? (
                SLACK_MESSAGES.map((m, i) => (
                  <article class="slack-message" key={i}>
                    <div
                      class="slack-avatar"
                      style={{ background: chipColor(m.author)[0], color: chipColor(m.author)[1] }}
                    >
                      {initials(m.author)}
                    </div>
                    <div class="slack-message-main">
                      <div class="slack-byline">
                        <b>{m.author}</b>
                        <time>{m.time}</time>
                      </div>
                      <div class="post-text">{m.text}</div>
                      {i === 0 && (
                        <span class="slack-replies">
                          <ReplyLabel count="2" />
                        </span>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <>
                  {!model.rows.length && (
                    <div class="reading-empty">
                      {s.loading ? 'Đang tải nội dung…' : 'Chưa có tin nhắn. Bấm R để tải lại.'}
                    </div>
                  )}
                  {model.rows.map((row, i) => {
                    const post = row.post;
                    if (!post) return null;
                    const collapsed =
                      i > 0 && model.rows[i - 1].post?.author === post.author && !(showThread && i === 1);
                    return (
                      <div key={row.key}>
                        {showThread && i === 1 && (
                          <div class="slack-reply-divider">{model.rows.length - 1} replies</div>
                        )}
                        <article
                          data-row={i + 1}
                          class={`slack-message reading-item ${collapsed ? 'collapsed' : ''} ${sel.r === i + 1 ? 'selected' : ''} ${row.hit ? 'found' : ''}`}
                          onClick={() => {
                            actions.select({ r: i + 1, c: textColumn() });
                            actions.focusGrid();
                          }}
                          onDblClick={() => actions.openCurrent()}
                        >
                          {!collapsed ? (
                            <div
                              class="slack-avatar"
                              style={{
                                background: chipColor(post.author)[0],
                                color: chipColor(post.author)[1],
                              }}
                            >
                              {post.avatar ? (
                                <img src={post.avatar} alt="" referrerpolicy="origin-when-cross-origin" />
                              ) : (
                                initials(post.author)
                              )}
                            </div>
                          ) : (
                            <div class="slack-avatar-space" />
                          )}
                          <div class="slack-message-main">
                            {!collapsed && (
                              <div class="slack-byline">
                                <b>{post.author}</b>
                                <time>
                                  {post.time ? formatTime(post.time).split(' ')[1] : post.timeLabel}
                                </time>
                                {post.ordinal && <small>{post.ordinal}</small>}
                              </div>
                            )}
                            {post.title && <strong class="slack-post-title">{post.title}</strong>}
                            <PostBody post={post} row={i + 1} />
                            {!showThread && post.counts.reply && post.counts.reply !== '0' && (
                              <button
                                class="slack-replies"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  actions.select({ r: i + 1, c: textColumn() });
                                  actions.openCurrent();
                                }}
                              >
                                <ReplyLabel count={post.counts.reply} />
                              </button>
                            )}
                          </div>
                        </article>
                      </div>
                    );
                  })}
                  {model.pageable && (
                    <button class="reader-load" disabled={s.loading} onClick={() => actions.loadMore()}>
                      Tải thêm
                    </button>
                  )}
                </>
              )}
            </div>
            {s.find && !s.boss && <FindBar s={s} />}
          </div>
          {!s.boss && s.pager[s.active] && (
            <div class="slack-pager">
              <Pager s={s} />
            </div>
          )}
          <div class="slack-composer" aria-disabled="true">
            <div class="slack-formatting" aria-hidden="true">
              {(
                [
                  'bold',
                  'italic',
                  'strikethrough',
                  'link',
                  'numbered-list',
                  'bulleted-list',
                  'quote',
                  'code',
                  'code-block',
                ] as const
              ).map((name, i) => (
                <span class={i === 3 || i === 4 || i === 7 ? 'slack-format-separator' : ''} key={name}>
                  <SlackIcon name={name} />
                </span>
              ))}
            </div>
            <div class="slack-composer-placeholder">{showThread ? 'Reply…' : `Message #${channel}`}</div>
            <div class="slack-compose-actions" aria-hidden="true">
              <span class="slack-attach">
                <SlackIcon name="plus" />
              </span>
              <SlackIcon name="formatting" />
              <SlackIcon name="emoji" />
              <SlackIcon name="mentions" />
              <i />
              <SlackIcon name="video" />
              <SlackIcon name="microphone" />
              <i />
              <SlackIcon name="slash-box" />
              <span class="slack-send">
                <SlackIcon name="send-filled" />
                <i />
                <SlackIcon name="caret-down" />
              </span>
            </div>
          </div>
          <div class="slack-composer-hint">
            Enter to open a thread <span>·</span> ⌘F to find
          </div>
        </main>
      </div>
    </>
  );
}
