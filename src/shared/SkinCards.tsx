import { AVAILABLE_SKIN_IDS, skinInfo, type SkinId } from './skins';
export function SkinCards({ value, onChange }: { value: SkinId; onChange: (id: SkinId) => void }) {
  return (
    <div class="skin-cards" role="group" aria-label="Giao diện">
      {AVAILABLE_SKIN_IDS.map((id) => (
        <button
          type="button"
          class={`skin-card ${id === value ? 'selected' : ''}`}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
        >
          <div class={`skin-preview preview-${id}`} aria-hidden="true">
            <div class="preview-top" />
            <div class="preview-side" />
            <div class="preview-paper">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} />
              ))}
            </div>
          </div>
          <span>{skinInfo[id].name}</span>
        </button>
      ))}
    </div>
  );
}
