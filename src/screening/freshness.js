// src/screening/freshness.js
//
// Alterswächter für die Screening-Daten (Daten-Audit). Reine Funktion ohne Netzwerk und ohne
// Schreibzugriff: bekommt Titel und letzte Läufe (wie runner.loadState sie liefert) und sagt,
// welche Aktien veraltete oder auffällige Daten haben. Ändert keine Ergebnisse.
//
// Prüft je aktiver Aktie:
//   nie_geprueft      — es gibt noch keinen Lauf mit Eingangsdaten
//   abruf_fehler      — der letzte Abruf ist fehlgeschlagen (security.last_error)
//   kurs_fehlt        — Kurs/Marktkapitalisierung wird noch nachgeholt (inputs.pricesPending)
//   quartal_ueberfaellig — das nächste Quartal müsste längst veröffentlicht sein (Frist wie im Runner,
//                          plus Schonfrist), die gespeicherten Daten sind aber noch die alten
//   abruf_zu_alt      — letzter erfolgreicher Abruf liegt länger als maxFetchAgeDays zurück
//
// Ausführen der Tests: node --test src/screening/freshness.test.js

import { FILING_LAG_DAYS, ANNUAL_FILING_LAG_DAYS } from "./runner.js";

const DAY = 86400000;
export const DEFAULT_MAX_FETCH_AGE_DAYS = 100; // ein Quartal (ca. 91 Tage) plus Puffer
export const DEFAULT_GRACE_DAYS = 14; // Schonfrist nach der erwarteten Veröffentlichung

function addMonths(iso, months) {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.getTime();
}

function dateText(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * @param {{securities: object[], currentRuns: Map<any, object>}} state wie runner/supabaseRepo.loadState
 * @param {{now?: Date, maxFetchAgeDays?: number, graceDays?: number}} [options]
 */
export function auditDataFreshness(state, { now = new Date(), maxFetchAgeDays = DEFAULT_MAX_FETCH_AGE_DAYS, graceDays = DEFAULT_GRACE_DAYS } = {}) {
  const nowMs = now.getTime();
  const findings = [];
  const stocks = state.securities.filter((s) => s.asset_type === "stock" && s.active !== false);

  for (const s of stocks) {
    const run = state.currentRuns.get(s.id);
    const add = (kind, severity, text, extra = {}) => findings.push({ ticker: s.ticker, kind, severity, text, ...extra });

    if (!run || !run.inputs) {
      add("nie_geprueft", "hoch", "Noch keine Finanzdaten abgerufen.");
      continue;
    }

    if (s.last_error) {
      add("abruf_fehler", "mittel", `Letzter Abruf fehlgeschlagen: ${String(s.last_error).slice(0, 200)}`);
    }
    if (run.inputs.pricesPending) {
      add("kurs_fehlt", "mittel", "Kurs und Marktkapitalisierung fehlen noch und werden nachgeholt.");
    }

    const fetchedMs = Math.max(
      run.inputs.fetchedAt ? Date.parse(run.inputs.fetchedAt) : 0,
      s.data_fetched_at ? Date.parse(s.data_fetched_at) : 0
    );
    const fetchAgeDays = fetchedMs ? Math.floor((nowMs - fetchedMs) / DAY) : null;
    if (fetchAgeDays === null) {
      add("abruf_zu_alt", "mittel", "Abrufdatum unbekannt.");
    } else if (fetchAgeDays > maxFetchAgeDays) {
      add("abruf_zu_alt", "mittel", `Letzter Abruf vor ${fetchAgeDays} Tagen (${dateText(fetchedMs)}).`, { ageDays: fetchAgeDays });
    }

    // Wann müsste die nächste Veröffentlichung da sein? Gleiche Regel wie runner.needsFreshData.
    const quarterEnd = run.quarter_period_end;
    const annualEnd = run.inputs?.annual?.periodEnd;
    let expectedMs = null;
    let basis = "";
    if (quarterEnd) {
      expectedMs = addMonths(quarterEnd, 3) + FILING_LAG_DAYS * DAY;
      basis = `Quartal ${quarterEnd}`;
    } else if (annualEnd) {
      expectedMs = addMonths(annualEnd, 12) + ANNUAL_FILING_LAG_DAYS * DAY;
      basis = `Geschäftsjahr ${annualEnd}`;
    }
    if (expectedMs && nowMs > expectedMs + graceDays * DAY) {
      const overdue = Math.floor((nowMs - expectedMs) / DAY);
      add(
        "quartal_ueberfaellig",
        "hoch",
        `Neue Zahlen wären seit ${dateText(expectedMs)} zu erwarten (${basis}), gespeichert sind noch die alten. ${overdue} Tage überfällig.`,
        { overdueDays: overdue }
      );
    }
  }

  const counts = {};
  for (const f of findings) counts[f.kind] = (counts[f.kind] || 0) + 1;
  const flagged = new Set(findings.map((f) => f.ticker));
  return {
    checkedAt: now.toISOString(),
    stocksChecked: stocks.length,
    stocksWithFindings: flagged.size,
    stocksOk: stocks.length - flagged.size,
    counts,
    findings: findings.sort((a, b) => (a.severity === b.severity ? a.ticker.localeCompare(b.ticker) : a.severity === "hoch" ? -1 : 1)),
  };
}
