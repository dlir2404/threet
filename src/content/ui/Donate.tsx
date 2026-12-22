import { useState } from 'preact/hooks';
import { DONATE, QR_PATH, QR_SIZE } from '../../shared/donate';
import { actions } from '../actions';
import { I } from './common';
import css from './donate.css';

/** Donation dialog. Its styles stay out of the skins' ones: the code has to be dark on white in every theme. */
export function Donate() {
  const [hide, setHide] = useState(false);
  const [copied, setCopied] = useState(false);
  const close = () => actions.closeDonate(hide);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(DONATE.account);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the number can still be selected */
    }
  };
  return (
    <div class="dn" onMouseDown={close}>
      <style>{css}</style>
      <div class="dn-box" role="dialog" aria-label="Ủng hộ threet" onMouseDown={(e) => e.stopPropagation()}>
        <button class="dn-x" title="Đóng (Esc)" onClick={close}><I n="close" /></button>
        <h2>Mời mình ly cà phê<b>để duy trì threet nhé!</b></h2>
        <div class="dn-stage">
          <Mascot />
          <div class="dn-card">
            <div class="dn-bank">{DONATE.bank}</div>
            <svg class="dn-qr" viewBox={`-3 -3 ${QR_SIZE + 6} ${QR_SIZE + 6}`} shape-rendering="crispEdges" role="img" aria-label="Mã QR chuyển khoản">
              <path d={`M-3 -3h${QR_SIZE + 6}v${QR_SIZE + 6}h-${QR_SIZE + 6}z`} fill="#ffffff" />
              <path d={QR_PATH} fill="#111111" />
            </svg>
            <small>Quét bằng app ngân hàng</small>
            <div class="dn-cut" />
            <div class="dn-name">{DONATE.name}</div>
            <button class="dn-num" title="Sao chép số tài khoản" onClick={() => void copy()}>{copied ? 'Đã sao chép' : DONATE.account}</button>
          </div>
        </div>
        <label class="dn-hide">
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.currentTarget.checked)} />
          Không hiện lại trong hôm nay
        </label>
      </div>
    </div>
  );
}

/** A spreadsheet with a cup of coffee. */
const Mascot = () => (
  <svg class="dn-mascot" viewBox="0 0 220 260" aria-hidden="true">
    <ellipse cx="108" cy="248" rx="74" ry="8" fill="#000" opacity=".18" />
    <path d="M82 214v24M130 214v24" stroke="#0b6b3a" stroke-width="12" stroke-linecap="round" />
    <path d="M164 150c22 4 34-6 46-22" stroke="#0b6b3a" stroke-width="12" stroke-linecap="round" fill="none" />
    <path d="M46 34h88l36 36v136a14 14 0 0 1-14 14H46a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14z" fill="#1fa463" />
    <path d="M134 34l36 36h-26a10 10 0 0 1-10-10z" fill="#8fd9b0" />
    <circle cx="76" cy="104" r="9" fill="#10251a" /><circle cx="126" cy="104" r="9" fill="#10251a" />
    <circle cx="79" cy="101" r="3" fill="#fff" /><circle cx="129" cy="101" r="3" fill="#fff" />
    <path d="M90 118q11 13 22 0" stroke="#10251a" stroke-width="5" stroke-linecap="round" fill="none" />
    <circle cx="60" cy="120" r="8" fill="#ff9d8a" opacity=".75" /><circle cx="142" cy="120" r="8" fill="#ff9d8a" opacity=".75" />
    <rect x="54" y="146" width="94" height="54" rx="5" fill="#fff" />
    <path d="M54 164h94M54 182h94M85 146v54M116 146v54" stroke="#1fa463" stroke-width="4" />
    <path d="M38 156c-14 4-18 14-14 24" stroke="#0b6b3a" stroke-width="12" stroke-linecap="round" fill="none" />
    <path d="M6 172h38l-4 34a8 8 0 0 1-8 7H18a8 8 0 0 1-8-7z" fill="#fff" /><path d="M8 184h34l-2 14H10z" fill="#c98b4e" />
    <path d="M17 162q-6-8 0-15t0-15M31 162q-6-8 0-15t0-15" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8" />
  </svg>
);
