// src/weekly/notionImport.test.js — node --test
import test from "node:test";
import assert from "node:assert/strict";
import { blocksToMarkdown, importFromNotion, sourceItemText, richToMarkdown, fullChecklist } from "./notionImport.js";

const rt = (text, opts = {}) => ({ type: "text", plain_text: text, href: opts.href || null, annotations: { bold: !!opts.bold, italic: !!opts.italic, code: false } });
const blk = (type, rich, extra = {}) => ({ id: `${type}-${Math.random()}`, type, has_children: !!extra.children, [type]: { rich_text: rich, ...(extra.props || {}) }, children: extra.children });

function pageBlocks({ geprueft = true, haken = true, luecke = false, kaestchen = "Freigabe (nur Amaal hakt an)" } = {}) {
  return [
    ...(geprueft ? [blk("callout", [rt("Geprüft am 03.12.2026 (Claude), offene Stellen: 0.", { bold: true })])] : [blk("callout", [rt("Entwurf, nicht veröffentlichen.")])]),
    blk("to_do", [rt(kaestchen)], { props: { checked: haken } }),
    blk("paragraph", [rt("Prüfprotokoll (nicht veröffentlichen):", { bold: true })]),
    blk("numbered_list_item", [rt("Korrigiert: etwas")]),
    blk("divider", []),
    blk("heading_1", [rt("Titel der Woche")]),
    blk("paragraph", [rt("Wochenbericht KW 48 · 23. bis 27. November 2026 · ca. 8 Minuten · Die Redaktion", { italic: true })]),
    blk("heading_2", [rt("Das Wichtigste in drei Sätzen")]),
    blk("paragraph", [rt("Satz eins. Satz zwei. Satz drei.")]),
    blk("heading_2", [rt("Montag: Etwas passiert")]),
    blk("paragraph", [rt("Der S&P 500 stieg um "), rt("4,7 %", { bold: true }), rt(luecke ? " [prüfen]." : ".")]),
    blk("callout", [rt("Einordnung für muslimische Anleger", { bold: true })], { children: [blk("paragraph", [rt("Ein Gedanke in zwei Sätzen. Noch ein Satz.")])] }),
    blk("paragraph", [rt("Die Redaktion", { italic: true })]),
    blk("heading_2", [rt("Quellen")]),
    blk("numbered_list_item", [rt("Nvidia, 8-K (23.11.2026) – "), rt("sec.gov", { href: "https://www.sec.gov/a.htm" })]),
    blk("numbered_list_item", [rt("Dell (24.11.2026) – "), rt("finviz.com (Business Wire)", { href: "https://finviz.com/d" }), rt("; Konsens – "), rt("zacks.com", { href: "https://zacks.com/z" })]),
    blk("divider", []),
    blk("paragraph", [rt("Hinweis: Dieser Bericht dient ausschließlich der Information. Stand: 27.11.2026.", { italic: true })]),
    blk("divider", []),
    blk("heading_2", [rt("Mail-Kurzfassung")]),
    blk("paragraph", [rt("Betreff:", { bold: true }), rt(" Wochenbericht KW 48")]),
  ];
}

test("Rich Text: fett, kursiv, Link; Leerzeichen außerhalb der Markierung", () => {
  assert.equal(richToMarkdown([rt("a "), rt(" fett ", { bold: true }), rt("x", { href: "https://e.de" })]), "a  **fett** [x](https://e.de)");
});

test("Quellenzeile: Domain-Linktexte fallen weg, erste Adresse am Ende", () => {
  const b = pageBlocks()[15].numbered_list_item.rich_text;
  assert.equal(sourceItemText(b), "Dell (24.11.2026); Konsens – https://finviz.com/d");
});

test("Blöcke → Markdown: Status, Titel, Einordnung, Quellen", () => {
  const r = blocksToMarkdown(pageBlocks());
  assert.equal(r.geprueft, true);
  assert.equal(r.freigabe, true);
  assert.match(r.markdown, /^# Titel der Woche$/m);
  assert.match(r.markdown, /^> \*\*Einordnung für muslimische Anleger\*\*$/m);
  assert.match(r.markdown, /^1\. Nvidia, 8-K \(23\.11\.2026\) – https:\/\/www\.sec\.gov\/a\.htm$/m);
  assert.doesNotMatch(r.markdown, /Geprüft am/);
});

function fakeRepo(row = null) {
  const calls = [];
  return {
    calls,
    async findByWeek() {
      return row;
    },
    async insertDraft(f) {
      calls.push(["insert", f]);
      return "neu";
    },
    async updateContent(id, f) {
      calls.push(["update", id, f]);
    },
    async release(id) {
      calls.push(["release", id]);
    },
    async backToDraft(id) {
      calls.push(["back", id]);
    },
  };
}
const fakeNotion = (blocks, title = "Entwurf Wochenbericht KW 48 (23.–27.11.2026)") => ({
  async children() {
    return [{ id: "p1", type: "child_page", child_page: { title } }, { id: "x", type: "child_page", child_page: { title: "Pre-Publishing-Checkliste Wochenbericht" } }];
  },
  async pageBlocks() {
    return blocks;
  },
});

test("Geprüft und angehakt: anlegen und freigeben, Checkliste vollständig", async () => {
  const repo = fakeRepo();
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks()), repo });
  assert.deepEqual(s.uebernommen, ["KW 48/2026"]);
  assert.equal(repo.calls[0][0], "insert");
  const f = repo.calls[0][1];
  assert.equal(f.zeitraum_von, "2026-11-23");
  assert.equal(f.zeitraum_bis, "2026-11-27");
  assert.equal(f.titel, "Titel der Woche");
  assert.equal(f.einordnung, "Ein Gedanke in zwei Sätzen. Noch ein Satz.");
  assert.equal(f.quellen.length, 2);
  assert.equal(f.quellen[0].url, "https://www.sec.gov/a.htm");
  assert.doesNotMatch(f.body_md, /Hinweis:|Prüfprotokoll/);
  assert.deepEqual(f.checkliste, fullChecklist());
  assert.deepEqual(repo.calls[1], ["release", "neu"]);
});

test("Nicht geprüft: nie übernehmen", async () => {
  const repo = fakeRepo();
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks({ geprueft: false })), repo });
  assert.equal(repo.calls.length, 0);
  assert.equal(s.uebersprungen.length, 1);
});

test("Haken entfernt: freigegebene Ausgabe zurück auf Entwurf", async () => {
  const repo = fakeRepo({ id: "r1", status: "freigegeben", checkliste: fullChecklist() });
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks({ haken: false })), repo });
  assert.deepEqual(s.gestoppt, ["KW 48/2026"]);
  assert.deepEqual(repo.calls, [["back", "r1"]]);
});

test("Altes Kästchen „Veröffentlichen“ (von Claude angehakt) ist keine Freigabe", async () => {
  const repo = fakeRepo();
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks({ kaestchen: "Veröffentlichen (Haken entfernen, um die Ausgabe zu stoppen)" })), repo });
  assert.equal(repo.calls.length, 0);
  assert.equal(s.uebernommen.length, 0);
});

test("Von Hand freigegeben, in Notion nicht angehakt: bleibt freigegeben", async () => {
  const repo = fakeRepo({ id: "r1", status: "freigegeben", checkliste: { 1: true } });
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks({ haken: false })), repo });
  assert.equal(repo.calls.length, 0);
  assert.deepEqual(s.gestoppt, []);
});

test("Eckige Klammern: nicht übernehmen, als Fehler melden", async () => {
  const repo = fakeRepo();
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks({ luecke: true })), repo });
  assert.equal(repo.calls.length, 0);
  assert.match(s.fehler[0], /offene Stelle/);
});

test("Schon veröffentlicht: nicht anfassen", async () => {
  const repo = fakeRepo({ id: "r1", status: "veroeffentlicht" });
  await importFromNotion({ notion: fakeNotion(pageBlocks()), repo });
  assert.equal(repo.calls.length, 0);
});

test("Freigegeben und unverändert: nichts tun", async () => {
  const first = fakeRepo();
  await importFromNotion({ notion: fakeNotion(pageBlocks()), repo: first });
  const f = first.calls[0][1];
  const row = { id: "r1", status: "freigegeben", ...JSON.parse(JSON.stringify(f)), quellen: f.quellen.map((q) => ({ url: q.url, titel: q.titel, nr: q.nr })) };
  const repo = fakeRepo(row);
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks()), repo });
  assert.deepEqual(s.unveraendert, ["KW 48/2026"]);
  assert.equal(repo.calls.length, 0);
});

test("Probelauf schreibt nichts", async () => {
  const repo = fakeRepo();
  const s = await importFromNotion({ notion: fakeNotion(pageBlocks()), repo, dryRun: true });
  assert.equal(repo.calls.length, 0);
  assert.match(s.uebernommen[0], /Probelauf/);
});
