import type { JSX } from 'preact';
import { SKIN_IDS, skinInfo, type SkinId } from './skins';

const lines = (x: number, ys: number[], widths: number[], color: string, h = 2) =>
  ys.map((y, i) => <rect key={y} x={x} y={y} width={widths[i % widths.length]} height={h} rx={h / 2} fill={color} />);

function Grid({ top, accent }: { top: number; accent: string }) {
  return (
    <>
      <rect y={top} width="96" height={60 - top} fill="#fff" />
      <rect y={top} width="96" height="6" fill="#f1f3f4" />
      <rect y={top} width="9" height={60 - top} fill="#f1f3f4" />
      <path d={`M9 ${top}V60M31 ${top}V60M53 ${top}V60M75 ${top}V60M0 ${top + 6}H96M0 ${top + 14}H96M0 ${top + 22}H96M0 ${top + 30}H96`} stroke="#dfe2e6" stroke-width=".7" />
      {lines(12, [top + 9, top + 17, top + 25], [14, 11, 15], '#b4bac2')}
      {lines(56, [top + 9, top + 17, top + 25], [12, 15, 9], '#b4bac2')}
      <rect x="31" y={top + 14} width="22" height="8" fill={accent} fill-opacity=".12" stroke={accent} stroke-width="1.4" />
    </>
  );
}

/** Miniatures of the skins, on a 96 by 60 canvas. */
const thumbs: Record<SkinId, () => JSX.Element> = {
  sheets: () => (
    <>
      <rect width="96" height="60" fill="#f9fbfd" />
      <rect x="5" y="4" width="6" height="8" rx="1.2" fill="#0f9d58" />
      {lines(14, [5, 9], [24, 32], '#aeb6c0')}
      <rect x="78" y="4.5" width="13" height="7" rx="3.5" fill="#c2e7ff" />
      <rect x="4" y="15" width="88" height="7" rx="3.5" fill="#e6ecf5" />
      <Grid top={25} accent="#1a73e8" />
    </>
  ),
  excel: () => (
    <>
      <rect width="96" height="60" fill="#ededed" />
      <rect x="5" y="2.5" width="6" height="6" rx="1.2" fill="#107c41" />
      {lines(14, [4.5], [18], '#aeb6b0')}
      <rect x="38" y="2.5" width="30" height="6" rx="1.5" fill="#fff" />
      <rect x="80" y="2.5" width="12" height="6" rx="1.5" fill="#107c41" />
      <rect x="3" y="11" width="90" height="11" rx="2.5" fill="#fff" />
      {[6, 17, 28, 45, 56, 73].map((x) => (
        <rect key={x} x={x} y="13" width="7" height="7" rx="1.5" fill="#cdd2d0" />
      ))}
      <Grid top={24} accent="#107c41" />
    </>
  ),
  docs: () => (
    <>
      <rect width="96" height="60" fill="#f9fbfd" />
      <rect x="5" y="4" width="6" height="8" rx="1.2" fill="#4285f4" />
      {lines(14, [5, 9], [24, 32], '#aeb6c0')}
      <rect x="78" y="4.5" width="13" height="7" rx="3.5" fill="#c2e7ff" />
      <rect x="4" y="15" width="88" height="7" rx="3.5" fill="#e6ecf5" />
      <rect x="24" y="25" width="72" height="35" fill="#fff" />
      <rect x="4" y="28" width="16" height="5" rx="2.5" fill="#d3e3fd" />
      {lines(6, [37, 42], [12, 9], '#cbd1d8')}
      <rect x="34" y="29" width="30" height="4" rx="2" fill="#5f6b7a" />
      {lines(34, [38, 43, 48, 53], [50, 46, 50, 28], '#c3c9d1')}
    </>
  ),
  gmail: () => (
    <>
      <rect width="96" height="60" fill="#f6f8fc" />
      <path d="M6 11V5l4 3.2L14 5v6" fill="none" stroke="#ea4335" stroke-width="2" stroke-linejoin="round" />
      <rect x="26" y="4" width="46" height="8" rx="4" fill="#e3e9f3" />
      <rect x="4" y="17" width="15" height="8" rx="3" fill="#c2e7ff" />
      <path d="M0 29h18a2.5 2.5 0 0 1 0 5H0z" fill="#d3e3fd" />
      {lines(4, [38, 43, 48], [12, 9, 11], '#c3c9d1')}
      <path d="M26 20a3 3 0 0 1 3-3h63a3 3 0 0 1 3 3v40H26z" fill="#fff" />
      <path d="M26 33h69v18H26z" fill="#f2f6fc" />
      {[21, 28].map((y) => lines(30, [y], [13], '#4b5563'))}
      {[21, 28].map((y) => lines(48, [y], [38], '#4b5563'))}
      {lines(30, [36.5, 45, 54], [11, 14, 10], '#b4bac2')}
      {lines(48, [36.5, 45, 54], [40, 33, 37], '#b4bac2')}
    </>
  ),
  outlook: () => (
    <>
      <rect width="96" height="60" fill="#f0f0f0" />
      <rect width="96" height="8" fill="#0f6cbd" />
      <rect x="28" y="2.2" width="34" height="3.8" rx="1" fill="#fff" />
      <rect x="3" y="11" width="90" height="7" rx="1.5" fill="#fff" />
      <rect x="5" y="12.5" width="13" height="4" rx="1" fill="#0f6cbd" />
      {[22, 28, 34, 40, 46].map((x, i) => (
        <rect key={x} x={x} y="12.7" width="3.5" height="3.5" rx="1" fill={['#9aa0a6', '#5fb35c', '#d0646d', '#a76fb1', '#5b9bd5'][i]} />
      ))}
      <rect x="3" y="28" width="17" height="5" rx="1.2" fill="#cfe4fa" />
      {lines(5, [23, 29.5, 37, 43], [12, 11, 13, 9], '#aab0b7')}
      <rect x="23" y="21" width="29" height="39" rx="1.5" fill="#fff" />
      <rect x="23" y="21" width="29" height="10" fill="#cfe4fa" />
      <rect x="23" y="31" width="1.4" height="10" fill="#0f6cbd" />
      {[23.5, 33.5, 43.5, 53.5].map((y) => lines(27, [y, y + 3.6], [13, 21], '#a5abb3', 1.8))}
      <rect x="55" y="21" width="38" height="39" rx="1.5" fill="#fff" />
      <circle cx="60.5" cy="27" r="2.8" fill="#e8b28f" />
      {lines(65, [25.5], [16], '#5f6b7a')}
      {lines(59, [34, 39, 44, 49], [29, 26, 29, 15], '#c3c9d1')}
    </>
  ),
  slack: () => (
    <>
      <rect width="96" height="60" fill="#1a1d21" />
      <rect width="96" height="8" fill="#00344c" />
      <rect x="30" y="2.5" width="36" height="3.5" rx="1.7" fill="#3f6d82" />
      <rect y="8" width="9" height="52" fill="#00293b" />
      {[12, 21, 30].map((y) => (
        <rect key={y} x="2" y={y} width="5" height="5" rx="1.5" fill="#4a7488" />
      ))}
      <rect x="9" y="8" width="23" height="52" fill="#0b2f40" />
      <rect x="11" y="19" width="19" height="6" rx="2" fill="#1d6f98" />
      {lines(13, [13, 21, 29, 35, 41], [14, 12, 13, 10, 12], '#7f9eac')}
      {[14, 27, 40].map((y, i) => (
        <g key={y}>
          <rect x="36" y={y} width="7" height="7" rx="2" fill={['#e8a33d', '#2eb67d', '#d9517c'][i]} />
          {lines(46, [y], [15], '#d1d2d3')}
          {lines(46, [y + 5], [[42, 34, 39][i]], '#5b6067')}
        </g>
      ))}
      <rect x="36" y="51.5" width="55" height="6" rx="2" fill="none" stroke="#565a60" stroke-width=".8" />
    </>
  ),
  github: () => (
    <>
      <rect width="96" height="60" fill="#fff" />
      <rect width="96" height="17" fill="#f6f8fa" />
      <circle cx="8" cy="6" r="3.2" fill="#1f2328" />
      {lines(14, [5], [20], '#59636e')}
      <rect x="58" y="3.2" width="24" height="5.6" rx="1.5" fill="#fff" stroke="#d1d9e0" stroke-width=".8" />
      {lines(5, [12.5], [9], '#aab3bd')}
      {lines(18, [12.5], [12], '#1f2328')}
      {lines(34, [12.5], [14], '#aab3bd')}
      <path d="M17 16.3h14" stroke="#fd8c73" stroke-width="1.4" />
      <path d="M0 17h96" stroke="#d1d9e0" stroke-width=".8" />
      <rect x="79" y="21" width="12" height="5" rx="1.5" fill="#1f883d" />
      <rect x="5" y="30" width="86" height="34" rx="2" fill="#fff" stroke="#d1d9e0" stroke-width=".8" />
      <path d="M5 39.5h86M5 49.5h86" stroke="#d1d9e0" stroke-width=".8" />
      {[34.7, 44.5, 54.5].map((y, i) => (
        <g key={y}>
          <circle cx="11" cy={y} r="2" fill="none" stroke="#1a7f37" stroke-width="1.2" />
          {lines(17, [y - 1.2], [[40, 31, 45][i]], '#3d444d')}
          <rect x={[60, 51, 65][i]} y={y - 2} width="10" height="4" rx="2" fill={['#a2eeef', '#cfe8d4', '#d8e5f7'][i]} />
        </g>
      ))}
    </>
  ),
  teams: () => (
    <>
      <rect width="96" height="60" fill="#ebebeb" />
      <rect x="32" y="2" width="34" height="4.5" rx="1" fill="#fff" />
      <rect x="0" y="9" width="1.2" height="6" fill="#5b5fc7" />
      {[10, 19, 28, 37].map((y, i) => (
        <rect key={y} x="3" y={y} width="4.5" height="4.5" rx="1.5" fill={i ? '#a3a3a3' : '#5b5fc7'} />
      ))}
      <path d="M10 8h86v52H10z" fill="#fff" />
      <path d="M10 8h27v52H10z" fill="#f5f5f5" />
      <rect x="11.5" y="22" width="24" height="9" rx="1.5" fill="#fff" />
      {lines(13, [12], [9], '#424242')}
      {[26.5, 36.5, 46.5, 56.5].map((y, i) => (
        <g key={y}>
          <circle cx="15.5" cy={y} r="2.5" fill={['#c98b6b', '#7aa5d2', '#8dbb8a', '#c493c9'][i]} />
          {lines(20, [y - 2.5, y + 1], [9, 14], '#b5b5b5', 1.6)}
        </g>
      ))}
      <path d="M37 17h59" stroke="#e5e5e5" stroke-width=".8" />
      <circle cx="43" cy="12.5" r="2.2" fill="#c98b6b" />
      {lines(47, [11.5], [16], '#424242')}
      <rect x="46" y="21" width="34" height="8" rx="2" fill="#f0f0f0" />
      <rect x="60" y="32" width="32" height="8" rx="2" fill="#e8ebfa" />
      <rect x="46" y="43" width="26" height="6" rx="2" fill="#f0f0f0" />
      <circle cx="42" cy="24" r="2.2" fill="#7aa5d2" />
      <circle cx="42" cy="46" r="2.2" fill="#8dbb8a" />
      <rect x="42" y="52" width="50" height="5" rx="1.2" fill="none" stroke="#d1d1d1" stroke-width=".8" />
    </>
  ),
  jira: () => (
    <>
      <rect width="96" height="60" fill="#fff" />
      <rect x="4" y="2.5" width="5" height="5" rx="1.3" fill="#1868db" />
      <rect x="28" y="2.5" width="36" height="5" rx="1" fill="none" stroke="#c7cad1" stroke-width=".8" />
      <rect x="67" y="2.5" width="11" height="5" rx="1" fill="#1868db" />
      <path d="M0 10h96M22 10v50" stroke="#dddee1" stroke-width=".8" />
      <rect x="2" y="26" width="18" height="6" rx="1" fill="#e9f2fe" />
      {lines(5, [15, 21, 28, 36, 42], [11, 9, 12, 10, 11], '#a9afb9')}
      <rect x="26" y="13.5" width="4.5" height="4.5" rx="1" fill="#6e5dc6" />
      {lines(33, [14.7], [22], '#292a2e')}
      {lines(26, [23], [8], '#a9afb9')}
      {lines(38, [23], [7], '#1868db')}
      {lines(50, [23], [9], '#a9afb9')}
      <path d="M22 28h74" stroke="#dddee1" stroke-width=".8" />
      <path d="M37 27.3h9" stroke="#1868db" stroke-width="1.4" />
      <path d="M26 32h70M26 38h70M26 46h70M26 54h70M68 32v28M80 32v28" stroke="#dddee1" stroke-width=".8" fill="none" />
      {[42, 50, 58].map((y, i) => (
        <g key={y}>
          <rect x="28" y={y - 1.7} width="3.4" height="3.4" rx=".8" fill={['#1868db', '#c9372c', '#6a9a23'][i]} />
          {lines(34, [y - 1], [6], '#1868db')}
          {lines(42, [y - 1], [[22, 17, 20][i]], '#6b6e76')}
          <circle cx="74" cy={y} r="2" fill={['#c98b6b', '#7aa5d2', '#8dbb8a'][i]} />
          <rect x="83" y={y - 1.8} width="10" height="3.6" rx=".8" fill={['#cfe1fd', '#dddee1', '#baf3db'][i]} />
        </g>
      ))}
    </>
  ),
  notion: () => (
    <>
      <rect width="96" height="60" fill="#fff" />
      <rect width="24" height="60" fill="#f9f8f7" />
      <rect x="3" y="4" width="5" height="5" rx="1.3" fill="#55534e" />
      {lines(10, [5.5], [10], '#7d7a75')}
      <rect x="2" y="28" width="20" height="5.5" rx="1.3" fill="#ecebe9" />
      {lines(8, [14.5, 20.5, 29.7, 36.5, 43], [10, 8, 12, 9, 11], '#bcb9b3')}
      {[14.5, 20.5, 29.7, 36.5, 43].map((y) => (
        <rect key={y} x="4" y={y - .3} width="2.6" height="2.6" rx=".7" fill="#a5a29a" />
      ))}
      <rect x="32" y="8" width="7" height="7" rx="1.5" fill="#f0b429" />
      <rect x="42" y="9.5" width="30" height="4.5" rx="1.5" fill="#373530" />
      <rect x="32" y="20" width="12" height="5" rx="2.5" fill="#ecebe9" />
      {lines(47, [21.5], [9], '#bcb9b3')}
      {lines(60, [21.5], [9], '#bcb9b3')}
      <path d="M32 29h60M32 37h60M32 45h60M32 53h60M66 29v31M80 29v31" stroke="#e9e9e7" stroke-width=".8" fill="none" />
      {[32, 40, 48, 56].map((y, i) => (
        <g key={y}>
          {lines(34, [y], [[24, 19, 26, 21][i]], '#55534e')}
          {lines(68, [y], [8], '#bcb9b3')}
          <rect x="82" y={y - .8} width="9" height="3.6" rx="1.8" fill={['#d3e5ef', '#dbeddb', '#e3e2e0', '#d3e5ef'][i]} />
        </g>
      ))}
    </>
  ),
  chatgpt: () => (
    <>
      <rect width="96" height="60" fill="#fff" />
      <rect width="25" height="60" fill="#f4f4f4" />
      <circle cx="6" cy="6" r="2.4" fill="none" stroke="#0d0d0d" stroke-width="1.3" />
      <rect x="2" y="25" width="21" height="6" rx="2" fill="#e3e3e3" />
      {lines(5, [13, 18, 27, 34.5, 41], [13, 10, 14, 11, 13], '#a9a9a9')}
      {lines(30, [5], [15], '#0d0d0d')}
      <rect x="58" y="12" width="30" height="8" rx="4" fill="#ebebeb" />
      {lines(62, [15], [22], '#8f8f8f')}
      {lines(34, [26, 31, 36, 41], [50, 54, 47, 30], '#b4b4b4')}
      <rect x="34" y="48" width="54" height="8" rx="4" fill="#fff" stroke="#d9d9d9" stroke-width=".8" />
      <circle cx="83.5" cy="52" r="2.6" fill="#0d0d0d" />
    </>
  ),
  zalo: () => (
    <>
      <rect width="96" height="60" fill="#e6e9ee" />
      <rect width="10" height="60" fill="#005ae0" />
      <circle cx="5" cy="7" r="3" fill="#fff" />
      {[15, 24, 33].map((y, i) => (
        <rect key={y} x="2.7" y={y} width="4.6" height="4.6" rx="1.5" fill="#fff" fill-opacity={i ? 0.55 : 1} />
      ))}
      <path d="M10 0h28v60H10z" fill="#fff" />
      <rect x="13" y="3" width="21" height="4.5" rx="1.5" fill="#ebecf0" />
      <path d="M10 11h28v11H10z" fill="#dbebff" />
      {[16.5, 28, 39.5, 51].map((y, i) => (
        <g key={y}>
          <circle cx="16" cy={y} r="3.2" fill={['#c98b6b', '#7aa5d2', '#8dbb8a', '#c493c9'][i]} />
          {lines(21.5, [y - 2.8, y + 1], [9, 13], '#a9b4c2', 1.8)}
        </g>
      ))}
      <path d="M38 0h58v10H38zM38 51h58v9H38z" fill="#fff" />
      <circle cx="44" cy="5" r="2.6" fill="#c98b6b" />
      {lines(49, [4], [18], '#33475f')}
      <rect x="47" y="15" width="30" height="9" rx="2" fill="#fff" />
      <rect x="62" y="27.5" width="30" height="8" rx="2" fill="#cfe3ff" />
      <rect x="47" y="39" width="24" height="8" rx="2" fill="#fff" />
      <circle cx="42.5" cy="18" r="2.2" fill="#7aa5d2" />
      <circle cx="42.5" cy="42" r="2.2" fill="#8dbb8a" />
      {lines(42, [54.5], [28], '#b7c0cc')}
    </>
  ),
  confluence: () => (
    <>
      <rect width="96" height="60" fill="#fff" />
      <rect x="4" y="2.5" width="5" height="5" rx="1.3" fill="#1868db" />
      <rect x="28" y="2.5" width="36" height="5" rx="1" fill="none" stroke="#c7cad1" stroke-width=".8" />
      <rect x="67" y="2.5" width="11" height="5" rx="1" fill="#1868db" />
      <path d="M0 10h96M25 10v50" stroke="#dddee1" stroke-width=".8" />
      <rect x="4" y="25.5" width="4" height="4" rx="1" fill="#e2483d" />
      <rect x="5" y="38" width="18" height="6" rx="1" fill="#e9f2fe" />
      {lines(5, [14, 19.5], [11, 9], '#a9afb9')}
      {lines(10, [26.5], [10], '#505258')}
      {lines(8, [33.5, 40, 47, 53], [10, 12, 9, 11], '#a9afb9')}
      <rect x="35" y="16" width="38" height="4.5" rx="1.5" fill="#292a2e" />
      <circle cx="37.4" cy="27" r="2.4" fill="#c98b6b" />
      {lines(42, [26], [18], '#a9afb9')}
      {lines(35, [34, 39, 44], [52, 47, 30], '#b9bec7')}
      <rect x="35" y="50" width="52" height="8" rx="1.5" fill="#f0f1f2" />
    </>
  ),
  linear: () => (
    <>
      <rect width="96" height="60" fill="#ececed" />
      <circle cx="6.5" cy="7" r="2.6" fill="#5e6ad2" />
      {lines(11, [6], [9], '#23252a')}
      <rect x="2.5" y="19" width="19" height="5.5" rx="1.5" fill="#dcdcdf" />
      {lines(5, [14, 21, 28, 38, 44], [11, 12, 9, 13, 10], '#a3a6ac')}
      <rect x="24" y="3" width="75" height="60" rx="2" fill="#fcfcfd" stroke="#dcdcde" stroke-width=".8" />
      {lines(29, [7], [14], '#23252a')}
      <path d="M24.4 12H96v7H24.4zM24.4 37H96v7H24.4z" fill="#eff0f3" />
      <circle cx="30" cy="15.5" r="1.7" fill="none" stroke="#f2be00" stroke-width="1.1" />
      <circle cx="30" cy="40.5" r="1.7" fill="none" stroke="#b0b3b8" stroke-width="1.1" />
      {lines(34, [14.5, 39.5], [13, 9], '#6b6f76')}
      {[23, 32, 48, 56].map((y, i) => (
        <g key={y}>
          {lines(29, [y - 1], [6], '#c0c3c8')}
          {lines(38, [y - 1], [[30, 24, 33, 27][i]], '#565a61')}
          <circle cx="90" cy={y} r="1.9" fill={['#c98b6b', '#7aa5d2', '#8dbb8a', '#c493c9'][i]} />
        </g>
      ))}
    </>
  ),
  trello: () => (
    <>
      <rect width="96" height="60" fill="#3179ba" />
      <rect width="96" height="8" fill="#fff" />
      <rect x="4" y="2" width="4.5" height="4.5" rx="1.2" fill="#1868db" />
      <rect x="28" y="2" width="36" height="4.3" rx="1" fill="none" stroke="#c7cad1" stroke-width=".8" />
      <rect y="8" width="96" height="8" fill="#265d95" />
      <rect x="4" y="10.8" width="22" height="2.6" rx="1.3" fill="#fff" />
      {[4, 34, 64].map((x, c) => (
        <g key={x}>
          <rect x={x} y="20" width="27" height={[37, 28, 34][c]} rx="2.5" fill="#f1f2f4" />
          {lines(x + 3, [23], [11], '#505258')}
          {[28, 38].map((y) => (
            <g key={y}>
              <rect x={x + 2} y={y} width="23" height="8" rx="1.5" fill="#fff" />
              <rect x={x + 4} y={y + 1.8} width="6" height="1.6" rx=".8" fill={['#4bce97', '#9f8fef', '#f87168'][c]} />
              {lines(x + 4, [y + 4.7], [15], '#b4b8c0', 1.7)}
            </g>
          ))}
          {c === 0 && <rect x={x + 2} y="48" width="23" height="6.5" rx="1.5" fill="#fff" />}
        </g>
      ))}
    </>
  ),
  law: () => (
    <>
      <rect width="96" height="60" fill="#fff" />
      <rect width="96" height="8" fill="#eb9f3e" />
      <circle cx="9" cy="7" r="5.6" fill="#c9252b" />
      {lines(18, [3.2], [22], '#b3261e', 2)}
      <rect x="4" y="17" width="18" height="38" rx="1.5" fill="#fdf3e6" />
      <rect x="4" y="17" width="18" height="5" rx="1.5" fill="#f3b256" />
      {lines(6.5, [26, 31, 36, 41, 46], [13, 11, 13, 9, 12], '#8b93a0', 1.4)}
      <rect x="26" y="17" width="16" height="5" rx="1" fill="#eb9f3e" />
      <rect x="43" y="17" width="14" height="5" rx="1" fill="#e9e4df" />
      <rect x="26" y="22" width="66" height=".9" fill="#eb9f3e" />
      {[27, 37, 47].map((y, i) => (
        <g key={y}>
          {i === 1 && <rect x="26" y={y - 2} width="66" height="9" fill="#f4f4f4" />}
          <rect x="27.5" y={y} width="4" height="4" rx=".8" fill={i ? '#d4d4d4' : '#e2231a'} />
          {lines(34, [y], [37], '#3a3d42', 1.7)}
          {lines(34, [y + 3.4], [25], '#5b86b8', 1.3)}
          {lines(77, [y, y + 3.4], [13, 10], '#b9bdc4', 1.2)}
        </g>
      ))}
    </>
  ),
};

export function SkinCards({ value, onChange }: { value: SkinId; onChange: (id: SkinId) => void }) {
  return (
    <div class="skin-cards" role="group" aria-label="Giao diện">
      {SKIN_IDS.map((id) => (
        <button
          key={id}
          type="button"
          class={`skin-card ${id === value ? 'selected' : ''}`}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
        >
          <span class="skin-thumb" aria-hidden="true">
            <svg class="skin-art" viewBox="0 0 96 60">
              {thumbs[id]()}
            </svg>
            {id === value && (
              <svg class="skin-check" viewBox="0 0 16 16">
                <circle cx="8" cy="8" r="8" />
                <path d="M4.6 8.2l2.3 2.3 4.5-4.8" />
              </svg>
            )}
          </span>
          <span class="skin-name">{skinInfo[id].name}</span>
        </button>
      ))}
    </div>
  );
}
