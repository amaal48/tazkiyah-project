// src/lib/password.js
//
// Passwortregeln (13.12.2026) für Registrierung, „Passwort vergessen“ und „Passwort ändern“.
// Mindestens 10 Zeichen und mindestens drei von vier Zeichenarten (klein, groß, Zahl, Sonderzeichen).
// Die gleiche Mindestlänge sollte auch in Supabase eingestellt sein (Authentication → Password).

export const MIN_LENGTH = 10;

const COMMON = ["passwort", "password", "123456", "qwertz", "qwerty", "tazkiyah", "hallo", "willkommen"];

/** Prüft ein Passwort. Gibt die einzelnen Regeln, eine Stufe und ob es ausreicht zurück. */
export function checkPassword(pw = "") {
  const s = String(pw);
  const rules = [
    { key: "laenge", label: `Mindestens ${MIN_LENGTH} Zeichen`, ok: s.length >= MIN_LENGTH },
    { key: "klein", label: "Kleinbuchstabe (a–z)", ok: /[a-zäöüß]/.test(s) },
    { key: "gross", label: "Großbuchstabe (A–Z)", ok: /[A-ZÄÖÜ]/.test(s) },
    { key: "zahl", label: "Zahl (0–9)", ok: /\d/.test(s) },
    { key: "sonder", label: "Sonderzeichen (z. B. ! ? # %)", ok: /[^A-Za-z0-9äöüßÄÖÜ\s]/.test(s) },
  ];
  const kinds = rules.slice(1).filter((r) => r.ok).length;
  const common = COMMON.some((w) => s.toLowerCase().includes(w));
  const ok = rules[0].ok && kinds >= 3 && !common;
  let level = "leer";
  if (s) level = !ok ? "unsicher" : s.length >= 14 && kinds === 4 ? "sehr sicher" : "sicher";
  return { rules, kinds, common, ok, level };
}

/** Fehlermeldung, falls das Passwort nicht reicht, sonst null. */
export function passwordError(pw) {
  const c = checkPassword(pw);
  if (c.ok) return null;
  if (c.common) return "Bitte kein leicht zu erratendes Wort wie „Passwort“ oder „123456“ verwenden.";
  return `Das Passwort braucht mindestens ${MIN_LENGTH} Zeichen und drei der vier Zeichenarten: Kleinbuchstabe, Großbuchstabe, Zahl, Sonderzeichen.`;
}
