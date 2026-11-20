import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { actions } from '../actions';
import type { State } from '../store';
import { AVAILABLE_SKIN_IDS, skinInfo } from '../../shared/skins';
import { I, openMenu } from './common';

export function SkinMenu({
  s,
  children,
  above = false,
}: {
  s: State;
  children?: ComponentChildren;
  above?: boolean;
}) {
  return (
    <button
      class="skin-switch mi"
      aria-label="Giao diện"
      title="Giao diện"
      onMouseDown={(e) => {
        e.preventDefault();
        openMenu(
          AVAILABLE_SKIN_IDS.map((id) => ({
            label: skinInfo[id].name,
            checked: id === s.settings.skin,
            action: () => actions.setSkin(id),
          })),
          e.currentTarget,
          { id: 'skin', above },
        );
      }}
    >
      {children ?? 'Giao diện ▾'}
    </button>
  );
}
export function SkinTitle({ s }: { s: State }) {
  const value = s.settings.skinTitles[s.settings.skin];
  const [draft, setDraft] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  const cancelled = useRef(false);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    actions.focusTitle = () => {
      input.current?.focus();
      input.current?.select();
    };
  }, []);
  return (
    <input
      ref={input}
      class="skin-title"
      aria-label="Tên tài liệu"
      value={draft}
      spellcheck={false}
      onInput={(e) => setDraft(e.currentTarget.value)}
      onBlur={() => {
        if (cancelled.current) {
          cancelled.current = false;
          return;
        }
        actions.setTitle(draft);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          actions.setTitle(draft);
          actions.focusGrid();
        }
        if (e.key === 'Escape') {
          cancelled.current = true;
          setDraft(value);
          actions.focusGrid();
        }
      }}
    />
  );
}
export function SkinMark({ s }: { s: State }) {
  return (
    <svg class="skin-mark" viewBox="0 0 32 36" aria-hidden="true">
      <rect x="2" y="1" width="28" height="34" rx="5" fill={skinInfo[s.settings.skin].color} />
      <path
        d={
          s.settings.skin === 'slack'
            ? 'M9 11h14v10H15l-5 4v-4H9z'
            : s.settings.skin === 'law'
              ? 'M8 25h16M16 9v16M9 13h14M9 13l-3 7h6zm14 0-3 7h6z'
              : 'M9 11h14M9 17h14M9 23h9'
        }
        fill="none"
        stroke="white"
        stroke-width="2"
      />
    </svg>
  );
}
export function ReadingMenus({
  s,
  names = ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Extensions', 'Help'],
}: {
  s: State;
  names?: string[];
}) {
  return (
    <nav class="reading-menus">
      {names.map((name) => (
        <button
          class="mi"
          onMouseDown={(e) => {
            e.preventDefault();
            openMenu(
              name === 'Help'
                ? [{ label: 'Hướng dẫn threet', shortcut: 'F1', action: () => actions.toggleHelp() }]
                : name === 'Edit'
                  ? [
                      { label: 'Find and replace', shortcut: '⌘F', action: () => actions.openFind() },
                      { label: 'Copy', shortcut: '⌘C', action: () => actions.copyCell() },
                    ]
                  : name === 'Data'
                    ? [
                        { label: 'Refresh data', shortcut: 'R', action: () => actions.refresh() },
                        { label: 'Clear loaded rows', action: () => actions.clearRows() },
                      ]
                    : [
                        { label: 'Find', shortcut: '⌘F', action: () => actions.openFind() },
                        { label: 'Refresh', shortcut: 'R', action: () => actions.refresh() },
                        { label: 'Show original', shortcut: '⌥T', action: () => actions.toggleVisible() },
                      ],
              e.currentTarget,
              { id: name },
            );
          }}
        >
          {name}
        </button>
      ))}
      <SkinMenu s={s} />
    </nav>
  );
}
export function ReaderStatus({ s, count }: { s: State; count: number }) {
  return (
    <div class="reader-status">
      <span>{s.loading ? 'Đang tải…' : `${count} mục`}</span>
      <button onClick={() => actions.back()}>
        <I n="undo" /> Quay lại
      </button>
      <button onClick={() => actions.openFind()}>
        <I n="search" /> Tìm
      </button>
      <button onClick={() => actions.toggleHelp()}>F1</button>
    </div>
  );
}
