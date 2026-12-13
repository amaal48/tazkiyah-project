// src/components/PrivacyPage.jsx
//
// Unterseite "Datenschutz" im Kontobereich. Umgesetzt: Datenexport (JSON mit
// allen Daten, CSV nur für die Watchlist da tabellarisch am sinnvollsten).
//
// "Konto löschen" (13.12.2026): Rückfrage „Bist du sicher?“ mit den Folgen und Passwort, die eigentliche Löschung
// macht api/delete-account.js mit dem Service-Role-Key (nie im Frontend).

import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Toast } from "./Toast";
import { AccountNav } from "./AccountNav";

const cardClass = " border border-[var(--border)] bg-[var(--surface)] p-6";

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function toCsv(tickers) {
  return ["ticker", ...tickers].join("\n");
}

async function loadExportData(userId) {
  const [{ data: profile, error: profileError }, { data: watchlistRows, error: watchlistError }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).single(),
      supabase.from("watchlist_items").select("ticker, created_at").eq("user_id", userId),
    ]);

  if (profileError) throw profileError;
  if (watchlistError) throw watchlistError;

  return { profile, watchlistRows: watchlistRows || [] };
}

function DataExportCard({ session, onToast }) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  async function handleExportJson() {
    setError(null);
    setExporting(true);
    try {
      const { profile, watchlistRows } = await loadExportData(session.user.id);
      const exportData = {
        exportiert_am: new Date().toISOString(),
        konto: {
          email: session.user.email,
          angemeldet_seit: session.user.created_at,
        },
        profil: profile,
        watchlist: watchlistRows.map((r) => r.ticker),
      };
      downloadBlob(
        `tazkiyah-daten-${session.user.id}.json`,
        JSON.stringify(exportData, null, 2),
        "application/json"
      );
      onToast("success", "Datenexport (JSON) heruntergeladen.");
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  }

  async function handleExportCsv() {
    setError(null);
    setExporting(true);
    try {
      const { watchlistRows } = await loadExportData(session.user.id);
      const csv = toCsv(watchlistRows.map((r) => r.ticker));
      downloadBlob(`tazkiyah-watchlist-${session.user.id}.csv`, csv, "text/csv");
      onToast("success", "Watchlist (CSV) heruntergeladen.");
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className={cardClass}>
      <h2 className="font-display mb-2 text-[24px] text-[var(--heading)]">Meine Daten exportieren</h2>
      <p className="mb-4 text-sm text-[var(--faint)]">
        Lade eine Kopie deiner gespeicherten Daten herunter — Profilangaben und Watchlist.
      </p>

      {error && <p className="mb-3 text-sm text-[var(--red-soft)]">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleExportJson}
          disabled={exporting}
          className="btn-primary disabled:opacity-50"
        >
          {exporting ? "…" : "Alle Daten als JSON"}
        </button>
        <button
          onClick={handleExportCsv}
          disabled={exporting}
          className="btn-secondary disabled:opacity-50"
        >
          {exporting ? "…" : "Watchlist als CSV"}
        </button>
      </div>
    </div>
  );
}

/** Konto löschen: kurze Rückfrage mit den Folgen, Passwort zur Sicherheit, dann api/delete-account.js. */
function DangerZoneCard({ session, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function close() {
    setOpen(false);
    setPassword("");
    setError(null);
  }

  async function handleDelete(e) {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Das Konto konnte gerade nicht gelöscht werden.");
      await supabase.auth.signOut().catch(() => {});
      onDeleted?.();
    } catch (err) {
      setError(err.message);
      setPassword("");
      setBusy(false);
    }
  }

  return (
    <div className="border border-[var(--red)]/40 bg-[var(--surface)] p-6">
      <h2 className="font-display mb-2 text-[24px] text-[var(--red-soft)]">Konto löschen</h2>
      {!open ? (
        <>
          <p className="text-[15px] leading-relaxed text-[var(--text-soft)]">Lade vorher gern deine Daten herunter.</p>
          <button type="button" onClick={() => setOpen(true)} className="mt-4 inline-flex min-h-[44px] items-center border border-[var(--red-soft)] px-4 font-semibold text-[var(--red-soft)] hover:bg-[var(--bad-bg)]">
            Konto löschen …
          </button>
        </>
      ) : (
        <form onSubmit={handleDelete} aria-labelledby="loeschen-frage">
          <p id="loeschen-frage" className="text-[17px] font-semibold text-[var(--text)]">Bist du sicher?</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-[var(--text-soft)] marker:text-[var(--red-soft)]">
            <li>Konto, Profil und Watchlist werden sofort gelöscht.</li>
            <li>Das lässt sich nicht rückgängig machen.</li>
            <li>Ein Newsletter-Abo kündigst du separat über den Link in jeder Ausgabe.</li>
          </ul>
          <label htmlFor="loeschen-pw" className="mt-4 block text-[15px] font-semibold text-[var(--text)]">
            Zur Sicherheit: dein Passwort
          </label>
          <input
            id="loeschen-pw"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field mt-1.5 w-full max-w-[320px]"
          />
          {error && <p role="alert" className="mt-2 text-sm text-[var(--red-soft)]">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="submit" disabled={!password || busy} className="inline-flex min-h-[44px] items-center bg-[var(--red-soft)] px-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
              {busy ? "Wird gelöscht …" : "Ja, Konto endgültig löschen"}
            </button>
            <button type="button" onClick={close} className="btn-secondary">
              Nein, behalten
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function PrivacyPage({ session, onGo }) {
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
      <AccountNav active="privacy" onGo={onGo} />

      <div className="space-y-6">
        <DataExportCard session={session} onToast={showToast} />
        <DangerZoneCard session={session} onDeleted={() => onGo?.("home")} />
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
