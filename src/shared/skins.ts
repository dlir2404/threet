export const SKIN_IDS = ['sheets', 'excel', 'docs', 'gmail', 'slack', 'law'] as const;
// The legal document renderer awaits its required reference page.
export const AVAILABLE_SKIN_IDS = SKIN_IDS.filter((id) => id !== 'law');
export type SkinId = (typeof SKIN_IDS)[number];
export const skinInfo: Record<SkinId, { name: string; defaultTitle: string; grid: boolean; color: string }> =
  {
    sheets: { name: 'Google Sheets', defaultTitle: 'Q4 Planning - Tracker', grid: true, color: '#0f9d58' },
    excel: { name: 'Excel', defaultTitle: 'Q4 Planning.xlsx', grid: true, color: '#217346' },
    docs: { name: 'Google Docs', defaultTitle: 'Quarterly planning', grid: false, color: '#4285f4' },
    gmail: { name: 'Gmail', defaultTitle: 'Hộp thư đến', grid: false, color: '#d93025' },
    slack: { name: 'Slack', defaultTitle: 'Project Workspace', grid: false, color: '#06384e' },
    law: { name: 'Thư viện văn bản', defaultTitle: 'Thư Viện Văn Bản', grid: false, color: '#d16a08' },
  };
export const isSkin = (v: unknown): v is SkinId => SKIN_IDS.includes(v as SkinId);
export const defaultTitles = () =>
  Object.fromEntries(SKIN_IDS.map((id) => [id, skinInfo[id].defaultTitle])) as Record<SkinId, string>;

/** Original marks, not assets from the reference applications. */
export function skinFavicon(id: SkinId): string {
  const path =
    id === 'excel'
      ? 'M8 10h16v16H8zM8 15h16M8 21h16M14 10v16'
      : id === 'slack'
        ? 'M8 10h16v12h-9l-5 4v-4H8z'
        : id === 'gmail'
          ? 'M7 11h18v14H7zM7 12l9 7 9-7'
          : 'M9 11h14M9 17h14M9 23h9';
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 36"><rect x="2" y="1" width="28" height="34" rx="5" fill="${skinInfo[id].color}"/><path d="${path}" fill="none" stroke="white" stroke-width="2"/></svg>`,
    )
  );
}
