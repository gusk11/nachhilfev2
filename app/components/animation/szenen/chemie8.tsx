'use client';

import { useState } from 'react';
import { Buehne, fenster, lerp, sanft } from '../Zeit';
import { farben } from '../stil';

// Chemie Kl. 8, LB 3: Kochsalz. Farben: Na⁺ lila (wie in chemie9), Cl⁻ grün, das wandernde Elektron gelb.
const C = farben();

const SCHALEN = [22, 34, 47]; // Radien der drei Schalen (Modell, gleiche Größe für Na und Cl)
const R_NA = 13, R_CL = 23; // Verhältnis der Ionenradien etwa 102 pm : 181 pm
const ABSTAND = R_NA + R_CL;
const SPALTEN = 6, ZEILEN = 4;
const NA = { x: 88, y: 92 }, CL = { x: 252, y: 92 };
const PLAETZE = Array.from({ length: SPALTEN * ZEILEN }, (_, i) => {
  const s = i % SPALTEN, z = Math.floor(i / SPALTEN);
  return { s, z, na: (s + z) % 2 === 1, x: 170 + (s - 2.5) * ABSTAND, y: 92 + (z - 1.5) * ABSTAND, weit: Math.hypot(s - 2.5, z - 1) };
}).sort((a, b) => a.weit - b.weit || a.s - b.s);
// die ersten beiden Plätze (Spalte 2 und 3, Zeile 1) gehören dem ersten Ionenpaar

function Atom({ x, y, name, farbe, innen, aussen }: { x: number; y: number; name: string; farbe: string; innen: number[]; aussen: number }) {
  return (
    <g>
      {SCHALEN.map((r, i) => <circle key={r} cx={x} cy={y} r={r} fill="none" stroke={C.leise} strokeWidth={1.2} opacity={i === 2 ? 0.6 * aussen : 0.6} />)}
      {innen.flatMap((n, i) => Array.from({ length: n }, (_, k) => {
        const w = (k / n) * 2 * Math.PI + 0.4;
        return <circle key={`${i}-${k}`} cx={x + Math.cos(w) * SCHALEN[i]} cy={y + Math.sin(w) * SCHALEN[i]} r={2.4} fill={C.leise} />;
      }))}
      <circle cx={x} cy={y} r={14} fill={farbe} />
      <text x={x} y={y + 4.5} fontSize={13} fontWeight={700} textAnchor="middle" fill="#fff">{name}</text>
    </g>
  );
}

function Ion({ x, y, na, deck = 1 }: { x: number; y: number; na: boolean; deck?: number }) {
  return (
    <g opacity={deck}>
      <circle cx={x} cy={y} r={na ? R_NA : R_CL} fill={na ? C.lila : C.gruen} />
      <text x={x} y={y + 5} fontSize={16} fontWeight={700} textAnchor="middle" fill="#fff">{na ? '+' : '−'}</text>
    </g>
  );
}

// Hauptgruppen, Perioden 1–3: [Symbol, Name, Hauptgruppe, Periode]
const ELEMENTE: [string, string, number, number][] = [
  ['H', 'Wasserstoff', 1, 1], ['He', 'Helium', 8, 1],
  ['Li', 'Lithium', 1, 2], ['Be', 'Beryllium', 2, 2], ['B', 'Bor', 3, 2], ['C', 'Kohlenstoff', 4, 2], ['N', 'Stickstoff', 5, 2], ['O', 'Sauerstoff', 6, 2], ['F', 'Fluor', 7, 2], ['Ne', 'Neon', 8, 2],
  ['Na', 'Natrium', 1, 3], ['Mg', 'Magnesium', 2, 3], ['Al', 'Aluminium', 3, 3], ['Si', 'Silicium', 4, 3], ['P', 'Phosphor', 5, 3], ['S', 'Schwefel', 6, 3], ['Cl', 'Chlor', 7, 3], ['Ar', 'Argon', 8, 3],
];
const ROEMISCH = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const feldX = (gruppe: number) => 11 + (gruppe - 1) * 40, feldY = (periode: number) => 24 + (periode - 1) * 38;
const aussen = (symbol: string, gruppe: number) => (symbol === 'He' ? 2 : gruppe); // Helium: erste Schale ist mit 2 voll

/** Hauptgruppen zum Antippen. regel 0–1 blendet die Außenelektronen ein, ab da ist Antippen möglich. */
function Periodensystem({ gruppen, regel, wahl, setWahl }: { gruppen: number; regel: number; wahl: string | null; setWahl: (s: string) => void }) {
  const tippbar = regel > 0.9;
  const zeilen = ELEMENTE.filter(([s]) => (wahl && tippbar ? s === wahl : s === 'Na' || s === 'Cl'));
  return (
    <g>
      {ROEMISCH.map((g, i) => <text key={g} x={feldX(i + 1) + 19} y={16} fontSize={12} textAnchor="middle" fontWeight={700} fill={i === 0 ? C.lila : i === 6 ? C.gruen : C.leise}>{g}</text>)}
      {ELEMENTE.map(([s, name, g, p]) => {
        const farbe = s === 'Na' ? C.lila : s === 'Cl' ? C.gruen : null;
        const an = farbe ? gruppen : 0;
        return (
          <g key={s} {...(tippbar ? { role: 'button', tabIndex: 0, 'aria-label': `${name} antippen`, onClick: () => setWahl(s), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setWahl(s); } } } : {})} style={{ cursor: tippbar ? 'pointer' : undefined }}>
            <rect x={feldX(g)} y={feldY(p)} width={38} height={36} rx={5} fill={C.gitter} stroke={tippbar && wahl === s ? C.text : 'none'} strokeWidth={2} />
            {farbe && <rect x={feldX(g) + 1} y={feldY(p) + 1} width={36} height={34} rx={4} fill={farbe} opacity={an} />}
            <text x={feldX(g) + 19} y={feldY(p) + 23} fontSize={15} fontWeight={600} textAnchor="middle" fill={an > 0.5 ? '#fff' : C.text}>{s}</text>
          </g>
        );
      })}
      <g opacity={regel}>
        {zeilen.map(([s, name, g], i) => {
          const n = aussen(s, g), y = zeilen.length === 1 ? 168 : 157 + i * 24;
          return (
            <g key={s}>
              <text x={14} y={y + 5} fontSize={13.5} fill={C.text}>{name}: Gruppe {ROEMISCH[g - 1]}</text>
              {Array.from({ length: n }, (_, k) => <circle key={k} cx={186 + k * 13} cy={y} r={4.5} fill={C.gelb} />)}
              <text x={186 + n * 13 + 2} y={y + 5} fontSize={13.5} fontWeight={700} fill={C.text}>{n}</text>
            </g>
          );
        })}
      </g>
    </g>
  );
}

const V = 8.5; // so lange dauert der Teil mit dem Periodensystem

export function Ionenbindung() {
  const W = 340, H = 196;
  const [wahl, setWahl] = useState<string | null>(null);
  return (
    <Buehne
      titel="Wie Kochsalz zusammenhält"
      dauer={V + 19.6}
      schritte={[
        { ab: 0, text: 'Im Periodensystem steht Natrium in Hauptgruppe I und Chlor in Hauptgruppe VII.' },
        { ab: 2.8, text: 'Die Hauptgruppe verrät die Außenelektronen (gelb): Natrium hat 1, Chlor hat 7.' },
        { ab: 6, text: 'Probier es aus: Tippe andere Elemente an und zähle ihre Außenelektronen.' },
        { ab: V, text: 'Natrium hat außen nur ein Elektron. Chlor hat außen sieben, ihm fehlt eins zur vollen Schale.' },
        { ab: V + 2.6, text: 'Das Natrium-Atom gibt sein Außenelektron ab, das Chlor-Atom nimmt es auf.' },
        { ab: V + 5.6, text: 'Jetzt haben beide außen acht Elektronen. Aus den Atomen sind Ionen geworden: $\\text{Na}^+$ und $\\text{Cl}^-$.' },
        { ab: V + 8.1, text: 'Plus und Minus ziehen sich an. Diese Anziehung ist die Ionenbindung.' },
        { ab: V + 11.6, text: 'Jedes Ion zieht in alle Richtungen weitere Ionen an. So wächst ein Gitter.' },
        { ab: V + 17.1, text: 'Auf jedes $\\text{Na}^+$ kommt genau ein $\\text{Cl}^-$. Deshalb ist die Formel $\\text{NaCl}$.' },
      ]}
    >
      {(zeit) => {
        const t = zeit - V - 0.6; // Zeit ab dem Schalenmodell
        const atome = sanft(fenster(zeit, V + 0.2, V + 1.8)); // Kacheln Na und Cl werden zu Atomen
        if (zeit < V + 0.2) {
          return (
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="group" aria-label="Periodensystem, Hauptgruppen, Perioden 1 bis 3">
              <Periodensystem gruppen={sanft(fenster(zeit, 0.8, 1.8))} regel={sanft(fenster(zeit, 3.2, 4.4))} wahl={zeit >= 6 ? wahl : null} setWahl={setWahl} />
            </svg>
          );
        }
        const sprung = sanft(fenster(t, 2.4, 4.4));
        const ionen = sanft(fenster(t, 5, 5.8)); // Atomname → Ionenname
        const kugel = sanft(fenster(t, 7.5, 8.5)); // Schalenmodell → Kugel
        const nah = sanft(fenster(t, 8.7, 10.5));
        const e = { x: lerp(NA.x + SCHALEN[2], CL.x - SCHALEN[2], sprung), y: NA.y - 34 * Math.sin(Math.PI * sprung) };
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Ein Elektron geht von Natrium zu Chlor, die Ionen bilden ein Gitter">
            {atome < 1 && <g opacity={1 - atome}><Periodensystem gruppen={1} regel={0} wahl={null} setWahl={setWahl} /></g>}
            {kugel < 1 && (
              <g opacity={atome * (1 - kugel)}>
                <Atom x={NA.x} y={NA.y} name="Na" farbe={C.lila} innen={[2, 8]} aussen={1 - sprung} />
                <Atom x={CL.x} y={CL.y} name="Cl" farbe={C.gruen} innen={[2, 8]} aussen={1} />
                {Array.from({ length: 7 }, (_, k) => {
                  const w = Math.PI + ((k + 1) * Math.PI) / 4; // Lücke links, zum Natrium hin
                  return <circle key={k} cx={CL.x + Math.cos(w) * SCHALEN[2]} cy={CL.y + Math.sin(w) * SCHALEN[2]} r={4.5} fill={C.gelb} />;
                })}
                <circle cx={e.x} cy={e.y} r={5} fill={C.gelb} />
                <g fontSize={14} textAnchor="middle" fill={C.text}>
                  <text x={NA.x} y={168} opacity={1 - ionen}>Natrium-Atom</text>
                  <text x={CL.x} y={168} opacity={1 - ionen}>Chlor-Atom</text>
                  <text x={NA.x} y={168} opacity={ionen} fontWeight={700}>Natrium-Ion Na⁺</text>
                  <text x={CL.x} y={168} opacity={ionen} fontWeight={700}>Chlorid-Ion Cl⁻</text>
                </g>
              </g>
            )}
            {kugel > 0 && PLAETZE.map((p, i) => {
              if (i < 2) {
                const von = p.na ? NA : CL;
                return <Ion key={i} na={p.na} deck={kugel} x={lerp(von.x, p.x, nah)} y={lerp(von.y, p.y, nah)} />;
              }
              const ab = 11.2 + (i - 2) * 0.17;
              const u = sanft(fenster(t, ab, ab + 1.1));
              if (u === 0) return null;
              const w = Math.atan2(p.z - 1, p.s - 2.5);
              return <Ion key={i} na={p.na} deck={Math.min(1, u * 2)} x={p.x + Math.cos(w) * 70 * (1 - u)} y={p.y + Math.sin(w) * 70 * (1 - u)} />;
            })}
            <text x={170} y={190} fontSize={14} fontWeight={700} textAnchor="middle" fill={C.text} opacity={sanft(fenster(t, 16.6, 17.6))}>12 Na⁺ und 12 Cl⁻, also 1 : 1</text>
          </svg>
        );
      }}
    </Buehne>
  );
}
