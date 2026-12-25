// Erzeugt lib/lernpfade-liste.ts: Pfade, Stationen und Animationen der Lernpfade-App für die Auswahl beim Einblenden.
// Liest nur aus einem Klon von gusk11/learnsum-lernpfade (dort wird nichts verändert).
//   node scripts/lernpfade-liste.mjs [Pfad zum Klon]     Standard: ../learnsum-lernpfade oder $LERNPFADE_REPO
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const klon = resolve(process.argv[2] || process.env.LERNPFADE_REPO || join(hier, '..', '..', 'learnsum-lernpfade'));
const lies = (p) => readFileSync(join(klon, p), 'utf8');
if (!existsSync(join(klon, 'lib/lernwelt/themen.ts'))) {
  console.error(`Kein Klon der Lernpfade-App unter ${klon}. Pfad als Argument angeben.`);
  process.exit(1);
}

// Stationen wie in themen.ts: "Titel" oder "id=Titel", ! davor = nur LK, ? ganz vorn = freiwillig
const st = (liste) =>
  liste.split('|').map((x) => {
    const [, , nurLk, rest] = x.match(/^(\??)(!?)(.*)$/);
    const roh = rest.trim();
    const [eigeneId, titel] = roh.includes('=') ? roh.split('=') : [null, roh];
    const id = eigeneId ?? titel.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { id, titel, ...(nurLk && { lk: true }) };
  });

// Pfade mit Inhalt: INHALTE = { m1: M1, 'ch9-1': CH9_1, … } und die zugehörigen Dateien
const index = lies('lib/lernwelt/inhalte/index.ts');
const datei = Object.fromEntries([...index.matchAll(/import \{ (\w+) \} from '\.\/([\w-]+)'/g)].map((m) => [m[1], m[2]]));
const inhalte = {};
const block = index.match(/INHALTE[^=]*=\s*\{([^}]*)\}/)?.[1] ?? '';
for (const m of block.matchAll(/(?:'([^']+)'|([\w-]+))\s*:\s*(\w+)/g)) {
  const f = datei[m[3]];
  inhalte[m[1] ?? m[2]] = f ? lies(`lib/lernwelt/inhalte/${f}.ts`) : '';
}

const pfade = [];
for (const z of lies('lib/lernwelt/themen.ts').split('\n')) {
  const m = z.match(/^\s*\{ id: '([^']+)', fach: '(mathe|chemie)', titel: '([^']+)', stufe: '([^']+)'.*stationen: st\('(.*)'\) \},?\s*$/);
  if (!m) continue;
  const [, id, fach, titel, stufe, liste] = m;
  const inhalt = inhalte[id];
  // Stationen, die es im Inhalt schon gibt (nur diese lassen sich in der Vorschau direkt öffnen)
  const stationen = st(liste.replace(/\\'/g, "'")).map((s) => ({ ...s, ...(inhalt?.includes(`id: '${s.id}'`) && { da: true }) }));
  pfade.push({ id, fach, stufe, titel, ...(/\blk: true\b/.test(z.split('stationen:')[0]) && { lk: true }), ...(inhalt !== undefined && { fertig: true }), stationen });
}
if (pfade.length < 20) {
  console.error('themen.ts hat ein anderes Format als erwartet, Liste nicht geschrieben.');
  process.exit(1);
}

// Animationen: Kennungen aus dem Register, Namen aus den Inhalten ({ typ: 'animation', anim: '<id>', … titel })
const register = lies('app/components/animation/register.tsx');
const ids = [...register.slice(register.indexOf('export const ANIMATIONEN')).matchAll(/^\s*(?:'([^']+)'|([\w-]+)): \(\) =>/gm)].map((m) => m[1] ?? m[2]);
const wo = {};
for (const [pfad, text] of Object.entries(inhalte)) for (const m of text.matchAll(/anim: '([^']+)'/g)) wo[m[1]] ??= pfad;
const animationen = ids.map((id) => ({ id, ...(wo[id] && { pfad: wo[id] }) }));

const stand = (() => {
  try {
    const head = readFileSync(join(klon, '.git/HEAD'), 'utf8').trim();
    const ref = head.startsWith('ref: ') ? readFileSync(join(klon, '.git', head.slice(5)), 'utf8').trim() : head;
    return ref.slice(0, 7);
  } catch {
    return 'unbekannt';
  }
})();

const aus = `// Automatisch erzeugt von scripts/lernpfade-liste.mjs aus dem Repo learnsum-lernpfade (Stand ${stand}). Nicht von Hand ändern.
export type LpStation = { id: string; titel: string; lk?: boolean; /** im Inhalt vorhanden, direkt zu öffnen */ da?: boolean };
export type LpPfad = { id: string; fach: 'mathe' | 'chemie'; stufe: string; titel: string; lk?: boolean; /** hat schon Inhalt */ fertig?: boolean; stationen: LpStation[] };
export type LpAnimation = { id: string; /** Pfad, in dem sie vorkommt */ pfad?: string };

export const LP_PFADE: LpPfad[] = ${JSON.stringify(pfade, null, 1).replace(/\n\s+/g, ' ').replace(/\}, \{ "id": "(?=[a-z]+\d*[-\w]*", "fach")/g, '},\n  { "id": "')};

export const LP_ANIMATIONEN: LpAnimation[] = ${JSON.stringify(animationen).replace(/\},\{/g, '}, {')};
`;
const ziel = join(hier, '..', 'lib', 'lernpfade-liste.ts');
writeFileSync(ziel, aus);
console.log(`${pfade.length} Pfade (${pfade.filter((p) => p.fertig).length} mit Inhalt), ${animationen.length} Animationen → ${ziel}`);
