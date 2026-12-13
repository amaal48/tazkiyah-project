// src/components/UeberPage.jsx
//
// Über Tazkiyah (/ueber): Warum es die Seite gibt, wofür sie steht, was sie nicht tut, was der Name bedeutet.
// Text nach Diktat und Entwurf vom 13.12.2026 (Claude Doc „Über Tazkiyah – Entwurf“), Ich-Form ohne Persönliches.
// Zentrierte Lesespalte; am Ende Sure 2, Vers 275 (Übersetzung Max Henning, gemeinfrei).

import { routes } from "../lib/route.js";
import { Frieze, StarMark, StarRule } from "./ornaments.jsx";

const STEHT = [
  ["Verstehen statt Tipps", "Aktien, ETFs und Börse einfach erklärt, auf Deutsch."],
  ["Jeden Montag der Überblick", "Was an den Märkten passiert ist und warum, in wenigen Minuten gelesen."],
  ["Prüfmethoden erklärt", "Wie AAOIFI und andere Standards prüfen, damit du es selbst nachvollziehen kannst."],
  ["Immer mit Quellen", "Jede Aussage lässt sich nachprüfen."],
];

const NICHT = [
  "Kein eigenes Halal-Urteil und keine Fatwa. Dafür gibt es Gelehrte und viele Tools.",
  "Keine Anlageberatung, keine Kauf- oder Verkaufsempfehlungen.",
  "Keine Kredite und keine Zinsprodukte.",
];

const H2 = "font-display text-center text-[34px] leading-tight text-[var(--green-deep)] max-[640px]:text-[30px]";
const P = "mt-4 text-[18px] leading-[1.7] text-[var(--text-soft)]";

export default function UeberPage() {
  return (
    <main className="font-body pb-20">
      <section className="page pt-16 text-center max-[640px]:pt-10">
        <StarMark size={44} className="mx-auto" />
        <p className="kicker mt-5">Über Tazkiyah</p>
        <h1 className="font-display mx-auto mt-3 max-w-[18ch] text-[52px] leading-[1.05] text-[var(--green-deep)] max-[640px]:text-[40px]" style={{ fontWeight: 500 }}>
          Die Seite, die ich mir selbst gewünscht hätte
        </h1>
        <StarRule className="mx-auto mt-6" />
      </section>

      <div className="mx-auto mt-10 max-w-[640px] px-5 text-center">
        <section aria-labelledby="warum">
          <h2 id="warum" className={H2} style={{ margin: 0, fontWeight: 500 }}>Warum es Tazkiyah gibt</h2>
          <p className={P}>
            Alle reden übers Investieren: Altersvorsorge, Inflation, das Sparbuch, das kaum noch etwas bringt. Ich wollte, dass mein Geld mit der Zeit wächst. Und ich wollte verstehen, was an den Märkten passiert und warum.
          </p>
          <p className={P}>
            Mein Glaube ist der Islam. Fast alles, was ich gefunden habe, passte nicht dazu: Zinsen, Kredite, Baufinanzierung. Gute Kurse waren teuer. Und das wenige Islamkonforme war auf Englisch und für einen anderen Markt gemacht. Für Deutschland, mit seinen Brokern, Steuern und den ETFs, die man hier überhaupt kaufen kann, hilft das wenig.
          </p>
          <p className="font-display mt-6 text-[26px] italic leading-snug text-[var(--green-deep)]">
            Ich habe jahrelang nach einer Seite gesucht, in der ich mich wiederfinde. Tazkiyah ist diese Seite.
          </p>
        </section>

        <section aria-labelledby="wofuer" className="mt-16">
          <h2 id="wofuer" className={H2} style={{ margin: 0, fontWeight: 500 }}>Wofür Tazkiyah steht</h2>
          <ul className="mt-6 grid gap-4 text-left sm:grid-cols-2" style={{ listStyle: "none", padding: 0 }}>
            {STEHT.map(([titel, text]) => (
              <li key={titel} className="border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
                <p className="font-display text-[22px] font-semibold leading-tight text-[var(--green-deep)]">{titel}</p>
                <p className="mt-1.5 text-[16px] leading-relaxed text-[var(--text-soft)]">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="nicht" className="mt-16">
          <h2 id="nicht" className={H2} style={{ margin: 0, fontWeight: 500 }}>Was Tazkiyah nicht tut</h2>
          <ul className="mt-5 space-y-2.5 text-[18px] leading-relaxed text-[var(--text-soft)]" style={{ listStyle: "none", padding: 0 }}>
            {NICHT.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="name" className="mt-16">
          <h2 id="name" className={H2} style={{ margin: 0, fontWeight: 500 }}>Was „Tazkiyah“ bedeutet</h2>
          <p className={P}>
            Tazkiyah ist arabisch und heißt Läuterung oder Reinigung. Das Wort hat dieselbe Wurzel wie Zakat, und diese Wurzel steht für Reinheit und Wachstum. Genau darum geht es hier: Geld wachsen lassen, ohne die eigenen Werte aufzugeben.
          </p>
          <p className="mt-6 text-[16px] text-[var(--text-soft)]">
            Fragen, Wünsche oder einen Fehler gefunden?{" "}
            <a href={routes.kontakt()} className="font-semibold text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]">
              Schreib mir über das Kontaktformular.
            </a>
          </p>
        </section>
      </div>

      <figure className="mx-auto mt-20 max-w-[720px] px-5 text-center" style={{ margin: "80px auto 0" }}>
        <Frieze />
        <p lang="ar" dir="rtl" className="mt-8 text-[30px] leading-relaxed text-[var(--green-deep)]">
          وَأَحَلَّ ٱللَّهُ ٱلْبَيْعَ وَحَرَّمَ ٱلرِّبَوٰا۟
        </p>
        <blockquote className="font-display mt-3 text-[28px] italic leading-snug text-[var(--green-deep)]" style={{ margin: "12px 0 0" }}>
          „Und Allah hat das Verkaufen erlaubt, aber den Wucher verwehrt.“
        </blockquote>
        <figcaption className="mt-3 text-[14px] text-[var(--muted)]">Sure 2, Vers 275 · Übersetzung: Max Henning</figcaption>
      </figure>
    </main>
  );
}
