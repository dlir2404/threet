import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { avatarUrl } from '../../../shared/settings';
import { actions } from '../../actions';
import { site } from '../../site';
import { store, type ProfileCard as Card } from '../../store';

/** Keys of settings.slackAvatars. The same name on two sites is two people. */
export const personKey = (author: string) => `${site().id}:${author}`;
/** The made-up colleagues of the sidebar and the boss screen. */
export const teamKey = (name: string) => `team:${name}`;
export const SELF_KEY = 'self';

const COLORS = ['#4a7fa5', '#8a6bb1', '#3b8f7a', '#b5694d', '#a8577e', '#7b8a3e', '#c08a2d', '#5b6fb5'];
const colorOf = (id: string) => COLORS[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];

/** Blank profile picture: a plain figure on a colour that stays the same for a person. */
function DefaultAvatar({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" fill={colorOf(id)} />
      <circle cx="18" cy="14" r="6.5" fill="#fff" fill-opacity="0.85" />
      <path d="M5 36c0-8 5.5-12.5 13-12.5S31 28 31 36z" fill="#fff" fill-opacity="0.85" />
    </svg>
  );
}

/** Tries each picture in turn (the user's own choice first), then falls back to a blank one. */
export function Picture({ id, sources, onFail, fallback }: { id: string; sources: (string | undefined)[]; onFail?: (src: string) => void; fallback?: ComponentChildren }) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = sources.find((x) => x && !failed.includes(x));
  if (!src) return <>{fallback ?? <DefaultAvatar id={id} />}</>;
  return (
    <img
      key={src}
      src={src}
      alt=""
      referrerpolicy={src === sources[0] ? 'no-referrer' : 'origin-when-cross-origin'}
      onError={() => {
        setFailed((f) => [...f, src]);
        onFail?.(src);
      }}
    />
  );
}

/** `src` is the site's own picture; the one the user picked comes first. */
export function Avatar({ id, name, src, small = false, editable = false }: { id: string; name: string; src?: string; small?: boolean; editable?: boolean }) {
  const cls = `slack-avatar ${small ? 'small' : ''}`;
  const picture = <Picture id={id} sources={[store.state.settings.slackAvatars[id], src]} />;
  if (!editable) return <span class={cls}>{picture}</span>;
  return (
    <button
      class={cls}
      title={name}
      aria-label={`Đổi ảnh đại diện của ${name}`}
      onClick={(e) => {
        e.stopPropagation();
        const r = e.currentTarget.getBoundingClientRect();
        store.set({ profile: { key: id, name, src, x: r.right + 8, y: r.top }, menu: undefined });
      }}
      onDblClick={(e) => e.stopPropagation()}
    >
      {picture}
    </button>
  );
}

const WIDTH = 320;
const HEIGHT = 250;
export function ProfileCard({ card, saved }: { card: Card; saved?: string }) {
  const [draft, setDraft] = useState(saved ?? '');
  const [preview, setPreview] = useState(saved);
  const [broken, setBroken] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const url = avatarUrl(draft);
  useEffect(() => input.current?.select(), []);
  // Wait for a pause, so a link typed by hand is not requested letter by letter.
  useEffect(() => {
    const t = setTimeout(() => setPreview(url), 400);
    return () => clearTimeout(t);
  }, [url]);
  const error =
    draft.trim() && !url ? 'Link phải bắt đầu bằng https://' : url && broken === url ? 'Không tải được ảnh từ link này.' : '';
  const save = () => {
    if (error) return;
    actions.setAvatar(card.key, url);
    actions.closeProfile();
  };
  return (
    <div class="slack-profile-scrim" onMouseDown={() => actions.closeProfile()}>
      <div
        class="slack-profile"
        role="dialog"
        aria-label="Ảnh đại diện"
        style={{
          left: Math.max(8, Math.min(card.x, innerWidth - WIDTH - 8)),
          top: Math.max(8, Math.min(card.y, innerHeight - HEIGHT - 8)),
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div class="slack-profile-who">
          <span class="slack-avatar">
            <Picture key={preview} id={card.key} sources={[preview, card.src]} onFail={(src) => src === preview && setBroken(src)} />
          </span>
          <b>{card.name}</b>
        </div>
        <label for="slack-avatar-url">Link ảnh đại diện</label>
        <input
          id="slack-avatar-url"
          ref={input}
          type="url"
          placeholder="https://…"
          spellcheck={false}
          autocomplete="off"
          value={draft}
          onInput={(e) => setDraft(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') actions.closeProfile();
          }}
        />
        <p class={error ? 'err' : ''}>{error || 'Để trống để dùng ảnh mặc định.'}</p>
        <div class="slack-profile-foot">
          {saved && (
            <button
              onClick={() => {
                actions.setAvatar(card.key);
                actions.closeProfile();
              }}
            >
              Dùng mặc định
            </button>
          )}
          <button class="primary" disabled={!!error} onClick={save}>
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
