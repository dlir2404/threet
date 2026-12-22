/** Marks of the skins as SVG markup, drawn from scratch. Shared by the page and the tab icon. */
export interface Mark {
  viewBox: string;
  body: string;
}

const folds = 'M3.3 22V3.7L15 13 26.7 3.7';
export const mailMark: Mark = {
  viewBox: '0 0 30 23',
  body:
    '<defs>' +
    '<linearGradient id="gm-m1" gradientUnits="userSpaceOnUse" x1="16" y1="0" x2="27.5" y2="0"><stop offset="0" stop-color="#ff4641"/><stop offset=".5" stop-color="#ff7a2a"/><stop offset="1" stop-color="#ffc800"/></linearGradient>' +
    '<linearGradient id="gm-m2" gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="22"><stop offset="0" stop-color="#ffc800"/><stop offset=".2" stop-color="#8fc93a"/><stop offset=".42" stop-color="#0ebc5f"/><stop offset=".65" stop-color="#12a5a0"/><stop offset=".85" stop-color="#3186ff"/></linearGradient>' +
    '<radialGradient id="gm-m3" gradientUnits="userSpaceOnUse" cx="2.5" cy="2.5" r="8"><stop offset=".1" stop-color="#ff63a0"/><stop offset="1" stop-color="#ff63a0" stop-opacity="0"/></radialGradient>' +
    '<clipPath id="gm-m4"><rect width="30" height="23" rx="1.6"/></clipPath>' +
    '</defs><g clip-path="url(#gm-m4)" fill="none" stroke-width="6.6" stroke-linejoin="round" stroke-linecap="round">' +
    `<path d="M26.7 3.7V23" stroke="url(#gm-m2)" stroke-linecap="butt"/><path d="${folds}" stroke="url(#gm-m1)"/><path d="${folds}" stroke="url(#gm-m3)"/></g>`,
};

/** One bar and one drop, repeated at every quarter turn. */
const arm = (color: string, turn: number) =>
  `<g transform="rotate(${turn} 12 12)" fill="${color}"><rect x="1" y="6.5" width="10.2" height="4.6" rx="2.3"/><path d="M11.2 5.6H8.9a2.3 2.3 0 1 1 2.3-2.3z"/></g>`;
export const chatMark: Mark = {
  viewBox: '0 0 24 24',
  body: arm('#36c5f0', 0) + arm('#2eb67d', 90) + arm('#ecb22e', 180) + arm('#e01e5a', 270),
};

/** Tab icon: the mark centred in a square, as a data URL. */
export function markIcon({ viewBox, body }: Mark): string {
  const [, , w, h] = viewBox.split(' ').map(Number);
  const side = Math.max(w, h);
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(w - side) / 2} ${(h - side) / 2} ${side} ${side}">${body}</svg>`)
  );
}
