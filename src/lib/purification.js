// src/lib/purification.js
//
// Reinigungsrechner auf der Startseite (14.12.2026). Rechnet nur mit den Eingaben der Besucher, ohne Daten von Tazkiyah.
//   Rechenweg „aaoifi“ (Standard): verbotene Einnahmen je Aktie × eigene Aktien am Periodenende (SS 21, 3/4/6/4).
//     Gilt auch ohne Dividende (SS 21, 3/4/6/2), passt zur Engine (src/screening/engine.js, purification).
//   Rechenweg „dividende“ (vereinfacht, verbreitet in Apps und Indizes): Dividende × Anteil verbotener Einnahmen.
// Begründung und Belege: Notion „Reinigungsrechner – Aufbau und Belege“ (1 · Inhalt).

/** Deutsche oder englische Dezimalzahl lesen; leer, negativ oder ungültig → 0. „1.000,5“ → 1000.5, „0.125“ → 0.125. */
export function parseDecimal(value) {
  let t = String(value ?? "").trim().replace(/\s|€|%/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  const n = Number(t);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Reinigungsbetrag in Euro, auf Cent gerundet. */
export function purificationAmount(mode, { aktien, jeAktie, dividende, quote } = {}) {
  const raw =
    mode === "dividende"
      ? (parseDecimal(dividende) * parseDecimal(quote)) / 100
      : parseDecimal(aktien) * parseDecimal(jeAktie);
  return Math.round(raw * 100) / 100;
}

export function formatEuro(amount) {
  return `${Number(amount || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}
