import { actions, currentSel } from '../../actions';
import { chipColor, formatTime, textColumn, type SheetModel } from '../../sheet';
import type { State } from '../../store';
import { SkinMenu, SkinTitle } from '../../ui/SkinControls';
import { PostBody } from '../../ui/PostBody';
import { Pager } from '../../ui/Pager';
import { FindBar } from '../../ui/FindBar';
import { useSelScroll } from '../../ui/useSelScroll';
import { I } from '../../ui/common';
import { SLACK_MESSAGES } from './boss';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
export function SlackApp({ s, model }: { s: State; model: SheetModel }) {
  const scroll = useSelScroll(s, model);
  const sel = currentSel();
  const lists = s.tabs.filter((t) => t.kind === 'list');
  const tab = s.tabs.find((t) => t.id === s.active);
  const thread = tab?.kind === 'thread';
  const channel = s.boss
    ? 'q4-planning'
    : s.settings.slackChannels[
        Math.max(
          0,
          lists.findIndex((t) => t.id === s.active),
        )
      ] ||
      `channel-${
        Math.max(
          0,
          lists.findIndex((t) => t.id === s.active),
        ) + 1
      }`;
  const channels = s.boss ? ['general', 'q4-planning', 'announcements'] : s.settings.slackChannels;
  const dms = s.boss ? ['Alex Morgan', 'Sam Taylor', 'Jordan Lee'] : s.settings.slackDMs;
  const message = (author: string, text: string, time: string, i: number) => (
    <div class="slack-message">
      <div class="slack-avatar" style={{ background: chipColor(author)[0], color: chipColor(author)[1] }}>
        {initials(author)}
      </div>
      <div class="slack-message-main">
        <div class="slack-byline">
          <b>{author}</b>
          <time>{time}</time>
        </div>
        <div class="post-text">{text}</div>
        {i === 0 && <span class="slack-replies">2 replies</span>}
      </div>
    </div>
  );
  return (
    <>
      <header class="slack-top">
        <button title="Back" onClick={() => actions.back()}>
          ←
        </button>
        <button>→</button>
        <I n="history" />
        <button class="slack-search" onClick={() => actions.openFind()}>
          <I n="search" />
          Search {s.boss ? 'Project Workspace' : s.settings.skinTitles.slack}
        </button>
        <button title="Help" onClick={() => actions.toggleHelp()}>
          ?
        </button>
      </header>
      <div class="slack-layout">
        <aside class="slack-rail">
          <div class="workspace-mark">P</div>
          <span class="rail-active">
            <I n="menu" />
            <small>Home</small>
          </span>
          <span>
            <I n="comment" />
            <small>DMs</small>
          </span>
          <span>
            <I n="history" />
            <small>Activity</small>
          </span>
          <span>
            <I n="driveMove" />
            <small>Files</small>
          </span>
          <span>
            •••<small>More</small>
          </span>
          <span class="slack-rail-bottom">＋</span>
          <div class="slack-self">A</div>
        </aside>
        <aside class="slack-sidebar">
          <div class="workspace-heading">
            <SkinTitle s={s} />
            <span>⌄</span>
          </div>
          <div class="slack-tools">
            <button
              onClick={() =>
                !s.boss &&
                s.tabs.find((t) => t.kind === 'thread') &&
                actions.activateTab(s.tabs.find((t) => t.kind === 'thread')!.id)
              }
            >
              ☷ Threads
            </button>
            <span>＠ Mentions &amp; reactions</span>
            <span>♧ Drafts &amp; sent</span>
            <span>♧ Later</span>
          </div>
          <div class="slack-section-label">⌄ Channels</div>
          {channels.map((name, i) =>
            lists[i] && !s.boss ? (
              <button
                class={`slack-channel ${lists[i].id === s.active ? 'on' : ''}`}
                onClick={() => actions.activateTab(lists[i].id)}
              >
                <span>#</span>
                {name}
              </button>
            ) : (
              <div class={`slack-channel ${s.boss && name === 'q4-planning' ? 'on' : ''}`}>
                <span>#</span>
                {name}
              </div>
            ),
          )}
          {!s.boss &&
            lists.slice(channels.length).map((t, i) => (
              <button
                class={`slack-channel ${t.id === s.active ? 'on' : ''}`}
                onClick={() => actions.activateTab(t.id)}
              >
                <span>#</span>
                {`channel-${channels.length + i + 1}`}
              </button>
            ))}
          {!s.boss &&
            s.tabs
              .filter((t) => t.kind === 'thread')
              .map((t, i) => (
                <button
                  class={`slack-channel slack-thread-link ${t.id === s.active ? 'on' : ''}`}
                  onClick={() => actions.activateTab(t.id)}
                >
                  ↳ Thread {i + 1}
                </button>
              ))}
          <div class="slack-section-label">⌄ Direct messages</div>
          {dms.map((name) => (
            <div class="slack-dm">
              <i />
              {name}
            </div>
          ))}
          <div class="slack-sidebar-bottom">
            <SkinMenu s={s} />
            <button onClick={() => actions.toggleHelp()}>Help</button>
          </div>
        </aside>
        <main class="slack-main">
          <header class="slack-channel-head">
            <b>{thread && !s.boss ? 'Thread' : `# ${channel}`}</b>
            {thread && !s.boss && (
              <span class="slack-parent-channel">in # {s.settings.slackChannels[0] || 'general'}</span>
            )}
            <span class="slack-members">♧ {s.boss ? '5' : model.rows.length}</span>
            <button onClick={() => actions.toggleHelp()}>ⓘ</button>
          </header>
          <div class="slack-channel-tabs">
            <b>{thread && !s.boss ? 'Replies' : 'Messages'}</b>
            <span>Files</span>
            <span>Pins</span>
            <span>＋</span>
          </div>
          <div class="reading-wrap">
            <div
              class="scroller slack-scroller"
              tabIndex={0}
              {...scroll}
              style={{ fontSize: 15 * s.settings.zoom }}
            >
              <div class="slack-date">
                <span>Today</span>
              </div>
              {s.boss ? (
                SLACK_MESSAGES.map((m, i) => message(m.author, m.text, m.time, i))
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
                      i > 0 && model.rows[i - 1].post?.author === post.author && !(thread && i === 1);
                    return (
                      <>
                        {thread && i === 1 && (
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
                            {!thread && post.counts.reply && post.counts.reply !== '0' && (
                              <button
                                class="slack-replies"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  actions.select({ r: i + 1, c: textColumn() });
                                  actions.openCurrent();
                                }}
                              >
                                {post.counts.reply} replies
                              </button>
                            )}
                          </div>
                        </article>
                      </>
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
            <div>
              <b>B</b>
              <i>I</i>
              <s>S</s>
              <span>⌁</span>
              <span>☷</span>
            </div>
            <div class="slack-composer-placeholder">
              {thread && !s.boss ? 'Reply…' : `Message #${channel}`}
            </div>
            <div>
              <span>＋</span>
              <span>☺</span>
              <span>＠</span>
              <span>♧</span>
              <span class="slack-send">➤</span>
            </div>
          </div>
          <div class="slack-composer-hint">
            Enter để mở bài · ⌘F để tìm · Esc để đổi sang nội dung công việc
          </div>
        </main>
      </div>
    </>
  );
}
