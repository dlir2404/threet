import type { ComponentChildren } from 'preact';
import { mailMark } from '../../../shared/marks';

/** Coloured marks of the skin, drawn from scratch as plain shapes with gradients. */
function Gradient({ id, stops, ...at }: { id: string; stops: [number, string][]; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={0} {...at}>
      {stops.map(([offset, color]) => (
        <stop key={offset} offset={offset} stop-color={color} />
      ))}
    </linearGradient>
  );
}

export const MailMark = () => (
  <svg class="gm-mark" viewBox={mailMark.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: mailMark.body }} />
);

const App = ({ children }: { children: ComponentChildren }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    {children}
  </svg>
);

export const CalendarMark = () => (
  <App>
    <defs>
      <Gradient id="gm-c" y1={2} y2={18} stops={[[0, '#949cff'], [0.35, '#5f8fff'], [1, '#3186ff']]} />
    </defs>
    <path d="M4.8 1.8h10.4a3 3 0 0 1 3 3.2c-.5 3.6-.5 6.4 0 10a3 3 0 0 1-3 3.2H4.8a3 3 0 0 1-3-3.2c.5-3.6.5-6.4 0-10a3 3 0 0 1 3-3.2z" fill="url(#gm-c)" />
    <text x="10" y="13.3" text-anchor="middle" fill="#fff" font-size="9.2" font-weight="500">31</text>
  </App>
);

export const NotesMark = () => (
  <App>
    <defs>
      <Gradient id="gm-k" y1={1} y2={15} stops={[[0, '#ffc400'], [0.55, '#ffd21f'], [1, '#ffe27a']]} />
      <radialGradient id="gm-k2" gradientUnits="userSpaceOnUse" cx="10" cy="13" r="5">
        <stop offset="0.2" stop-color="#ffc9b8" />
        <stop offset="1" stop-color="#ffc9b8" stop-opacity="0" />
      </radialGradient>
    </defs>
    <path d="M6.7 13.7h6.6v2.2a3.3 3.3 0 0 1-6.6 0z" fill="#f29f05" />
    <circle cx="10" cy="7.9" r="7.1" fill="url(#gm-k)" />
    <circle cx="10" cy="7.9" r="7.1" fill="url(#gm-k2)" />
    <ellipse cx="10" cy="13.2" rx="2.1" ry="1.5" fill="#fff" />
  </App>
);

export const TasksMark = () => (
  <App>
    <defs>
      <Gradient id="gm-t" y1={1} y2={19} stops={[[0, '#2c84ff'], [0.55, '#3f87ff'], [1, '#a9a8ff']]} />
    </defs>
    <circle cx="10" cy="10" r="9" fill="url(#gm-t)" />
    <path d="M5.9 10.2l2.8 2.8 5.8-6" fill="none" stroke="#fff" stroke-width="1.6" />
  </App>
);

export const ContactsMark = () => (
  <App>
    <defs>
      <Gradient id="gm-p" x1={3} x2={17} stops={[[0, '#3f63e0'], [0.18, '#4a68e4'], [0.2, '#98a0ff'], [0.75, '#3186ff']]} />
    </defs>
    <circle cx="10" cy="5.1" r="3.6" fill="#3186ff" />
    <path d="M7 10.5h6a3.9 3.9 0 0 1 0 7.8H3v-3.8a4 4 0 0 1 4-4z" fill="url(#gm-p)" />
  </App>
);
