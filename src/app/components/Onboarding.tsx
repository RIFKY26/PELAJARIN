import { useState, type FormEvent } from "react";
import type {
  EducationLevel,
  TextScale,
  ThemePreference,
  UserProfile,
} from "../../domain/models";
import Icon from "./Icon";

interface OnboardingProps {
  onComplete: (
    profile: UserProfile,
    preferences: { theme: ThemePreference; textScale: TextScale },
  ) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState<EducationLevel>("SMP");
  const [theme, setTheme] = useState<ThemePreference>("light");
  const [textScale, setTextScale] = useState<TextScale>("normal");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const displayName = name.trim();
    if (!displayName) return;

    onComplete(
      {
        id: crypto.randomUUID(),
        displayName,
        educationLevel: level,
        createdAt: new Date().toISOString(),
      },
      { theme, textScale },
    );
  }

  return (
    <main className="onboarding-screen">
      <a className="brand onboarding-brand" href="/" aria-label="PELAJARIN">
        <span className="brand-mark">P</span>
        <span>PELAJARIN</span>
      </a>
      <form className="onboarding-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Mulai perjalanan belajarmu</p>
        <h1>Belajar yang pas dimulai dari mengenalmu.</h1>
        <p className="onboarding-intro">
          Atur profil awalmu. Semua pilihan ini bisa kamu ubah nanti.
        </p>

        <label className="field-label" htmlFor="student-name">
          Namamu
        </label>
        <input
          autoComplete="name"
          autoFocus
          className="text-input"
          id="student-name"
          maxLength={50}
          onChange={(event) => setName(event.target.value)}
          placeholder="Contoh: Nadia"
          required
          value={name}
        />

        <fieldset className="choice-fieldset">
          <legend>Jenjang pendidikan</legend>
          <div className="choice-grid">
            {(["SMP", "SMA"] as const).map((value) => (
              <button
                aria-pressed={level === value}
                className={`choice-card ${level === value ? "selected" : ""}`}
                key={value}
                onClick={() => setLevel(value)}
                type="button"
              >
                <span className="choice-radio" />
                <span>
                  <strong>{value}</strong>
                  <small>{value === "SMP" ? "Kelas 7–9" : "Kelas 10–12"}</small>
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="choice-fieldset">
          <legend>Preferensi tema</legend>
          <div className="choice-grid">
            {([
              ["light", "Terang"],
              ["dark", "Gelap"],
            ] as const).map(([value, label]) => (
              <button
                aria-pressed={theme === value}
                className={`choice-card ${theme === value ? "selected" : ""}`}
                key={value}
                onClick={() => setTheme(value)}
                type="button"
              >
                <Icon className="choice-icon" name={value === "light" ? "sun" : "moon"} />
                <strong>{label}</strong>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="choice-fieldset">
          <legend>Ukuran teks</legend>
          <div className="text-size-options">
            {([
              ["normal", "Normal", "Aa"],
              ["large", "Besar", "Aa"],
              ["extra-large", "Ekstra besar", "Aa"],
            ] as const).map(([value, label, sample]) => (
              <button
                aria-pressed={textScale === value}
                className={`text-size-option ${textScale === value ? "selected" : ""}`}
                key={value}
                onClick={() => setTextScale(value)}
                type="button"
              >
                <span className={`sample-${value}`}>{sample}</span>
                <small>{label}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <button className="primary-button onboarding-submit" type="submit">
          Masuk ke PELAJARIN <Icon className="button-icon" name="arrow-right" />
        </button>
        <p className="privacy-note">Profil dan progres tersimpan di perangkat ini.</p>
      </form>
    </main>
  );
}
