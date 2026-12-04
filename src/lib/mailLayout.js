// src/lib/mailLayout.js
//
// Gemeinsamer HTML-Rahmen für Mails an Leserinnen und Leser (Newsletter). Tabellen-Layout mit
// Inline-Styles, weil Mailprogramme kaum CSS können. Farben wie auf der Website (Design B2).
// Alle eingesetzten Werte laufen durch escapeHtml; bodyHtml und footerHtml baut der Aufrufer
// selbst aus festen Bausteinen (p, button, notice) zusammen.

export const MAIL_COLORS = {
  paper: "#F6F1E4",
  surface: "#FBF8F0",
  border: "#D9CDB0",
  green: "#14352A",
  primary: "#1F5A43",
  gold: "#B08A3E",
  goldSoft: "#7A5B1F",
  text: "#1A2621",
  muted: "#56625C",
};
const C = MAIL_COLORS;
export const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
export const SANS = "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif";

export const escapeHtml = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const e = escapeHtml;

export const trimSite = (siteUrl) => String(siteUrl || "").replace(/\/+$/, "");

/** Absatz; text wird maskiert, einzelne Zeilenumbrüche werden zu <br>. */
export function p(text, style = "") {
  return `<p style="margin:16px 0 0;font-size:16px;line-height:1.6;${style}">${e(text).replace(/\n/g, "<br>")}</p>`;
}

/** Mehrere Absätze aus Text mit Leerzeilen. */
export function paragraphs(text) {
  return String(text || "")
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => p(t))
    .join("");
}

export function button(href, label) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 0;"><tr><td bgcolor="${C.primary}" style="background:${C.primary};">
<a href="${e(href)}" style="display:inline-block;padding:12px 22px;font-family:${SANS};font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none;">${e(label)}</a>
</td></tr></table>`;
}

export function notice(text) {
  return `<p style="margin:28px 0 0;padding-left:12px;border-left:2px solid ${C.gold};font-size:13px;line-height:1.6;color:${C.muted};">${e(text)}</p>`;
}

export function heading(text, kicker = "") {
  const k = kicker
    ? `<p style="margin:0 0 6px;font-family:${SANS};font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:${C.goldSoft};">${e(kicker)}</p>`
    : "";
  return `${k}<h1 style="margin:0;font-family:${SERIF};font-weight:400;font-size:30px;line-height:1.2;color:${C.green};">${e(text)}</h1>`;
}

/**
 * Ganze Mail. { siteUrl, title, preheader, bodyHtml, footerHtml }
 * footerHtml: fertiges HTML (z. B. mit Abmeldelink), sonst nur die Website-Adresse.
 */
export function mailShell({ siteUrl, title, preheader = "", bodyHtml, footerHtml = "" }) {
  const site = trimSite(siteUrl);
  const host = site.replace(/^https?:\/\//, "");
  return `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(title)}</title></head>
<body style="margin:0;padding:0;background:${C.paper};">
<div style="display:none;max-height:0;overflow:hidden;">${e(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.surface};border:1px solid ${C.border};">
<tr><td align="center" bgcolor="${C.green}" style="background:${C.green};padding:22px 24px;">
<a href="${e(site)}/" style="text-decoration:none;"><img src="${e(site)}/mail/logo.png" width="173" height="42" alt="Tazkiyah" style="display:block;border:0;color:${C.paper};font-family:${SERIF};font-size:28px;"></a>
</td></tr>
<tr><td style="height:3px;line-height:3px;font-size:0;background:${C.gold};">&nbsp;</td></tr>
<tr><td style="padding:32px 32px 28px;font-family:${SANS};color:${C.text};">
${bodyHtml}
</td></tr>
<tr><td align="center" style="padding:16px 32px 22px;border-top:1px solid ${C.border};font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};">
${footerHtml ? footerHtml + "<br>" : ""}<a href="${e(site)}/" style="color:${C.muted};">${e(host)}</a>
</td></tr>
</table>
</td></tr></table>
</body></html>
`;
}

/** Fußzeile mit Abmeldelink (Newsletter). */
export function unsubscribeFooter(unsubscribeUrl, reason = "Du bekommst diese Mail, weil du den Tazkiyah-Wochenbericht abonniert hast.") {
  return `${e(reason)} <a href="${e(unsubscribeUrl)}" style="color:${C.muted};">Abmelden</a>`;
}
