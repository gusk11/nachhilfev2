'use client';

import { CU_ION, ELEKTRON, Formel, KUPFER, Lampe, SULFAT, Trog, ZINK } from '@/app/components/lernpfad/SkizzenC7';
import { Buehne, K, bahn, fenster, lerp, sanft } from '../Zeit';
import { farben } from '../stil';

// Daniell-Element. Bewusst wenige Teilchen: links 1 Zn²⁺ und 1 SO₄²⁻, rechts je 2 Cu²⁺ und SO₄²⁻.
// Nach Schritt 5 sind es links 2 und 2, rechts 1 und 1, also wieder beide Seiten neutral.
const C = farben();
const OBEN = 109, UNTEN = 143; // zwei Reihen, in der unteren läuft die Reaktion
const LINKS = { atom: 29, kation: 46, anion: 85 }, RECHTS = { atom: 191, kation: 174, anion: 135 };

/** Atom (ion = 0) oder Ion (ion = 1), dazwischen weicher Übergang */
function Teilchen({ x, y, art, ion = 1 }: { x: number; y: number; art: 'Zn' | 'Cu' | 'SO4'; ion?: number }) {
  const b = art === 'SO4' ? 33 : lerp(18, 28, ion), h = lerp(18, 20, ion);
  const form = { x: x - b / 2, y: y - h / 2, width: b, height: h, rx: h / 2 };
  const text = { x, y: y + 4, fontSize: 11.5, fontWeight: 700, textAnchor: 'middle' as const };
  return (
    <g>
      <rect {...form} fill={art === 'Zn' ? ZINK : KUPFER} />
      <rect {...form} fill={art === 'Zn' ? '#fff' : art === 'Cu' ? CU_ION : SULFAT} opacity={ion} />
      {art === 'Zn' && <rect {...form} fill="none" stroke={ZINK} strokeWidth={1.6} />}
      {ion < 0.5 && <text {...text} fill="#fff" opacity={1 - 2 * ion}>{art}</text>}
      {ion > 0.5 && <text {...text} fontSize={11} fill={art === 'Zn' ? C.text : '#fff'} opacity={2 * ion - 1}><Formel>{art === 'SO4' ? 'SO₄²⁻' : `${art}²⁺`}</Formel></text>}
    </g>
  );
}

/** Zwei Elektronen zwischen Teilchen und Blech: auf = 0 beim Start, 1 am Ziel */
function Paar({ von, nach, auf }: { von: [number, number]; nach: [number, number]; auf: number }) {
  if (auf === 0 || auf === 1) return null;
  return [-6, 6].map((d) => (
    <circle key={d} r={4.5} cx={lerp(von[0], nach[0], auf)} cy={lerp(von[1], nach[1], auf) + d} fill={ELEKTRON} opacity={Math.min(1, 6 * auf, 6 * (1 - auf))} />
  ));
}

export function GalvanischeZelle() {
  return (
    <Buehne
      titel="Wie eine galvanische Zelle Strom liefert"
      dauer={29}
      schritte={[
        { ab: 0, text: 'Zink und Kupfer stehen in getrennten Lösungen. Der Stromkreis ist noch offen.' },
        { ab: 2.5, text: 'Schalter zu: Elektronen laufen im Draht vom Zink zum Kupfer. Die Lampe leuchtet.' },
        { ab: 7, text: 'Woher kommen sie? Ein Zink-Atom gibt 2 Elektronen ab und geht als $\\text{Zn}^{2+}$ in Lösung.' },
        { ab: 13, text: 'Wohin gehen sie? Am Kupfer nimmt ein $\\text{Cu}^{2+}$ 2 Elektronen auf und wird zu Kupfer.' },
        { ab: 19, text: 'Links ist jetzt zu viel Plus, rechts zu viel Minus. $\\text{SO}_4^{2-}$ wandert durch die poröse Wand und gleicht das aus.' },
        { ab: 25, text: 'Merke OMA: Oxidation, Minuspol, Anode. Das ist hier das Zink.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const zu = u(2.7, 3.5), strom = u(3.4, 4); // Schalter, dann Strom und Lampe
        const zn = u(8.6, 10.4), cu = u(14, 15.4), cuAtom = u(16, 17.2);
        const sulfat = u(21, 23.4);
        const ladung = bahn(t, [[19.2, 0], [20, 1], [22.4, 1], [23.4, 0]]);
        return (
          <>
            <svg viewBox="-12 0 244 236" className="w-full" role="img" aria-label="Daniell-Element: Zinkblech und Kupferblech in ihren Lösungen, dazwischen eine poröse Wand, oben Draht, Schalter und Lampe">
              <path d="M12 50V34H42M66 34H208V50" fill="none" stroke={C.achse} strokeWidth={2} strokeLinejoin="round" />
              <path d={`M42 34L${42 + 24 * Math.cos((1 - zu) * 0.6)} ${34 - 24 * Math.sin((1 - zu) * 0.6)}`} stroke={C.achse} strokeWidth={2} strokeLinecap="round" />
              <circle cx={42} cy={34} r={2.6} fill={C.achse} /><circle cx={66} cy={34} r={2.6} fill={C.achse} />
              <Trog unten={170} blau={1 - 0.4 * cuAtom} />
              {/* Der Strom fließt per CSS weiter, auch wenn der Schritt angehalten hat */}
              <path className="anim-strom" d="M12 140V34H208V140" fill="none" stroke={ELEKTRON} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0 22" opacity={strom} />
              <Lampe an={strom} />
              <g fontSize={13} fontWeight={700} textAnchor="middle">
                <text x={42} y={68} fill={ZINK}>Zink</text>
                <text x={174} y={68} fill={KUPFER}>Kupfer</text>
                <text x={48} y={18} fontSize={12} fill="#8f5d08" opacity={strom}>Elektronen →</text>
              </g>

              <Teilchen art="Zn" x={LINKS.kation} y={OBEN} />
              <Teilchen art="SO4" x={LINKS.anion} y={OBEN} />
              <Teilchen art="SO4" x={RECHTS.anion} y={OBEN} />
              <Teilchen art="Cu" x={RECHTS.kation} y={OBEN} />
              <g opacity={u(7.2, 8)}><Teilchen art="Zn" ion={zn} x={lerp(LINKS.atom, LINKS.kation, zn)} y={UNTEN} /></g>
              <Paar von={[LINKS.atom, UNTEN]} nach={[12, 118]} auf={u(8.6, 10.6)} />
              <Teilchen art="Cu" ion={1 - cuAtom} x={lerp(RECHTS.kation, RECHTS.atom - 5 * (1 - cuAtom), cu)} y={UNTEN} />
              <Paar von={[208, 118]} nach={[RECHTS.atom, UNTEN]} auf={u(15.2, 17)} />
              <Teilchen art="SO4" x={lerp(RECHTS.anion, LINKS.anion, sulfat)} y={UNTEN} />

              <g opacity={ladung} fontSize={17} fontWeight={700} textAnchor="middle">
                <text x={78} y={81} fill={C.rot}>2+</text>
                <text x={138} y={81} fill="#14718c">2−</text>
              </g>
              <text x={110} y={208} fontSize={12} fontWeight={600} textAnchor="middle" fill={C.text} opacity={u(19.2, 20) * (1 - u(25, 25.6))}>poröse Wand</text>
              {/* Namen direkt unter ihrem Blech und in seiner Farbe, einer nach dem anderen */}
              {[
                { x: 14, farbe: ZINK, anker: 'start' as const, namen: ['Oxidation', 'Minuspol', 'Anode'], ab: [10.8, 25.8, 26.6] },
                { x: 206, farbe: KUPFER, anker: 'end' as const, namen: ['Reduktion', 'Pluspol', 'Kathode'], ab: [17.2, 27.6, 27.6] },
              ].map(({ x, farbe, anker, namen, ab }) => (
                <g key={x} fontSize={13.5} fontWeight={700} textAnchor={anker} fill={farbe}>
                  {namen.map((n, i) => (
                    <text key={n} x={x} y={191 + i * 18} opacity={u(ab[i], ab[i] + 0.7)}>
                      <tspan fill={x < 100 && t >= 25 ? C.rot : farbe}>{n[0]}</tspan>{n.slice(1)}
                    </text>
                  ))}
                </g>
              ))}
            </svg>
            <div className="relative h-[30px] text-center text-[16px]">
              {([
                ['\\text{Zn} \\rightarrow \\text{Zn}^{2+} + 2\\,\\text{e}^-', u(10.8, 11.5) * (1 - u(13, 13.6))],
                ['\\text{Cu}^{2+} + 2\\,\\text{e}^- \\rightarrow \\text{Cu}', u(17.2, 17.9) * (1 - u(19, 19.6))],
                ['\\text{Zn} + \\text{Cu}^{2+} \\rightarrow \\text{Zn}^{2+} + \\text{Cu}', u(28, 28.7)],
              ] as [string, number][]).map(([tex, deck]) => (
                <div key={tex} className="absolute inset-0" style={{ opacity: deck }}><K tex={tex} /></div>
              ))}
            </div>
          </>
        );
      }}
    </Buehne>
  );
}
