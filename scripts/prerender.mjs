// scripts/prerender.mjs
//
// Läuft nach `vite build` (Plugin in vite.config.js). Schreibt für jede öffentliche Seite eine eigene
// HTML-Datei mit fertigem Kopf (Titel, Beschreibung, canonical, Vorschau), dazu sitemap.xml und robots.txt.
// Der Inhalt der Seite kommt weiter aus der App (JavaScript); nur der Kopf ist fertig, damit Google und
// geteilte Links (WhatsApp, LinkedIn …) die richtige Seite sehen.
//
//   /                          → index.html
//   /wochenbericht/2026-kw49   → wochenbericht/2026-kw49.html   (vercel.json: cleanUrls)
//   alle übrigen Adressen      → app.html (allgemeiner Kopf ohne canonical)
//
// Wochenberichte kommen aus Supabase (nur veröffentlichte, öffentlicher Schlüssel). Ist Supabase beim Bauen
// nicht erreichbar, fehlen nur deren Köpfe; die Seiten funktionieren trotzdem (allgemeiner Kopf).

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { lessonBySlug } from "../src/data/lernpfad.js";
import { parseFrontmatter, parsePost } from "../src/lib/blog.js";
import { DEFAULT_IMAGE, PAGES, headHtml, lessonHead, postHead, reportHead } from "../src/lib/seo.js";

const MARK = /<!-- kopf:anfang[\s\S]*?<!-- kopf:ende -->/;

/** Veröffentlichte Wochenberichte über die REST-Schnittstelle von Supabase. */
export async function fetchReports({ supabaseUrl, supabaseKey, fetchImpl = fetch }) {
  if (!supabaseUrl || !supabaseKey) return { reports: [], warning: "Supabase-Angaben fehlen" };
  const url =
    `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/weekly_reports` +
    "?select=jahr,kw,titel,drei_saetze,veroeffentlicht_am,korrigiert_am&status=eq.veroeffentlicht&order=jahr.desc,kw.desc";
  try {
    const res = await fetchImpl(url, { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } });
    if (!res.ok) return { reports: [], warning: `Supabase antwortet ${res.status}` };
    return { reports: await res.json() };
  } catch (e) {
    return { reports: [], warning: e.message };
  }
}

const mdFiles = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("_")) : []);

/** Alle Köpfe: feste Seiten, Wochenberichte, Lektionen (nur online), Blogbeiträge. */
export function collectHeads({ root, reports = [] }) {
  const heads = Object.values(PAGES).filter((h) => h.path);
  for (const r of reports) heads.push(reportHead(r));
  for (const f of mdFiles(join(root, "content/lernen"))) {
    const lesson = lessonBySlug(f.replace(/\.md$/, ""));
    if (!lesson) continue;
    const { meta } = parseFrontmatter(readFileSync(join(root, "content/lernen", f), "utf8"));
    heads.push(lessonHead(lesson, { aktualisiert: meta.aktualisiert }));
  }
  for (const f of mdFiles(join(root, "content/blog"))) {
    const post = parsePost(f.replace(/\.md$/, ""), readFileSync(join(root, "content/blog", f), "utf8"));
    if (post) heads.push(postHead(post));
  }
  return heads;
}

const xmlEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function sitemapXml(heads, siteUrl) {
  const base = siteUrl.replace(/\/+$/, "");
  const urls = heads
    .filter((h) => !h.noindex)
    .map((h) => {
      const lastmod = h.modified ? `<lastmod>${String(h.modified).slice(0, 10)}</lastmod>` : "";
      return `  <url><loc>${xmlEsc(base + h.path)}</loc>${lastmod}</url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export function robotsTxt(siteUrl, { preview = false } = {}) {
  if (preview) return "# Vorschau oder noch nicht geöffnet: nicht für Suchmaschinen\nUser-agent: *\nDisallow: /\n";
  return [
    "User-agent: *",
    "Disallow: /api/",
    "Disallow: /redaktion/",
    "Disallow: /konto/",
    "Disallow: /newsletter/",
    "",
    `Sitemap: ${siteUrl.replace(/\/+$/, "")}/sitemap.xml`,
    "",
  ].join("\n");
}

/** Pfad → Datei im Build-Ordner. */
export const fileFor = (path) => (path === "/" ? "index.html" : `${path.replace(/^\//, "")}.html`);

export async function prerender({ outDir, root, siteUrl, supabaseUrl, supabaseKey, preview = false, closed = false, log = console.log }) {
  const template = readFileSync(join(outDir, "index.html"), "utf8");
  if (!MARK.test(template)) throw new Error("index.html: Markierung <!-- kopf:anfang --> … <!-- kopf:ende --> fehlt");
  const { reports, warning } = await fetchReports({ supabaseUrl, supabaseKey });
  if (warning) log(`prerender: Wochenberichte ohne eigenen Kopf (${warning})`);
  const image = existsSync(join(outDir, DEFAULT_IMAGE.replace(/^\//, ""))) ? DEFAULT_IMAGE : null;
  // „Bald da“-Modus: alle Seiten noindex, leere Sitemap, robots.txt sperrt alles
  const heads = collectHeads({ root, reports }).map((h) => (closed ? { ...h, noindex: true } : h));
  for (const head of heads) {
    const file = join(outDir, fileFor(head.path));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, template.replace(MARK, () => headHtml(head, { siteUrl, image }).trimStart()));
  }
  // Rückfall für alle übrigen Adressen (Aktienseiten, Erklärseiten …; vercel.json leitet sie auf /app):
  // allgemeiner Kopf ohne canonical, damit Google sie nicht als Kopie der Startseite liest.
  // Titel und canonical setzt dort die App (src/lib/seo.js, applyHead).
  const fallback = { ...PAGES.home, path: null, noindex: closed };
  writeFileSync(join(outDir, "app.html"), template.replace(MARK, () => headHtml(fallback, { siteUrl, image }).trimStart()));
  writeFileSync(join(outDir, "sitemap.xml"), sitemapXml(heads, siteUrl));
  writeFileSync(join(outDir, "robots.txt"), robotsTxt(siteUrl, { preview: preview || closed }));
  log(`prerender: ${heads.length} Seiten, davon ${reports.length} Wochenberichte; Sitemap mit ${heads.filter((h) => !h.noindex).length} Adressen`);
  return heads;
}
