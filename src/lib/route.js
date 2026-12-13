// src/lib/route.js
//
// Seitenadressen ohne Raute und ohne Router-Bibliothek (History API).
// Früher: #/berichte/wochenbericht/2026-kw49, heute: /wochenbericht/2026-kw49.
// Alte #/…-Links (Mails, geteilte Links, Texte) werden beim Laden und beim Klick umgeschrieben.
// Sprungmarken wie #quelle-3 oder #inhalt bleiben normale Anker; Supabase-Anmeldedaten
// (#access_token=…) im Hash werden nicht angefasst.
//
//   /                  Startseite (Überblick)
//   /tazkiyah-30       Die Tazkiyah 30 (/screener leitet weiter)
//   /aktien            Aktiensuche; /aktien?suche=nvda mit Suchbegriff
//   /aktie/AAPL        Detailseite bzw. Aktienseite ohne Status
//   /kriterium/b1      Erklärseite je Prüfung (ID klein)
//   /methodik          Methodik-Übersicht; /methodik-2 vereinfachte Fassung (Entwurf)
//   /lernen            Akademie; /lernen?stufe=2, /lernen?glossar=Riba
//   /lernen/<pfad>     eine Lektion (pfad aus src/data/lernpfad.js; die Nummer /lernen/3-6 leitet weiter)
//   /wochenbericht                 aktuelle und frühere Ausgaben
//   /wochenbericht/2026-kw49       eine Ausgabe (Jahr und Kalenderwoche)
//   /blog, /blog/<slug>            Blog und Beitrag (Dateiname in content/blog/)
//   /berichte, /berichte/wochenbericht/…, /berichte/blog/…   alte Adressen, leiten weiter
//   /redaktion/wochenbericht(/neu|/<id>), /redaktion/vorschau   intern (nur Admin)
//   /kalender, /watchlist, /portfolio, /konto/…                 Seiten ohne Parameter (PAGE_PATHS)
//   /ueber             Über Tazkiyah
//   /kontakt           Kontaktformular, optional /kontakt?thema=fehler&aktie=AAPL
//   /newsletter/bestaetigen?t=…, /newsletter/abmelden?t=…      Links aus den Newsletter-Mails
//   alles andere       Seite „nicht gefunden“

import { useEffect, useState } from "react";
import { lessonByPfad, lessonBySlug } from "../data/lernpfad.js";

/** Seiten ohne Parameter mit fester Adresse: page-Zustand → Adresse. */
export const PAGE_PATHS = {
  calendar: "/kalender",
  watchlist: "/watchlist",
  portfolio: "/portfolio",
  profile: "/konto/profil",
  security: "/konto/sicherheit",
  settings: "/konto/einstellungen",
  privacy: "/konto/datenschutz",
};
const PATH_PAGES = Object.fromEntries(Object.entries(PAGE_PATHS).map(([page, path]) => [path, page]));

const decode = (p) => {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
};

/** Zerlegt "/a/b?x=1" in Teile und Abfrage. */
function split(url) {
  const [path = "", query = ""] = String(url || "").split("#")[0].split("?");
  return { parts: path.split("/").filter(Boolean).map(decode), query };
}

/**
 * Alte oder doppelte Adresse → neue Adresse (mit Abfrage), sonst null.
 * Gilt für alte #/…-Adressen (nach dem Umschreiben), alte /berichte/…-Pfade,
 * /screener und Lektionen über ihre Nummer.
 */
export function redirectFor(url) {
  const { parts, query } = split(url);
  const qs = query ? `?${query}` : "";
  const [a, b, c] = parts;
  if (a === "screener") return "/tazkiyah-30";
  if (a === "berichte") {
    if (b === "blog") return c ? `/blog/${encodeURIComponent(c)}` : "/blog";
    if (b === "wochenbericht" && c) return `/wochenbericht/${encodeURIComponent(c)}`;
    return "/wochenbericht";
  }
  if (a === "lernen" && b) {
    const l = lessonByPfad(b);
    if (l && l.pfad && l.pfad !== b) return `/lernen/${l.pfad}${qs}`;
  }
  return null;
}

/** Liest eine Adresse ("/aktie/AAPL", optional mit "?…"). */
export function parseRoute(url = typeof window !== "undefined" ? window.location.pathname + window.location.search : "/") {
  const target = redirectFor(url) || url;
  const { parts, query } = split(target);
  if (parts.length === 0) return { name: "home" };
  const fixed = PATH_PAGES["/" + parts.join("/").toLowerCase()];
  if (fixed) return { name: "page", page: fixed };
  const q = new URLSearchParams(query);
  switch (parts[0]) {
    case "aktie":
      return parts[1] ? { name: "stock", ticker: parts[1].toUpperCase() } : { name: "notFound" };
    case "kriterium":
      return parts[1] ? { name: "criterion", id: parts[1].toUpperCase() } : { name: "notFound" };
    case "methodik":
      return { name: "methodik" };
    case "methodik-2":
      return { name: "methodik2" };
    case "ueber":
      return { name: "ueber" };
    case "lernen": {
      if (parts[1]) {
        const l = lessonByPfad(parts[1]);
        return { name: "lesson", slug: l ? l.slug : parts[1].toLowerCase() };
      }
      const stufe = Number.parseInt(q.get("stufe"), 10);
      const r = { name: "lernen" };
      if (stufe >= 1 && stufe <= 3) r.stufe = stufe;
      if (q.get("glossar")) r.glossar = q.get("glossar");
      return r;
    }
    case "redaktion":
      if (parts[1] === "vorschau") return { name: "redaktionVorschau" };
      return { name: "redaktion", id: parts[2] || null };
    case "wochenbericht": {
      const slug = /^\d{4}-kw\d{1,2}$/i.test(parts[1] || "") ? parts[1].toLowerCase() : null;
      return { name: "wochenbericht", slug };
    }
    case "blog":
      return parts[1] ? { name: "blogpost", slug: parts[1].toLowerCase() } : { name: "blog" };
    case "tazkiyah-30":
      return { name: "tazkiyah30" };
    case "aktien": {
      const s = q.get("suche");
      return s ? { name: "aktien", query: s } : { name: "aktien" };
    }
    case "kontakt":
      return { name: "kontakt", topic: q.get("thema") || null, ticker: (q.get("aktie") || "").toUpperCase() || null };
    case "newsletter":
      if (parts[1] === "bestaetigen" || parts[1] === "abmelden") return { name: "newsletter", mode: parts[1], token: q.get("t") || null };
      return { name: "notFound" };
    default:
      return { name: "notFound" };
  }
}

/** Alte Hash-Adresse "#/x?y" → "/x?y"; alles andere (Sprungmarke, Anmeldedaten) → null. */
export function legacyHashToPath(hash) {
  const h = String(hash || "");
  if (!h.startsWith("#/")) return null;
  const path = h.slice(1);
  return redirectFor(path) || path;
}

const withQuery = (path, params) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, String(v));
  const qs = q.toString();
  return qs ? `${path}?${qs}` : path;
};

export const routes = {
  home: () => "/",
  tazkiyah30: () => "/tazkiyah-30",
  // Alte Adresse, führt auf die Tazkiyah 30
  screener: () => "/tazkiyah-30",
  aktien: (query) => withQuery("/aktien", { suche: query }),
  stock: (ticker) => `/aktie/${encodeURIComponent(ticker)}`,
  criterion: (id) => `/kriterium/${String(id).toLowerCase()}`,
  methodik: () => "/methodik",
  methodik2: () => "/methodik-2",
  ueber: () => "/ueber",
  lernen: ({ stufe, glossar } = {}) => withQuery("/lernen", { stufe, glossar }),
  /** Lektion über ihren internen slug ("3-6") oder ihren pfad; Adresse immer mit dem sprechenden Namen. */
  lesson: (slug) => `/lernen/${encodeURIComponent((lessonBySlug(slug) || lessonByPfad(slug))?.pfad || slug)}`,
  wochenbericht: (slug) => (slug ? `/wochenbericht/${slug}` : "/wochenbericht"),
  redaktion: (id) => (id ? `/redaktion/wochenbericht/${encodeURIComponent(id)}` : "/redaktion/wochenbericht"),
  redaktionVorschau: () => "/redaktion/vorschau",
  /** Seite ohne Parameter (calendar, watchlist, …), siehe PAGE_PATHS */
  page: (page) => PAGE_PATHS[page] || null,
  blog: () => "/blog",
  blogPost: (slug) => `/blog/${encodeURIComponent(slug)}`,
  /** Kontaktformular; topic: Thema im Formular (z. B. "pruefung", "fehler"), ticker: Aktie für den Text */
  kontakt: ({ topic, ticker } = {}) => withQuery("/kontakt", { thema: topic, aktie: ticker }),
};

// ---------------------------------------------------------------------------
// Im Browser

const EVENT = "tazkiyah:adresse";
const current = () => window.location.pathname + window.location.search;

/** Wechselt die Seite (neuer Verlaufseintrag). Gleiche Adresse: nichts tun. */
export function navigate(url) {
  if (url === current()) return;
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
}

/** Ersetzt die Adresse (ohne neuen Verlaufseintrag), z. B. für Weiterleitungen. */
export function replaceRoute(url) {
  if (url === current() && !window.location.hash.startsWith("#/")) return;
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
}

/**
 * Setzt die Adresse, ohne die Seite neu zu bestimmen (für Seiten, die nur über den
 * page-Zustand laufen), damit die Zurück-Taste von dort auf die vorige Adresse führt.
 */
export function pushSilently(url) {
  if (url !== current()) window.history.pushState(null, "", url);
}

/** Alte #/…-Adresse oder Doppel-Adresse in der Leiste → neue Adresse (ersetzt den Eintrag). */
function fixAddressBar() {
  const fromHash = legacyHashToPath(window.location.hash);
  if (fromHash) {
    window.history.replaceState(null, "", fromHash);
    return;
  }
  const to = redirectFor(current());
  if (to && to !== current()) window.history.replaceState(null, "", to + window.location.hash);
}

/** Interner Link? Liefert die Zieladresse oder null (fremde Seite, neuer Tab, Download, /api …). */
export function internalTarget(anchor, event) {
  if (!anchor || event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return null;
  const raw = anchor.getAttribute("href") || "";
  if (raw.startsWith("#/")) return legacyHashToPath(raw);
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (url.pathname.startsWith("/api/") || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null;
  return url.pathname + url.search + url.hash;
}

/** Aktuelle Seitenadresse als React-Zustand; fängt interne Links ab und leitet alte Adressen um. */
export function useRoute() {
  const [state, setState] = useState(() => {
    if (typeof window !== "undefined") fixAddressBar();
    return { key: typeof window !== "undefined" ? current() : "/", route: parseRoute() };
  });

  useEffect(() => {
    const update = () => {
      fixAddressBar();
      const key = current();
      // Nur ein Sprung innerhalb der Seite (#quelle-3)? Dann bleibt die Seite, wie sie ist.
      setState((s) => (s.key === key ? s : { key, route: parseRoute() }));
    };
    const onClick = (e) => {
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      const to = internalTarget(a, e);
      if (!to) return;
      e.preventDefault();
      const [pathAndQuery, hash] = to.split("#");
      if (pathAndQuery === current() && hash) {
        window.location.hash = hash;
        return;
      }
      navigate(pathAndQuery);
      if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
    };
    window.addEventListener("popstate", update);
    window.addEventListener("hashchange", update);
    window.addEventListener(EVENT, update);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("hashchange", update);
      window.removeEventListener(EVENT, update);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return state.route;
}
