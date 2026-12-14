// api/publish-weekly-report.js
//
// Cron (vercel.json, montags 10:00 und 11:00 UTC = 12:00 Berlin in Sommer- bzw. Winterzeit; der Vercel-Tarif
// erlaubt keine stündlichen Crons): veröffentlicht freigegebene Wochenberichte, deren erscheint_am
// (Montag 12:00 Europe/Berlin) erreicht ist, und schickt der Redaktion eine kurze Mail (src/weekly/publish.js).
// Ohne Freigabe erscheint nichts. Keine KI, kein Generator.
//
// Umgebungsvariablen:
//   VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET — vorhanden
//   RESEND_API_KEY        — vorhanden (Akademie-Fragen)
//   REPORT_NOTIFY_EMAIL   — Empfänger der Mail „ist online“ (sonst QUESTIONS_NOTIFY_EMAIL)
//   SITE_URL              — optional, Adresse der Website für den Link (sonst die Production-Adresse von Vercel)
//   NEWSLETTER_ENABLED    — optional, Standard aus. Mit true: Ausgabe an bestätigte Abonnenten (newsletter_subscribers,
//                           supabase_newsletter.sql). Auf Production erst mit Datenschutzerklärung einschalten.
//   NOTION_TOKEN          — optional (03.12.2026): Schlüssel der Notion-Integration „Tazkiyah Website“. Ist er gesetzt,
//                           übernimmt der Lauf vorher geprüfte und von Amaal freigegebene Wochenberichte aus Notion
//                           (src/weekly/notionImport.js). Ohne Schlüssel läuft alles wie bisher (Freigabe von Hand).
//   NOTION_WOCHENBERICHT_PAGE_ID — optional, Notion-Seite mit den Entwürfen (Standard: „Wochenbericht – Ausarbeitung“)
//   DEPLOY_HOOK_URL       — optional (14.12.2026): Vercel Deploy Hook für main. Ist er gesetzt und ist eine Ausgabe
//                           erschienen, wird die Seite neu gebaut, damit die Ausgabe ihren eigenen Kopf bekommt
//                           (Titel, Beschreibung, Vorschaubild; scripts/prerender.mjs). Ohne ihn passiert nichts.
//
// Manuell, nur mit CRON_SECRET: /api/publish-weekly-report?dryRun=1 (zeigt nur, was erscheinen würde)
//   curl -s -H "Authorization: Bearer $CRON_SECRET" "https://DEINE-ADRESSE/api/publish-weekly-report?dryRun=1"

import { createClient } from "@supabase/supabase-js";
import { sendResendBatch, sendResendEmail } from "../src/lib/resend.js";
import { createNewsletterRepo, sendIssue } from "../src/newsletter/service.js";
import { createPublishRepo, publishDueReports } from "../src/weekly/publish.js";
import { createImportRepo, createNotionClient, importFromNotion, DEFAULT_PARENT_PAGE_ID } from "../src/weekly/notionImport.js";
import { triggerDeployHook } from "../src/lib/deployHook.js";

// Absender: RESEND_FROM_EMAIL (nach eigener Domain bei Resend, z. B. "Tazkiyah <kontakt@tazkiyah.de>"), sonst Resend-Testadresse
const FROM = (process.env.RESEND_FROM_EMAIL || "").trim() || "Tazkiyah <onboarding@resend.dev>";

export default async function handler(req, res) {
  const secret = (process.env.CRON_SECRET || "").trim();
  const header = String(req.headers.authorization || "").trim();
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!secret || !/^Bearer\s+/i.test(header) || token !== secret) return res.status(401).json({ error: "Unauthorized" });

  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const to = (process.env.REPORT_NOTIFY_EMAIL || process.env.QUESTIONS_NOTIFY_EMAIL || "").trim();
  const missing = [!url && "VITE_SUPABASE_URL", !serviceKey && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean);
  if (missing.length) return res.status(500).json({ error: `Umgebungsvariablen fehlen: ${missing.join(", ")}` });

  const siteUrl =
    (process.env.SITE_URL || "").trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://tazkiyah-project-kohl.vercel.app");

  const sendMail = async ({ subject, text }) => {
    if (!apiKey || !to) return { ok: false, error: "RESEND_API_KEY oder REPORT_NOTIFY_EMAIL fehlt" };
    return sendResendEmail({ apiKey, from: FROM, to, subject, text });
  };

  const db = createClient(url, serviceKey, { auth: { persistSession: false } });
  const dryRun = req.query.dryRun === "1" || req.query.dryRun === "true";

  // 1) Geprüfte Wochenberichte aus Notion übernehmen (nur mit NOTION_TOKEN)
  const notionToken = (process.env.NOTION_TOKEN || "").trim();
  let notionImport = "aus (NOTION_TOKEN fehlt)";
  if (notionToken) {
    try {
      notionImport = await importFromNotion({
        notion: createNotionClient({ token: notionToken }),
        repo: createImportRepo(db),
        parentId: (process.env.NOTION_WOCHENBERICHT_PAGE_ID || "").trim() || DEFAULT_PARENT_PAGE_ID,
        dryRun,
      });
    } catch (e) {
      notionImport = { fehler: [e.message] };
    }
    const fehler = notionImport.fehler || [];
    if (fehler.length && !dryRun) {
      await sendMail({
        subject: "Wochenbericht: Übernahme aus Notion mit Problemen",
        text: `Beim Übernehmen aus Notion ist etwas nicht durchgegangen. Betroffene Ausgaben erscheinen nicht automatisch.\n\n${fehler.map((f) => `- ${f}`).join("\n")}\n\nBitte die Notion-Seite prüfen oder die Ausgabe auf der Prüfseite von Hand freigeben.`,
      });
    }
  }

  // Newsletter an bestätigte Abonnenten (nur mit NEWSLETTER_ENABLED)
  const sendNewsletter = (report, reportUrl) =>
    sendIssue({
      repo: createNewsletterRepo(db),
      report,
      reportUrl,
      siteUrl,
      sendBatch: (mails) =>
        apiKey ? sendResendBatch({ apiKey, mails: mails.map((m) => ({ ...m, from: FROM, replyTo: FROM })) }) : { ok: false, error: "RESEND_API_KEY fehlt" },
    });

  // 2) Freigegebene Ausgaben veröffentlichen, deren Erscheinungszeit erreicht ist
  const summary = await publishDueReports({
    repo: createPublishRepo(db),
    sendMail,
    siteUrl,
    newsletterEnabled: String(process.env.NEWSLETTER_ENABLED || "").toLowerCase() === "true",
    sendNewsletter,
    dryRun,
  });
  // 3) Seite neu bauen, damit neue Ausgaben ihren eigenen Kopf bekommen (nur mit DEPLOY_HOOK_URL)
  let deployHook = "nicht nötig";
  if (!dryRun && summary.published?.length) {
    deployHook = await triggerDeployHook({ url: process.env.DEPLOY_HOOK_URL });
    if (!deployHook.ok && !deployHook.skipped) {
      await sendMail({
        subject: "Wochenbericht: Neubau der Seite nicht gestartet",
        text: `Die Ausgabe ist online, aber der Neubau über den Deploy Hook hat nicht geklappt (${deployHook.error}).\n\nDie Ausgabe ist trotzdem lesbar; nur Titel und Vorschaubild für Google und geteilte Links fehlen noch. Abhilfe: in Vercel bei main auf „Redeploy“ klicken.`,
      });
    }
  }
  return res.status(summary.errors.length ? 500 : 200).json({ ...summary, notionImport, deployHook });
}
