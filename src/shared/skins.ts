import { chatMark, envelopeMark, mailMark, markIcon } from './marks';

export const SKIN_IDS = ['sheets', 'excel', 'docs', 'gmail', 'outlook', 'slack', 'law'] as const;
// The legal document renderer awaits its required reference page.
export const AVAILABLE_SKIN_IDS = SKIN_IDS.filter((id) => id !== 'law');
export type SkinId = (typeof SKIN_IDS)[number];
export const skinInfo: Record<SkinId, { name: string; defaultTitle: string; grid: boolean; color: string }> =
  {
    sheets: { name: 'Google Sheets', defaultTitle: 'Q4 Planning - Tracker', grid: true, color: '#0f9d58' },
    excel: { name: 'Excel', defaultTitle: 'Q4 Planning.xlsx', grid: true, color: '#107c41' },
    docs: { name: 'Google Docs', defaultTitle: 'Quarterly planning', grid: false, color: '#4285f4' },
    gmail: { name: 'Gmail', defaultTitle: 'Hộp thư đến', grid: false, color: '#d93025' },
    outlook: { name: 'Outlook', defaultTitle: 'Mail', grid: false, color: '#0f6cbd' },
    slack: { name: 'Slack', defaultTitle: 'Project Workspace', grid: false, color: '#06384e' },
    law: { name: 'Thư viện văn bản', defaultTitle: 'Thư Viện Văn Bản', grid: false, color: '#d16a08' },
  };
export const isSkin = (v: unknown): v is SkinId => SKIN_IDS.includes(v as SkinId);
export const defaultTitles = () =>
  Object.fromEntries(SKIN_IDS.map((id) => [id, skinInfo[id].defaultTitle])) as Record<SkinId, string>;

/** Tab icons. Sheets has its own in content/ui/common.tsx. */
export function skinFavicon(id: SkinId): string {
  if (id === 'gmail') return markIcon(mailMark);
  if (id === 'outlook') return markIcon(envelopeMark);
  if (id === 'slack') return markIcon(chatMark);
  const path = id === 'excel' ? 'M8 10h16v16H8zM8 15h16M8 21h16M14 10v16' : 'M9 11h14M9 17h14M9 23h9';
  return markIcon({
    viewBox: '0 0 32 36',
    body: `<rect x="2" y="1" width="28" height="34" rx="5" fill="${skinInfo[id].color}"/><path d="${path}" fill="none" stroke="white" stroke-width="2"/>`,
  });
}
