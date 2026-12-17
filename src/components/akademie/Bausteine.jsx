// src/components/akademie/Bausteine.jsx
//
// Kleine Rechner und Regler in Lektionen. In der Lektionsdatei steht an der Stelle:
//   :::baustein 1-1-2
//   :::
// Die Nummer (Lektion-Nummer) wählt unten das Bauteil. Alle Zahlen sind erfundene oder dokumentierte Beispiele,
// nichts wird gespeichert oder gesendet. Rechnungen stehen in src/lib/bausteine.js (getestet).

import { useId, useState } from "react";
import { fmtEuro, kaufkraft, sparplanReihe, puffer, finanzfilter, reinigung, VPI_START_JAHR, VPI } from "../../lib/bausteine.js";

const WRAP = "my-8 border border-[var(--border)] bg-[var(--surface,#FBF8F0)] px-6 py-5 max-[640px]:px-4";
const BTN = "min-h-[44px] cursor-pointer border px-4 py-2 text-left text-[16px] ";
const on = "border-[var(--green-deep)] bg-[var(--green-deep)] text-[var(--on-dark,#fff)]";
const off = "border-[var(--border)] bg-white text-[var(--text)] hover:border-[var(--green-deep)]";

function Box({ kicker, children }) {
  return (
    <aside className={WRAP} aria-label={kicker}>
      <p className="kicker font-body">{kicker}</p>
      <div className="mt-2 text-[17px] leading-[1.65]">{children}</div>
    </aside>
  );
}

function Range({ label, min, max, step, value, onChange, text }) {
  const id = useId();
  return (
    <div className="mt-3">
      <label htmlFor={id} className="font-body block font-semibold">
        {label}: <span className="font-normal">{text}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 h-11 w-full accent-[var(--green-deep)]" />
    </div>
  );
}

/** 1.1 Schätzfrage zum Umschlag */
function Schaetzen() {
  const [g, setG] = useState(null);
  const opts = ["rund 950 €", "rund 820 €", "rund 670 €"];
  return (
    <Box kicker="Schätz zuerst">
      <p>Saras Oma legt 2005 einen Umschlag mit 1.000 € in die Schublade. 2025 findet Sara ihn wieder. Es sind immer noch 1.000 €. Was kannst du dir mit dem Geld noch kaufen, gemessen an den Preisen von 2005?</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Deine Schätzung">
        {opts.map((o, i) => (
          <button key={o} type="button" aria-pressed={g === i} onClick={() => setG(i)} className={BTN + (g === i ? on : off)}>
            {o}
          </button>
        ))}
      </div>
      {g !== null && (
        <p role="status" className="mt-3">
          {g === 2 ? "Richtig. Es sind noch rund 669 €. Ein Drittel ist weg, obwohl niemand den Umschlag angefasst hat." : "Es ist weniger: rund 669 €. Die Zahl auf dem Schein bleibt gleich, deshalb merkt man den Verlust kaum."}
        </p>
      )}
    </Box>
  );
}

/** 1.1 Regler Jahr, 20 Felder Kaufkraft */
function Umschlag() {
  const [jahr, setJahr] = useState(VPI_START_JAHR);
  const power = kaufkraft(1000, jahr);
  return (
    <Box kicker="Im Umschlag">
      <Range label="Jahr" min={VPI_START_JAHR} max={VPI_START_JAHR + VPI.length - 1} step={1} value={jahr} onChange={setJahr} text={String(jahr)} />
      <p className="mt-2">
        1.000 € Kaufkraft <span className="font-semibold">{jahr}</span>: <span className="font-semibold">{fmtEuro(power)} €</span>
      </p>
      <div className="mt-2 grid grid-cols-10 gap-1" role="img" aria-label={`${fmtEuro(power)} Euro von 1.000 Euro Kaufkraft`}>
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} className="h-6 border border-[var(--border)] bg-white">
            <div className="h-full bg-[var(--gold-line)]" style={{ width: Math.round(100 * Math.max(0, Math.min(1, power / 50 - i))) + "%" }} />
          </div>
        ))}
      </div>
      <p className="text-[15px] text-[var(--muted)] mt-2">Jedes Feld steht für Einkäufe im Wert von 50 € zu Preisen von 2005.</p>
    </Box>
  );
}

const FAELLE = [
  { label: "Schlechteste 20 Jahre", r: 2.2, t: "Auch hier steht ein Plus. Aber bei rund 2 % Inflation pro Jahr wäre davon in Kaufkraft fast nichts übrig geblieben. 20 Jahre Geduld und kaum ein Vorteil: Auch das gehört zur Wahrheit." },
  { label: "Durchschnitt", r: 8.6, t: "Im Durchschnitt aller 20-Jahres-Zeiträume wäre aus dem Eingezahlten mehr als das Doppelte geworden. Der größte Teil des Zuwachses entsteht in den letzten Jahren." },
  { label: "Beste 20 Jahre", r: 15.4, t: "Das gab es, aber damit solltest du nicht planen. Wer dir nur diese Zahl zeigt, will dir meistens etwas verkaufen." },
];

/** 1.1 Sparplan 100 € im Monat, 20 Jahre, Zeiger */
function Sparplan() {
  const [k, setK] = useState(1);
  const [amt, setAmt] = useState(100);
  const [jahre, setJahre] = useState(20);
  const f = FAELLE[k];
  const serie = sparplanReihe(f.r);
  const SC = 150000;
  const px = (i) => 50 + (580 * i) / 240;
  const py = (v) => 270 - (250 * v) / SC;
  const pts = ["50 270"];
  for (let i = 6; i <= 240; i += 6) pts.push(px(i).toFixed(1) + " " + py(serie[i]).toFixed(1));
  const line = "M" + pts.join(" L");
  const mon = jahre * 12;
  const faktor = amt / 100;
  const wert = serie[mon] * faktor;
  const eingez = amt * mon;
  const r10 = (x) => fmtEuro(Math.round(x / 10) * 10);
  return (
    <Box kicker="Rechne selbst">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Fall">
        {FAELLE.map((c, i) => (
          <button key={c.label} type="button" aria-pressed={k === i} onClick={() => setK(i)} className={BTN + (k === i ? on : off)}>
            {c.label}
          </button>
        ))}
      </div>
      <Range label="Dein Betrag pro Monat" min={10} max={300} step={10} value={amt} onChange={setAmt} text={amt + " €"} />
      <Range label="Zeiger: nach" min={0} max={20} step={1} value={jahre} onChange={setJahre} text={jahre + " Jahren"} />
      <svg viewBox="0 0 660 300" style={{ overflow: "visible" }} className="mt-3 w-full" role="img" aria-label={`Wert eines Sparplans mit ${amt} Euro im Monat über 20 Jahre bei ${f.r} Prozent`}>
        <path d={line + " L630 270 Z"} fill="var(--gold-line)" opacity="0.25" />
        <path d={line} fill="none" stroke="var(--green-deep)" strokeWidth="2.5" />
        <path d={`M50 270 H630`} stroke="var(--border)" />
        {[50, 100, 150].map((k) => (
          <text key={k} x="46" y={py(k * 1000) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
            {fmtEuro(k * faktor)} Tsd. €
          </text>
        ))}
        <text x="50" y="290" fontSize="12" fill="var(--muted)">0</text>
        <text x="630" y="290" textAnchor="end" fontSize="12" fill="var(--muted)">20 Jahre</text>
        <path d={`M${px(mon).toFixed(1)} 20 V270`} stroke="var(--gold)" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx={px(mon)} cy={py(wert / faktor)} r="5" fill="var(--green-deep)" />
        <circle cx={px(mon)} cy={py((100 * mon) )} r="4" fill="var(--text-soft,#56625C)" />
      </svg>
      <p className="text-[15px] text-[var(--muted)]">Annahme: {String(f.r).replace(".", ",")} % pro Jahr, Beispielrechnung mit monatlicher Verzinsung, vor Steuern und Kosten. Keine Prognose.</p>
      <p role="status" className="mt-2">
        {jahre === 0 ? "Am Start ist noch nichts eingezahlt." : `Nach ${jahre} Jahren: ${fmtEuro(eingez)} € eingezahlt, Wert rund ${r10(wert)} €, Zuwachs rund ${r10(wert - eingez)} €.`}
      </p>
      <p className="mt-2">{f.t}</p>
    </Box>
  );
}

function Notgroschen() {
  const [a, setA] = useState(1800);
  const p = puffer(a);
  return (
    <Box kicker="Dein Puffer in Zahlen">
      <p>Trag deine monatlichen Ausgaben ein (Miete, Essen, Versicherungen, alles). Du siehst, was zwei, drei und sechs Monate bedeuten.</p>
      <Range label="Monatliche Ausgaben" min={500} max={4000} step={50} value={a} onChange={setA} text={fmtEuro(a) + " € im Monat"} />
      <p role="status" className="mt-2">
        2 Monate: {fmtEuro(p[2])} €. 3 Monate: {fmtEuro(p[3])} €. 6 Monate: {fmtEuro(p[6])} €. Das ist ein Richtwert, kein Muss, und hängt von deiner Lage ab.
      </p>
    </Box>
  );
}

function Finanzfilter() {
  const [s, setS] = useState(110);
  const r = finanzfilter(s);
  return (
    <Box kicker="Rechne selbst: die Muster AG">
      <p>Erfundene Zahlen: Marktwert 500 Mio. €, verzinsliche Guthaben 60 Mio. €, unzulässige Erträge 6 Mio. € bei 400 Mio. € Umsatz. Verschiebe die Schulden.</p>
      <Range label="Verzinsliche Schulden der Muster AG" min={0} max={250} step={5} value={s} onChange={setS} text={s + " Mio. €"} />
      <ul className="mt-2 list-disc space-y-1 pl-6" role="status">
        <li>Verzinsliche Schulden: {r.schulden.text} % des Marktwerts ({r.schulden.ok ? "unter" : "über"} der Grenze von 30 %)</li>
        <li>Verzinsliche Guthaben: {r.guthaben.text} % des Marktwerts ({r.guthaben.ok ? "unter" : "über"} der Grenze von 30 %)</li>
        <li>Unzulässige Erträge: {r.ertraege.text} % des Umsatzes ({r.ertraege.ok ? "unter" : "über"} der Grenze von 5 %)</li>
      </ul>
      <p className="text-[15px] text-[var(--muted)] mt-2">Grenzen nach AAOIFI SS 21 in der Fassung von 2004; Indexanbieter nutzen andere Bezugsgrößen.</p>
    </Box>
  );
}

function Reinigung() {
  const [n, setN] = useState(200);
  const r = reinigung(n);
  return (
    <Box kicker="Rechne selbst: Reinigung">
      <p>Erfundenes Beispiel: Die Muster AG zahlt 1,50 € Dividende je Aktie. Der unzulässige Ertragsanteil sei 1,5 %.</p>
      <Range label="Anzahl Aktien" min={10} max={1000} step={10} value={n} onChange={setN} text={n + " Aktien"} />
      <p role="status" className="mt-2">
        Dividende: {r.dividende} €. Reinigungsbetrag: {r.betrag} €.
      </p>
    </Box>
  );
}

const MAP = {
  "1-1-1": Schaetzen,
  "1-1-2": Umschlag,
  "1-1-3": Sparplan,
  "2-1-1": Notgroschen,
  "3-4-1": Finanzfilter,
  "3-5-1": Reinigung,
};

export function Baustein({ id }) {
  const C = MAP[id];
  return C ? <C /> : null;
}
