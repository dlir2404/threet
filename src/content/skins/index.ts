import { SlackApp } from './slack/App';
import slackCss from './slack/slack.css';
import slackLightCss from './slack/light.css';
import { darkCss, palettes } from '../theme';
import { DocsApp } from './docs/App';
import docsCss from './docs/docs.css';
import { ExcelApp } from './excel/App';
import excelCss from './excel/excel.css';
import { GmailApp } from './gmail/App';
import gmailCss from './gmail/gmail.css';
import { OutlookApp } from './outlook/App';
import outlookCss from './outlook/outlook.css';
import { GithubApp } from './github/App';
import githubCss from './github/github.css';
import { TeamsApp } from './teams/App';
import teamsCss from './teams/teams.css';
import { JiraApp } from './jira/App';
import jiraCss from './jira/jira.css';
import { NotionApp } from './notion/App';
import notionCss from './notion/notion.css';
import { ChatgptApp } from './chatgpt/App';
import chatgptCss from './chatgpt/chatgpt.css';
import { ZaloApp } from './zalo/App';
import zaloCss from './zalo/zalo.css';
import { ConfluenceApp } from './confluence/App';
import confluenceCss from './confluence/confluence.css';
import { LinearApp } from './linear/App';
import linearCss from './linear/linear.css';
import { TrelloApp } from './trello/App';
import trelloCss from './trello/trello.css';
import { LawApp } from './law/App';
import lawCss from './law/law.css';
import type { JSX } from 'preact';
import type { State } from '../store';
import type { SheetModel } from '../sheet';
import { SKIN_IDS, skinFavicon, skinInfo, type SkinId } from '../../shared/skins';
import { SHEETS_FAVICON } from '../ui/common';
import { SheetsApp } from './sheets/App';
import sheetsCss from './sheets/sheets.css';
export { SKIN_IDS, type SkinId } from '../../shared/skins';
export interface Skin {
  id: SkinId;
  name: string;
  defaultTitle: string;
  favicon: string;
  css: string;
  App: (p: { s: State; model: SheetModel }) => JSX.Element;
  grid: boolean;
}
export const skins = Object.fromEntries(
  SKIN_IDS.map((id) => [
    id,
    {
      id,
      ...skinInfo[id],
      favicon: id === 'sheets' ? SHEETS_FAVICON : skinFavicon(id),
      css: sheetsCss,
      App: SheetsApp,
    },
  ]),
) as unknown as Record<SkinId, Skin>;

skins.excel = { ...skins.excel, App: ExcelApp, css: sheetsCss + excelCss };

skins.docs = { ...skins.docs, App: DocsApp, css: docsCss };

skins.gmail = { ...skins.gmail, App: GmailApp, css: gmailCss };

skins.outlook = { ...skins.outlook, App: OutlookApp, css: outlookCss };

skins.slack = { ...skins.slack, App: SlackApp, css: slackCss };

skins.github = { ...skins.github, App: GithubApp, css: githubCss };

skins.teams = { ...skins.teams, App: TeamsApp, css: teamsCss };

skins.jira = { ...skins.jira, App: JiraApp, css: jiraCss };

skins.notion = { ...skins.notion, App: NotionApp, css: notionCss };

skins.chatgpt = { ...skins.chatgpt, App: ChatgptApp, css: chatgptCss };

skins.zalo = { ...skins.zalo, App: ZaloApp, css: zaloCss };

skins.confluence = { ...skins.confluence, App: ConfluenceApp, css: confluenceCss };

skins.linear = { ...skins.linear, App: LinearApp, css: linearCss };

skins.trello = { ...skins.trello, App: TrelloApp, css: trelloCss };

skins.law = { ...skins.law, App: LawApp, css: lawCss };

const styles = new Map<string, string>();
/** Shared styles plus those of a skin, light or dark. */
export function styleOf(id: SkinId, dark: boolean, shared: string): string {
  const key = `${id} ${dark}`;
  let css = styles.get(key);
  if (css === undefined) {
    css = shared + skins[id].css;
    // Slack is written dark, the others light.
    if (id === 'slack') css += dark ? '' : slackLightCss;
    else if (dark && palettes[id]) css = darkCss(css, palettes[id]);
    styles.set(key, css);
  }
  return css;
}
