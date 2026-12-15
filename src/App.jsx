import React, { useState, useEffect } from "react";
import { ALL_STOCKS } from "./data/stocks";
import { supabase } from "./lib/supabaseClient";
import { AuthPanel } from "./components/AuthPanel";
import { ResetPasswordPanel } from "./components/ResetPasswordPanel";
import { ProfilePage } from "./components/ProfilePage";
import { SecurityPage } from "./components/SecurityPage";
import { SettingsPage } from "./components/SettingsPage";
import { PrivacyPage } from "./components/PrivacyPage";
import { useWatchlist } from "./hooks/useWatchlist";
import { Toast } from "./components/Toast";
import AskQuestionBox from "./components/AskQuestionBox.jsx";
import MethodikPage from "./components/MethodikPage.jsx";
import Methodik2Page from "./components/Methodik2Page.jsx";
import AkademieOverview from "./components/akademie/AkademieOverview.jsx";
import LessonPage from "./components/akademie/LessonPage.jsx";
import { isOpenable } from "./lib/lessonFiles.js";
import { lessonBySlug } from "./data/lernpfad.js";
import WochenberichtPage from "./components/berichte/WochenberichtPage.jsx";
import BlogPage from "./components/berichte/BlogPage.jsx";
import BlogArticle from "./components/berichte/BlogArticle.jsx";
import RedaktionPage from "./components/redaktion/RedaktionPage.jsx";
import RedaktionVorschau from "./components/redaktion/RedaktionVorschau.jsx";
import { fetchIsAdmin } from "./lib/weeklyReportsData.js";
import { FEATURE_TAZKIYAH30 } from "./lib/features.js";
import { GLOSSAR as glossarAZ, glossarId } from "./data/glossar.js";
import { navigate, pushSilently, replaceRoute, routes, useRoute } from "./lib/route.js";
import { applyHead, headFor } from "./lib/seo.js";
import { useScreeningList } from "./lib/screeningData";
import { ScreeningRow } from "./components/screening/ScreeningList.jsx";
import Tazkiyah30Page from "./components/screening/Tazkiyah30Page.jsx";
import AktienPage from "./components/AktienPage.jsx";
import CalendarPage from "./components/CalendarPage.jsx";
import StartPage from "./components/StartPage.jsx";
import PortfolioPage from "./components/PortfolioPage.jsx";
import ContactPage from "./components/ContactPage.jsx";
import NewsletterPage from "./components/NewsletterPage.jsx";
import NotFoundPage from "./components/NotFoundPage.jsx";
import UeberPage from "./components/UeberPage.jsx";
import BackToTop from "./components/BackToTop.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import { SidebarDesktop } from "./components/Sidebar.jsx";
import BasisLine from "./components/screening/BasisLine.jsx";
import { Frieze } from "./components/ornaments.jsx";
import ScreeningDetail from "./components/screening/ScreeningDetail.jsx";
import CriterionPage from "./components/screening/CriterionPage.jsx";

/* ============================================================
   TAZKIYAH — Basis-Prototyp
   Enthält: Startseite + Aktien-Detailseite in einer Datei,
   per einfachem State-Switch navigierbar (als Grundlage gedacht,
   nicht als fertiges Routing).
   ============================================================ */

/* ---------- Daten ---------- */

// Stammdaten (Sektor) aus src/data/stocks.js. Termine kommen aus SEC EDGAR (company_calendar).
// Der Screening-Status kommt ausschließlich aus Supabase (useScreeningList).
const sampleStocks = ALL_STOCKS;

const SECTORS = [...new Set(sampleStocks.map((s) => s.sector))].sort();

// Archiv Tazkiyah 30 (17.10.2026, src/lib/features.js): bei ausgeschaltetem Schalter die Fassung ohne Status
const t30 = (withList, archived) => (FEATURE_TAZKIYAH30 ? withList : archived);

/* ---------- Aktien-Detailseite ---------- */

function StockDetailPage({ onBack, ticker, watchlist, onToggleWatchlist }) {
  return <ScreeningDetail ticker={ticker} onBack={onBack} watchlist={watchlist} onToggleWatchlist={onToggleWatchlist} />;
}

/* ---------- Watchlist-Seite ---------- */

function WatchlistPage({ watchlist, onBack, onToggleWatchlist }) {
  const list = useScreeningList();
  // Titel ohne Eintrag in der Liste trotzdem zeigen (ohne Status). Status nur für die Tazkiyah 30.
  const items = watchlist.map(
    (t) =>
      list.byTicker.get(t) || {
        ticker: t,
        name: sampleStocks.find((s) => s.ticker === t)?.name || t,
        assetType: "stock",
        inTazkiyah30: false,
        hasResult: false,
        status: null,
      }
  );
  const attention = items.filter((s) => s.hasFinalResult && s.status === "nicht_konform");
  return (
    <div className="font-body text-left">
      <header className="flex page items-center gap-3 py-6 text-sm text-[var(--muted)]">
        <button type="button" onClick={onBack} className="-my-3 inline-flex min-h-[44px] items-center hover:text-[var(--text)]">Tazkiyah</button>
        <span>/</span>
        <span className="text-[var(--text)]">Watchlist</span>
      </header>
      <main className="page pb-24">
        <h1 className="font-display text-[34px] text-[var(--heading)]">Deine Watchlist</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {items.length === 0
            ? "Noch keine Aktien gemerkt."
            : t30(
                "Einen Halal-Status gibt es nur für Titel aus den Tazkiyah 30. Ändert er sich, steht es hier.",
                "Deine gemerkten Aktien mit Kurs, Terminen und Berichten. Tazkiyah gibt keine Sharia-Einschätzung zu einzelnen Aktien ab."
              )}
        </p>

        {FEATURE_TAZKIYAH30 && !list.loading && attention.length > 0 && (
          <p className="mt-4 border border-[var(--border)] px-4 py-3 text-sm text-[var(--text-soft)]">
            {attention.length} {attention.length === 1 ? "Titel aus den Tazkiyah 30 ist" : "Titel aus den Tazkiyah 30 sind"} nicht konform.
          </p>
        )}

        <div className="mt-6 grid gap-3">
          {items.map((r) => (
            <ScreeningRow
              key={r.ticker}
              row={r}
              actions={
                <button type="button" onClick={() => onToggleWatchlist(r.ticker)} className="inline-flex min-h-[44px] items-center px-2 text-[var(--red-soft)] hover:underline">
                  Entfernen
                </button>
              }
            />
          ))}
        </div>
      </main>
    </div>
  );
}

/* ---------- Akademie (Einstieg, Broker-Vergleich, Glossar, Methodik) ---------- */

const topFragen = [
  {
    q: t30("Sind alle Technologie-Aktien automatisch konform?", "Erfüllen alle Technologie-Aktien automatisch die Kriterien?"),
    a: "Nein. Auch bei Tech-Unternehmen wird jede Aktie einzeln geprüft, unabhängig von der Branche. Neben der Tätigkeit zählen Kennzahlen wie die zinstragenden Schulden und das zinstragende Geld im Verhältnis zur Marktkapitalisierung. Ein Unternehmen mit unproblematischer Branche kann daran scheitern, zum Beispiel weil es stark fremdfinanziert ist.",
  },
  {
    q: "Warum sind ETFs schwieriger zu screenen als Einzelaktien?",
    a: "Ein ETF hält oft hunderte Einzeltitel, deren Zusammensetzung sich laufend ändert. Für eine saubere Prüfung müsste theoretisch jede enthaltene Position einzeln gescreent werden. Speziell dafür gibt es sogenannte Islamic ETFs, bei denen das Screening bereits im Fondsmanagement eingebaut ist.",
  },
  {
    q: t30("Was passiert, wenn eine bisher konforme Aktie plötzlich nicht mehr konform ist?", "Was passiert, wenn eine Aktie die Kriterien plötzlich nicht mehr erfüllt?"),
    a: t30(
      "Unternehmen verändern sich — neue Schulden, ein neues Geschäftsfeld, eine Übernahme. Screening ist deshalb kein einmaliger Check, sondern sollte regelmäßig wiederholt werden. Die Watchlist-Funktion ist genau dafür gedacht: Statusänderungen sichtbar zu machen, statt sie zu verpassen.",
      "Unternehmen verändern sich — neue Schulden, ein neues Geschäftsfeld, eine Übernahme. Eine Prüfung ist deshalb kein einmaliger Check, sondern sollte mit jedem neuen Abschluss wiederholt werden."
    ),
  },
  {
    q: "Muss ich bei jeder Dividende Zakat UND Purification zahlen?",
    a: "Das sind zwei getrennte Verpflichtungen. Purification bereinigt den unzulässigen Anteil einer ansonsten erlaubten Dividende (meist unter 5%). Zakat ist die jährliche Pflichtabgabe auf das Gesamtvermögen oberhalb eines Schwellenwerts (Nisab) — unabhängig davon, ob bereits purifiziert wurde.",
  },
  {
    q: "Sind Wachstumsaktien ohne Dividende automatisch unproblematischer?",
    a: "Nicht zwangsläufig. Die Screening-Kriterien (Branche, Verschuldung, Zinserträge) gelten unabhängig davon, ob überhaupt eine Dividende gezahlt wird. Eine dividendenlose Aktie kann trotzdem hoch verschuldet oder in einer ausgeschlossenen Branche tätig sein.",
  },
  {
    q: "Können klassische Anleihen (Bonds) halal sein?",
    a: "Klassische, zinstragende Anleihen gelten als Riba-basiert und damit nicht " + t30("konform", "zulässig") + ". Die " + t30("islamkonforme", "islamische") + " Alternative sind Sukuk — strukturiert über tatsächliche Vermögenswerte oder Beteiligungen statt über einen garantierten Zins.",
  },
  {
    q: "Sind Kryptowährungen halal?",
    a: "Hier gibt es unter Gelehrten keine einheitliche Position: Manche sehen Kryptowährungen grundsätzlich als zulässiges digitales Vermögen, andere äußern Bedenken wegen hoher Unsicherheit (Gharar) oder rein spekulativer Nutzung. Tazkiyah screent aktuell bewusst keine Kryptowerte — auch weil die Meinungen hier deutlich weiter auseinandergehen als bei Aktien.",
  },
  {
    q: "Warum schließen manche Screening-Standards mehr Branchen aus als andere?",
    a: "Es gibt nicht den einen globalen Standard — AAOIFI, der Dow Jones Islamic Market Index und andere Gremien setzen leicht unterschiedliche Grenzwerte und Ausschlusslisten. Tazkiyah orientiert sich an AAOIFI und macht die Kriterien transparent, damit du sie selbst nachvollziehen kannst.",
  },
  {
    q: "Ist Leerverkauf (Short Selling) mit islamischen Prinzipien vereinbar?",
    a: "Klassischer Leerverkauf gilt bei den meisten Gelehrten als problematisch, da ein Vermögenswert verkauft wird, den man (noch) nicht besitzt — das berührt Prinzipien wie Gharar. Es gibt strukturell anders aufgebaute Alternativen, die diskutiert werden, klassisches Short Selling gilt aber überwiegend als nicht zulässig.",
  },
];


const einstiegsSteps = [
  { title: "1. Grundbegriffe verstehen", text: "Aktie, ETF, Dividende, Sparplan — bevor es um Halal-Kriterien geht, hilft ein Blick ins Glossar weiter unten. Niemand muss alles auf einmal verstehen." },
  { title: "2. Broker auswählen", text: "Ein Depot ist Voraussetzung fürs Investieren. Tazkiyah empfiehlt keinen bestimmten Anbieter — der Vergleich unten zeigt nur Kriterien, keine Wertung. Achte besonders auf " + t30("schariakonforme Kontoführung", "eine Kontoführung ohne Zinsen") + ", falls dir das wichtig ist." },
  t30(
    { title: "3. Screening verstehen", text: "Für die Tazkiyah 30 steht der Status mit Begründung auf der Detailseite jeder Aktie. Bei „Nicht konform“ steht dort, welche Prüfung nicht bestanden ist. Zu jeder Regel führt die Quellenangabe auf eine eigene Erklärseite." },
    { title: "3. Prüfen verstehen", text: "Die Methodik erklärt die Kriterien nach AAOIFI Schritt für Schritt; zu jeder Regel führt die Quellenangabe auf eine eigene Erklärseite. Eine Sharia-Einschätzung zu einzelnen Aktien gibt Tazkiyah nicht ab." }
  ),
  { title: "4. Klein anfangen", text: "Ein Sparplan mit kleinen, regelmäßigen Beträgen ist oft sinnvoller als eine einzelne große Investition — gerade am Anfang, wenn Marktschwankungen noch ungewohnt sind." },
  t30(
    { title: "5. Portfolio im Blick behalten", text: "Nutze die Watchlist, um deine Titel im Blick zu behalten, und prüfe ihren Status regelmäßig. Unternehmen können sich verändern, deshalb wird der Status mit neuen Quartals- und Jahresabschlüssen neu berechnet." },
    { title: "5. Portfolio im Blick behalten", text: "Nutze die Watchlist, um deine Titel im Blick zu behalten. Unternehmen können sich verändern; mit jedem neuen Quartals- und Jahresabschluss lohnt sich ein neuer Blick." }
  ),
  { title: "6. Dividenden bereinigen", text: "Sobald du Dividenden erhältst, hilf dir der Reinheits-Rechner dabei, den Spendenanteil zu schätzen — ein fester Bestandteil vieler Muslim-Investment-Routinen." },
];

const brokerCompare = [
  { name: "Broker A", sparplan: true, teilaktien: true, shariaKonto: false, kosten: "niedrig" },
  { name: "Broker B", sparplan: true, teilaktien: false, shariaKonto: true, kosten: "mittel" },
  { name: "Broker C", sparplan: false, teilaktien: true, shariaKonto: false, kosten: "niedrig" },
];

const literaturItems = [
  { title: "The Art of Islamic Banking and Finance", author: "Yahia Abdul-Rahman", note: "Praxisnaher Einstieg in die Prinzipien hinter zinsfreiem Wirtschaften." },
  { title: "Islamic Finance: Principles and Practice", author: "Hans Visser", note: "Akademischer, aber verständlicher Überblick über Instrumente und Regelwerke wie AAOIFI." },
  { title: "Understanding Islamic Finance", author: "Muhammad Ayub", note: "Umfangreiches Nachschlagewerk, eher für alle, die tiefer einsteigen wollen." },
];

const vertiefenItems = [
  {
    title: "Islamischer Kontext",
    text: "Riba (Zins) gilt als ausbeuterisch, weil er einen garantierten Gewinn ohne unternehmerisches Risiko verspricht. Gharar (übermäßige Unsicherheit) betrifft Geschäfte mit unklaren Bedingungen — beides zusammen erklärt, warum klassische Banken, Versicherer und stark verschuldete Firmen ausgeschlossen werden, nicht nur einzelne Kennzahl-Grenzwerte.",
  },
  {
    title: "Risiken & Chancen",
    text: t30(
      "Konforme Aktien sind nicht automatisch risikoärmer: Die Ausschlusskriterien führen oft zu einer Konzentration auf bestimmte Sektoren (z. B. Technologie, Gesundheit), was Klumpenrisiken erzeugen kann. Gleichzeitig kann der niedrigere Verschuldungsgrad vieler konformer Unternehmen in Krisenzeiten für mehr finanzielle Stabilität sorgen. Beides gehört zur ehrlichen Einordnung.",
      "Aktien, die die Kriterien erfüllen, sind nicht automatisch risikoärmer: Die Ausschlusskriterien führen oft zu einer Konzentration auf bestimmte Sektoren (z. B. Technologie, Gesundheit), was Klumpenrisiken erzeugen kann. Gleichzeitig kann der niedrigere Verschuldungsgrad dieser Unternehmen in Krisenzeiten für mehr finanzielle Stabilität sorgen. Beides gehört zur ehrlichen Einordnung."
    ),
  },
];

// „Broker-Vergleich“ ist seit 18.10.2026 ausgeblendet (Platzhalter „Broker A/B/C“); der Code bleibt.
const AKADEMIE_TABS = ["Einstieg", "Broker-Vergleich", "Glossar", "Methodik", "Vertiefen"].filter((t) => t !== "Broker-Vergleich");


// Akademie (#/lernen): oben der Lernpfad (AkademieOverview, seit 18.10.2026 drei Stufen, 25 Lektionen), darunter
// die bisherigen Inhalte als „Weitere Fragen“, am Ende „Frage nicht gefunden?“.
// focus: { stufe, glossar } aus #/lernen?stufe=n bzw. #/lernen?glossar=Begriff („Im Glossar ansehen“).
function AkademiePage({ onBack, focus = {} }) {
  const [tab, setTab] = useState("Einstieg");
  const [open, setOpen] = useState(0);

  // „Im Glossar ansehen“: Reiter Glossar öffnen und zum Begriff springen
  useEffect(() => {
    if (!focus.glossar) return;
    setTab("Glossar");
    const entry = glossarAZ.find((g) => g.term.toLowerCase() === focus.glossar.toLowerCase());
    if (!entry) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(glossarId(entry.term));
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    });
  }, [focus.glossar]);

  return (
    <div className="font-body">
      <header className="flex page items-center gap-3 py-6 text-sm text-[var(--muted)]">
        <button type="button" onClick={onBack} className="-my-3 inline-flex min-h-[44px] items-center hover:text-[var(--text)]">Tazkiyah</button>
        <span>/</span>
        <span className="text-[var(--text)]">Akademie</span>
      </header>
      <main className="page pb-24">
        <AkademieOverview focusStufe={focus.stufe || null} />

        <h2 className="font-display mt-16 text-[40px] text-[var(--heading)]">Weitere Fragen</h2>
        <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
          Grundlagen, Vergleiche und Erklärungen — unabhängig davon, wo du dein Depot führst.
        </p>

        <div className="mt-6 flex flex-wrap gap-x-2 border-b border-[var(--border)]">
          {AKADEMIE_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={
                "-mb-px min-h-[44px] border-b-2 px-1 text-sm " +
                (tab === t ? "border-[var(--gold)] text-[var(--text)]" : "border-transparent text-[var(--muted)] hover:text-[var(--text)]")
              }
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "Einstieg" && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {einstiegsSteps.map((s) => (
              <div key={s.title} className="border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-sm text-[var(--text)]">{s.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{s.text}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "Broker-Vergleich" && (
          <div className="mt-6 overflow-x-auto border border-[var(--border)] bg-[var(--surface)]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-sm text-[var(--muted)] font-medium">
                  <th className="px-5 py-3">Broker</th>
                  <th className="px-5 py-3">Sparplanfähig</th>
                  <th className="px-5 py-3">Teilaktien</th>
                  <th className="px-5 py-3">{t30("Schariakonforme Kontoführung", "Kontoführung ohne Zinsen")}</th>
                  <th className="px-5 py-3">Kosten</th>
                </tr>
              </thead>
              <tbody>
                {brokerCompare.map((b) => (
                  <tr key={b.name} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-5 py-3 text-[var(--text)]">{b.name}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{b.sparplan ? "Ja" : "Nein"}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{b.teilaktien ? "Ja" : "Nein"}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{b.shariaKonto ? "Ja (swap-free)" : "Nicht bekannt"}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{b.kosten}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-[var(--border)] px-5 py-3 text-sm text-[var(--faint)]">
              Neutraler Vergleich — Tazkiyah erhält keine Provision und empfiehlt keinen Anbieter. „Swap-free" bedeutet: keine Zinsgutschrift/-belastung bei über Nacht gehaltenen Positionen.
            </p>
          </div>
        )}

        {tab === "Glossar" && (
          <div className="mt-6 space-y-10">
            <div>
              <p className="mb-3 text-sm text-[var(--muted)] font-medium">Häufige Fragen</p>
              <div className="divide-y divide-[var(--border)] border border-[var(--gold)]/30 bg-[var(--surface)]">
                {topFragen.map((item, i) => (
                  <div key={i}>
                    <button
                      onClick={() => setOpen(open === i ? -1 : i)}
                      className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left text-sm text-[var(--text)]"
                    >
                      <span>{item.q}</span>
                      <span className="flex-shrink-0 text-[var(--gold-soft)]">{open === i ? "−" : "+"}</span>
                    </button>
                    {open === i && <p className="px-5 pb-4 text-sm leading-relaxed text-[var(--muted)]">{item.a}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm text-[var(--muted)] font-medium">A–Z Glossar</p>
              <div className="border border-[var(--border)] bg-[var(--surface)] p-1">
                {Object.entries(
                  glossarAZ.reduce((groups, item) => {
                    const letter = item.term[0].toUpperCase();
                    (groups[letter] = groups[letter] || []).push(item);
                    return groups;
                  }, {})
                ).map(([letter, items]) => (
                  <div key={letter} className="border-b border-[var(--border)] px-4 py-4 last:border-0">
                    <p className="font-display mb-2 text-[26px] font-semibold leading-none text-[var(--gold-soft)]">{letter}</p>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.term} id={glossarId(item.term)} tabIndex={-1} className="scroll-mt-24">
                          <p className="text-sm text-[var(--text)]">{item.term}</p>
                          <p className="mt-0.5 text-sm leading-relaxed text-[var(--muted)]">{item.def}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "Methodik" && (
          <div className="mt-6 border border-[var(--border)] bg-[var(--surface)] p-6">
            <p className="text-sm leading-relaxed text-[var(--text-soft)]">
              Das Screening folgt den AAOIFI Shari'ah Standards Nr. 21, 27 und 35. Jede Aktie durchläuft vier Stufen:
              Tätigkeit (ist das Hauptgeschäft erlaubt, und was sagt die Satzung zum Zweck?), Kennzahlen (zinstragende
              Schulden, zinstragende Einlagen und verbotene Einnahmen im Verhältnis zur Marktkapitalisierung bzw. zu den
              Einnahmen), Vermögen (Anteil realer Vermögenswerte) und Aktie und Produkt (Aktiengattung und ausgeschlossene
              Produkte).{" "}
              {t30(
                "Besteht eine Aktie alle Prüfungen, ist sie konform. Fällt eine durch, ist sie nicht konform. Steht noch eine Prüfung aus, ist sie nicht geprüft.",
                "Eine Aktie erfüllt die Kriterien nur, wenn sie alle Prüfungen besteht; fehlt eine Angabe, bleibt die Prüfung offen. Eine Sharia-Einschätzung zu einzelnen Aktien gibt Tazkiyah nicht ab."
              )}{" "}
              Zu jeder Prüfung nennen wir die Fundstelle im Standard und erklären sie auf einer eigenen Seite.{" "}
              <a href={routes.methodik()} className="text-[var(--primary)] underline underline-offset-2">
                Alle Regeln im Überblick
              </a>
            </p>
            <p className="mt-3 text-sm text-[var(--faint)]">{t30("Automatisch berechnet · Keine Anlageberatung", "Keine Anlageberatung")}</p>
          </div>
        )}

        {tab === "Vertiefen" && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-3 sm:grid-cols-2">
              {vertiefenItems.map((v) => (
                <div key={v.title} className="border border-[var(--border)] bg-[var(--surface)] p-5">
                  <p className="text-sm text-[var(--text)]">{v.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{v.text}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="mb-3 text-sm text-[var(--muted)] font-medium">Literaturempfehlungen</p>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
                {literaturItems.map((b) => (
                  <div key={b.title} className="px-5 py-4">
                    <p className="text-sm text-[var(--text)]">{b.title}</p>
                    <p className="text-sm text-[var(--muted)]">{b.author}</p>
                    <p className="mt-1 text-sm text-[var(--faint)]">{b.note}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-sm text-[var(--faint)]">
                Auswahl ohne Kooperation oder Provision — dient nur der Orientierung.
              </p>
            </div>
          </div>
        )}

        <AskQuestionBox />
      </main>
    </div>
  );
}

function SectorsPage({ onBack }) {
  const list = useScreeningList();
  // Nur die Tazkiyah 30 mit Endergebnis (andere Titel haben öffentlich keinen Status)
  const checked = list.rows.filter((r) => r.hasFinalResult);
  const bySector = SECTORS.map((sector) => {
    const items = checked.filter((r) => r.sector === sector);
    const konform = items.filter((r) => r.status === "konform").length;
    return { sector, total: items.length, konform };
  }).filter((b) => b.total > 0);
  return (
    <div className="font-body">
      <header className="flex page items-center gap-3 py-6 text-sm text-[var(--muted)]">
        <button type="button" onClick={onBack} className="-my-3 inline-flex min-h-[44px] items-center hover:text-[var(--text)]">Tazkiyah</button>
        <span>/</span>
        <span className="text-[var(--text)]">Sektoren</span>
      </header>
      <main className="page pb-24">
        <h1 className="font-display text-[34px] text-[var(--heading)]">Sektor-Übersicht</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Wie viele geprüfte Titel der Tazkiyah 30 je Branche konform sind.</p>
        <div className="mt-6 grid gap-3">
          {bySector.map((b) => (
            <div key={b.sector} className="border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-[var(--text)]">{b.sector}</span>
                <span className="text-[var(--muted)]">{list.loading ? "…" : `${b.konform} von ${b.total} konform`}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden bg-[var(--track)]">
                <div className="h-full bg-[var(--emerald)]" style={{ width: `${b.total ? (b.konform / b.total) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/* ---------- Root ---------- */

// Titel im Browser-Tab je Seite (Web-Richtlinie: Orientierung auf jeder Seite, auch für Screenreader und Suchmaschinen)
const SITE_NAME = "Tazkiyah";
const PAGE_TITLES = {
  home: "Tazkiyah – Investieren verstehen, mit islamischen Werten",
  tazkiyah30: "Die Tazkiyah 30",
  aktien: "Aktiensuche",
  criterion: "Prüfkriterium",
  methodik: "Methodik",
  methodik2: "Methodik (vereinfacht)",
  faq: "Akademie",
  reports: "Wochenbericht",
  blog: "Blog",
  redaktion: "Redaktion",
  redaktionVorschau: "Vorschau",
  kontakt: "Kontakt",
  ueber: "Über Tazkiyah",
  newsletter: "Wochenbericht per Mail",
  watchlist: "Watchlist",
  calendar: "Kalender",
  portfolio: "Portfolio",
  sectors: "Branchen",
  profile: "Profil",
  security: "Sicherheit",
  settings: "Einstellungen",
  privacy: "Datenschutz",
  notFound: "Seite nicht gefunden",
};
function pageTitle(page, { ticker, lessonSlug } = {}) {
  if (page === "home") return PAGE_TITLES.home;
  if (page === "detail" && ticker) return `${ticker} · Aktie · ${SITE_NAME}`;
  if (page === "lesson" && lessonSlug) {
    const l = lessonBySlug(lessonSlug);
    if (l) return `${l.nr} ${l.title} · Akademie · ${SITE_NAME}`;
  }
  return PAGE_TITLES[page] ? `${PAGE_TITLES[page]} · ${SITE_NAME}` : SITE_NAME;
}

// Seitenleiste eingeklappt? Nur eine Bequemlichkeit je Browser; ohne Speicher (privates Fenster) ausgeklappt.
const SIDEBAR_STORAGE_KEY = "tazkiyah-seitenleiste-eingeklappt";
function readSidebarCollapsed() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}
function writeSidebarCollapsed(collapsed) {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "1" : "0");
  } catch {
    // Speicher nicht verfügbar: Zustand gilt nur bis zum Neuladen
  }
}

const FOOTER_LINK =
  "-my-3 inline-flex min-h-[44px] items-center text-[var(--footer-link)] underline decoration-[var(--footer-link)]/50 underline-offset-2 hover:decoration-[var(--footer-link)]";

// Seiten, die über ihre Adresse geöffnet werden (siehe src/lib/route.js)
const ROUTED_PAGES = ["calendar", "watchlist", "portfolio", "profile", "security", "settings", "privacy", "tazkiyah30", "aktien", "detail", "criterion", "methodik", "methodik2", "faq", "lesson", "kontakt", "ueber", "reports", "blog", "blogpost", "redaktion", "redaktionVorschau", "newsletter", "notFound"];

export default function TazkiyahPrototype() {
  const [page, setPage] = useState("home"); // home | tazkiyah30 | aktien | detail | criterion | methodik | portfolio | watchlist | reports | faq | sectors | …
  const [selectedTicker, setSelectedTicker] = useState(null);
  const [aktienQuery, setAktienQuery] = useState(null);
  const [akademieFocus, setAkademieFocus] = useState({});
  const [lessonSlug, setLessonSlug] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(readSidebarCollapsed);
  const toggleSidebar = () =>
    setSidebarCollapsed((v) => {
      writeSidebarCollapsed(!v);
      return !v;
    });
  const [criterionId, setCriterionId] = useState(null);
  const [reportSlugState, setReportSlugState] = useState(null);
  const [redaktionId, setRedaktionId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [blogSlug, setBlogSlug] = useState(null);
  const [contactPrefill, setContactPrefill] = useState({ topic: null, ticker: null });
  const [newsletterRoute, setNewsletterRoute] = useState({ mode: "bestaetigen", token: null });
  const [session, setSession] = useState(null);
  const [showAuth, setShowAuth] = useState(false); // false | "login" | "signup"
  const openAuth = (mode = "login") => setShowAuth(mode === "signup" ? "signup" : "login");
  const [showResetPassword, setShowResetPassword] = useState(false);

  // Session beim Start laden, plus auf Login/Logout reagieren.
  // PASSWORD_RECOVERY feuert automatisch, wenn ein Nutzer über den Link aus
  // der "Passwort vergessen"-E-Mail in der App landet — dann zeigen wir
  // sofort das Formular zum Setzen eines neuen Passworts.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      if (event === "PASSWORD_RECOVERY") setShowResetPassword(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id ?? null;

  // Admin-Konto? (zeigt „Redaktion“ im Kontomenü; der Zugriff selbst wird in der Datenbank geprüft)
  useEffect(() => {
    let cancelled = false;
    if (!userId) setIsAdmin(false);
    else fetchIsAdmin().then((ok) => !cancelled && setIsAdmin(ok));
    return () => {
      cancelled = true;
    };
  }, [userId]);
  const wl = useWatchlist(["NVDA"], { storageKey: "amanah-watchlist", userId });
  const [activeAnchor, setActiveAnchor] = useState(null);
  const [, setActiveFilter] = useState(null); // Filter für die Seite der Tazkiyah 30 (aus der früheren Kopfleiste)


  // Seiten mit eigener Adresse (src/lib/route.js); alle übrigen laufen weiter über den page-Zustand.
  const route = useRoute();
  const methodikAnchorRef = React.useRef(null);
  useEffect(() => {
    if (route.name === "stock") {
      setSelectedTicker(route.ticker);
      setPage("detail");
      setActiveAnchor(null);
    } else if (route.name === "criterion") {
      setCriterionId(route.id);
      setPage("criterion");
      setActiveAnchor(null);
    } else if (route.name === "tazkiyah30" && !FEATURE_TAZKIYAH30) {
      // Archiv (17.10.2026): /tazkiyah-30 und /screener führen auf die Aktiensuche (ersetzt den Verlaufseintrag)
      replaceRoute(routes.aktien());
    } else if (route.name === "tazkiyah30" || route.name === "aktien") {
      if (route.name === "aktien") setAktienQuery(route.query || null);
      setPage(route.name);
      setActiveAnchor(null);
    } else if (route.name === "lernen") {
      // Akademie mit Lernpfad (page "faq"), optional Sprung zu Stufe oder Glossar-Begriff
      setAkademieFocus({ stufe: route.stufe || null, glossar: route.glossar || null });
      setPage("faq");
      setActiveAnchor(null);
      if (!route.stufe && !route.glossar) window.scrollTo({ top: 0 });
    } else if (route.name === "lesson") {
      // Lektion; unbekannt oder nicht online (außer im Entwurfsmodus) → Übersicht
      if (!lessonBySlug(route.slug) || !isOpenable(route.slug)) {
        replaceRoute(routes.lernen());
        return;
      }
      setLessonSlug(route.slug);
      setPage("lesson");
      setActiveAnchor(null);
    } else if (route.name === "methodik2") {
      setPage("methodik2");
      setActiveAnchor(null);
    } else if (route.name === "wochenbericht") {
      // Berichte: Wochenbericht (page "reports"), optional eine Ausgabe
      setReportSlugState(route.slug);
      setPage("reports");
      setActiveAnchor(null);
    } else if (route.name === "redaktion") {
      // Redaktion (intern, nur Admin): Liste, „neu“ oder eine Ausgabe
      setRedaktionId(route.id);
      setPage("redaktion");
      setActiveAnchor(null);
    } else if (route.name === "redaktionVorschau") {
      setPage("redaktionVorschau");
    } else if (route.name === "blog" || route.name === "blogpost") {
      setBlogSlug(route.slug || null);
      setPage(route.name);
      setActiveAnchor(null);
    } else if (route.name === "ueber") {
      setPage("ueber");
      setActiveAnchor(null);
      window.scrollTo({ top: 0 });
    } else if (route.name === "kontakt") {
      setContactPrefill({ topic: route.topic || null, ticker: route.ticker || null });
      setPage("kontakt");
      setActiveAnchor(null);
      window.scrollTo({ top: 0 });
    } else if (route.name === "methodik") {
      setPage("methodik");
      setActiveAnchor(methodikAnchorRef.current);
      methodikAnchorRef.current = null;
    } else if (route.name === "newsletter") {
      setNewsletterRoute({ mode: route.mode, token: route.token });
      setPage("newsletter");
      setActiveAnchor(null);
    } else if (route.name === "page") {
      setPage(route.page);
      setActiveAnchor(null);
      window.scrollTo({ top: 0 });
    } else if (route.name === "notFound") {
      setPage("notFound");
      setActiveAnchor(null);
    } else {
      // "/": von einer Adress-Seite zurück zur Startseite; page-Seiten (Watchlist usw.) bleiben
      setPage((p) => (ROUTED_PAGES.includes(p) ? "home" : p));
    }
  }, [route]);

  // Titel im Browser-Tab, Beschreibung und Vorschau-Angaben (src/lib/seo.js).
  // Seiten ohne eigene Adresse (page-Zustand, Adresse "/") bekommen nur ihren Titel und kein canonical.
  // Beim ersten Laden steht ein fertiger Kopf aus dem Build in der Seite (scripts/prerender.mjs), z. B. der
  // echte Titel eines Wochenberichts: den behalten, solange man auf dieser Adresse bleibt.
  const builtHeadPathRef = React.useRef(undefined);
  if (builtHeadPathRef.current === undefined) {
    let p = null;
    try {
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
      if (canonical && new URL(canonical).pathname === window.location.pathname) p = window.location.pathname;
    } catch {
      p = null;
    }
    builtHeadPathRef.current = p;
  }
  useEffect(() => {
    if (builtHeadPathRef.current && builtHeadPathRef.current === window.location.pathname) return;
    builtHeadPathRef.current = null;
    const own = route.name !== "home" || page === "home";
    applyHead(own ? headFor(route, { page, ticker: selectedTicker }) : { title: pageTitle(page, { ticker: selectedTicker, lessonSlug }), noindex: true });
  }, [route, page, selectedTicker, lessonSlug]);

  // Nach einem Seitenwechsel den Fokus an den Inhalt geben (Tastatur, Screenreader).
  // Nur wenn vorher etwas außerhalb des Inhalts den Fokus hatte (z. B. ein Punkt der Seitenleiste):
  // nicht beim ersten Laden (Fokus auf body) und nicht, wenn die neue Seite den Fokus schon selbst gesetzt hat.
  const contentKey = [page, selectedTicker, lessonSlug, blogSlug, reportSlugState, criterionId].join("|");
  useEffect(() => {
    const active = document.activeElement;
    const inhalt = document.getElementById("inhalt");
    if (!inhalt || !active || active === document.body || inhalt.contains(active)) return;
    inhalt.focus({ preventScroll: true });
  }, [contentKey]);

  // Klick in der Navigation: zur Seite navigieren, optional zu einem Abschnitt scrollen
  // und/oder einen Status-/Sektor-Filter im Screener vorbelegen
  function goTo(targetPage, anchor, filter) {
    if (targetPage === "methodik") {
      if (page === "methodik") setActiveAnchor(anchor || null);
      else methodikAnchorRef.current = anchor || null;
      navigate(routes.methodik());
    } else if (targetPage === "redaktion") {
      navigate(routes.redaktion());
    } else if (targetPage === "kontakt") {
      navigate(routes.kontakt());
      if (page === "kontakt") window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (targetPage === "reports" || targetPage === "blog") {
      navigate(targetPage === "reports" ? routes.wochenbericht() : routes.blog());
      if (page === targetPage) window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (targetPage === "faq" || targetPage === "methodik2") {
      navigate(targetPage === "faq" ? routes.lernen() : routes.methodik2());
      if (page === targetPage) window.scrollTo({ top: 0, behavior: "smooth" });
      setPage(targetPage);
      setActiveAnchor(null);
    } else if (targetPage === "tazkiyah30" && !FEATURE_TAZKIYAH30) {
      goTo("aktien");
      return;
    } else if (targetPage === "home" || targetPage === "tazkiyah30" || targetPage === "aktien") {
      navigate(targetPage === "home" ? routes.home() : targetPage === "aktien" ? routes.aktien() : routes.tazkiyah30());
      if (page === targetPage) window.scrollTo({ top: 0, behavior: "smooth" });
      setPage(targetPage);
      setActiveAnchor(null);
    } else if (routes.page(targetPage)) {
      // Seite mit fester Adresse (Kalender, Watchlist, Kontoseiten)
      navigate(routes.page(targetPage));
      if (page === targetPage) window.scrollTo({ top: 0, behavior: "smooth" });
      setPage(targetPage);
      setActiveAnchor(anchor || null);
    } else {
      // Seite ohne eigene Adresse: Adresse auf "/" setzen, damit "Zurück" zur vorigen Adresse führt
      pushSilently(routes.home());
      setPage(targetPage);
      setActiveAnchor(anchor || null);
    }
    if (filter) {
      setActiveFilter(filter.type === "all" ? null : filter);
    }
  }

  return (
    <div className="app-root min-h-screen w-full bg-[var(--bg)] text-[var(--text)] antialiased">
      <style>{`
        /* Tazkiyah Design B2 „Das Muster, hell“ (16.10.2026) — einziges Theme, kein Dark Mode.
           Grundfarben laut Vorgabe; mit * markierte Werte sind abgeleitet (Flächen für Status, Hover). */
        :root {
          color-scheme: light;
          /* Vorgabe B2 */
          --paper: #F6F1E4;          /* Papier */
          --surface: #FBF8F0;        /* Fläche */
          --green-deep: #14352A;     /* Dunkelgrün: Knöpfe, Bänder, Fußzeile, Überschriften */
          --primary: #1F5A43;        /* Link-Grün */
          --gold-line: #C9A45C;      /* Gold-Linie (Muster, Rahmen) */
          --gold: #B08A3E;           /* Gold (Linien, Fries; nicht als Textfarbe, nur 2,8 : 1) */
          --gold-soft: #7A5B1F;      /* Gold-Text */
          --gold-light: #E7CF95;     /* Hellgold auf Grün */
          --text: #1A2621;
          --text-soft: #3B4842;      /* Text gedämpft */
          --muted: #56625C;          /* grau */
          --border: #D9CDB0;         /* Linien */
          --control-border: #B9AC8C; /* Eingabe-Rand */
          --red-soft: #8E2F22;       /* Rot (nicht konform) */

          /* Abgeleitet bzw. bisherige Namen, auf B2 umgestellt */
          --bg: var(--paper);
          --bg-deep: #EFE7D3;        /* * abgesetzte Flächen, Hover */
          --track: #EFE7D3;          /* * */
          --heading: var(--green-deep);
          --faint: var(--muted);
          --line: var(--border);
          --header-border: var(--border);
          --field: var(--surface);
          --emerald: var(--primary);
          --emerald-soft: var(--primary);
          --red: var(--red-soft);
          --amber: var(--gold);
          --amber-soft: var(--gold-soft);
          --primary-hover: #123828;
          --on-primary: var(--paper);
          --on-green: var(--paper);
          --on-green-soft: #DCE5DF;  /* Text auf Grün, gedämpft (10,4 : 1) */
          --green-darker: #0F2A21;   /* Kasten „Dein Konto“ in der Seitenleiste */
          --on-green-placeholder: #BFCCC4; /* Platzhalter im Suchfeld der Seitenleiste (ca. 6,4 : 1) */
          --gold-light-55: rgba(231, 207, 149, 0.55); /* Rand Suchfeld, Knöpfe auf Grün */
          --gold-light-35: rgba(231, 207, 149, 0.35); /* Trennlinien auf Grün */
          --paper-8: rgba(246, 241, 228, 0.08);       /* Suchfläche auf Grün */
          --paper-7: rgba(246, 241, 228, 0.07);       /* Hover auf Grün */
          --footer: var(--green-deep);
          --footer-text: #DCE5DF;
          --footer-link: var(--gold-light);
          --ok-bg: #E5ECE3;   --ok-text: var(--primary);                                   /* * */
          --bad-bg: #F3E2DC;  --bad-text: var(--red-soft); --bad-border: #DDB7AC; --bad-strong: #6E2419; /* * */
          --none-bg: #ECE5D3; --none-text: var(--text-soft); --none-strong: var(--text);  /* * */
          --on-primary-soft: #F2F5F1; --on-primary-muted: #C9D9CF;
          --tile: #E5ECE3;    --tile-gold: #F1E7CF;   /* * */
          --note-bg: var(--surface); --note-border: var(--gold-line);
          --logo-dot: var(--gold-light);
          --gap-bg: #F3E3B5; --gap-text: #5C4413; /* Lücken [eckige Klammern] auf der Prüfseite (Vorlage) */
          /* Kalender (CalendarPage.jsx, AddToCalendar.jsx) */
          --card: #FFFFFF;           /* weiße Karten und Knöpfe */
          --cal-line: #E0D6BF;       /* Rahmen der Tageskarten */
          --cal-line-soft: #EFE8D6;  /* Trennlinien im Menü */
          --cal-line-row: #F0E9D8;   /* Trennlinien zwischen Terminen */
          --cal-line-month: #E6DCC4; /* Rahmen der Tage im Monat */
          --cal-head: #F1EADB; --cal-head-weekend: #EFE9DC; /* Datumsfelder */
          --cal-selected: #FBF3DE;   /* gewählter Tag, Merker */
          --gold-line-50: rgba(201, 164, 92, 0.5);
          --shadow-green: rgba(20, 53, 42, 0.45); /* Schatten des Kalender-Menüs */
          --cal-zahlen: var(--primary);    --cal-zahlen-bg: #E9EFE7;
          --cal-hv: #8A6A2B;               --cal-hv-bg: #F4ECD9;
          --cal-wirtschaft: #2E4A66;       --cal-wirtschaft-bg: #E6EBF1;
          --cal-feiertag: var(--red-soft); --cal-feiertag-bg: #F5E7E2;
          --cal-islam: var(--gold);        --cal-islam-bg: #F6EED8;
          /* TradingView-Widgets. Werden beim Laden ausgelesen. */
          --tv-line: var(--primary);
          --tv-area-top: rgba(31, 90, 67, 0.16);
          --tv-area-bottom: rgba(31, 90, 67, 0.01);
          --tv-grid: rgba(26, 38, 33, 0.06);
          --tv-scale-text: var(--muted);
          --tv-text: var(--text);
          --tv-bg: var(--surface);
          --tv-up: var(--primary);
          --tv-down: var(--red-soft);
        }

        /* Inhaltsbreite: höchstens 1200 px, mittig, 32 px Innenabstand (Handy 20 px).
           In der Komponenten-Ebene, damit Utilities wie max-w-2xl (Formulare) sie übersteuern. */
        @layer components {
          .page { width: 100%; max-width: 1200px; margin-inline: auto; padding-inline: 32px; box-sizing: border-box; }
          @media (max-width: 640px) { .page { padding-inline: 20px; } }

          /* Grundbausteine B2: eckig, ohne Schatten, Ordnung über Linien und Rahmen */
          .btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 48px; padding: 14px 28px; border-radius: 0; background: var(--green-deep); color: var(--paper); border: 1px solid var(--green-deep); font-weight: 600; font-size: 17px; line-height: 1.2; }
          .btn-primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
          .btn-secondary { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 48px; padding: 14px 27px; border-radius: 0; background: transparent; color: var(--green-deep); border: 1px solid var(--green-deep); font-weight: 600; font-size: 17px; line-height: 1.2; }
          .btn-secondary:hover { background: var(--bg-deep); }
          .btn-gold-edge { border-bottom: 3px solid var(--gold-line); }
          .field { min-height: 50px; padding: 0 16px; border-radius: 0; background: var(--field); border: 1px solid var(--control-border); color: var(--text); font-size: 17px; font-family: 'Source Sans 3', system-ui, sans-serif; }
          .field:focus { border-color: var(--green-deep); }
          .field::placeholder { color: var(--muted); }
          /* Auswahlfeld: gleiche Form wie das Textfeld, eigener Pfeil statt des Browser-Knopfs */
          select.field {
            -webkit-appearance: none; appearance: none; cursor: pointer; padding-right: 44px;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9' fill='none'%3E%3Cpath d='M1 1.5l6 6 6-6' stroke='%237A5B1F' stroke-width='1.5'/%3E%3C/svg%3E");
            background-repeat: no-repeat; background-position: right 16px center;
          }
          select.field:hover { border-color: var(--green-deep); }
          .field-label { display: block; font-size: 15px; font-weight: 600; color: var(--text); }
          .chip { display: inline-flex; align-items: center; gap: .4rem; min-height: 44px; padding: 0 16px; border-radius: 0; background: transparent; border: 1px solid var(--control-border); color: var(--text); font-size: 15px; font-weight: 500; }
          .chip[aria-pressed="true"] { background: var(--green-deep); border-color: var(--green-deep); color: var(--paper); }
          .card { background: var(--surface); border: 1px solid var(--border); border-radius: 0; padding: 24px; }
          /* Manuskript-Rahmen: außen Gold, innen helle Linie */
          .manuscript { border: 1px solid var(--gold); padding: 6px; background: transparent; }
          .manuscript > .manuscript-inner { border: 1px solid var(--border); padding: 32px 30px; height: 100%; box-sizing: border-box; }
          @media (max-width: 640px) { .manuscript > .manuscript-inner { padding: 24px 18px; } }
          /* Kleine Zeile über Überschriften */
          .kicker { font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: var(--gold-soft); font-weight: 500; }
          .sr-only-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        }

        /* Sichtbarer Fokus für alles Klickbare */
        :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
        /* Auf grünen Flächen: Fokus in Hellgold */
        .on-green :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible { outline-color: var(--gold-light); }

        /* Kurzes Einblenden (Akademie: Abschluss, Quiz), nicht bei reduzierter Bewegung */
        .fade-in { animation: tz-fade .35s ease-out both; }
        @keyframes tz-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        .kalender-tag { animation: tz-fade .35s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .kalender-tag { animation: none; } }
        @media (prefers-reduced-motion: reduce) { .fade-in { animation: none; } }

        /* Sprunglink „Zum Inhalt springen“: erst bei Tastaturfokus sichtbar */
        .skip-link { position: absolute; left: 16px; top: -200px; z-index: 100; background: var(--green-deep); color: var(--paper); padding: 12px 20px; font-weight: 600; text-decoration: underline; }
        .skip-link:focus { top: 16px; outline: 2px solid var(--gold-light); outline-offset: 2px; }
        /* Inhaltsbereich bekommt nach Seitenwechsel den Fokus, ohne Rahmen */
        #inhalt:focus { outline: none; }

        /* Weniger Bewegung, wenn im System eingestellt (WCAG 2.3) */
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
        }

        .font-display { font-family: 'Cormorant Garamond', Georgia, serif; }
        .font-body { font-family: 'Source Sans 3', system-ui, sans-serif; }
        .app-root { font-family: 'Source Sans 3', system-ui, sans-serif; font-size: 17px; line-height: 1.6; }
      `}</style>

      {page !== "redaktionVorschau" && (
        <a
          href="#inhalt"
          className="skip-link"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("inhalt")?.focus();
          }}
        >
          Zum Inhalt springen
        </a>
      )}

      {page !== "redaktionVorschau" && (
      <SiteHeader
        page={page}
        isAdmin={isAdmin}
        watchCount={wl.watchlist.length}
        onGo={goTo}
        session={session}
        onOpenAuth={openAuth}
        onSignOut={() => supabase.auth.signOut()}
      />
      )}

      {showAuth && <AuthPanel initialMode={showAuth === "signup" ? "signup" : "login"} onClose={() => setShowAuth(false)} />}
      {showResetPassword && <ResetPasswordPanel onDone={() => setShowResetPassword(false)} />}

      {/* Seitenleiste links (ab 1024 px), daneben Inhalt und Fußzeile */}
      <div className="lg:flex">
        {page !== "redaktionVorschau" && (
          <SidebarDesktop
            page={page}
            onGo={goTo}
            session={session}
            isAdmin={isAdmin}
            watchCount={wl.watchlist.length}
            collapsed={sidebarCollapsed}
            onToggleCollapsed={toggleSidebar}
            onOpenAuth={openAuth}
            onSignOut={() => supabase.auth.signOut()}
          />
        )}
      <div className="min-w-0 flex-1">
        <div id="inhalt" tabIndex={-1}>
        {page === "home" && <StartPage onGo={goTo} />}
        {page === "tazkiyah30" && FEATURE_TAZKIYAH30 && <Tazkiyah30Page />}
        {page === "aktien" && <AktienPage initialQuery={aktienQuery} />}
        {page === "portfolio" && <PortfolioPage onBack={() => goTo("home")} anchor={activeAnchor} />}
        {page === "detail" && selectedTicker && (
          <StockDetailPage
            ticker={selectedTicker}
            onBack={() => goTo(FEATURE_TAZKIYAH30 ? "tazkiyah30" : "aktien")}
            watchlist={wl.watchlist}
            onToggleWatchlist={wl.toggle}
          />
        )}
        {page === "criterion" && criterionId && <CriterionPage id={criterionId} onBack={() => goTo("home")} />}
        {page === "watchlist" && (
          <WatchlistPage
            watchlist={wl.watchlist}
            onBack={() => goTo("home")}
            onToggleWatchlist={wl.toggle}
          />
        )}
        {page === "calendar" && <CalendarPage watchlist={wl.watchlist} />}
        {page === "reports" && <WochenberichtPage slug={reportSlugState} />}
        {page === "redaktion" && <RedaktionPage id={redaktionId} session={session} onOpenAuth={() => setShowAuth(true)} />}
        {page === "redaktionVorschau" && <RedaktionVorschau />}
        {page === "blog" && <BlogPage />}
        {page === "blogpost" && blogSlug && <BlogArticle slug={blogSlug} />}
        {page === "faq" && <AkademiePage onBack={() => goTo("home")} focus={akademieFocus} />}
        {page === "lesson" && lessonSlug && <LessonPage key={lessonSlug} slug={lessonSlug} />}
        {page === "methodik" && <MethodikPage onBack={() => goTo("home")} anchor={activeAnchor} />}
        {page === "methodik2" && <Methodik2Page />}
        {page === "sectors" && FEATURE_TAZKIYAH30 && <SectorsPage onBack={() => goTo("home")} />}
        {page === "profile" && <ProfilePage session={session} onGo={goTo} />}
        {page === "security" && <SecurityPage session={session} onGo={goTo} />}
        {page === "settings" && <SettingsPage session={session} onGo={goTo} />}
        {page === "privacy" && <PrivacyPage session={session} onGo={goTo} />}
        {page === "kontakt" && (
          <ContactPage
            onBack={() => goTo("home")}
            onOpenPrivacy={() => goTo("privacy")}
            prefillTopic={contactPrefill.topic}
            prefillTicker={contactPrefill.ticker}
          />
        )}
        {page === "newsletter" && <NewsletterPage key={newsletterRoute.mode + (newsletterRoute.token || "")} mode={newsletterRoute.mode} token={newsletterRoute.token} />}
        {page === "notFound" && <NotFoundPage />}
        {page === "ueber" && <UeberPage />}
        {page !== "redaktionVorschau" && <BackToTop />}
        </div>

        {/* Fußzeile über die volle Breite (nicht in der Handy-Vorschau der Redaktion) */}
        {page !== "redaktionVorschau" && (
        <>
        <Frieze className="mt-20" />
        <footer className="on-green bg-[var(--footer)] py-8 text-[var(--footer-text)]">
          <div className="page">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-[14px]">
              <span>Keine Anlageberatung, keine Fatwa.</span>
              <span>Impressum und Datenschutzerklärung folgen.</span>
            </div>
            <div className="mt-4 border-t border-[var(--footer-text)]/20 pt-4">
              <BasisLine variant="footer" />
            </div>
            <nav aria-label="Fußzeile" className="mt-3 flex flex-wrap gap-x-6 text-sm">
              <a href={routes.ueber()} className={FOOTER_LINK}>
                Über Tazkiyah
              </a>
              <a href={routes.methodik()} className={FOOTER_LINK}>
                Methodik
              </a>
              <button type="button" onClick={() => goTo("watchlist")} className={FOOTER_LINK}>
                Watchlist{wl.watchlist.length ? ` (${wl.watchlist.length})` : ""}
              </button>
              <a href={routes.kontakt()} className={FOOTER_LINK}>
                Kontakt
              </a>
            </nav>
          </div>
        </footer>
        </>
        )}
      </div>
      </div>

      <Toast toast={wl.toast} onDismiss={wl.dismissToast} />
    </div>
  );
}
