// src/lib/seo.js
//
// Titel, Beschreibung und Vorschau (Open Graph) je Seite. Eine Quelle für beides:
//   - im Browser (App.jsx setzt document.title und die Meta-Angaben beim Seitenwechsel),
//   - beim Bauen (scripts/prerender.mjs schreibt für jede öffentliche Seite eine eigene HTML-Datei
//     mit fertigem Kopf, damit Google und geteilte Links ohne JavaScript den richtigen Text sehen).
// Texte: sachlich, ohne Werbesprache, Titel unter ca. 60 Zeichen, Beschreibung unter ca. 155 Zeichen.

import { lessonBySlug } from "../data/lernpfad.js";
import { routes } from "./route.js";

export const SITE_NAME = "Tazkiyah";
export const DEFAULT_IMAGE = "/og/tazkiyah.png";

const t = (s) => `${s} · ${SITE_NAME}`;

/** Feste Seiten: route.name (bzw. page) → Kopf. noindex: nicht in Google und nicht in der Sitemap. */
export const PAGES = {
  home: {
    path: routes.home(),
    title: "Tazkiyah – Investieren verstehen, mit islamischen Werten",
    description:
      "Tazkiyah erklärt, wie Investieren in Deutschland funktioniert und worauf Muslime dabei achten: Akademie, Wochenbericht, Kalender und Aktiensuche.",
  },
  wochenbericht: {
    path: routes.wochenbericht(),
    title: t("Wochenbericht: die Börsenwoche verständlich erklärt"),
    description:
      "Jeden Montag ein Rückblick auf die Börsenwoche: was an den Märkten passiert ist und warum, mit Quellen und einer kurzen Einordnung für muslimische Anleger.",
  },
  lernen: {
    path: routes.lernen(),
    title: t("Akademie: Investieren lernen, Schritt für Schritt"),
    description:
      "25 Lektionen in drei Stufen, von „Was ist eine Aktie?“ bis Zakat und Reinigung: verständlich erklärt, mit islamischem Blick und Quellen.",
  },
  calendar: {
    path: routes.page("calendar"),
    title: t("Börsenkalender: Zinsentscheide, Feiertage, Termine"),
    description:
      "Wichtige Termine für Anleger in Deutschland: Zinsentscheide von Fed und EZB, Börsenfeiertage und Quartalszahlen, mit islamischem Datum.",
  },
  aktien: {
    path: routes.aktien(),
    title: t("Aktiensuche"),
    description: "Aktien nach Name oder Ticker finden und Kurs, Termine und Eckdaten verständlich aufbereitet ansehen. Keine Anlageberatung.",
  },
  methodik: {
    path: routes.methodik(),
    title: t("Methodik: wie Tazkiyah prüft"),
    description:
      "Wie Tazkiyah Aktien und ETFs an den AAOIFI-Standards ausrichtet: Kriterien, Grenzwerte, Auslegungsentscheidungen und Quellen, offen erklärt.",
  },
  blog: {
    path: routes.blog(),
    title: t("Blog"),
    description: "Hintergründe zu Märkten, Unternehmen und Investieren mit islamischen Werten, verständlich erklärt und mit Quellen.",
  },
  ueber: {
    path: routes.ueber(),
    title: t("Über Tazkiyah: warum es diese Seite gibt"),
    description:
      "Warum es Tazkiyah gibt, wofür die Seite steht und was sie bewusst nicht tut: Investieren verstehen, auf Deutsch, mit islamischen Werten und mit Quellen.",
  },
  kontakt: {
    path: routes.kontakt(),
    title: t("Kontakt"),
    description: "Eine Frage, ein Hinweis oder einen Fehler gefunden? Schreib uns über das Kontaktformular, wir antworten in der Regel innerhalb weniger Tage.",
  },
  // Nicht für Google: Konto, Redaktion, Abo-Links, Entwürfe, Archiv
  tazkiyah30: { path: routes.tazkiyah30(), title: t("Die Tazkiyah 30"), description: "", noindex: true },
  methodik2: { path: routes.methodik2(), title: t("Methodik (vereinfacht)"), description: "", noindex: true },
  watchlist: { path: routes.page("watchlist"), title: t("Watchlist"), description: "", noindex: true },
  portfolio: { path: routes.page("portfolio"), title: t("Portfolio"), description: "", noindex: true },
  profile: { path: routes.page("profile"), title: t("Profil"), description: "", noindex: true },
  security: { path: routes.page("security"), title: t("Sicherheit"), description: "", noindex: true },
  settings: { path: routes.page("settings"), title: t("Einstellungen"), description: "", noindex: true },
  privacy: { path: routes.page("privacy"), title: t("Datenschutz"), description: "", noindex: true },
  redaktion: { title: t("Redaktion"), description: "", noindex: true },
  redaktionVorschau: { title: t("Vorschau"), description: "", noindex: true },
  newsletter: { title: t("Wochenbericht per Mail"), description: "", noindex: true },
  notFound: { title: t("Seite nicht gefunden"), description: "", noindex: true },
};

/** Text kürzen, an einer Wortgrenze, mit „…“. */
export function clip(text, max = 155) {
  const s = String(text || "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ") > 60 ? cut.lastIndexOf(" ") : cut.length).replace(/[,;:–-]$/, "") + " …";
}

/** Kopf einer Wochenbericht-Ausgabe (Zeile aus weekly_reports). */
export function reportHead(r) {
  const kw = `KW ${r.kw}/${r.jahr}`;
  return {
    path: routes.wochenbericht(`${r.jahr}-kw${String(r.kw).padStart(2, "0")}`),
    title: r.titel ? `${r.titel} · Wochenbericht ${kw}` : t(`Wochenbericht ${kw}`),
    description: clip(r.drei_saetze) || PAGES.wochenbericht.description,
    type: "article",
    modified: r.korrigiert_am || r.veroeffentlicht_am || null,
  };
}

/** Kopf einer Lektion (src/data/lernpfad.js; aktualisiert aus der Datei, falls bekannt). */
export function lessonHead(lesson, { aktualisiert } = {}) {
  return {
    path: routes.lesson(lesson.slug),
    title: t(lesson.title),
    description: clip(`Lektion ${lesson.nr} der Tazkiyah-Akademie: ${lesson.text}`),
    type: "article",
    modified: aktualisiert || null,
  };
}

/** Kopf eines Blogbeitrags (Ergebnis von parsePost). */
export function postHead(p) {
  return {
    path: routes.blogPost(p.slug),
    title: t(p.titel),
    description: clip(p.untertitel || p.anriss) || PAGES.blog.description,
    type: "article",
    modified: p.aktualisiert || p.datum || null,
  };
}

/**
 * Kopf für eine Route (aus parseRoute) und den page-Zustand der App.
 * Was erst geladen werden muss (Wochenbericht-Text, Aktienname), steht hier nur allgemein;
 * die fertigen Köpfe dafür schreibt der Build.
 */
export function headFor(route, { page, ticker } = {}) {
  const name = route?.name;
  if (name === "lesson") {
    const l = lessonBySlug(route.slug);
    if (l) return lessonHead(l);
  }
  if (name === "wochenbericht" && route.slug) {
    const m = route.slug.match(/^(\d{4})-kw(\d{1,2})$/);
    if (m) return { ...PAGES.wochenbericht, path: routes.wochenbericht(route.slug), title: t(`Wochenbericht KW ${Number(m[2])}/${m[1]}`) };
  }
  if (name === "stock" || (page === "detail" && ticker)) {
    const tk = route?.ticker || ticker;
    return { path: routes.stock(tk), title: t(`${tk} · Aktie`), description: PAGES.aktien.description };
  }
  if (name === "criterion") return { path: routes.criterion(route.id), title: t(`Prüfkriterium ${route.id}`), description: PAGES.methodik.description };
  if (name === "blogpost") return { ...PAGES.blog, path: routes.blogPost(route.slug) };
  const key = name === "page" ? route.page : name === "faq" ? "lernen" : name;
  return PAGES[key] || PAGES[page] || PAGES.home;
}

// ---------------------------------------------------------------------------
// HTML-Kopf (Build) und Meta-Angaben (Browser)

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Die Zeilen zwischen <!-- kopf:anfang --> und <!-- kopf:ende --> in index.html. */
export function headHtml(head, { siteUrl, image = DEFAULT_IMAGE } = {}) {
  const base = String(siteUrl || "").replace(/\/+$/, "");
  const url = head.path ? base + head.path : null;
  const img = image ? base + image : null;
  const lines = [
    `<title>${esc(head.title)}</title>`,
    head.description && `<meta name="description" content="${esc(head.description)}" />`,
    head.noindex ? `<meta name="robots" content="noindex" />` : url && `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(head.title)}" />`,
    head.description && `<meta property="og:description" content="${esc(head.description)}" />`,
    `<meta property="og:type" content="${head.type || "website"}" />`,
    url && `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:locale" content="de_DE" />`,
    img && `<meta property="og:image" content="${esc(img)}" />`,
    img && `<meta property="og:image:width" content="1200" />`,
    img && `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}" />`,
  ];
  return lines.filter(Boolean).map((l) => `    ${l}`).join("\n");
}

/** Setzt Titel und Meta-Angaben im Browser (nach einem Seitenwechsel). */
export function applyHead(head) {
  if (typeof document === "undefined") return;
  document.title = head.title;
  const set = (selector, attr, key, value) => {
    let el = document.head.querySelector(selector);
    if (value == null || value === "") {
      el?.remove();
      return;
    }
    if (!el) {
      el = document.createElement(selector.startsWith("link") ? "link" : "meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute(selector.startsWith("link") ? "href" : "content", value);
  };
  const url = window.location.origin + (head.path || window.location.pathname);
  set('meta[name="description"]', "name", "description", head.description);
  set('meta[property="og:title"]', "property", "og:title", head.title);
  set('meta[property="og:description"]', "property", "og:description", head.description);
  set('meta[property="og:url"]', "property", "og:url", url);
  set('meta[property="og:type"]', "property", "og:type", head.type || "website");
  set('meta[name="robots"]', "name", "robots", head.noindex ? "noindex" : null);
  set('link[rel="canonical"]', "rel", "canonical", head.noindex ? null : url);
}
