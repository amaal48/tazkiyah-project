// src/lib/newsletter.js
//
// Newsletter zum Wochenbericht: Prüfung der Adresse, Links und die drei Mails
// (Abo bestätigen, Willkommen, wöchentliche Ausgabe). Ohne Abhängigkeiten, mit node --test prüfbar.
//
// Ablauf (Double-Opt-in):
//   1. Anmelden (Formular auf der Berichte-Seite oder Häkchen im Konto) → Eintrag „pending“ und Mail
//      „Bitte bestätige dein Abo“ mit Link auf #/newsletter/bestaetigen?t=… (gilt 48 Stunden).
//   2. Auf der Seite klickt man „Abo bestätigen“ (bewusst ein Klick statt Aufruf des Links, damit
//      Virenscanner in Postfächern nichts automatisch bestätigen) → „active“ und Willkommensmail.
//   3. Jede Ausgabe enthält einen Abmeldelink (#/newsletter/abmelden?t=…) und den Header
//      List-Unsubscribe (Abmelden mit einem Klick in Gmail/Apple Mail, POST auf api/newsletter).
//   Abmelden löscht den Eintrag ganz.

import { REPORT_NOTICE, buildNewsletterMail } from "./weeklyReport.js";
import { button, heading, mailShell, notice, p, paragraphs, trimSite, unsubscribeFooter } from "./mailLayout.js";

export const CONFIRM_HOURS = 48;
export const RESEND_CONFIRM_MINUTES = 10; // frühestens dann eine neue Bestätigungsmail an dieselbe Adresse

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** { ok: true, email } (klein, getrimmt) oder { ok: false, error } */
export function validateNewsletterEmail(input) {
  const raw = typeof input === "string" ? input : "";
  if (/[\r\n]/.test(raw)) return { ok: false, error: "Bitte prüfe deine E-Mail-Adresse." };
  const email = raw.trim().toLowerCase();
  if (!email) return { ok: false, error: "Bitte gib deine E-Mail-Adresse an." };
  if (email.length > 254 || !EMAIL_RE.test(email)) return { ok: false, error: "Bitte prüfe deine E-Mail-Adresse." };
  return { ok: true, email };
}

/** Token aus URL/Body: nur base64url-Zeichen, 20–100 lang. */
export function cleanToken(t) {
  const s = typeof t === "string" ? t.trim() : "";
  return /^[A-Za-z0-9_-]{20,100}$/.test(s) ? s : null;
}

export const confirmUrl = (siteUrl, token) => `${trimSite(siteUrl)}/#/newsletter/bestaetigen?t=${encodeURIComponent(token)}`;
export const unsubscribePageUrl = (siteUrl, token) => `${trimSite(siteUrl)}/#/newsletter/abmelden?t=${encodeURIComponent(token)}`;
/** Ziel für List-Unsubscribe (POST mit einem Klick, RFC 8058). */
export const unsubscribeApiUrl = (siteUrl, token) => `${trimSite(siteUrl)}/api/newsletter?abmelden=${encodeURIComponent(token)}`;

export function unsubscribeHeaders(siteUrl, token) {
  return {
    "List-Unsubscribe": `<${unsubscribeApiUrl(siteUrl, token)}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

const NO_ADVICE = "Keine Anlageberatung und keine Fatwa.";

/** Mail 1: Abo bestätigen. */
export function buildConfirmMail({ siteUrl, token }) {
  const url = confirmUrl(siteUrl, token);
  const subject = "Bitte bestätige dein Abo des Tazkiyah-Wochenberichts";
  const intro = "Du hast dich für den Tazkiyah-Wochenbericht angemeldet. Damit wir dir schreiben dürfen, bestätige bitte deine E-Mail-Adresse.";
  const hint = `Der Link gilt ${CONFIRM_HOURS} Stunden. Warst du das nicht? Dann ignoriere diese Mail einfach, es passiert nichts.`;
  const text = ["Hallo,", "", intro, "", `Abo bestätigen: ${url}`, "", hint, "", "Viele Grüße", "Das Tazkiyah-Team", ""].join("\n");
  const html = mailShell({
    siteUrl,
    title: subject,
    preheader: "Ein Klick noch, dann bekommst du jeden Montag den Wochenbericht.",
    bodyHtml: heading("Bitte bestätige dein Abo") + p("Hallo,") + p(intro, "margin-top:4px;") + button(url, "Abo bestätigen") + p(hint, "font-size:14px;color:#56625C;") + p("Viele Grüße\nDas Tazkiyah-Team", "margin-top:24px;"),
  });
  return { subject, text, html };
}

/** Mail 2: Willkommen (nach der Bestätigung). latestUrl optional (letzte Ausgabe). */
export function buildWelcomeMail({ siteUrl, unsubscribeToken, latestUrl }) {
  const site = trimSite(siteUrl);
  const read = latestUrl || `${site}/#/berichte/wochenbericht`;
  const unsub = unsubscribePageUrl(site, unsubscribeToken);
  const subject = "Willkommen beim Tazkiyah-Wochenbericht";
  const intro = "Ab jetzt bekommst du jeden Montag die wichtigsten Entwicklungen der Woche an den Märkten, verständlich erklärt und kurz eingeordnet für muslimische Anleger.";
  const next = "Die nächste Ausgabe kommt am Montag gegen 12 Uhr.";
  const text = ["Hallo,", "", intro, "", next, "", `Letzten Bericht lesen: ${read}`, "", NO_ADVICE, "", "Viele Grüße", "Das Tazkiyah-Team", "", `Abmelden: ${unsub}`, ""].join("\n");
  const html = mailShell({
    siteUrl: site,
    title: subject,
    preheader: next,
    bodyHtml: heading("Willkommen beim Wochenbericht") + p("Hallo,") + p(intro, "margin-top:4px;") + p(next, "padding:10px 14px;background:#F6F1E4;border:1px solid #D9CDB0;font-size:15px;") + button(read, "Letzten Bericht lesen") + notice(NO_ADVICE) + p("Viele Grüße\nDas Tazkiyah-Team", "margin-top:24px;"),
    footerHtml: unsubscribeFooter(unsub, "Du kannst den Wochenbericht jederzeit abbestellen:"),
  });
  return { subject, text, html, headers: unsubscribeHeaders(site, unsubscribeToken) };
}

/**
 * Mail 3: wöchentliche Ausgabe. report: Zeile aus weekly_reports (kw, titel, drei_saetze, mail_kurzfassung).
 * Betreff und Kurztext wie buildNewsletterMail (Zeile „Betreff: …“ in der Mail-Kurzfassung).
 */
export function buildIssueMail({ report, reportUrl, siteUrl, unsubscribeToken }) {
  const site = trimSite(siteUrl);
  const base = buildNewsletterMail(report, reportUrl);
  const unsub = unsubscribePageUrl(site, unsubscribeToken);
  const drei = String(report.drei_saetze || "").trim();
  const intro = base.intro;
  const showDrei = drei && drei !== intro;
  const text = [
    `Wochenbericht KW ${report.kw}: ${report.titel}`,
    "",
    ...(showDrei ? ["Das Wichtigste in drei Sätzen", drei, ""] : []),
    intro,
    "",
    `Ganzen Bericht lesen: ${reportUrl}`,
    "",
    REPORT_NOTICE,
    "",
    `Abmelden: ${unsub}`,
    "",
  ].join("\n");
  const dreiHtml = showDrei
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 0;background:#F6F1E4;border:1px solid #D9CDB0;"><tr><td style="padding:4px 16px 16px;">` +
      p("Das Wichtigste in drei Sätzen", "font-weight:600;font-size:15px;") +
      p(drei, "margin-top:6px;font-size:15px;") +
      `</td></tr></table>`
    : "";
  const html = mailShell({
    siteUrl: site,
    title: base.subject,
    preheader: drei || intro.slice(0, 140),
    bodyHtml: heading(report.titel, `Wochenbericht · KW ${report.kw}`) + dreiHtml + paragraphs(intro) + button(reportUrl, "Ganzen Bericht lesen") + notice(REPORT_NOTICE),
    footerHtml: unsubscribeFooter(unsub),
  });
  return { subject: base.subject, text, html, headers: unsubscribeHeaders(site, unsubscribeToken) };
}
