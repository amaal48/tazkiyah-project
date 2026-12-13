// src/lib/resend.js
//
// E-Mail-Versand über die Resend-API (nur serverseitig, aus api/*). Kein zusätzliches Paket.
// Gibt { ok: true } oder { ok: false, error } zurück; error enthält nur Statuscode und
// Fehlerart von Resend, nie Empfänger, Inhalte oder den Schlüssel.

/** Empfänger: eine Adresse, mehrere durch Komma getrennt ("a@x.de, b@y.de") oder ein Array. */
export function recipients(to) {
  return (Array.isArray(to) ? to : String(to || "").split(","))
    .map((a) => String(a).trim())
    .filter(Boolean);
}

export async function sendResendEmail({ apiKey, from, to, replyTo, subject, text, html, headers }) {
  const body = { from, to: recipients(to), subject, text };
  if (html) body.html = html;
  if (headers) body.headers = headers;
  if (replyTo) body.reply_to = replyTo;
  let response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: "Resend nicht erreichbar" };
  }
  if (response.ok) return { ok: true };
  let name = "";
  try {
    name = String((await response.json())?.name || "");
  } catch {
    // Antwort ohne JSON
  }
  return { ok: false, error: `Resend ${response.status}${name ? ` (${name})` : ""}` };
}

/**
 * Bis zu 100 Mails in einem Aufruf (Resend Batch). mails: [{ from, to, replyTo?, subject, text, html?, headers? }]
 * Gibt { ok: true } oder { ok: false, error } zurück (alle oder keine).
 */
export async function sendResendBatch({ apiKey, mails }) {
  const body = mails.map((m) => {
    const b = { from: m.from, to: [m.to], subject: m.subject, text: m.text };
    if (m.html) b.html = m.html;
    if (m.headers) b.headers = m.headers;
    if (m.replyTo) b.reply_to = m.replyTo;
    return b;
  });
  let response;
  try {
    response = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: "Resend nicht erreichbar" };
  }
  if (response.ok) return { ok: true };
  let name = "";
  try {
    name = String((await response.json())?.name || "");
  } catch {
    // Antwort ohne JSON
  }
  return { ok: false, error: `Resend ${response.status}${name ? ` (${name})` : ""}` };
}
