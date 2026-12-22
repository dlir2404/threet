import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { SkinCards } from '../shared/SkinCards';
import { normalizeSettings, patchSettings, THEMES, type Theme, type SettingsPatch, type Settings } from '../shared/settings';
import { skinInfo, type SkinId } from '../shared/skins';

/** What the name of each skin stands for. */
const TITLE_LABELS: Partial<Record<SkinId, string>> = {
  slack: 'Tên workspace',
  law: 'Tên trang',
  gmail: 'Tên hộp thư',
  outlook: 'Tên trên tab',
  teams: 'Tên trên tab',
  github: 'Tên repository',
  jira: 'Tên space',
  notion: 'Tên trang',
  chatgpt: 'Tên trên tab',
  zalo: 'Tên trên tab',
  confluence: 'Tên space',
  linear: 'Tên workspace',
  trello: 'Tên bảng',
};

const THEME_NAMES: Record<Theme, string> = { light: 'Sáng', dark: 'Tối', system: 'Theo máy' };

type Status = { visible: boolean; skin: string; site: string };
let writes = Promise.resolve();
/** Keep a typed draft while asynchronous storage notifications arrive. */
function TextSetting({
  value,
  onCommit,
  multiline = false,
  placeholder,
}: {
  value: string;
  onCommit: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState(value);
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setDraft(value);
  }, [value]);
  const props = {
    value: draft,
    placeholder,
    onFocus: () => {
      focused.current = true;
    },
    onInput: (e: Event) => setDraft((e.currentTarget as HTMLInputElement).value),
    onBlur: (e: Event) => {
      const draft = (e.currentTarget as HTMLInputElement).value;
      focused.current = false;
      onCommit(draft);
      if (!multiline && !draft.trim()) setDraft(placeholder || value);
    },
  };
  return multiline ? (
    <textarea {...props} />
  ) : (
    <input
      {...props}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
      }}
    />
  );
}
/** Stable, so that it runs only when the view opens. */
const focusOnce = (b: HTMLButtonElement | null) => b?.focus();
const Chevron = () => (
  <svg class="chevron" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M6 3.5 10.5 8 6 12.5" />
  </svg>
);
function Popup() {
  const [settings, setSettings] = useState(normalizeSettings());
  const [status, setStatus] = useState<Status>();
  const [tabId, setTabId] = useState<number>();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [naming, setNaming] = useState(false);
  const save = (patch: SettingsPatch) => {
    setSettings((s) => patchSettings(s, patch));
    writes = writes
      .then(async () => {
        const { settings: saved } = (await chrome.storage.local.get('settings')) as {
          settings?: Partial<Settings>;
        };
        const next = patchSettings(saved, patch);
        await chrome.storage.local.set({ settings: next });
      })
      .catch(() => setError('Không lưu được. Hãy mở lại popup.'));
  };
  const message = async (type: string) => {
    if (tabId == null) return;
    try {
      const reply = await chrome.tabs.sendMessage(tabId, { type });
      if (reply) setStatus(reply);
    } catch {
      setStatus(undefined);
      setError('Hãy tải lại tab sau khi cập nhật extension.');
    }
  };
  useEffect(() => {
    void (async () => {
      const [{ settings: saved }, tabs] = await Promise.all([
        chrome.storage.local.get('settings'),
        chrome.tabs.query({ active: true, currentWindow: true }),
      ]);
      setSettings(normalizeSettings(saved as Partial<Settings> | undefined));
      setTabId(tabs[0]?.id);
      if (tabs[0]?.id != null)
        try {
          setStatus(await chrome.tabs.sendMessage(tabs[0].id, { type: 'threet:status' }));
        } catch {
          /* unsupported or not yet loaded */
        }
      setReady(true);
    })().catch(() => {
      setReady(true);
      setError('Không đọc được cài đặt. Hãy mở lại popup.');
    });
    const changed = (changes: Record<string, chrome.storage.StorageChange>) => {
      if (changes.settings?.newValue) setSettings(normalizeSettings(changes.settings.newValue));
    };
    chrome.storage.onChanged.addListener(changed);
    return () => chrome.storage.onChanged.removeListener(changed);
  }, []);
  const skin = settings.skin;
  if (naming)
    return (
      <main>
        <header>
          <button class="back" aria-label="Quay lại" title="Quay lại" ref={focusOnce} onClick={() => setNaming(false)}>
            <Chevron />
          </button>
          <div>
            <h1>Channel và tin nhắn riêng</h1>
            <p class="status">Mỗi dòng một tên, tự lưu khi bấm ra ngoài</p>
          </div>
        </header>
        <section class="names">
          <label class="field">
            Channels
            <TextSetting multiline value={settings.slackChannels.join('\n')} onCommit={(value) => save({ slackChannels: value.split('\n') })} />
          </label>
          <label class="field">
            Direct messages
            <TextSetting multiline value={settings.slackDMs.join('\n')} onCommit={(value) => save({ slackDMs: value.split('\n') })} />
          </label>
        </section>
        {error && <p role="alert">{error}</p>}
      </main>
    );
  return (
    <main>
      <header>
        <img src="icons/icon-48.png" alt="" />
        <div>
          <h1>threet</h1>
          <p class="status">
            {!ready
              ? 'Đang kiểm tra tab…'
              : status
                ? `${status.visible ? 'Đang bật' : 'Đang tắt'} trên ${status.site}`
                : 'Chỉ dùng được trên Threads, Reddit, X và voz.vn'}
          </p>
        </div>
        <input
          type="checkbox"
          role="switch"
          class="switch"
          aria-label="Hiện giao diện ngụy trang"
          title="Hiện giao diện ngụy trang"
          checked={!!status?.visible}
          disabled={!status}
          onChange={() => void message('threet:toggle')}
        />
      </header>
      <fieldset disabled={!ready}>
        <section>
        <h2>Giao diện</h2>
        <SkinCards value={skin} onChange={(skin) => save({ skin })} />
        <div class="theme">
          <span>
            Màu nền
            {!skinInfo[skin].dark && <small>{skinInfo[skin].name} chỉ có bản sáng</small>}
          </span>
          <div role="radiogroup" aria-label="Màu nền">
            {THEMES.map((theme) => (
              <label key={theme}>
                <input type="radio" name="theme" checked={settings.theme === theme} onChange={() => save({ theme })} />
                <span>{THEME_NAMES[theme]}</span>
              </label>
            ))}
          </div>
        </div>
        <label class="field line">
          {TITLE_LABELS[skin] ?? 'Tên tài liệu'}
          <TextSetting
            key={skin}
            value={settings.skinTitles[skin]}
            placeholder={skinInfo[skin].defaultTitle}
            onCommit={(value) => save({ skinTitles: { [skin]: value.trim() || skinInfo[skin].defaultTitle } })}
          />
        </label>
        {skin === 'slack' && (
          <button class="open-names" onClick={() => setNaming(true)}>
            Channel và tin nhắn riêng
            <span>
              {settings.slackChannels.length} channel, {settings.slackDMs.length} DM
            </span>
            <Chevron />
          </button>
        )}
        </section>
      </fieldset>
      <footer>
        <label class="row">
          Tự kiểm tra cập nhật
          <input
            type="checkbox"
            role="switch"
            class="switch"
            disabled={!ready}
            checked={settings.checkUpdates}
            onChange={(e) => save({ checkUpdates: e.currentTarget.checked })}
          />
        </label>
        <div class="row">
          <button disabled={!status} onClick={() => void message('threet:help')}>
            Hướng dẫn
          </button>
          <span class="keys">
            <span>
              <kbd>Esc</kbd> boss key
            </span>
            <span>
              <kbd>⌥T</kbd> bật/tắt
            </span>
          </span>
          <span>v{chrome.runtime.getManifest().version}</span>
        </div>
      </footer>
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
render(<Popup />, document.getElementById('app')!);
