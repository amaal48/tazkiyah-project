// src/lib/islamicDate.js
//
// Islamisches Datum (Umm-al-Qura-Kalender, rechnet der Browser selbst) und Kalenderwoche.
// Das tatsächliche Datum kann je nach Mondsichtung um einen Tag abweichen.

const noon = (iso) => new Date(`${iso}T12:00:00Z`);
let fmtLong, fmtDay;
function fmt() {
  if (!fmtLong) {
    try {
      fmtLong = new Intl.DateTimeFormat("de-DE-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      fmtDay = new Intl.DateTimeFormat("de-DE-u-ca-islamic-umalqura", { day: "numeric", timeZone: "UTC" });
    } catch {
      fmtLong = fmtDay = null;
    }
  }
}

/** „3. Radschab 1448“ (ohne „AH“), leer, wenn der Browser es nicht kann. */
export function hijriLong(iso) {
  fmt();
  return fmtLong ? fmtLong.format(noon(iso)).replace(/\s*AH$/, "") : "";
}

/** „3. Radschab“ */
export function hijriShort(iso) {
  return hijriLong(iso).replace(/\s+\d+$/, "");
}

/** Tag im islamischen Monat (Zahl als Text) */
export function hijriDay(iso) {
  fmt();
  return fmtDay ? fmtDay.format(noon(iso)) : "";
}

/** ISO-Kalenderwoche */
export function isoWeek(iso) {
  const t = noon(iso);
  const dow = (t.getUTCDay() + 6) % 7;
  const thu = new Date(t.getTime() + (3 - dow) * 86400000);
  const jan1 = Date.UTC(thu.getUTCFullYear(), 0, 1);
  return 1 + Math.floor((thu.getTime() - jan1) / (7 * 86400000));
}

const ISLAMIC_DAYS = {
  "1.1": { title: "Islamisches Neujahr", sub: "Beginn des Muharram, ein heiliger Monat" },
  "1.7": { title: "Beginn des Radschab", sub: "Einer der vier heiligen Monate" },
  "1.9": { title: "Beginn des Ramadan", sub: "Fastenmonat, je nach Mondsichtung ±1 Tag" },
  "1.10": { title: "Eid al-Fitr", sub: "Fest des Fastenbrechens, je nach Mondsichtung ±1 Tag" },
  "1.11": { title: "Beginn des Dhu l-Qaʿda", sub: "Einer der vier heiligen Monate" },
  "1.12": { title: "Beginn des Dhu l-Hiddscha", sub: "Monat der Pilgerfahrt, ein heiliger Monat" },
  "9.12": { title: "Tag von Arafat", sub: "Höhepunkt der Pilgerfahrt" },
  "10.12": { title: "Eid al-Adha", sub: "Opferfest, je nach Mondsichtung ±1 Tag" },
};

/** Besondere islamische Tage im Zeitraum [from, to] (JJJJ-MM-TT). */
export function islamicEvents(from, to) {
  let f;
  try {
    f = new Intl.DateTimeFormat("de-DE-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", timeZone: "UTC" });
  } catch {
    return [];
  }
  const out = [];
  for (let t = noon(from).getTime(); t <= noon(to).getTime(); t += 86400000) {
    const parts = f.formatToParts(new Date(t));
    const key = `${parts.find((p) => p.type === "day").value}.${parts.find((p) => p.type === "month").value}`;
    const hit = ISLAMIC_DAYS[key];
    if (hit) {
      const date = new Date(t).toISOString().slice(0, 10);
      out.push({ date, kind: "islam", key: `islam-${date}`, title: hit.title, sub: hit.sub, time: null });
    }
  }
  return out;
}
