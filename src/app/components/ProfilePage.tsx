import { useState, type FormEvent } from "react";
import type {
  EducationLevel,
  TextScale,
  ThemePreference,
  UserProfile,
} from "../../domain/models";
import Icon from "./Icon";

interface ProfilePageProps {
  profile: UserProfile;
  theme: ThemePreference;
  textScale: TextScale;
  onSave: (
    profile: UserProfile,
    preferences: { theme: ThemePreference; textScale: TextScale },
  ) => void;
}

export default function ProfilePage({
  profile,
  theme: savedTheme,
  textScale: savedTextScale,
  onSave,
}: ProfilePageProps) {
  const [name, setName] = useState(profile.displayName);
  const [level, setLevel] = useState<EducationLevel>(profile.educationLevel);
  const [theme, setTheme] = useState(savedTheme);
  const [textScale, setTextScale] = useState(savedTextScale);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const displayName = name.trim();
    if (!displayName) return;
    onSave(
      { ...profile, displayName, educationLevel: level },
      { theme, textScale },
    );
  }

  return (
    <div className="page-content profile-page">
      <section className="page-title-block">
        <p className="eyebrow">Pengaturan</p>
        <h1>Profil & preferensi</h1>
        <p>Pengaturan tersimpan di perangkat ini dan bisa kamu ubah kapan saja.</p>
      </section>
      <form className="profile-form" onSubmit={submit}>
        <label className="field-label" htmlFor="edit-name">Nama</label>
        <input
          className="text-input"
          id="edit-name"
          maxLength={50}
          onChange={(event) => setName(event.target.value)}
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
                <span><strong>{value}</strong><small>{value === "SMP" ? "Kelas 7–9" : "Kelas 10–12"}</small></span>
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
                <Icon className="choice-icon" name={value === "light" ? "sun" : "moon"} /><strong>{label}</strong>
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
                <span className={`sample-${value}`}>{sample}</span><small>{label}</small>
              </button>
            ))}
          </div>
        </fieldset>
        <button className="primary-button" type="submit">Simpan perubahan <Icon className="button-icon" name="arrow-right" /></button>
        <p className="preference-note">Tema dan ukuran teks diterapkan ke seluruh halaman. Panel Atur tampilan menyediakan kontrol cepat kapan saja.</p>
      </form>
    </div>
  );
}
