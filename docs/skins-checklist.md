# Skin verification

Current source: Sheets, Excel, Google Docs, Gmail, Outlook, Slack, GitHub, Teams, Jira, Notion, ChatGPT, Zalo, Confluence, Linear and Trello. The legal-library renderer is pending its required document-page reference; its card is hidden until it is implemented.

## Completed automated checks

- TypeScript and unit tests: settings migration, title merging, skin-independent row model, non-grid selection bounds, horizontal navigation, opening posts after a grid-to-document switch.
- Headless Chrome, synthetic content: all four skins with each of the Threads, Reddit and voz adapters. Checked selection, find, boss content replacing source content, lightbox, Alt+T, thread rendering, and the voz pager editor.
- Production content script in an isolated browser: startup, storage-driven skin switches, unique favicons, browser titles, restoring the original page title, toggle/status/help messages.
- Popup in Chrome: skin selection, per-skin title persistence, preserving unrelated preferences, custom channel/DM names, toggle and help. Fixed a race where a storage notification could overwrite an in-progress text edit.
- Visual references and comparisons remain under ignored `test/fixtures/skins/`. Excel uses Microsoft's official ribbon screenshots; Docs uses a public document. Slack comparison images redact reference text and avatars. Source/demo data is independently written.
- Docs follows the current pageless layout, measured on a redacted copy of the web app: 65 px title bar, 40 px toolbar, 280 px tabs panel, 689 px text column. Icons are Material Symbols; the document mark is drawn from scratch. Skins are switched from Extensions; there is no status bar.
- Excel follows Excel for the web with the classic ribbon (grey title area, white ribbon card, green Share button), from the screenshots on Microsoft's "Show the ribbon" and "The new look of Office" support pages. The grid has 20px rows, a table header with filter buttons and plain cell values. The bottom bars have no official reference and follow general knowledge of the app.
- Gmail: sizes and colours measured on redacted copies of the inbox and conversation pages (default density). Labels are Gmail's standard Vietnamese interface strings; user labels, senders, subjects and addresses are never copied. The envelope mark is drawn from scratch, icons are Material Symbols, the boss inbox is fictional.
- Outlook: no saved page was available. Layout follows public screenshots of Outlook on the web and the new Outlook (blue header, app rail, simplified ribbon, folders, message list, reading pane); sizes are estimated from them and colours use Fluent values. The marks are drawn from scratch, the boss inbox is fictional.
- GitHub and Jira: sizes and colours measured on public issue pages of open-source projects (signed out); the signed-in header is an estimate. Teams and Notion: layout after public screenshots by Microsoft and Notion, sizes estimated. Icons are Material Symbols or drawn for the skin, the marks are drawn from scratch, item numbers, statuses and boss content are made up.
- ChatGPT: sidebar, fonts and composer measured on the signed-out page, the conversation after public screenshots. Trello: measured on a public board; the open card after Atlassian's pictures. Confluence and Linear: after pictures in their documentation, sizes estimated. Zalo: after public screenshots of the desktop app, sizes and all dark colours estimated. Marks, statuses, labels and boss content are made up for the skins.
- Light and dark: Slack's dark colours were measured and its light ones are estimated. The dark versions are derived from the light style sheets in `src/content/theme.ts`, with each app's own dark colours listed there. GitHub and Notion were read from public pages in dark mode, Jira and Teams use the published Atlassian and Fluent dark tokens, and Gmail, Outlook and Excel (for Windows) were measured on public pictures. Sheets and Docs have no dark mode on the web.

These browser checks use synthetic data. They do not verify the current DOM, authenticated navigation or media playback of live sites.

## Slack visual refinement

- Sizes and colours are measured on a redacted copy of the web client (text, images and attributes masked before rendering): 28 px sidebar rows, 49 px headers, 15 px messages with 22.5 px line height, 121 px composer. Lato 2 (OFL, `lato-font`) is bundled because it covers Vietnamese.
- Threads open in a right-hand pane beside their channel; below 760 px of channel width the thread takes the whole area.
- Reuses allowlisted Slack SVG interface glyphs with attribution. Only path geometry is retained; no workspace labels, avatars or message content are copied.
- Headless Chrome checks passed at 1512×752 (reference viewport), 1024×768 and 480×800: no horizontal message overflow, footer skin menu stays on screen and switches correctly, thread and boss views render.
- Re-ran the four-skin/three-adapter synthetic interaction checks, production title/favicon/messages and popup settings tests after the refinement.

## Live manual matrix (not yet run for these changes)

Run each row with Sheets, Excel, Docs, Gmail, Outlook, Slack, GitHub, Teams, Jira, Notion, ChatGPT, Zalo, Confluence, Linear and Trello on an authenticated tab.

| Check | Threads | Reddit | voz |
|---|---|---|---|
| Feed and thread layout, ↑/↓ scroll selection | Pending | Pending | Pending |
| Enter opens post, Backspace returns | Pending | Pending | Pending |
| Automatic loading at end | Pending | Pending | N/A: one page at a time |
| ⌘F find, author match, filtering | Pending | Pending | Pending: search form and current-page hits |
| Page controls, comma/period/g, latest-page opening | N/A | N/A | Pending |
| Quote click/q jump and return | Pending where available | Pending where available | Pending |
| Images, video, lightbox close | Pending | Pending | Pending |
| Esc boss key, Alt+T, focus when returning | Pending | Pending | Pending |
| Live popup switch, names, title/favicon restoration | Pending | Pending | Pending |

## Privacy and packaging

- No reference HTML, screenshots, resource directories or workspace data may be staged or packaged.
- Slack default channels, users and messages are fictional. User-entered names are stored locally; there is no Slack account connection.
- Production permissions remain `storage` and `declarativeNetRequestWithHostAccess`.
- Package includes popup HTML/JS/CSS; no debug bridge or debugger permission.

## Remaining plan work

- Obtain the detailed legal document reference required by `skins-plan.md`, implement phase 6, and compare list/detail views against the references.
- Complete the live manual matrix, then finish phase 7 for all five skins.
- No push, tag or release is part of this work.
