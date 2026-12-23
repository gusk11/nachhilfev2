// Prüft die Lernpfad-Inhalte: node scripts/pruefe-pfade.mjs
// Antworten im gültigen Bereich, keine doppelten Optionen, Karten/Aufgaben passen zu Stationen.
// Neue Pfade (Kl. 7–10) zusätzlich: Auf jede Erklärung folgt direkt etwas, das geprüft wird.
import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import katex from 'katex';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

const wurzel = path.resolve(import.meta.dirname, '..');
registerHooks({
  resolve(spec, ctx, weiter) {
    // shortcut: Node lädt kein JSX. Die Inhalte brauchen aus app/ nur diese Farben; kommt mehr dazu, hier ergänzen.
    if (spec.startsWith('@/app/')) return { url: 'data:text/javascript,export const GOLD=1,GRUEN=1,PETROL=1,ROT=1', shortCircuit: true };
    const basis = spec.startsWith('@/') ? path.join(wurzel, spec.slice(2)) : /^\.\.?\//.test(spec) && ctx.parentURL?.startsWith('file:') ? path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec) : null;
    const datei = basis && [basis + '.ts', path.join(basis, 'index.ts')].find((d) => existsSync(d));
    return weiter(datei ? pathToFileURL(datei).href : spec, ctx);
  },
});
const lade = (p) => import(pathToFileURL(path.join(wurzel, p)).href);
const { inhaltFuer } = await lade('lib/lernwelt/inhalte/index.ts');
const { PFADE } = await lade('lib/lernwelt/themen.ts');
const { KARTEN } = await lade('lib/lernwelt/karten/index.ts');
const { UEBUNGEN } = await lade('lib/lernwelt/uebungen/index.ts');

const fehler = [];
// Vorlagen (lernwelt/VORLAGEN.md): gilt für Pfade, die danach gebaut sind
const ALT = ['m1', 'c5', 'ch9-1'];
const register = readFileSync(path.join(wurzel, 'app/components/animation/register.tsx'), 'utf8');
/** alle Formeln in allen Texten müssen sich setzen lassen */
const formeln = (x, wo) => {
  if (typeof x === 'string') {
    if ((x.match(/\$/g) ?? []).length % 2) fehler.push(`${wo}: ungerade Zahl von $ in „${x.slice(0, 40)}“`);
    for (const [, f] of x.matchAll(/\$([^$]+)\$/g)) try { katex.renderToString(f, { throwOnError: true, strict: false }); } catch (e) { fehler.push(`${wo}: Formel ${f}: ${e.message}`); }
  } else if (x && typeof x === 'object') Object.values(x).forEach((v) => formeln(v, wo));
};
let n = 0;
for (const p of PFADE) {
  // Themenkarte: Vorgänger liegen im selben Fach weiter oben
  for (const id of p.braucht) {
    const v = PFADE.find((q) => q.id === id);
    if (!v || v.fach !== p.fach || v.lage[1] >= p.lage[1]) fehler.push(`${p.id}: Vorgänger ${id} fehlt oder liegt nicht darüber`);
  }
  const st = inhaltFuer(p.id, 'LK');
  if (!st) continue;
  for (const s of st)
    s.aufgaben.flatMap((a, i) => [[a, i, `${p.id}/${s.id} #${i + 1}`], ...(a.varianten ?? []).map((v, k) => [v, i, `${p.id}/${s.id} #${i + 1} Variante ${k + 1}`, true])]).forEach(([a, i, wo, variante]) => {
      n++;
      if (variante && !('frage' in a)) fehler.push(`${wo}: keine Frage`);
      if (variante && a.varianten) fehler.push(`${wo}: Variante darf keine Varianten haben`);
      formeln(a, wo);
      if (!ALT.includes(p.id)) {
        if ('frage' in a && !a.erklaerung) fehler.push(`${wo}: erklaerung fehlt`);
        if (a.typ === 'animation' && !a.ersatz && !new RegExp(`^  '?${a.anim}'?: `, 'm').test(register)) fehler.push(`${wo}: Animation ${a.anim} fehlt und hat keinen ersatz`);
      }
      if (a.typ === 'mc') {
        if (!a.optionen[a.richtig]) fehler.push(`${wo}: richtig zeigt ins Leere`);
        if (new Set(a.optionen).size < a.optionen.length) fehler.push(`${wo}: doppelte Option`);
      }
      if (a.typ === 'zuordnung' && a.zeilen.some((z) => !z.optionen[z.richtig])) fehler.push(`${wo}: richtig zeigt ins Leere`);
      if (!variante && p.stufe !== '11/12' && ['info', 'animation', 'rezept', 'entdecken'].includes(a.typ) && ['info', 'animation', 'rezept', 'entdecken', undefined].includes(s.aufgaben[i + 1]?.typ))
        fehler.push(`${wo}: nach „${a.titel}“ fehlt eine Prüffrage`);
    });
  const ids = new Set(st.map((s) => s.id));
  for (const k of KARTEN) if (k.pfad === p.id && !ids.has(k.station)) fehler.push(`Karte ${k.id}: Station ${k.station} fehlt`);
  for (const u of UEBUNGEN) if (u.pfad === p.id && !ids.has(u.thema)) fehler.push(`Aufgabe ${u.id}: Station ${u.thema} fehlt`);
}
for (const x of [...KARTEN, ...UEBUNGEN]) formeln(x, x.id);
for (const liste of [KARTEN, UEBUNGEN]) if (new Set(liste.map((x) => x.id)).size < liste.length) fehler.push('doppelte id');
const { rechne } = await lade('lib/lernwelt/rechner.ts');
for (const [a, soll] of [['2+3·4', 14], ['-2^2', -4], ['2^3^2', 512], ['2(3+4)', 14], ['3,5:7', 0.5], ['√(16)+lg(1000)', 7], ['sin(30)', 0.5], ['1/0', null], ['2+', null], ['alert(1)', null]]) {
  const ist = rechne(a);
  if (soll === null ? ist !== null : ist === null || Math.abs(ist - soll) > 1e-9) fehler.push(`Rechner: ${a} ergibt ${ist} statt ${soll}`);
}
// Themenvorschlag im Übungskatalog
const { themaVorschlag, naechsteUebung } = await lade('lib/lernwelt/vorschlag.ts');
const ue = [['a', 'p', 'x', 2], ['b', 'p', 'y', 1], ['c', 'q', 'z', 1]].map(([id, pfad, thema, stufe]) => ({ id, pfad, thema, stufe }));
for (const [name, bew, ereignisse, soll] of [
  ['neu: leichte zuerst', {}, [], 'p:y'],
  ['neueste Station', {}, [{ pfad: 'p', thema: 'x', zeit: 1 }, { pfad: 'q', thema: 'z', zeit: 2 }], 'q:z'],
  ['Thema fertig: gleicher Pfad', { a: 2 }, [{ pfad: 'p', thema: 'x', zeit: 2, bewertung: 2 }], 'p:y'],
  ['Station ohne Aufgaben: gleicher Pfad', {}, [{ pfad: 'q', thema: 'leer', zeit: 2 }], 'q:z'],
  ['alles gelöst', { a: 2, b: 2, c: 2 }, [], undefined],
]) {
  const ist = themaVorschlag(ue, bew, ereignisse)?.thema;
  if (ist !== soll) fehler.push(`Vorschlag „${name}“: ${ist} statt ${soll}`);
}
// Nächste Aufgabe: gleiches Thema, dann gleicher Pfad (auch weiter vorn), nie ein anderer Pfad
const ul = [...ue, { id: 'd', pfad: 'p', thema: 'x', stufe: 3 }];
for (const [von, bew, soll] of [['a', {}, 'd'], ['a', { d: 2 }, 'b'], ['d', { a: 1 }, 'a'], ['b', { a: 2, d: 2 }, undefined], ['c', {}, undefined]]) {
  const ist = naechsteUebung(ul, bew, ul.find((u) => u.id === von))?.id;
  if (ist !== soll) fehler.push(`Nächste Aufgabe nach ${von}: ${ist} statt ${soll}`);
}
console.log(fehler.length ? fehler.join('\n') : `${n} Aufgaben, ${KARTEN.length} Karten, ${UEBUNGEN.length} Übungen in Ordnung`);
process.exit(fehler.length ? 1 : 0);
