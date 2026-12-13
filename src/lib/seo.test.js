// src/lib/seo.test.js — Titel und Beschreibung je Seite, Köpfe beim Bauen, Sitemap, robots.txt

import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGES, clip, headFor, headHtml, reportHead } from "./seo.js";
import { parseRoute } from "./route.js";
import { collectHeads, fetchReports, fileFor, robotsTxt, sitemapXml } from "../../scripts/prerender.mjs";

test("Öffentliche Seiten: Titel bis 65 Zeichen, Beschreibung 70–160 Zeichen, eindeutig", () => {
  const pub = Object.entries(PAGES).filter(([, h]) => !h.noindex);
  const titles = new Set();
  for (const [k, h] of pub) {
    assert.ok(h.title.length <= 65, `${k}: Titel ${h.title.length} Zeichen`);
    assert.ok(h.description.length >= 70 && h.description.length <= 160, `${k}: Beschreibung ${h.description.length} Zeichen`);
    assert.ok(!titles.has(h.title), k);
    titles.add(h.title);
  }
});

test("Kopf je Route", () => {
  assert.equal(headFor(parseRoute("/")).title, PAGES.home.title);
  assert.equal(headFor(parseRoute("/kalender")).path, "/kalender");
  assert.equal(headFor(parseRoute("/konto/profil")).noindex, true);
  assert.match(headFor(parseRoute("/lernen/zakat-auf-aktien-berechnen")).title, /^Zakat auf Aktien und ETFs · Tazkiyah$/);
  assert.equal(headFor(parseRoute("/lernen/zakat-auf-aktien-berechnen")).path, "/lernen/zakat-auf-aktien-berechnen");
  assert.match(headFor(parseRoute("/wochenbericht/2026-kw49")).title, /KW 49\/2026/);
  assert.equal(headFor(parseRoute("/gibt-es-nicht")).noindex, true);
});

test("Wochenbericht: Titel aus der Ausgabe, Beschreibung aus den drei Sätzen (gekürzt)", () => {
  const long = "Satz eins über die Woche. ".repeat(12);
  const h = reportHead({ jahr: 2026, kw: 9, titel: "Zinsen und Zölle", drei_saetze: long, veroeffentlicht_am: "2026-03-02T11:00:00Z" });
  assert.equal(h.path, "/wochenbericht/2026-kw09");
  assert.equal(h.title, "Zinsen und Zölle · Wochenbericht KW 9/2026");
  assert.ok(h.description.length <= 157 && h.description.endsWith("…"));
  assert.equal(clip("kurz"), "kurz");
});

test("HTML-Kopf: maskiert, canonical oder noindex, Vorschaubild mit voller Adresse", () => {
  const html = headHtml({ path: "/x", title: 'A "B" <C>', description: "D & E" }, { siteUrl: "https://tazkiyah.de/", image: "/og/t.png" });
  assert.match(html, /<title>A &quot;B&quot; &lt;C&gt;<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/tazkiyah.de\/x" \/>/);
  assert.match(html, /og:image" content="https:\/\/tazkiyah.de\/og\/t.png"/);
  const no = headHtml({ path: "/konto/profil", title: "P", noindex: true }, { siteUrl: "https://tazkiyah.de", image: null });
  assert.match(no, /name="robots" content="noindex"/);
  assert.ok(!no.includes("canonical") && !no.includes("og:image"));
  const fb = headHtml({ path: null, title: "T", description: "D" }, { siteUrl: "https://tazkiyah.de", image: null });
  assert.ok(!fb.includes("canonical") && !fb.includes("og:url") && !fb.includes("noindex"));
});

test("Build: Dateinamen, Sitemap ohne noindex, robots.txt (Vorschau sperrt alles)", () => {
  assert.equal(fileFor("/"), "index.html");
  assert.equal(fileFor("/wochenbericht/2026-kw49"), "wochenbericht/2026-kw49.html");
  const heads = collectHeads({ root: process.cwd(), reports: [{ jahr: 2026, kw: 49, titel: "T", drei_saetze: "x", korrigiert_am: "2026-12-08T10:00:00Z" }] });
  const xml = sitemapXml(heads, "https://tazkiyah.de");
  assert.match(xml, /<loc>https:\/\/tazkiyah.de\/wochenbericht\/2026-kw49<\/loc><lastmod>2026-12-08<\/lastmod>/);
  assert.ok(!xml.includes("/konto/") && !xml.includes("/watchlist"));
  assert.match(robotsTxt("https://tazkiyah.de"), /Sitemap: https:\/\/tazkiyah.de\/sitemap.xml/);
  assert.match(robotsTxt("https://x", { preview: true }), /Disallow: \/\n/);
});

test("Wochenberichte laden: Fehler und fehlende Angaben brechen den Build nicht ab", async () => {
  assert.deepEqual((await fetchReports({})).reports, []);
  const bad = await fetchReports({ supabaseUrl: "https://s", supabaseKey: "k", fetchImpl: async () => ({ ok: false, status: 500 }) });
  assert.deepEqual(bad.reports, []);
  const ok = await fetchReports({ supabaseUrl: "https://s/", supabaseKey: "k", fetchImpl: async (url, o) => {
    assert.match(url, /^https:\/\/s\/rest\/v1\/weekly_reports\?select=.*status=eq.veroeffentlicht/);
    assert.equal(o.headers.apikey, "k");
    return { ok: true, json: async () => [{ jahr: 2026, kw: 49 }] };
  } });
  assert.equal(ok.reports.length, 1);
});
