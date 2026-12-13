// src/components/SecurityPage.jsx
//
// Unterseite "Sicherheit" im Kontobereich. Aktuell nur Passwort ändern
// (hierher verschoben aus ProfilePage.jsx). Geplante spätere Erweiterungen
// (siehe Projektnotizen, bewusst noch nicht umgesetzt):
//   - Verknüpfte Konten (OAuth Google/Apple)
//   - Aktive Sitzungen/Geräte
//   - Zwei-Faktor-Authentifizierung (2FA/TOTP)

import PasswordHints from "./PasswordHints.jsx";
import { passwordError } from "../lib/password.js";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Toast } from "./Toast";
import { AccountNav } from "./AccountNav";

const cardClass = " border border-[var(--border)] bg-[var(--surface)] p-6";
const inputClass =
  "field w-full";
const labelClass = "mb-1 block text-sm text-[var(--muted)]";

function PasswordCard({ onToast }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setError(null);

    const pwError = passwordError(newPassword);
    if (pwError) {
      setError(pwError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Die Passwörter stimmen nicht überein.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword("");
      setConfirmPassword("");
      onToast("success", "Passwort erfolgreich geändert.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={cardClass}>
      <h2 className="font-display mb-4 text-[24px] text-[var(--heading)]">Passwort ändern</h2>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label htmlFor="neues-pw" className={labelClass}>Neues Passwort</label>
          <input
            id="neues-pw"
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            aria-describedby="neues-pw-hilfe"
            className={inputClass}
          />
          <PasswordHints password={newPassword} id="neues-pw-hilfe" />
        </div>

        <div>
          <label className={labelClass}>Neues Passwort bestätigen</label>
          <input
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && <p className="text-sm text-[var(--red-soft)]">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="btn-primary disabled:opacity-50"
        >
          {saving ? "…" : "Passwort speichern"}
        </button>
      </form>
    </div>
  );
}

function ConnectedAccountsPlaceholder() {
  return (
    <div className={cardClass}>
      <h2 className="font-display mb-2 text-[24px] text-[var(--heading)]">Verknüpfte Konten & 2FA</h2>
      <p className="text-sm text-[var(--faint)]">
        OAuth-Verknüpfungen (Google/Apple), aktive Sitzungen und Zwei-Faktor-Authentifizierung folgen in
        einem späteren Ausbauschritt.
      </p>
    </div>
  );
}

export function SecurityPage({ session, onGo }) {
  const [toast, setToast] = useState(null);

  function showToast(type, message) {
    setToast({ id: Date.now(), type, message });
  }

  if (!session) {
    return (
      <div className="page max-w-2xl py-16 text-center text-sm text-[var(--muted)]">
        Bitte melde dich an, um diesen Bereich zu sehen.
      </div>
    );
  }

  return (
    <div className="page max-w-2xl py-12">
      <h1 className="font-display mb-2 text-[34px] text-[var(--heading)]">Mein Konto</h1>
      <AccountNav active="security" onGo={onGo} />

      <div className="space-y-6">
        <PasswordCard onToast={showToast} />
        <ConnectedAccountsPlaceholder />
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
