import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { SkinCards } from '../shared/SkinCards';
import { normalizeSettings, patchSettings, type SettingsPatch, type Settings } from '../shared/settings';
import { skinInfo } from '../shared/skins';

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
    onBlur: () => {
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
function Popup() {
  const [settings, setSettings] = useState(normalizeSettings());
  const [status, setStatus] = useState<Status>();
  const [tabId, setTabId] = useState<number>();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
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
  return (
    <main>
      <header>
        <img src="icons/icon-32.png" alt="" />
        <strong>threet</strong>
        <small>v{chrome.runtime.getManifest().version}</small>
      </header>
      <p class="status">
        {!ready
          ? 'Đang kiểm tra tab…'
          : status
            ? `${status.visible ? 'Đang bật' : 'Đang tắt'} trên ${status.site}`
            : 'Tab này không được hỗ trợ (Threads, Reddit, voz.vn)'}
      </p>
      <label class="toggle">
        <span>Hiện giao diện ngụy trang</span>
        <input
          type="checkbox"
          checked={!!status?.visible}
          disabled={!status}
          onChange={() => void message('threet:toggle')}
        />
      </label>
      <fieldset disabled={!ready}>
        <h2>Giao diện</h2>
        <SkinCards value={skin} onChange={(skin) => save({ skin })} />
        <label class="field">
          {skin === 'slack' ? 'Tên workspace' : skin === 'law' ? 'Tên trang' : skin === 'gmail' ? 'Tên hộp thư' : 'Tên tài liệu'}
          <TextSetting
            key={skin}
            value={settings.skinTitles[skin]}
            placeholder={skinInfo[skin].defaultTitle}
            onCommit={(value) => save({ skinTitles: { [skin]: value.trim() || skinInfo[skin].defaultTitle } })}
          />
        </label>
        {skin === 'slack' && (
          <details>
            <summary>Channels &amp; Direct messages</summary>
            <p class="hint">
              Mỗi dòng một tên. Channel đặt tên cho các tab đang mở; tên còn dư và DM dùng để trang trí. Có
              thể để trống DM.
            </p>
            <label class="field">
              Channels
              <TextSetting
                multiline
                value={settings.slackChannels.join('\n')}
                onCommit={(value) => save({ slackChannels: value.split('\n') })}
              />
            </label>
            <label class="field">
              Direct messages
              <TextSetting
                multiline
                value={settings.slackDMs.join('\n')}
                onCommit={(value) => save({ slackDMs: value.split('\n') })}
              />
            </label>
          </details>
        )}
      </fieldset>
      <footer>
        <p>Esc: boss key · ⌥T: bật/tắt · F1: hướng dẫn</p>
        <button disabled={!status} onClick={() => void message('threet:help')}>
          Hướng dẫn
        </button>
        <label>
          <input
            type="checkbox"
            disabled={!ready}
            checked={settings.checkUpdates}
            onChange={(e) => save({ checkUpdates: e.currentTarget.checked })}
          />{' '}
          Tự kiểm tra cập nhật
        </label>
      </footer>
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
render(<Popup />, document.getElementById('app')!);
