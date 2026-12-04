// src/lib/newsletterClient.js
//
// Browser-Seite des Newsletters: Schalter und Aufrufe von api/newsletter.js.
// VITE_NEWSLETTER_ENABLED=true zeigt das Anmeldefeld (Vercel: erst nur für Preview setzen,
// auf Production erst mit Datenschutzerklärung). Server-Schalter: NEWSLETTER_ENABLED.

export const NEWSLETTER_UI = import.meta.env?.VITE_NEWSLETTER_ENABLED === "true";

const FAILED = "Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.";

/** POST an api/newsletter. Gibt { ok, data?, error? } zurück. */
export async function newsletterRequest(payload, accessToken = null) {
  try {
    const headers = { "Content-Type": "application/json" };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const response = await fetch("/api/newsletter", { method: "POST", headers, body: JSON.stringify(payload) });
    let data = {};
    try {
      data = await response.json();
    } catch {
      // Antwort ohne JSON
    }
    if (response.ok) return { ok: true, data };
    return { ok: false, error: String(data?.error || "") || FAILED };
  } catch {
    return { ok: false, error: FAILED };
  }
}
