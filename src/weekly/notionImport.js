// src/weekly/notionImport.js
//
// Wochenberichte direkt aus Notion übernehmen (03.12.2026). Läuft im Cron api/publish-weekly-report.js unmittelbar
// vor dem Veröffentlichen, also montags um 12:00 Uhr (Berlin). Ohne Netzwerk testbar: Notion (notion) und Datenbank
// (repo) werden übergeben, siehe notionImport.test.js.
//
// Ablauf je Unterseite von „Wochenbericht – Ausarbeitung (Checkliste)“ mit „Wochenbericht KW …“ im Titel:
//   1. Oben steht ein grüner Kasten, der mit „Geprüft“ beginnt (setzt die geplante Claude-Aufgabe nach der Prüfung).
//      Ohne diesen Kasten wird die Seite nie übernommen.
//   2. Darunter das Kästchen „Freigabe“. Nur Amaal hakt es an (Entscheidung 03.12.2026): angehakt = übernehmen und
//      freigeben, sonst nicht übernehmen. Das frühere Kästchen „Veröffentlichen“, das die Claude-Aufgabe selbst
//      angehakt hat, gilt ausdrücklich NICHT als Freigabe. Wird der Haken entfernt, geht eine über Notion
//      freigegebene (noch nicht erschienene) Ausgabe zurück auf „Entwurf“; von Hand freigegebene bleiben unberührt.
//   3. Der Text ab dem Titel wird in Markdown umgewandelt und mit parseDraft() in die Felder aufgeteilt (wie „Entwurf
//      einfügen“ auf der Prüfseite). [Eckige Klammern] oder fehlende Pflichtteile → nicht übernehmen, Mail an die Redaktion.
//   4. Neue Ausgabe: als Entwurf anlegen, dann freigeben. Bestehender Entwurf oder freigegebene Ausgabe: Inhalt
//      aktualisieren und (wieder) freigeben. Die Regeln der Datenbank (keine Lücken, Checkliste vollständig) gelten dabei
//      genauso wie bei der Freigabe von Hand. Veröffentlichte oder zurückgezogene Ausgaben werden nicht angefasst
//      (Korrekturen weiter über die Prüfseite).
// Danach veröffentlicht publishDueReports() wie bisher alles Freigegebene, dessen Erscheinungszeit erreicht ist.

import { parseDraft } from "../lib/weeklyDraft.js";
import { CHECKLIST, findGaps } from "../lib/weeklyReport.js";

export const NOTION_VERSION = "2022-06-28";
export const DEFAULT_PARENT_PAGE_ID = "3fb6164d4c0581ad8670cb32e340183f"; // Wochenbericht – Ausarbeitung (Checkliste)

const CONTENT_FIELDS = ["titel", "drei_saetze", "body_md", "einordnung", "quellen", "mail_kurzfassung", "jahr", "kw", "zeitraum_von", "zeitraum_bis"];

/* ---------- Notion-Blöcke → Markdown ---------- */

const plain = (rich) => (Array.isArray(rich) ? rich.map((r) => r?.plain_text ?? r?.text?.content ?? "").join("") : "");

/** Rich Text → Markdown (fett, kursiv, Links). Leerzeichen am Rand bleiben außerhalb der Markierungen. */
export function richToMarkdown(rich) {
  if (!Array.isArray(rich)) return "";
  return rich
    .map((r) => {
      let t = r?.plain_text ?? r?.text?.content ?? "";
      if (!t) return "";
      const href = r?.href || r?.text?.link?.url || null;
      const a = r?.annotations || {};
      const lead = t.match(/^\s*/)[0];
      const trail = t.match(/\s*$/)[0];
      let core = t.slice(lead.length, t.length - trail.length);
      if (!core) return t;
      if (a.code) core = `\`${core}\``;
      if (a.bold) core = `**${core}**`;
      if (a.italic) core = `*${core}*`;
      if (href) core = `[${core}](${href})`;
      return lead + core + trail;
    })
    .join("");
}

/** Quellenzeile: Linktexte, die nur eine Domain nennen, fallen weg; die erste Adresse kommt ans Ende („Titel – URL“). */
export function sourceItemText(rich) {
  const urls = [];
  let text = "";
  for (const r of Array.isArray(rich) ? rich : []) {
    const t = r?.plain_text ?? r?.text?.content ?? "";
    const href = r?.href || r?.text?.link?.url || null;
    if (href) {
      urls.push(href);
      if (/^\s*[\w-]+(\.[\w-]+)+(\s*\(.*\))?\s*$/i.test(t)) continue; // „sec.gov“, „finviz.com (Business Wire)“
    }
    text += t;
  }
  text = text
    .replace(/\s*[–—-]\s*(?=[;,]|$)/g, "") // „– “ vor einem entfernten Link
    .replace(/\s*,\s*(?=[;,]|$)/g, "")
    .replace(/\s*;\s*$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return urls.length ? `${text} – ${urls[0]}` : text;
}

/**
 * blocks: Liste von Notion-Blöcken (mit .children bei verschachtelten Blöcken, siehe fetchBlocksDeep).
 * Gibt { markdown, geprueft, freigabe } zurück.
 */
export function blocksToMarkdown(blocks) {
  const out = [];
  let geprueft = false;
  let freigabe = null; // null = kein Kästchen gefunden
  let numbered = 0;
  let inQuellen = false;

  for (const b of Array.isArray(blocks) ? blocks : []) {
    const type = b?.type;
    const v = b?.[type] || {};
    if (type !== "numbered_list_item") numbered = 0;

    switch (type) {
      case "heading_1":
        out.push("", `# ${plain(v.rich_text).trim()}`, "");
        inQuellen = false;
        break;
      case "heading_2":
      case "heading_3": {
        const h = plain(v.rich_text).trim();
        inQuellen = /^quellen\b/i.test(h);
        out.push("", `## ${h}`, "");
        break;
      }
      case "paragraph":
        out.push(richToMarkdown(v.rich_text), "");
        break;
      case "numbered_list_item":
        numbered += 1;
        out.push(`${numbered}. ${inQuellen ? sourceItemText(v.rich_text) : richToMarkdown(v.rich_text)}`);
        break;
      case "bulleted_list_item":
        out.push(`- ${richToMarkdown(v.rich_text)}`);
        break;
      case "quote":
        out.push(`> ${richToMarkdown(v.rich_text)}`, "");
        break;
      case "divider":
        out.push("", "---", "");
        break;
      case "to_do":
        if (/^\s*freigabe\b/i.test(plain(v.rich_text))) freigabe = v.checked === true;
        break;
      case "callout": {
        const own = plain(v.rich_text);
        const childText = (b.children || []).map((c) => plain(c?.[c.type]?.rich_text)).filter((t) => t.trim());
        const all = [own, ...childText].join("\n").trim();
        if (/^geprüft\b/i.test(all)) {
          geprueft = true;
          break;
        }
        if (/^einordnung für muslimische anleger/i.test(all)) {
          const rest = all.replace(/^einordnung für muslimische anleger\s*/i, "").trim();
          out.push("", "> **Einordnung für muslimische Anleger**", ">");
          for (const line of rest.split("\n")) out.push(`> ${line}`);
          out.push("");
        }
        // andere Kästen (z. B. „Entwurf, nicht veröffentlichen“) gehören nicht in den Bericht
        break;
      }
      default:
        break;
    }
  }
  const markdown = out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  return { markdown, geprueft, freigabe: freigabe === true };
}

/* ---------- Notion-API ---------- */

export function createNotionClient({ token, fetchImpl = fetch }) {
  const call = async (path) => {
    const res = await fetchImpl(`https://api.notion.com/v1${path}`, {
      headers: { Authorization: `Bearer ${token}`, "Notion-Version": NOTION_VERSION },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Notion ${res.status}: ${body?.message || res.statusText}`);
    return body;
  };
  const children = async (id) => {
    const all = [];
    let cursor;
    do {
      const q = `?page_size=100${cursor ? `&start_cursor=${encodeURIComponent(cursor)}` : ""}`;
      const body = await call(`/blocks/${id}/children${q}`);
      all.push(...(body.results || []));
      cursor = body.has_more ? body.next_cursor : null;
    } while (cursor);
    return all;
  };
  return {
    children,
    /** Blöcke einer Seite, Kinder von Kästen eine Ebene tief nachgeladen. */
    async pageBlocks(id) {
      const blocks = await children(id);
      for (const b of blocks) if (b.has_children && b.type === "callout") b.children = await children(b.id);
      return blocks;
    },
  };
}

/* ---------- Übernahme ---------- */

// Vergleich unabhängig von der Reihenfolge der Schlüssel (jsonb sortiert sie um)
const stable = (v) =>
  Array.isArray(v) ? `[${v.map(stable).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}` : JSON.stringify(v ?? null);
const sameContent = (row, fields) => CONTENT_FIELDS.every((f) => stable(row?.[f]) === stable(fields[f]));

export function fullChecklist() {
  const c = { automatisch: "Notion-Import: geprüft durch die Claude-Aufgabe, freigegeben über das Kästchen „Freigabe“" };
  for (const item of CHECKLIST) c[String(item.nr)] = true;
  return c;
}

/**
 * notion: { children(id), pageBlocks(id) }
 * repo: { findByWeek(jahr, kw), insertDraft(fields), updateContent(id, fields), release(id), backToDraft(id) }
 */
export async function importFromNotion({ notion, repo, parentId = DEFAULT_PARENT_PAGE_ID, dryRun = false }) {
  const summary = { gefunden: 0, uebernommen: [], unveraendert: [], gestoppt: [], uebersprungen: [], fehler: [] };
  const pages = (await notion.children(parentId)).filter((b) => b.type === "child_page" && /wochenbericht\s+kw\s*\d+/i.test(b.child_page?.title || ""));
  summary.gefunden = pages.length;

  for (const p of pages) {
    const title = p.child_page.title;
    try {
      const { markdown, geprueft, freigabe } = blocksToMarkdown(await notion.pageBlocks(p.id));
      if (!geprueft) {
        summary.uebersprungen.push(`${title}: nicht geprüft`);
        continue;
      }
      const d = parseDraft(markdown);
      if (!d.jahr || !d.kw || !d.zeitraum_von || !d.zeitraum_bis) {
        summary.fehler.push(`${title}: Kalenderwoche oder Zeitraum nicht erkannt`);
        continue;
      }
      const label = `KW ${d.kw}/${d.jahr}`;
      const row = await repo.findByWeek(d.jahr, d.kw);

      if (!freigabe) {
        // Nur zurücknehmen, was über Notion freigegeben wurde, nicht die Freigabe von Hand auf der Prüfseite
        if (row?.status === "freigegeben" && row.checkliste?.automatisch) {
          if (!dryRun) await repo.backToDraft(row.id);
          summary.gestoppt.push(label);
        } else summary.uebersprungen.push(`${label}: „Freigabe“ nicht angehakt`);
        continue;
      }
      if (row && (row.status === "veroeffentlicht" || row.status === "zurueckgezogen")) {
        summary.uebersprungen.push(`${label}: schon ${row.status === "veroeffentlicht" ? "veröffentlicht" : "zurückgezogen"}`);
        continue;
      }

      const fields = {
        titel: d.titel,
        drei_saetze: d.drei_saetze,
        body_md: d.body_md,
        einordnung: d.einordnung,
        quellen: d.quellen,
        mail_kurzfassung: d.mail_kurzfassung,
        jahr: d.jahr,
        kw: d.kw,
        zeitraum_von: d.zeitraum_von,
        zeitraum_bis: d.zeitraum_bis,
      };
      const fehlend = [
        !fields.titel && "Titel",
        !fields.drei_saetze && "Das Wichtigste in drei Sätzen",
        !fields.body_md && "Bericht",
        !fields.einordnung && "Einordnung",
        !fields.quellen.length && "Quellen",
      ].filter(Boolean);
      if (fehlend.length) {
        summary.fehler.push(`${label}: fehlt ${fehlend.join(", ")}`);
        continue;
      }
      const gaps = findGaps(fields);
      if (gaps.length) {
        summary.fehler.push(`${label}: ${gaps.length} offene Stelle(n) in eckigen Klammern, z. B. ${gaps[0].text}`);
        continue;
      }

      if (row?.status === "freigegeben" && sameContent(row, fields)) {
        summary.unveraendert.push(label);
        continue;
      }
      if (dryRun) {
        summary.uebernommen.push(`${label} (Probelauf)`);
        continue;
      }
      const id = row ? (await repo.updateContent(row.id, { ...fields, checkliste: fullChecklist() }), row.id) : await repo.insertDraft({ ...fields, checkliste: fullChecklist() });
      await repo.release(id);
      summary.uebernommen.push(label);
    } catch (e) {
      summary.fehler.push(`${title}: ${e.message}`);
    }
  }
  return summary;
}

/** Repo auf Supabase (Service-Role). Die Regeln stehen im Trigger weekly_reports_guard (supabase_wochenbericht.sql). */
export function createImportRepo(db) {
  const one = async (q) => {
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return data;
  };
  return {
    async findByWeek(jahr, kw) {
      const data = await one(db.from("weekly_reports").select("id,status,checkliste," + CONTENT_FIELDS.join(",")).eq("jahr", jahr).eq("kw", kw).limit(1));
      return data?.[0] || null;
    },
    async insertDraft(fields) {
      const data = await one(db.from("weekly_reports").insert({ ...fields, status: "entwurf" }).select("id"));
      return data[0].id;
    },
    async updateContent(id, fields) {
      // Inhaltliche Änderung setzt eine freigegebene Ausgabe ohnehin auf „entwurf“ zurück (Trigger); hier ausdrücklich.
      await one(db.from("weekly_reports").update({ ...fields, status: "entwurf" }).eq("id", id).in("status", ["entwurf", "freigegeben"]).select("id"));
    },
    async release(id) {
      const data = await one(db.from("weekly_reports").update({ status: "freigegeben" }).eq("id", id).eq("status", "entwurf").select("id"));
      if (!data?.length) throw new Error("Freigabe nicht gespeichert");
    },
    async backToDraft(id) {
      await one(db.from("weekly_reports").update({ status: "entwurf" }).eq("id", id).eq("status", "freigegeben").select("id"));
    },
  };
}
