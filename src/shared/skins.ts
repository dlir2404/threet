import { bubbleMark, columnsMark, knotMark, stripesMark, wikiMark, teamMark, ticketMark, pageMark, chatMark, codeMark, envelopeMark, mailMark, markIcon, type Mark } from './marks';

export const SKIN_IDS = ['sheets', 'excel', 'docs', 'gmail', 'outlook', 'slack', 'github', 'teams', 'jira', 'notion', 'chatgpt', 'zalo', 'confluence', 'linear', 'trello', 'law'] as const;
// The legal document renderer awaits its required reference page.
export const AVAILABLE_SKIN_IDS = SKIN_IDS.filter((id) => id !== 'law');
export type SkinId = (typeof SKIN_IDS)[number];
export const skinInfo: Record<SkinId, { name: string; defaultTitle: string; grid: boolean; color: string; /** The app has a dark mode of its own (on the web, Google Sheets and Docs do not). */ dark: boolean }> =
  {
    sheets: { name: 'Google Sheets', defaultTitle: 'Q4 Planning - Tracker', grid: true, color: '#0f9d58', dark: false },
    excel: { name: 'Excel', defaultTitle: 'Q4 Planning.xlsx', grid: true, color: '#107c41', dark: true },
    docs: { name: 'Google Docs', defaultTitle: 'Quarterly planning', grid: false, color: '#4285f4', dark: false },
    gmail: { name: 'Gmail', defaultTitle: 'Hộp thư đến', grid: false, color: '#d93025', dark: true },
    outlook: { name: 'Outlook', defaultTitle: 'Mail', grid: false, color: '#0f6cbd', dark: true },
    slack: { name: 'Slack', defaultTitle: 'Project Workspace', grid: false, color: '#06384e', dark: true },
    github: { name: 'GitHub', defaultTitle: 'team / handbook', grid: false, color: '#1f2328', dark: true },
    teams: { name: 'Teams', defaultTitle: 'Project chat', grid: false, color: '#5b5fc7', dark: true },
    jira: { name: 'Jira', defaultTitle: 'Team planning', grid: false, color: '#1868db', dark: true },
    notion: { name: 'Notion', defaultTitle: 'Project hub', grid: false, color: '#191919', dark: true },
    chatgpt: { name: 'ChatGPT', defaultTitle: 'ChatGPT', grid: false, color: '#0d0d0d', dark: true },
    zalo: { name: 'Zalo', defaultTitle: 'Zalo Web', grid: false, color: '#005ae0', dark: true },
    confluence: { name: 'Confluence', defaultTitle: 'Team space', grid: false, color: '#1868db', dark: true },
    linear: { name: 'Linear', defaultTitle: 'Workspace', grid: false, color: '#5e6ad2', dark: true },
    trello: { name: 'Trello', defaultTitle: 'Project board', grid: false, color: '#1868db', dark: true },
    law: { name: 'Thư viện văn bản', defaultTitle: 'Thư Viện Văn Bản', grid: false, color: '#d16a08', dark: false },
  };
export const isSkin = (v: unknown): v is SkinId => SKIN_IDS.includes(v as SkinId);
export const defaultTitles = () =>
  Object.fromEntries(SKIN_IDS.map((id) => [id, skinInfo[id].defaultTitle])) as Record<SkinId, string>;

const marks: Partial<Record<SkinId, Mark>> = { gmail: mailMark, outlook: envelopeMark, slack: chatMark, github: codeMark, teams: teamMark, jira: ticketMark, notion: pageMark, chatgpt: knotMark, zalo: bubbleMark, confluence: wikiMark, linear: stripesMark, trello: columnsMark };
/** Tab icons. Sheets has its own in content/ui/common.tsx. */
export function skinFavicon(id: SkinId): string {
  const mark = marks[id];
  if (mark) return markIcon(mark);
  const path = id === 'excel' ? 'M8 10h16v16H8zM8 15h16M8 21h16M14 10v16' : 'M9 11h14M9 17h14M9 23h9';
  return markIcon({
    viewBox: '0 0 32 36',
    body: `<rect x="2" y="1" width="28" height="34" rx="5" fill="${skinInfo[id].color}"/><path d="${path}" fill="none" stroke="white" stroke-width="2"/>`,
  });
}
