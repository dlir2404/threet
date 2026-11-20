import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { SkinCards } from '../shared/SkinCards';
import { normalizeSettings, type Settings } from '../shared/settings';
import { skinInfo } from '../shared/skins';

type Status = {visible:boolean; skin:string; site:string};
let writes = Promise.resolve();
function Popup() {
  const [settings,setSettings]=useState(normalizeSettings());
  const [status,setStatus]=useState<Status>();
  const [tabId,setTabId]=useState<number>();
  const [ready,setReady]=useState(false);
  const [error,setError]=useState('');
  const save=(patch:Partial<Settings>)=>{
    setSettings(s=>normalizeSettings({...s,...patch}));
    writes=writes.then(async()=>{
      const {settings:saved}=await chrome.storage.local.get('settings') as {settings?:Partial<Settings>};
      const next=normalizeSettings({...saved,...patch,skinTitles:{...normalizeSettings(saved).skinTitles,...patch.skinTitles}});
      await chrome.storage.local.set({settings:next});
    }).catch(()=>setError('Không lưu được. Hãy mở lại popup.'));
  };
  const message=async(type:string)=>{
    if(tabId==null) return;
    try { const reply=await chrome.tabs.sendMessage(tabId,{type}); if(reply) setStatus(reply); }
    catch {setStatus(undefined);setError('Hãy tải lại tab sau khi cập nhật extension.');}
  };
  useEffect(()=>{
    void (async()=>{
      const [{settings:saved},tabs]=await Promise.all([chrome.storage.local.get('settings'),chrome.tabs.query({active:true,currentWindow:true})]);
      setSettings(normalizeSettings(saved as Partial<Settings> | undefined));setTabId(tabs[0]?.id);
      if(tabs[0]?.id!=null) try {setStatus(await chrome.tabs.sendMessage(tabs[0].id,{type:'threet:status'}));} catch { /* unsupported or not yet loaded */ }
      setReady(true);
    })().catch(()=>{setReady(true);setError('Không đọc được cài đặt. Hãy mở lại popup.');});
    const changed=(changes:Record<string,chrome.storage.StorageChange>)=>{if(changes.settings?.newValue)setSettings(normalizeSettings(changes.settings.newValue));};
    chrome.storage.onChanged.addListener(changed);
    return ()=>chrome.storage.onChanged.removeListener(changed);
  },[]);
  const skin=settings.skin;
  return <main>
    <header><img src="icons/icon-32.png" alt=""/><strong>threet</strong><small>v{chrome.runtime.getManifest().version}</small></header>
    <p class="status">{!ready?'Đang kiểm tra tab…':status?`${status.visible?'Đang bật':'Đang tắt'} trên ${status.site}`:'Tab này không được hỗ trợ (Threads, Reddit, voz.vn)'}</p>
    <label class="toggle"><span>Hiện giao diện ngụy trang</span><input type="checkbox" checked={!!status?.visible} disabled={!status} onChange={()=>void message('threet:toggle')}/></label>
    <h2>Giao diện</h2><SkinCards value={skin} onChange={skin=>save({skin})}/>
    <label class="field">{skin==='slack'?'Tên workspace':skin==='law'?'Tên trang':'Tên tài liệu'}<input key={skin} value={settings.skinTitles[skin]} placeholder={skinInfo[skin].defaultTitle} onChange={e=>save({skinTitles:{...settings.skinTitles,[skin]:e.currentTarget.value}})}/></label>
    {skin==='slack' && <details><summary>Channels &amp; Direct messages</summary><p class="hint">Tên hiển thị do bạn chọn. Mỗi dòng một tên; để trống nếu muốn ẩn.</p>
      <label class="field">Channels<textarea value={settings.slackChannels.join('\n')} onChange={e=>save({slackChannels:e.currentTarget.value.split('\n')})}/></label>
      <label class="field">Direct messages<textarea value={settings.slackDMs.join('\n')} onChange={e=>save({slackDMs:e.currentTarget.value.split('\n')})}/></label>
    </details>}
    <footer><p>Esc: boss key · ⌥T: bật/tắt · F1: hướng dẫn</p><button disabled={!status} onClick={()=>void message('threet:help')}>Hướng dẫn</button><label><input type="checkbox" checked={settings.checkUpdates} onChange={e=>save({checkUpdates:e.currentTarget.checked})}/> Tự kiểm tra cập nhật</label></footer>
    {error && <p role="alert">{error}</p>}
  </main>;
}
render(<Popup/>,document.getElementById('app')!);
