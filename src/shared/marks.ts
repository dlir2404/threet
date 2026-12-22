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

/** Open envelope with a letter tile. */
export const envelopeMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<defs>' +
    '<linearGradient id="ol-m1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ccbff"/><stop offset=".5" stop-color="#3f7fe8"/><stop offset="1" stop-color="#4a35c8"/></linearGradient>' +
    '<linearGradient id="ol-m2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7fe0ff"/><stop offset="1" stop-color="#3a9cf5"/></linearGradient>' +
    '<linearGradient id="ol-m3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f8df0"/><stop offset="1" stop-color="#1b3fb0"/></linearGradient>' +
    '<clipPath id="ol-m4"><path d="M11.8 1.5q1.2-.7 2.4 0l7.7 4.6Q23 6.8 23 8.1V18.5a3.5 3.5 0 0 1-3.5 3.5h-13A3.5 3.5 0 0 1 3 18.5V8.1q0-1.3 1.1-2z"/></clipPath>' +
    '</defs><g clip-path="url(#ol-m4)"><path d="M3 0h20v22H3z" fill="url(#ol-m1)"/><path d="M3 11.5L17 3l3 2L3 15z" fill="#a4e0ff" fill-opacity=".45"/><path d="M23 9L3 21v1h20z" fill="url(#ol-m2)"/><path d="M3 12l16 10H3z" fill="#7fdcff" fill-opacity=".8"/></g>' +
    '<rect x="1" y="10" width="11" height="11" rx="2.5" fill="url(#ol-m3)"/><ellipse cx="6.5" cy="15.5" rx="2.5" ry="2.8" fill="none" stroke="#fff" stroke-width="1.7"/>',
};

/** Cat head and shoulders cut out of a dark disc. */
export const codeMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<defs><clipPath id="gh-m1"><circle cx="12" cy="12" r="11.5"/></clipPath></defs><circle cx="12" cy="12" r="11.5" fill="#1f2328"/>' +
    '<g clip-path="url(#gh-m1)" fill="#fff"><path d="M6.3 5.4c1.3 0 2.5.6 3.4 1.2a10 10 0 0 1 4.6 0c.9-.6 2.1-1.2 3.4-1.2.5 1.2.4 2.3.2 3 .8.9 1.2 2 1.2 3.2 0 4.3-2.7 5.4-5.2 5.7.6.6.9 1.4.9 2.5V24H9.2v-4.2c0-1.1.3-1.9.9-2.5-2.5-.3-5.2-1.4-5.2-5.7 0-1.2.4-2.3 1.2-3.2-.2-.7-.3-1.8.2-3z"/>' +
    '<path d="M9.6 21.2c-2.6.5-3.3-.6-3.9-1.7-.3-.6-.7-1-1.2-1.3" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></g>',
};

/** Two people behind a letter tile. */
export const teamMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<defs><linearGradient id="tm-m1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a62c9"/><stop offset="1" stop-color="#3a3f9e"/></linearGradient></defs>' +
    '<circle cx="19.5" cy="6.7" r="2.4" fill="#5059c9"/><path d="M16 10h6.4c.6 0 1.1.5 1.1 1.1V16a4 4 0 0 1-7.5 2z" fill="#5059c9"/>' +
    '<circle cx="13" cy="4.8" r="3.4" fill="#7b83eb"/><path d="M7 10h11c.7 0 1.2.5 1.2 1.2v5.3a6.3 6.3 0 0 1-12.2 2z" fill="#7b83eb"/>' +
    '<rect x=".5" y="6.2" width="12.5" height="12.5" rx="1.6" fill="url(#tm-m1)"/><path d="M3.5 9.7h6.5M6.75 9.7v6" stroke="#fff" stroke-width="1.7" fill="none"/>',
};

/** Two stepped corners on a blue tile. */
export const ticketMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<rect x=".5" y=".5" width="23" height="23" rx="5.5" fill="#1868db"/>' +
    '<path d="M10.8 5h6.4c1 0 1.8.8 1.8 1.8v6.4a3.3 3.3 0 0 1-3.3-3.3V8.3h-1.6A3.3 3.3 0 0 1 10.8 5z" fill="#fff"/>' +
    '<path d="M5 10.8h6.4c1 0 1.8.8 1.8 1.8V19a3.3 3.3 0 0 1-3.3-3.3v-1.6H8.3A3.3 3.3 0 0 1 5 10.8z" fill="#fff"/>',
};

/** A letter on the front of a white block. */
export const pageMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<path d="M2 3.6 16.3 2.4c1-.1 1.5 0 2.2.5l3 2.2c.6.5.8.7.8 1.4v13c0 1.1-.5 1.7-1.7 1.8L6.9 22.2c-.9.1-1.4-.1-1.9-.8L2.3 18c-.5-.7-.7-1.2-.7-1.8V5.1c0-.8.2-1.4.4-1.5z" fill="#fff" stroke="#191919" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M2.3 4.2 6 7.2l15.7-1" fill="none" stroke="#191919" stroke-width="1.3"/><path d="M6 7.2v14.5" stroke="#191919" stroke-width="1.3"/>' +
    '<path d="M10.5 18.5V10.3l6.8 7.7V9.7M9 10.3h2.4M15.8 9.7h3M9.2 18.5h2.7" fill="none" stroke="#191919" stroke-width="1.5"/>',
};

/** One bent strand, repeated six times around the centre. */
export const knotMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<g fill="none" stroke="#0d0d0d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    [0, 60, 120, 180, 240, 300].map((turn) => `<path transform="rotate(${turn} 12 12)" d="M8.9 13.8V6.1a4.2 4.2 0 0 1 7.4-2.7M8.9 10.2l5.3-3.1"/>`).join('') +
    '</g>',
};

/** The name in a speech bubble that nearly fills a blue tile. */
export const bubbleMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<rect x=".5" y=".5" width="23" height="23" rx="7" fill="#0068ff"/><path d="M12.9.5c7.700 0 10.600 2.900 10.600 10.600S20.600 22 12.900 22c-2.300 0-4.200-.3-5.700-.9-1.200.8-2.700 1.100-4.500.9 1-.8 1.500-1.700 1.500-2.700-1.300-1.800-1.900-4.500-1.900-8.200C2.300 3.400 5.200.5 12.900.5z" fill="#fff"/>' +
    '<g fill="none" stroke="#0068ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.200 8.300h3.900l-3.900 5.900h4M13.500 10.700v3.500M15.500 7.900v6.300"/><circle cx="11.800" cy="12.400" r="1.700"/><circle cx="18.900" cy="12.400" r="1.800"/></g>',
};

/** Two facing waves on a blue tile. */
export const wikiMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<rect x=".5" y=".5" width="23" height="23" rx="5.5" fill="#1868db"/>' +
    [0, 180].map((turn) => `<path transform="rotate(${turn} 12 12)" d="M5.6 17.4c1.9-3.3 3.6-4 6.4-2.6l5.6 2.7" fill="none" stroke="#fff" stroke-width="3.5"/>`).join(''),
};

/** A disc cut by slanted stripes. */
export const stripesMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<defs><clipPath id="ln-m1"><circle cx="12" cy="12" r="11"/></clipPath></defs><g clip-path="url(#ln-m1)"><path d="M0 0h24v24H0z" fill="#5e6ad2"/>' +
    '<path d="M-1 7l18 18M-1 11.5L12.5 25M-1 16l9 9" stroke="#fff" stroke-width="1.7"/></g>',
};

/** Two board lists on a blue tile. */
export const columnsMark: Mark = {
  viewBox: '0 0 24 24',
  body: '<rect x=".5" y=".5" width="23" height="23" rx="5.5" fill="#1868db"/><rect x="5" y="5" width="5.8" height="13.5" rx="1.3" fill="#fff"/><rect x="13.2" y="5" width="5.8" height="8.5" rx="1.3" fill="#fff"/>',
};

/** A hall with leaning columns inside a red ring. */
export const columnsHallMark: Mark = {
  viewBox: '0 0 24 24',
  body:
    '<circle cx="12" cy="12" r="11.6" fill="#d8202a"/><circle cx="12" cy="12" r="9.9" fill="none" stroke="#fff" stroke-width="1.500" stroke-dasharray=".9 1"/><circle cx="12" cy="12" r="8.100" fill="#fff"/>' +
    '<g fill="#d8202a"><path d="M7.200 7h9.600l.5 1.500H6.700z"/><path d="M8.900 9.100h1.400L9.500 15H7.300zM11.100 9.100h1.800V15h-1.800zM13.700 9.100h1.400l1.600 5.900h-2.200z"/><path d="M6.300 15.700h11.400l.5 1.500H5.800z"/></g>',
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
