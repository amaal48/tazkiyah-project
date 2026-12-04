// src/lib/contact.js
//
// Kontaktformular: Prüfung der Eingaben (Browser und api/contact.js) und Aufbau der
// E-Mails. Ohne Abhängigkeiten, damit es sich mit node --test prüfen lässt.

export const CONTACT_TOPICS = [
  { value: "allgemein", label: "Allgemeine Frage" },
  { value: "pruefung", label: "Prüfung wünschen" },
  { value: "fehler", label: "Fehler auf der Seite" },
  { value: "feedback", label: "Feedback" },
  { value: "sonstiges", label: "Sonstiges" },
];
export const NAME_MAX = 80;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 2000;
export const EMAIL_MAX = 254;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINE_BREAK = /[\r\n]/;

/**
 * Vorbelegung aus der Adresse (#/kontakt?thema=pruefung&aktie=AAPL):
 *   pruefung → Thema „Prüfung wünschen“ und Text „Prüfung gewünscht: AAPL“ (Knopf „Prüfung wünschen“ auf der Aktienseite)
 *   fehler   → Thema „Fehler auf der Seite“ (Link „Fehler melden“ auf den Tazkiyah 30)
 */
export function contactPrefill(topic, ticker) {
  if (topic === "pruefung") return { topic: "pruefung", message: `Prüfung gewünscht: ${ticker || "(Aktie)"}\n\n` };
  if (topic === "fehler") return { topic: "fehler", message: ticker ? `Fehler bei ${ticker}: ` : "" };
  return { topic: "allgemein", message: "" };
}

/**
 * Thema, wie es in contact_messages gespeichert wird. „Prüfung wünschen“ wird als „sonstiges“
 * gespeichert, damit die Tabelle unverändert bleibt; die Benachrichtigung nennt das echte Thema.
 */
export function storedTopic(value) {
  return value === "pruefung" ? "sonstiges" : value;
}

export function topicLabel(value) {
  return CONTACT_TOPICS.find((t) => t.value === value)?.label || "Sonstiges";
}

/**
 * Prüft die Eingaben. Gibt { ok: true, value } mit bereinigten Werten zurück
 * (E-Mail klein und getrimmt, Name/Nachricht getrimmt) oder { ok: false, error }.
 */
export function validateContact(input) {
  const raw = input && typeof input === "object" ? input : {};
  const emailRaw = typeof raw.email === "string" ? raw.email : "";
  const nameRaw = typeof raw.name === "string" ? raw.name : "";
  const messageRaw = typeof raw.message === "string" ? raw.message : "";
  const topic = typeof raw.topic === "string" ? raw.topic : "";

  if (LINE_BREAK.test(emailRaw) || LINE_BREAK.test(nameRaw)) {
    return { ok: false, error: "E-Mail und Name dürfen keine Zeilenumbrüche enthalten." };
  }
  const email = emailRaw.trim().toLowerCase();
  const name = nameRaw.trim();
  const message = messageRaw.trim();

  if (!email) return { ok: false, error: "Bitte gib deine E-Mail-Adresse an." };
  if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) return { ok: false, error: "Bitte prüfe deine E-Mail-Adresse." };
  if (name.length > NAME_MAX) return { ok: false, error: `Der Name darf höchstens ${NAME_MAX} Zeichen lang sein.` };
  if (!CONTACT_TOPICS.some((t) => t.value === topic)) return { ok: false, error: "Bitte wähle ein Thema." };
  if (message.length < MESSAGE_MIN) return { ok: false, error: `Die Nachricht muss mindestens ${MESSAGE_MIN} Zeichen lang sein.` };
  if (message.length > MESSAGE_MAX) return { ok: false, error: `Die Nachricht darf höchstens ${MESSAGE_MAX} Zeichen lang sein.` };

  return { ok: true, value: { email, name, topic, message } };
}

const DATE_FORMAT = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function fmtBerlin(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "unbekannt" : `${DATE_FORMAT.format(d)} Uhr`;
}

/** Benachrichtigung an uns. msg: { email, name, topic, message, created_at } */
export function buildContactNotification(msg) {
  const label = topicLabel(msg.topic);
  const subject = `Kontakt (${label}): ${msg.name || msg.email}`;
  const text = [
    `Thema: ${label}`,
    `Name: ${msg.name || "(nicht angegeben)"}`,
    `E-Mail: ${msg.email}`,
    `Datum: ${fmtBerlin(msg.created_at)}`,
    ...(msg.reference ? [`Vorgangsnummer: ${msg.reference}`] : []),
    "",
    "Nachricht:",
    String(msg.message ?? "").trim(),
    "",
    "Antworten: einfach auf diese E-Mail antworten (Antwort geht an die Absenderin bzw. den Absender).",
  ].join("\n");
  return { subject, text: text + "\n" };
}

// Eingangsbestätigung an den Absender. Ohne Namen und ohne Nachrichtentext, damit das Formular
// nicht zum Versand fremder Inhalte an beliebige Adressen missbraucht werden kann. Enthalten sind
// nur Werte, die wir selbst festlegen: Thema (aus der Liste), Eingangszeit und Vorgangsnummer.
export const CONFIRMATION_SUBJECT = "Deine Nachricht an Tazkiyah ist angekommen";

/** Kurze Vorgangsnummer aus der Datenbank-ID (stabil, z. B. „TZ-4F7K2A“), auch in der Benachrichtigung an uns. */
export function contactReference(id) {
  let h = 0x811c9dc5;
  for (const ch of String(id ?? "")) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return "TZ-" + h.toString(36).toUpperCase().padStart(6, "0").slice(-6);
}

const escapeHtml = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const C = {
  paper: "#F6F1E4",
  surface: "#FBF8F0",
  border: "#D9CDB0",
  green: "#14352A",
  primary: "#1F5A43",
  gold: "#B08A3E",
  text: "#1A2621",
  muted: "#56625C",
};
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif";

/**
 * Eingangsbestätigung als Text und HTML.
 * { topic, created_at, reference, siteUrl } → { subject, text, html }
 * siteUrl: öffentliche Adresse der Website ohne Schrägstrich am Ende (Logo und Links).
 */
export function buildConfirmation({ topic, created_at, reference, siteUrl }) {
  const site = String(siteUrl || "").replace(/\/+$/, "");
  const label = topicLabel(topic);
  const date = fmtBerlin(created_at);
  const rows = [
    ["Thema", label],
    ["Eingegangen am", date],
    ["Vorgangsnummer", reference],
  ];

  const text = [
    "Hallo,",
    "",
    "vielen Dank für deine Nachricht. Sie ist bei uns angekommen, und wir melden uns in der Regel innerhalb weniger Tage bei dir.",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    `Bis dahin findest du vieles schon in unserer Akademie: ${site}/#/lernen`,
    "",
    "Bitte beachte: Wir geben keine Anlageberatung und keine religiösen Rechtsgutachten (Fatwas).",
    "",
    "Viele Grüße",
    "Das Tazkiyah-Team",
    "",
    "Diese E-Mail wurde automatisch versendet. Du kannst direkt auf sie antworten.",
  ].join("\n") + "\n";

  const e = escapeHtml;
  const rowHtml = rows
    .map(
      ([k, v], i) =>
        `<tr><td style="padding:6px 0;${i ? `border-top:1px solid ${C.border};` : ""}color:${C.muted};font-size:14px;">${e(k)}</td>` +
        `<td align="right" style="padding:6px 0;${i ? `border-top:1px solid ${C.border};` : ""}color:${C.text};font-size:14px;${k === "Vorgangsnummer" ? "font-family:'IBM Plex Mono',Menlo,Consolas,monospace;" : ""}">${e(v)}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(CONFIRMATION_SUBJECT)}</title></head>
<body style="margin:0;padding:0;background:${C.paper};">
<div style="display:none;max-height:0;overflow:hidden;">Wir melden uns in der Regel innerhalb weniger Tage. Vorgangsnummer ${e(reference)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.surface};border:1px solid ${C.border};">
<tr><td align="center" bgcolor="${C.green}" style="background:${C.green};padding:22px 24px;">
<a href="${e(site)}/" style="text-decoration:none;"><img src="${e(site)}/mail/logo.png" width="173" height="42" alt="Tazkiyah" style="display:block;border:0;color:${C.paper};font-family:${SERIF};font-size:28px;"></a>
</td></tr>
<tr><td style="height:3px;line-height:3px;font-size:0;background:${C.gold};">&nbsp;</td></tr>
<tr><td style="padding:32px 32px 8px;font-family:${SANS};color:${C.text};">
<h1 style="margin:0;font-family:${SERIF};font-weight:400;font-size:30px;line-height:1.2;color:${C.green};">Danke für deine Nachricht</h1>
<p style="margin:16px 0 0;font-size:16px;line-height:1.6;">Hallo,<br>deine Nachricht ist bei uns angekommen. Wir lesen jede Anfrage und melden uns in der Regel innerhalb weniger Tage bei dir.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0;background:${C.paper};border:1px solid ${C.border};"><tr><td style="padding:10px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:${SANS};">${rowHtml}</table>
</td></tr></table>
<p style="margin:24px 0 0;font-size:16px;line-height:1.6;">Bis dahin findest du vieles schon in unserer <a href="${e(site)}/#/methodik" style="color:${C.primary};">Methodik</a> und in der Akademie.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:16px 0 0;"><tr><td bgcolor="${C.primary}" style="background:${C.primary};">
<a href="${e(site)}/#/lernen" style="display:inline-block;padding:12px 22px;font-family:${SANS};font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none;">Zur Akademie</a>
</td></tr></table>
<p style="margin:28px 0 0;padding-left:12px;border-left:2px solid ${C.gold};font-size:14px;line-height:1.6;color:${C.muted};">Wir geben keine Anlageberatung und keine religiösen Rechtsgutachten (Fatwas).</p>
<p style="margin:28px 0 24px;font-size:16px;line-height:1.6;">Viele Grüße<br>Das Tazkiyah-Team</p>
</td></tr>
<tr><td align="center" style="padding:16px 32px 22px;border-top:1px solid ${C.border};font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};">
Diese E-Mail wurde automatisch versendet. Du kannst direkt auf sie antworten.<br>
<a href="${e(site)}/" style="color:${C.muted};">${e(site.replace(/^https?:\/\//, ""))}</a>
</td></tr>
</table>
</td></tr></table>
</body></html>
`;
  return { subject: CONFIRMATION_SUBJECT, text, html };
}
