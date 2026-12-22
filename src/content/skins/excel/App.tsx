import type { ComponentChildren } from 'preact';
import type { State } from '../../store';
import type { SheetModel } from '../../sheet';
import { actions } from '../../actions';
import { Grid } from '../../ui/Grid';
import { FormulaBar, SheetTabs } from '../sheets/App';
import { SkinTitle, ReadingMenus, SkinMenu } from '../../ui/SkinControls';
import { I } from '../../ui/common';
import type { IconName } from '../../ui/icons';

const TABS = ['File', 'Home', 'Insert', 'Share', 'Page Layout', 'Formulas', 'Data', 'Review', 'View', 'Automate', 'Help', 'Draw'];

/** A workbook mark drawn from scratch. */
const BookMark = () => (
  <svg class="xl-mark" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="6" y="2" width="16" height="20" rx="1.5" fill="#21a366" />
    <path d="M14 2h6.5A1.5 1.5 0 0 1 22 3.5V9h-8z" fill="#33c481" />
    <path d="M6 15h16v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 6 20.5z" fill="#185c37" />
    <rect x="1" y="6" width="12" height="12" rx="1.5" fill="#107c41" />
    <path d="M4.5 9l5 6m0-6l-5 6" stroke="#fff" stroke-width="1.8" />
  </svg>
);

const Down = () => <i class="xl-down" />;
/** Small ribbon button. `tint` colours the bar under fill and font colour. */
function B({ n, down, tint, on, blue, onClick, children }: { n?: IconName; down?: boolean; tint?: string; on?: boolean; blue?: boolean; onClick?: () => void; children?: ComponentChildren }) {
  return (
    <button class={`xl-b ${on ? 'on' : ''} ${blue ? 'blue' : ''}`} onClick={onClick}>
      {n && (
        <span class="xl-ico">
          <I n={n} />
          {tint && <i style={{ background: tint }} />}
        </span>
      )}
      {children}
      {down && <Down />}
    </button>
  );
}
function Big({ n, color, children, onClick }: { n: IconName; color?: string; children: ComponentChildren; onClick?: () => void }) {
  return (
    <button class="xl-big" onClick={onClick}>
      <span style={{ color }}>
        <I n={n} />
      </span>
      {children}
      <Down />
    </button>
  );
}
function Group({ name, children, cls = '' }: { name: string; children: ComponentChildren; cls?: string }) {
  return (
    <section class={cls}>
      <div class="xl-group">{children}</div>
      <small>{name}</small>
    </section>
  );
}
const Rows = ({ children }: { children: ComponentChildren }) => <div class="xl-rows">{children}</div>;
const Row = ({ children }: { children: ComponentChildren }) => <div class="xl-row">{children}</div>;

function Ribbon() {
  return (
    <div class="xl-ribbon">
      <Group name="Undo">
        <Rows>
          <B n="undo" />
          <B n="redo" />
        </Rows>
      </Group>
      <Group name="Clipboard">
        <Big n="contentPaste" color="#c2782a">Paste</Big>
        <Rows>
          <B n="contentCut" />
          <B n="contentCopy" onClick={() => actions.copyCell()} />
          <B n="formatPaint" />
        </Rows>
      </Group>
      <Group name="Font">
        <Rows>
          <Row>
            <span class="xl-field font">
              Aptos Narrow (Body) <Down />
            </span>
            <span class="xl-field size">
              11 <Down />
            </span>
          </Row>
          <Row>
            <B n="bold" />
            <B n="italic" />
            <B n="underline" />
            <B n="strike" />
            <B n="textIncrease" />
            <B n="textDecrease" />
          </Row>
          <Row>
            <B n="borderAll" down />
            <B n="colorFill" tint="#ffeb00" down />
            <B n="formatColorText" tint="#e3170a" down />
          </Row>
        </Rows>
      </Group>
      <Group name="Alignment">
        <Rows>
          <Row>
            <B n="valignTop" />
            <B n="valignCenter" />
            <B n="valignBottom" on />
          </Row>
          <Row>
            <B n="alignLeft" />
            <B n="alignCenter" />
            <B n="alignRight" />
          </Row>
          <Row>
            <B n="indentDecrease" blue />
            <B n="indentIncrease" blue />
            <B n="textAngle" down />
          </Row>
        </Rows>
        <Rows>
          <B n="wrapText" blue>
            <span class="xl-text">Wrap Text</span>
          </B>
          <B n="cellMerge" blue down>
            <span class="xl-text">Merge &amp; Center</span>
          </B>
        </Rows>
      </Group>
      <Group name="Number" cls="wide">
        <Rows>
          <span class="xl-field number">
            General <Down />
          </span>
          <Row>
            <B n="attachMoney" down />
            <B n="percent" />
            <B>
              <b class="xl-comma">,</b>
            </B>
            <B n="decimalIncrease" />
            <B n="decimalDecrease" />
          </Row>
        </Rows>
      </Group>
      <Group name="Styles" cls="wide">
        <Big n="tableChart" color="#c4483a">Conditional<br />Formatting</Big>
        <Big n="dataTable" color="#0f6cbd">Format As<br />Table</Big>
        <Big n="tableView" color="#0f6cbd">Cell<br />Styles</Big>
      </Group>
      <Group name="Cells" cls="wide">
        <Rows>
          <B n="addRow" blue down>Insert</B>
          <B n="trash" down>Delete</B>
          <B n="tableRows" blue down>Format</B>
        </Rows>
      </Group>
      <Group name=" " cls="narrow">
        <Big n="numbers">Number</Big>
      </Group>
      <Group name=" " cls="narrow">
        <Big n="tableChart" color="#107c41">Styles</Big>
      </Group>
      <Group name=" " cls="narrow">
        <Big n="addRow" color="#0f6cbd">Cells</Big>
      </Group>
      <Group name="Editing">
        <Rows>
          <B n="functions" down>
            <span class="xl-text">AutoSum</span>
          </B>
          <B n="eraser" down>
            <span class="xl-text">Clear</span>
          </B>
        </Rows>
        <Big n="filterAlt" color="#0f6cbd">Sort &amp;<br />Filter</Big>
        <Big n="search" onClick={() => actions.openFind()}>Find &amp;<br />Select</Big>
      </Group>
      <Group name="Add-ins">
        <Big n="gridView" color="#d8593b">Add-ins</Big>
      </Group>
      <span class="xl-collapse">
        <I n="chevronDown" />
      </span>
    </div>
  );
}

export function ExcelApp({ s, model }: { s: State; model: SheetModel }) {
  return (
    <>
      <header class="xl-top">
        <button class="xl-round" aria-label="App launcher">
          <I n="apps" />
        </button>
        <BookMark />
        <SkinTitle s={s} />
        <span class="xl-saved" title={s.loading ? 'Saving…' : 'Saved to OneDrive'}>
          <I n={s.loading ? 'refresh' : 'cloudDone'} />
        </span>
        <Down />
        <button class="xl-search" onClick={() => actions.openFind()}>
          <I n="search" />
          <span>Search for tools, help, and more (Alt + Q)</span>
        </button>
        <SkinMenu s={s}>
          <I n="settings" />
        </SkinMenu>
        <span class="xl-me">
          <I n="person" />
        </span>
      </header>
      <div class="xl-tabs">
        <ReadingMenus s={s} names={TABS} skinsIn={null} />
        <button class="xl-out" aria-label="Comments">
          <I n="chat" />
        </button>
        <button class="xl-share">
          <I n="iosShare" /> Share <Down />
        </button>
        <button class="xl-out" aria-label="More options">
          <I n="moreHoriz" />
        </button>
      </div>
      <Ribbon />
      <FormulaBar s={s} model={model}>
        <I n="close" />
        <I n="check" />
        <em>fx</em>
      </FormulaBar>
      <Grid s={s} model={model} />
      <SheetTabs s={s} />
      <div class="xl-status">
        <span>Workbook Statistics</span>
        <span class="xl-count">Count: {model.rows.length}</span>
        <button aria-label="Zoom out" onClick={() => actions.zoomBy(-0.1)}>
          <I n="remove" />
        </button>
        <button title="Reset zoom" onClick={() => actions.setZoom(1)}>
          {Math.round(s.settings.zoom * 100)}%
        </button>
        <button aria-label="Zoom in" onClick={() => actions.zoomBy(0.1)}>
          <I n="add" />
        </button>
      </div>
    </>
  );
}
