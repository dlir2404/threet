import type { ComponentChildren } from 'preact';
import type { Post } from '../../shared/types';
import { actions } from '../actions';
import { textColumn } from '../sheet';
import { PostVideo } from './PostVideo';

export function withoutTitle({ title, text }: Pick<Post, 'title' | 'text'>): string {
  if (!title || !(text === title || text.startsWith(title + '\n'))) return text;
  return text.slice(title.length).trimStart();
}

export function PostBody({
  post,
  row,
  renderText,
  titled = false,
}: {
  post: Post;
  row: number;
  /** Skin-specific inline formatting of the text. */
  renderText?: (text: string) => ComponentChildren;
  /** The skin already shows the title as a heading: some sites repeat it as the first line of the text. */
  titled?: boolean;
}) {
  const text = titled ? withoutTitle(post) : post.text;
  return (
    <div class="post-body">
      {post.quotes?.map((q, i) => (
        <button
          class="qblock"
          onClick={(e) => {
            e.stopPropagation();
            actions.select({ r: row, c: textColumn() });
            actions.jumpQuote(i);
          }}
        >
          <b>{q.author}</b>
          <span>{q.text}</span>
        </button>
      ))}
      {text && <div class="post-text">{renderText ? renderText(text) : text}</div>}
      {!!post.media.length && (
        <div class="post-media">
          {post.media.map((m, i) =>
            m.kind === 'video' ? (
              <PostVideo key={m.vkey ?? i} media={post.media} index={i} code={post.code} />
            ) : (
              <button
                key={i}
                title={m.alt || 'Open image'}
                onClick={(e) => {
                  e.stopPropagation();
                  actions.openMedia(post.media, i, post.code);
                }}
              >
                {m.src && <img src={m.src} alt={m.alt || ''} loading="lazy" referrerpolicy="origin-when-cross-origin" />}
              </button>
            ),
          )}
        </div>
      )}
      {post.link && (
        <a
          class="post-link"
          href={post.link.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          {post.link.title || post.link.domain || post.link.url} ↗
        </a>
      )}
    </div>
  );
}
