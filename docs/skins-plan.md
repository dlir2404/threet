# Plan: multiple app skins + skin picker popup

Goal: besides the Google Sheets look, threet can disguise the feed as **Excel**, **Google Docs**,
**Slack**, and a **Vietnamese legal-document library** ("Thư viện văn bản", styled like Thư Viện Pháp Luật). The user picks the skin from the
extension popup (toolbar icon). The idea comes from Stealth Reader (thedeceiver.site), which offers
27 office-app skins.

Do this in phases and commit after each phase (tests + `npx tsc --noEmit` green, `npm run build` OK).

## Non-goals and constraints

- **No real logos or brand assets, except the explicitly approved Slack interface glyphs.** Draw other marks from scratch, as `SheetsLogo` in
  `src/content/ui/common.tsx` does. The legal-library skin uses a generic name ("Thư Viện Văn Bản",
  renamable) and its own drawn logo, never the real site's logo or files.
- **Shared behaviour.** Data, keys, find bar, pager, quote jumps, boss key, lightbox, update dialog
  and guide stay shared. A skin only renders.
- **Keyboard model unchanged.** The selection is `{ r, c }`; `r` is the 1-based row in
  `buildModel(s).rows`. Non-grid skins treat each row as one item and ignore `c` except for
  `textColumn()`.
- **Release manifest permissions unchanged** (`scripts/package.mjs` asserts them). The popup needs
  no new permission: it messages the active tab, and `chrome.tabs.query({active:true,
  currentWindow:true})` works without the `tabs` permission because we only need the tab id.

## Reference pages (do this first, for every skin)

Each skin must look like the real app, so build it from saved reference pages, not from memory.
Store them under `test/fixtures/skins/<skin>/`. That folder is already gitignored, so they are
never committed and never shipped.

1. **Try to fetch them yourself.** Open a browser (Playwright or Chrome headless) and save the
   rendered HTML. Prefer *Save page as… → Web page, complete*, or
   `page.content()` + a full-page screenshot. Pages:
   - **law:** the home page and one document page of thuvienphapluat.vn (e.g. a Luật or Nghị định
     page with "Điều 1., Điều 2.").
   - **docs:** a Google Docs document (any public doc).
   - **excel:** Excel for the web (a public workbook), or screenshots of desktop Excel.
   - **slack:** the Slack web client, a channel with a thread open (needs login, see step 2).
2. **If a page needs a login or blocks automation, stop and ask the user** to save it from their
   own Chrome. Use *⌘S → Web page, complete* (plus a screenshot) into
   `test/fixtures/skins/<skin>/`. Then continue.
3. **Use the references only for layout:** structure, spacing, sizes, colours, font stacks, icon
   placement. Re-implement everything in our own Preact and CSS. Do not copy their CSS files,
   scripts, images, logos or fonts into `src/`.

## Phase 1 — Skin infrastructure (no visual change)

1. **Settings** (`src/content/store.ts`):
   - Add `skin: SkinId` (default `'sheets'`) and `skinTitles: Record<SkinId, string>`, so each skin
     keeps its own document or masthead name. Migrate the existing `title` into `skinTitles.sheets`.
   - `type SkinId = 'sheets' | 'excel' | 'docs' | 'slack' | 'law'`, exported from
     `src/content/skins/index.ts`.
2. **Registry** (`src/content/skins/index.ts`):
   ```ts
   export interface Skin {
     id: SkinId;
     name: string;            // "Google Sheets", "Excel", "Google Docs", "Slack", "Thư viện văn bản"
     defaultTitle: string;    // doc name / workspace / masthead
     favicon: string;         // data: URL drawn from scratch (see SHEETS_FAVICON)
     css: string;             // skin stylesheet (esbuild text loader, like ui/styles.css)
     App: (p: { s: State; model: SheetModel }) => JSX.Element; // renders inside .app
     grid: boolean;           // true for sheets/excel (uses Grid + column keys)
   }
   ```
3. **Move the current Sheets UI** into `src/content/skins/sheets/`:
   - Move `TitleBar`, `Toolbar`, `FormulaBar`, `SheetTabs`, `Pager` and `TabRename` there.
   - Keep `Grid`, `FindBar`, `Menu`, `Lightbox`, `Guide`, `Update` and the toast in `ui/`, since
     they are shared.
   - `ui/App.tsx` becomes a shell: it computes `model`, picks `skins[s.settings.skin]`, renders
     `<skin.App s model/>`, then renders the shared overlays (menu, toast, guide, update, lightbox).
4. **Styles.** Split `ui/styles.css` into:
   - `ui/base.css`: reset, `:host` rules (keep the `!important` host rules), tokens, menu, toast,
     lightbox, guide, update, find bar, `.qblock`.
   - `skins/sheets/sheets.css`: everything Sheets-specific.
   In `src/content/index.tsx`, inject `base.css` plus the active skin's css into the shadow root as
   two `<style>` elements, and swap the second when `settings.skin` changes.
5. **Live switching.** In `index.tsx`, the existing `chrome.storage.onChanged` listener already
   receives `settings`. When `skin` changes, update the store, swap the skin `<style>` and the
   favicon, and call `actions.focusGrid()`.
6. **Shared pieces extracted from Sheets UI,** so other skins reuse them:
   - `ui/Pager.tsx`: the existing Pager.
   - `ui/useSelScroll.ts`: a hook that scrolls the selected item (`[data-row="r"]`) into view and
     calls `actions.loadMore(true)` near the bottom. Generalise the logic in
     `Grid.tsx:100-115`.
   - `ui/PostBody.tsx`: renders `post.quotes` as `.qblock` (click → `actions.jumpQuote(i)`), the
     text, media chips (open lightbox via `actions.openMedia`), and the link chip. Grid keeps its
     own cell rendering. Docs, Slack and Law use `PostBody`.
   - `ui/FindBar.tsx` already works as an absolute overlay. Each skin's scroll container must be
     `position: relative` and render `{s.find && !s.boss && <FindBar s={s}/>}`.
7. **Focus and keys.** `actions.focusGrid()` must focus the active skin's main scroller. Give every
   skin's scroller `tabIndex={0}` and `class="scroller"`, and make `focusGrid` query `.scroller`.
   Left/Right (`actions.move(0, ±1)`) are no-ops in non-grid skins: guard in `actions.move` with
   `skin.grid`.
8. **Boss mode per skin.** `s.boss` currently swaps in `bossRows()` (a budget table). Add
   `boss.ts` exports per skin:
   - Excel: same table.
   - Docs: a boring policy document (headings + paragraphs).
   - Slack: a work channel conversation (#q4-planning).
   - Law: an invented decree.
   Each skin renders its own boss content when `s.boss`.
9. **Tests.** Keep all 38 passing. Add `test/skins.test.ts`:
   - The registry has every id.
   - Default settings migrate `title` → `skinTitles.sheets`.
   - `buildModel` output is skin-independent.

## Phase 2 — Popup (skin picker)

1. **Build** (`scripts/build.mjs`):
   - Add entry `src/popup/index.tsx` → `popup.js`, and copy `src/popup/popup.html` and
     `popup.css` into the output.
   - Manifest: `action: { default_popup: 'popup.html', default_title, default_icon }`.
   - Remove `chrome.action.onClicked` in `src/background/index.ts`; it does not fire when a popup
     is set.
   - Update `scripts/package.mjs` to assert `popup.html` and `popup.js` exist.
2. **Popup UI** (Preact, ~320×480, light/dark via `prefers-color-scheme`):
   - **Header:** the threet logo, the version, and a status line for the current tab:
     "Đang bật trên voz.vn" / "Tab này không được hỗ trợ (Threads, Reddit, voz.vn)".
   - **Main toggle:** "Hiện giao diện ngụy trang" (sends `{type:'threet:toggle'}`, the same as ⌥T).
     It shows the current state from the reply to `{type:'threet:status'}`, which the content
     script answers with `{visible, skin, site}`. Disable it on unsupported tabs.
   - **Skin grid:** 2 columns of cards, each a ~140×90 mini mockup drawn in CSS (Sheets green grid,
     Excel ribbon, Docs page, Slack sidebar + messages, legal-library header + document list) plus the name.
     - The selected card has a blue ring.
     - Clicking a card writes `settings.skin` to `chrome.storage.local`. This is a read-modify-write
       of the `settings` object; keep the other fields. The content scripts switch live through
       `storage.onChanged`.
   - **Per-skin title field** under the grid: "Tên tài liệu" / "Tên workspace" / "Tên trang", bound to
     `skinTitles[skin]`.
   - **Footer:**
     - The shortcuts: Esc boss key, ⌥T show the real page, F1 guide.
     - A "Hướng dẫn" link that sends `{type:'threet:help'}`; the content script opens the Guide.
     - "Tự kiểm tra cập nhật" checkbox (`settings.checkUpdates`).
3. **Content script** (`index.tsx`): handle the `threet:status` and `threet:help` messages next to
   `threet:toggle`.
4. **In-page switcher:** add a "Giao diện" submenu to each skin's View or equivalent menu, listing
   the skins with a check mark. It calls `actions.setSkin(id)`, which saves settings.
5. **First run:** add a Guide step "Chọn giao diện" with the same cards (reuse a shared
   `SkinCards` component from `src/shared/` built for both popup and content).

## Phase 3 — Excel skin (`src/content/skins/excel/`, `grid: true`)

- Reuses `Grid` and the model; only the chrome and css differ.
- **Title bar:** dark green `#217346`. AutoSave toggle, a disk icon, the file name
  ("Q4 Planning.xlsx", editable, from `skinTitles.excel`), a search box "Search (Alt+Q)", and an
  avatar.
- **Ribbon tabs:** File, Home, Insert, Page Layout, Formulas, Data, Review, View, Help. The Home
  ribbon has Clipboard, Font, Alignment, Number and Styles groups as static icon buttons.
  - Reuse the Sheets menus where they make sense: View → Giao diện, Data → Refresh / Clear rows.
- **Formula bar:** Excel-style "Name Box | ✕ ✓ fx | content". Reuse `cellFull`.
- **Grid css overrides:** Calibri / "Segoe UI" font stack, gridlines `#d4d4d4`, header cells
  `#f3f3f3`, selection border `#217346`, row height 20px.
- **Bottom:** sheet tabs with a green underline on the active tab, "+" new sheet, then
  `ui/Pager.tsx`. The right side has the zoom slider and the "Ready" status and Count.

## Phase 4 — Google Docs skin (`src/content/skins/docs/`, `grid: false`)

- **Chrome:**
  - Blue Docs mark (drawn), the doc title, and the menus File Edit View Insert Format Tools
    Extensions Help.
  - Toolbar: undo, redo, print, zoom, "Normal text" style dropdown, font, size, B / I / U, link,
    comment, align, lists.
  - A ruler.
- **Left panel "Tab tài liệu":** the sheet tabs (`s.tabs`) as document tabs, with the active one
  highlighted. Click → `actions.activateTab`. Below it, an outline of the loaded posts (the first
  ~40 chars per item); click to select that post.
- **Page:** a centred white page (816px wide, page shadow, grey background). For each model row,
  render a paragraph block `[data-row=r]`:
  - Heading line in small grey text: `author · time · #ordinal`.
  - `PostBody`: quotes as indented grey blocks, then the text paragraphs.
  - Media: inline thumbnails (max-height 180px) that open the lightbox.
  - Depth > 0: left indent `depth * 24px`.
  - Thread title (focal post): an H1.
  - The selection is a light-blue left bar plus a highlight, like a cursor on the paragraph.
- **Pager:** at the page bottom ("Trang 3 / 150 ‹ ›") and in a floating status chip at the bottom
  right.
- **Keys:** ↑/↓ move between paragraphs. Enter opens a thread (list tabs) or the reader. Space and
  F2 are no-ops because the text is already full.

## Phase 5 — Slack skin (`src/content/skins/slack/`, `grid: false`)

- **Layout:**
  - A workspace rail (purple `#3f0e40`).
  - A sidebar with the workspace name (`skinTitles.slack`, default "Q4 Planning"), "Threads",
    "Mentions", then **Channels** = `s.tabs`. List tabs become `# channel-name`, slugified from the
    tab title; thread tabs become threads under the channel. Click → `activateTab`.
  - The main pane has a channel header (`# name`, member count, details icon).
- **Messages:**
  - Each model row is a message: avatar (`post.avatar`, or initials on a colour from
    `chipColor`), bold author, time, then `PostBody`.
  - Quotes render as Slack-style quoted blocks.
  - Rows with `depth > 0` in thread tabs render as replies. In list tabs, the reply count
    (`counts.reply`) shows as "N replies" in a link style; click → `openCurrent`.
  - Consecutive posts by the same author collapse the header, as Slack does.
- **Composer:** a disabled composer box at the bottom ("Message #channel"). The pager sits above
  the composer.
- **Thread tab view:** render the focal post as the "parent message" and the replies below, with
  the "N replies" divider.

## Phase 6 — Legal-library skin "Thư viện văn bản" (`src/content/skins/law/`, `grid: false`)

A Vietnamese legal-document library site, styled like Thư Viện Pháp Luật (as in Stealth Reader's
list). Use the generic default name "Thư Viện Văn Bản" (renamable via `skinTitles.law`); draw the
logo from scratch; never ship their logo, images, CSS files or fonts.

**Before coding, get the reference HTML (see "Reference pages" below):**

- The site's home or document-list page.
- One document page (a Luật/Nghị định with "Điều 1., Điều 2." sections).

Match the layout, spacing, colour palette and typography from them.

- **Header:**
  - Logo mark + site name.
  - A big search box "Tìm văn bản pháp luật…" (decorative).
  - Login buttons (decorative).
  - A top nav: "Văn bản mới · Văn bản pháp luật · Dự thảo · Công văn · Tiêu chuẩn…" (static).
- **Left column:** "Lĩnh vực" categories = `s.tabs` (active highlighted, click → `activateTab`),
  plus static filter boxes ("Loại văn bản", "Cơ quan ban hành").
- **List tabs** = a document search-results list. Each row (`[data-row=r]`) is a document card:
  - Bold blue title (`post.title`, or the first sentence of the text).
  - A meta line styled like "Số hiệu: {code} · Ban hành: {date} · Cơ quan: {author}", plus a green
    "Còn hiệu lực" badge.
  - A 2-line excerpt.
  - The comment count shown as "Lượt xem/Hỏi đáp: N".
  - Enter opens the thread.
- **Thread tabs** = a document page:
  - Breadcrumb, then the title centred with the author and date under it. No national name, motto
    or document number: a post must not pass for a document issued by the state.
  - The focal post is the preamble.
  - Each reply is an article: "**Điều {n}.** {author}" heading (n = running index or ordinal),
    then `PostBody` with quotes as indented "trích dẫn" blocks.
  - A right sidebar box "Mục lục" lists "Điều 1 … Điều N" for quick jumps (select the row).
- **Pager:** classic numbered pagination ("‹ 1 2 3 … 150 ›").
- **Boss mode:** a real-looking but invented decree (made-up text, no real document numbers).

## Phase 7 — Polish

- Each skin phase starts by opening its reference pages from `test/fixtures/skins/<skin>/` and
  ends with a side-by-side screenshot comparison.
- `ui/Guide.tsx`: mention the popup skin picker, the in-page "Giao diện" menu, and the skin card
  step.
- README:
  - "Skins" section with a table of the skins.
  - Install step 6: "click the threet icon to pick a skin".
  - Remove "The Sheets look is the first skin; others … may follow" from the About section.
- Favicon and `document.title` follow the skin. The `cache.ts` snapshot restore must keep the skin.
- **Manual checks per skin on Threads, Reddit and voz:**
  - Feed renders, ↑/↓ selection scrolls, auto-load on Threads, Enter opens a thread, Backspace
    goes back.
  - ⌘F find highlights matches (use `.found` styling per skin).
  - voz pager, quote click or `q` jump, boss key Esc, ⌥T.
  - Lightbox, live switching from the popup without reload.

## Files touched (expected)

- **New:**
  - `src/content/skins/{index.ts,sheets/,excel/,docs/,slack/,law/}`
  - `src/content/ui/{Pager.tsx,PostBody.tsx,useSelScroll.ts,base.css}`
  - `src/popup/{index.tsx,popup.html,popup.css}`
  - `src/shared/SkinCards.tsx`
  - `test/skins.test.ts`
- **Changed:**
  - `src/content/ui/{App.tsx,Chrome.tsx→skins/sheets,Grid.tsx,styles.css→split}`
  - `src/content/{index.tsx,store.ts,actions.ts,boss.ts}`
  - `src/background/index.ts`
  - `scripts/{build.mjs,package.mjs}`
  - `README.md`, `ui/Guide.tsx`

## Implementation progress and additional user constraints

- Phases 1–5 implemented in separate commits: shared skin infrastructure, popup, Excel, Docs, Slack.
- Slack channel and DM labels are configurable in the popup. Defaults and boss messages are fictional. Never derive workspace names, channels, users, avatars or messages from the user's saved Slack page. Use that page only for layout; redact private values in comparison images.
- Phase 6 is pending the legal document-page reference. The homepage is saved locally; the document URL still returns a Cloudflare challenge. Keep the unfinished skin out of the picker.
- Phase 7 is partially complete for the four available skins. See `skins-checklist.md` for completed checks and the pending live manual matrix.

- User-approved exception: reuse Slack interface icons for closer visual matching. Only allowlisted SVG path geometry may be included, with attribution; the restriction on workspace names, channels, users, avatars and messages remains. Slack now follows the supplied navy/dark theme rather than the initial purple/light specification.
