export const SKIN_IDS = ['sheets', 'excel', 'docs', 'slack', 'law'] as const;
export type SkinId = typeof SKIN_IDS[number];
export const skinInfo: Record<SkinId, { name: string; defaultTitle: string; grid: boolean; color: string }> = {
  sheets: { name: 'Google Sheets', defaultTitle: 'Q4 Planning - Tracker', grid: true, color: '#0f9d58' },
  excel: { name: 'Excel', defaultTitle: 'Q4 Planning.xlsx', grid: true, color: '#217346' },
  docs: { name: 'Google Docs', defaultTitle: 'Quarterly planning', grid: false, color: '#4285f4' },
  slack: { name: 'Slack', defaultTitle: 'Project Workspace', grid: false, color: '#611f69' },
  law: { name: 'Thư viện văn bản', defaultTitle: 'Thư Viện Văn Bản', grid: false, color: '#d16a08' },
};
export const isSkin = (v: unknown): v is SkinId => SKIN_IDS.includes(v as SkinId);
export const defaultTitles = () => Object.fromEntries(SKIN_IDS.map(id => [id, skinInfo[id].defaultTitle])) as Record<SkinId, string>;
