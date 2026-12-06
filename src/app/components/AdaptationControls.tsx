import type { ReactNode } from "react";
import Icon from "./Icon";
import type {
  UserPreferences,
} from "../../domain/models";

interface AdaptationControlsProps {
  preferences: UserPreferences;
  timeContext: "morning" | "night";
  onChange: (changes: Partial<UserPreferences>) => void;
}

export default function AdaptationControls({
  preferences,
  timeContext,
  onChange,
}: AdaptationControlsProps) {
  return (
    <details className="quick-controls">
      <summary className="quick-controls-trigger">
        <Icon className="settings-icon" name="settings" />
        <span>Atur tampilan</span>
        <Icon className="quick-trigger-caret" name="chevron-down" />
      </summary>
      <div className="quick-controls-panel">
        <div className="quick-panel-heading">
          <div>
            <p className="eyebrow">Kendali ada di tanganmu</p>
            <h2>Atur pengalaman belajar</h2>
          </div>
          <span className="context-badge">
            {timeContext === "morning" ? "Pagi / siang" : "Malam"}
            {preferences.timeMode !== "auto" ? " · simulasi" : " · otomatis"}
          </span>
        </div>

        <ControlGroup
          description="Pilih tingkat detail yang paling nyaman."
          label="Gaya belajar"
        >
          <SegmentButton
            active={preferences.contextMode === "focus"}
            onClick={() => onChange({ contextMode: "focus" })}
          >
            Fokus ringkas
          </SegmentButton>
          <SegmentButton
            active={preferences.contextMode === "explore"}
            onClick={() => onChange({ contextMode: "explore" })}
          >
            Eksplorasi penuh
          </SegmentButton>
        </ControlGroup>

        <ControlGroup description="Tema pilihan tetap milikmu." label="Tema">
          <SegmentButton
            active={preferences.theme === "light"}
            onClick={() => onChange({ theme: "light" })}
          >
            <Icon className="control-icon" name="sun" /> Terang
          </SegmentButton>
          <SegmentButton
            active={preferences.theme === "dark"}
            onClick={() => onChange({ theme: "dark" })}
          >
            <Icon className="control-icon" name="moon" /> Gelap
          </SegmentButton>
        </ControlGroup>

        <ControlGroup description="Ukuran teks berlaku di semua halaman." label="Ukuran teks">
          <SegmentButton
            active={preferences.textScale === "normal"}
            onClick={() => onChange({ textScale: "normal" })}
          >
            Normal
          </SegmentButton>
          <SegmentButton
            active={preferences.textScale === "large"}
            onClick={() => onChange({ textScale: "large" })}
          >
            Besar
          </SegmentButton>
          <SegmentButton
            active={preferences.textScale === "extra-large"}
            onClick={() => onChange({ textScale: "extra-large" })}
          >
            Ekstra
          </SegmentButton>
        </ControlGroup>

        <ControlGroup
          description="Simulasikan konteks atau ikuti jam perangkat."
          label="Konteks waktu"
        >
          {([
            ["auto", "Otomatis"],
            ["morning", "Pagi"],
            ["night", "Malam"],
          ] as const).map(([value, label]) => (
            <SegmentButton
              active={preferences.timeMode === value}
              key={value}
              onClick={() => onChange({ timeMode: value })}
            >
              {label}
            </SegmentButton>
          ))}
        </ControlGroup>
        <p className="quick-panel-note">
          Mode fokus menyederhanakan tampilan; eksplorasi menampilkan alat belajar dan statistik lebih lengkap.
        </p>
      </div>
    </details>
  );
}

function ControlGroup({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="control-group">
      <legend>{label}</legend>
      <p>{description}</p>
      <div className="control-segments">{children}</div>
    </fieldset>
  );
}

function SegmentButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-pressed={active}
      className={`control-segment ${active ? "active" : ""}`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
