// src/lib/bausteine.js
// Rechnungen der Bausteine in den Lektionen (reine Funktionen, getestet in bausteine.test.js).
// Alle Beispiele sind erfundene oder dokumentierte Annahmen, keine Prognosen.

export const VPI_START_JAHR = 2005;
// Verbraucherpreisindex Deutschland, Jahresdurchschnitte (2020 = 100). Werte noch an Destatis (Tabelle 61111-0001) gegenzuprüfen;
// bestätigt ist bisher nur 2025 = 121,9.
export const VPI = [81.5, 82.8, 84.7, 86.9, 87.2, 88.1, 90.0, 91.7, 93.1, 94.0, 94.5, 95.0, 96.4, 98.1, 99.5, 100.0, 103.1, 110.2, 116.7, 119.3, 121.9];

export const fmtEuro = (x) => Math.round(x).toLocaleString("de-DE");

/** Kaufkraft von `betrag` € aus dem Startjahr, gemessen in Preisen des Startjahres, im Jahr `jahr`. */
export const kaufkraft = (betrag, jahr) => (betrag * VPI[0]) / VPI[jahr - VPI_START_JAHR];

/** Wert eines Sparplans mit 100 € im Monat bei Jahreszins `rProzent`, monatlich verzinst, für Monat 0 bis 240. */
export function sparplanReihe(rProzent, monate = 240) {
  const m = Math.pow(1 + rProzent / 100, 1 / 12);
  const out = [0];
  let v = 0;
  for (let i = 1; i <= monate; i++) {
    v = (v + 100) * m;
    out.push(v);
  }
  return out;
}

export const puffer = (ausgaben) => ({ 2: ausgaben * 2, 3: ausgaben * 3, 6: ausgaben * 6 });

const f1 = (x) => x.toFixed(1).replace(".", ",");
const f2 = (x) => x.toFixed(2).replace(".", ",");

/** Muster AG: Marktwert 500, Guthaben 60, unzulässige Erträge 6 bei Umsatz 400 (Mio. €). */
export function finanzfilter(schulden) {
  const mk = 500, dep = 60, inc = 6, umsatz = 400;
  const dq = (schulden / mk) * 100, pq = (dep / mk) * 100, iq = (inc / umsatz) * 100;
  return {
    schulden: { text: f1(dq), ok: dq < 30 },
    guthaben: { text: f1(pq), ok: pq < 30 },
    ertraege: { text: f1(iq), ok: iq < 5 },
  };
}

/** Muster AG: 1,50 € Dividende je Aktie, 1,5 % unzulässiger Anteil. */
export function reinigung(aktien) {
  const dv = aktien * 1.5;
  return { dividende: f2(dv), betrag: f2(dv * 0.015) };
}
