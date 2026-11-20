import type { State } from '../../store';
import type { SheetModel } from '../../sheet';
import { actions } from '../../actions';
import { Grid } from '../../ui/Grid';
import { FormulaBar, SheetTabs } from '../sheets/App';
import { SkinTitle, ReadingMenus, SkinMark } from '../../ui/SkinControls';
import { I } from '../../ui/common';
export function ExcelApp({ s, model }: { s: State; model: SheetModel }) {
  return (
    <>
      <header class="excel-title">
        <SkinMark s={s} />
        <span>AutoSave</span>
        <span class="excel-autosave">On</span>
        <button aria-label="Save">
          <I n="cloudDone" />
        </button>
        <SkinTitle s={s} />
        <div class="excel-search">
          <I n="search" /> Search (Alt+Q)
        </div>
        <span class="excel-avatar">A</span>
      </header>
      <ReadingMenus
        s={s}
        names={['File', 'Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View', 'Help']}
      />
      <div class="excel-ribbon">
        <section>
          <div>
            <button class="paste">
              <I n="driveMove" />
              Paste ▾
            </button>
            <div>
              <button>✂ Cut</button>
              <button onClick={() => actions.copyCell()}>▣ Copy</button>
              <button>
                <I n="formatPaint" />
                Format Painter
              </button>
            </div>
          </div>
          <small>Clipboard</small>
        </section>
        <section>
          <div>
            <span class="excel-field">Calibri (Body) ▾</span>
            <span class="excel-field">11 ▾</span>
          </div>
          <div>
            {(['bold', 'italic', 'strike', 'borderAll', 'colorFill', 'formatColorText'] as const).map((n) => (
              <button>
                <I n={n} />
              </button>
            ))}
          </div>
          <small>Font</small>
        </section>
        <section>
          <div>
            {(['alignLeft', 'valignBottom', 'wrapText'] as const).map((n) => (
              <button>
                <I n={n} />
              </button>
            ))}
            <span>Wrap Text</span>
          </div>
          <div>
            <button>
              <I n="cellMerge" />
              Merge &amp; Center ▾
            </button>
          </div>
          <small>Alignment</small>
        </section>
        <section>
          <div class="excel-field">General ▾</div>
          <div>
            <button>$ ▾</button>
            <button>%</button>
            <button>,</button>
            <button>.00</button>
          </div>
          <small>Number</small>
        </section>
        <section>
          <div>
            <button class="paste">
              <I n="borderAll" />
              Conditional
              <br />
              Formatting
            </button>
            <button class="paste">
              <I n="colorFill" />
              Format as
              <br />
              Table
            </button>
          </div>
          <small>Styles</small>
        </section>
      </div>
      <FormulaBar s={s} model={model} />
      <Grid s={s} model={model} />
      <SheetTabs s={s} />
      <div class="excel-status">
        <span>Ready</span>
        <span class="excel-count">Count: {model.rows.length}</span>
        <button onClick={() => actions.zoomBy(-0.1)}>−</button>
        <input
          aria-label="Zoom"
          type="range"
          min="50"
          max="200"
          value={s.settings.zoom * 100}
          onInput={(e) => actions.setZoom(Number(e.currentTarget.value) / 100)}
        />
        <button onClick={() => actions.zoomBy(0.1)}>+</button>
        <span>{Math.round(s.settings.zoom * 100)}%</span>
      </div>
    </>
  );
}
