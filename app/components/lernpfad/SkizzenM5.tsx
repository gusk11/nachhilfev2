// Bausteine und Standbilder für den Pfad m5 (Wahrscheinlichkeit). Standbilder: [Höhe, Beschreibung, Bild], Breite 340.
// Die Bausteine (Kugel, Socke, Rad, Baum, Tafel …) nutzt auch animation/szenen/m5.tsx, damit Karten und Animationen gleich aussehen.
import { farben } from '@/app/components/animation/stil';

const C = farben();
export const GOLDTEXT = '#8f5d08'; // Gold als Schrift: dunkler, sonst zu blass
export const KROT = '#D9503F'; // rote Kugeln und Felder
export const GRAU = '#b9bec2';
const f1 = (v: number) => v.toFixed(1);

export const Wort = ({ x, y, farbe = C.text, anker = 'middle', gross = 14, deck = 1, children }: { x: number; y: number; farbe?: string; anker?: 'start' | 'middle' | 'end'; gross?: number; deck?: number; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={gross} fontWeight={700} textAnchor={anker} fill={farbe} stroke={C.halo} strokeWidth={3.5} strokeLinejoin="round" paintOrder="stroke" opacity={deck}>{children}</text>
);

/** Bruch mit Bruchstrich, Mitte bei (x, y) */
export const Bruch = ({ x, y, z, n, farbe = C.text, gross = 14, deck = 1 }: { x: number; y: number; z: number | string; n: number | string; farbe?: string; gross?: number; deck?: number }) => {
  const b = Math.max(String(z).length, String(n).length) * gross * 0.32 + 2;
  return (
    <g opacity={deck}>
      <rect x={x - b - 1} y={y - gross * 1.05} width={2 * b + 2} height={gross * 2.1} rx={3} fill={C.halo} />
      <path d={`M${f1(x - b)},${y}H${f1(x + b)}`} stroke={farbe} strokeWidth={1.4} />
      <text x={x} y={y - gross * 0.22} fontSize={gross} fontWeight={700} textAnchor="middle" fill={farbe}>{z}</text>
      <text x={x} y={y + gross * 0.95} fontSize={gross} fontWeight={700} textAnchor="middle" fill={farbe}>{n}</text>
    </g>
  );
};

export const Kugel = ({ x, y, r = 11, farbe = C.blau, deck = 1, text }: { x: number; y: number; r?: number; farbe?: string; deck?: number; text?: string }) => (
  <g opacity={deck}>
    <circle cx={x} cy={y} r={r} fill={farbe} />
    <circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.22} fill="#fff" opacity={0.75} />
    {text && <text x={x} y={y + r * 0.38} fontSize={r * 1.05} fontWeight={700} textAnchor="middle" fill="#fff">{text}</text>}
  </g>
);

/** Socke, Mitte bei (x, y), etwa 24 × 30 */
export const Socke = ({ x, y, farbe, s = 1, deck = 1, frage }: { x: number; y: number; farbe: string; s?: number; deck?: number; frage?: boolean }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})`} opacity={deck}>
    <path d="M-7,-14H4V1Q4,3 6,4L10,6.5Q14,9 12,12.5Q11,14.5 7,14.5Q1,14.5 -3,11Q-7,8 -7,3Z" fill={frage ? '#fff' : farbe} stroke={frage ? C.leise : C.text} strokeWidth={1.3} strokeDasharray={frage ? '3 2.5' : undefined} strokeLinejoin="round" />
    {frage ? <text x={0} y={6} fontSize={14} fontWeight={700} textAnchor="middle" fill={C.text}>?</text> : <path d="M-7,-9.5H4" stroke="#fff" strokeWidth={2} />}
  </g>
);

/** Münze: K = Kopf, Z = Zahl. breit < 1 zeigt sie im Drehen */
export const Muenze = ({ x, y, r = 14, seite, breit = 1, deck = 1 }: { x: number; y: number; r?: number; seite: 'K' | 'Z' | '?'; breit?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.08, breit).toFixed(3)} 1)`} opacity={deck}>
    <circle r={r} fill={seite === 'K' ? '#f0b73a' : seite === 'Z' ? '#c9ced1' : '#fff'} stroke={seite === '?' ? C.leise : seite === 'K' ? '#a9720c' : '#80888d'} strokeWidth={1.4} strokeDasharray={seite === '?' ? '3 3' : undefined} />
    <text y={r * 0.38} fontSize={r * 1.05} fontWeight={700} textAnchor="middle" fill={C.text}>{seite}</text>
  </g>
);

/** Person als einfache Figur, (x, y) ist der Boden */
export const Person = ({ x, y, farbe = C.blau, s = 1, name, deck = 1 }: { x: number; y: number; farbe?: string; s?: number; name?: string; deck?: number }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})`} opacity={deck}>
    <path d="M-11,0V-13Q-11,-22 0,-22Q11,-22 11,-13V0Z" fill={farbe} />
    <circle cy={-29} r={8} fill="#f2c9a4" stroke={C.text} strokeWidth={1} />
    <path d="M-8,-30Q-8,-38 0,-38Q8,-38 8,-30Q3,-34 -8,-30Z" fill="#5b4636" />
    {name && <text y={-6} fontSize={13} fontWeight={700} textAnchor="middle" fill="#fff">{name}</text>}
  </g>
);

export type Feld = { teil: number; farbe: string; text?: string; hell?: boolean; deck?: number };
/** Glücksrad mit Zeiger oben. dreh in Grad im Uhrzeigersinn, teil sind Anteile mit Summe 1 */
export const Rad = ({ x, y, r, felder, dreh = 0, gross = 13, stand }: { x: number; y: number; r: number; felder: Feld[]; dreh?: number; gross?: number; stand?: boolean }) => {
  const start = felder.map((_, i) => felder.slice(0, i).reduce((a, f) => a + f.teil, 0));
  const ecke = (a: number, q = r) => `${(q * Math.sin(2 * Math.PI * a)).toFixed(2)},${(-q * Math.cos(2 * Math.PI * a)).toFixed(2)}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      {stand && <path d={`M-4,0L-${r * 0.55},${r + 18}M4,0L${r * 0.55},${r + 18}`} stroke="#8a7763" strokeWidth={5} strokeLinecap="round" />}
      <g transform={`rotate(${dreh.toFixed(2)})`}>
        {felder.map((f, i) => (
          <path key={i} d={`M0,0L${ecke(start[i])}A${r},${r} 0 ${f.teil > 0.5 ? 1 : 0} 1 ${ecke(start[i] + f.teil)}Z`} fill={f.farbe} stroke="#fff" strokeWidth={1.6} opacity={f.deck ?? 1} />
        ))}
        {felder.map((f, i) => {
          if (!f.text) return null;
          const [tx, ty] = ecke(start[i] + f.teil / 2, r * 0.66).split(',');
          return <text key={i} transform={`translate(${tx} ${ty}) rotate(${(-dreh).toFixed(2)})`} y={gross * 0.36} fontSize={gross} fontWeight={700} textAnchor="middle" fill={f.hell ? '#fff' : C.text}>{f.text}</text>;
        })}
        <circle r={r} fill="none" stroke={C.text} strokeWidth={2} />
      </g>
      <circle r={r * 0.1} fill={C.text} />
      <path d={`M-7,${-r - 11}H7L0,${-r + 5}Z`} fill={C.text} stroke="#fff" strokeWidth={1.2} />
    </g>
  );
};

/** Reißzwecke: Kopf (Spitze nach oben) oder Seite */
export const Zwecke = ({ x, y, dreh = 0, s = 1, deck = 1 }: { x: number; y: number; dreh?: number; s?: number; deck?: number }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${dreh.toFixed(1)}) scale(${s})`} opacity={deck}>
    <path d="M-1.6,2L0,-15L1.6,2Z" fill="#8d979c" stroke="#5d666b" strokeWidth={0.6} />
    <path d="M-11,2H11Q11,8 0,8Q-11,8 -11,2Z" fill={C.gelb} stroke={C.text} strokeWidth={1.2} strokeLinejoin="round" />
  </g>
);

/** Würfelbild, Mitte bei (x, y) */
export const Wuerfel = ({ x, y, a, s = 26, farbe = '#fff', punkt = C.text, deck = 1, dreh = 0 }: { x: number; y: number; a: number; s?: number; farbe?: string; punkt?: string; deck?: number; dreh?: number }) => {
  const e = 0.27, alle: Record<string, [number, number]> = { m: [0, 0], a: [-e, -e], b: [e, e], c: [e, -e], d: [-e, e], l: [-e, 0], r: [e, 0] };
  const bild = ['', 'm', 'ab', 'mab', 'abcd', 'mabcd', 'abcdlr'][a];
  return (
    <g transform={`translate(${x} ${y}) rotate(${dreh})`} opacity={deck}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.2} fill={farbe} stroke={C.text} strokeWidth={1.4} />
      {[...bild].map((p) => <circle key={p} cx={alle[p][0] * s} cy={alle[p][1] * s} r={s * 0.095} fill={punkt} />)}
    </g>
  );
};

export const FIGUR = ['#E0533F', '#E39B1B', '#5E9E45', '#1F9CC0', '#8E5FC0', '#D147A8'];
/** Sammelfigur 1 bis 6 aus der Müslipackung, (x, y) ist die Mitte */
export const Figur = ({ x, y, nr, s = 1, deck = 1, leer }: { x: number; y: number; nr: number; s?: number; deck?: number; leer?: boolean }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})`} opacity={deck}>
    <path d="M-9,13V2Q-9,-13 0,-13Q9,-13 9,2V13L4.5,9.5L0,13L-4.5,9.5Z" fill={leer ? '#eceeef' : FIGUR[nr - 1]} stroke={leer ? GRAU : C.text} strokeWidth={1.1} strokeLinejoin="round" strokeDasharray={leer ? '3 2' : undefined} />
    {!leer && <path d="M-5,-4.5a2.4,2.4 0 1 0 4.6,0a2.4,2.4 0 1 0 -4.6,0M0.6,-4.5a2.4,2.4 0 1 0 4.6,0a2.4,2.4 0 1 0 -4.6,0" fill="#fff" />}
    {!leer && <path d="M-2.4,-4.2h0.1M3.2,-4.2h0.1" stroke={C.text} strokeWidth={2.4} strokeLinecap="round" />}
    <text y={8} fontSize={9} fontWeight={700} textAnchor="middle" fill={leer ? C.leise : '#fff'}>{nr}</text>
  </g>
);

/** Müslipackung, (x, y) ist die Mitte unten */
export const Packung = ({ x, y, s = 1, deck = 1 }: { x: number; y: number; s?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={deck}>
    <rect x={-17} y={-48} width={34} height={48} rx={3} fill="#f3e3bf" stroke={C.text} strokeWidth={1.4} />
    <rect x={-17} y={-48} width={34} height={13} rx={3} fill={C.gelb} stroke={C.text} strokeWidth={1.4} />
    <text y={-38} fontSize={9} fontWeight={700} textAnchor="middle" fill={C.text}>MÜSLI</text>
    <path d="M-11,-15H11Q9,-5 0,-5Q-9,-5 -11,-15Z" fill="#fff" stroke={C.text} strokeWidth={1.2} />
    {[-6, 0, 6].map((d) => <circle key={d} cx={d} cy={-17} r={2.6} fill="#c98a2b" />)}
  </g>
);

/** Teststreifen: ein Strich = negativ, zwei Striche = positiv */
export const Teststreifen = ({ x, y, positiv, s = 1, deck = 1 }: { x: number; y: number; positiv: boolean; s?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={deck}>
    <rect x={-46} y={-13} width={92} height={26} rx={8} fill="#fff" stroke={C.text} strokeWidth={1.6} />
    <rect x={-18} y={-7} width={36} height={14} rx={3} fill="#eef3f5" stroke={GRAU} />
    <path d="M-8,-5.5V5.5" stroke={KROT} strokeWidth={3} />
    {positiv && <path d="M7,-5.5V5.5" stroke={KROT} strokeWidth={3} />}
    <circle cx={33} r={6} fill="#eef3f5" stroke={GRAU} />
  </g>
);

export const Bus = ({ x, y, s = 1, deck = 1 }: { x: number; y: number; s?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={deck}>
    <rect x={-20} y={-20} width={40} height={17} rx={4} fill={C.gelb} stroke={C.text} strokeWidth={1.3} />
    <path d="M-16,-16h7v6h-7zM-6.5,-16h7v6h-7zM3,-16h7v6h-7zM12.5,-16h4v6h-4z" fill="#fff" />
    {[-11, 11].map((r) => <circle key={r} cx={r} cy={-3} r={3.8} fill={C.text} stroke="#fff" strokeWidth={1} />)}
  </g>
);
export const Rolli = ({ x, y, s = 1, deck = 1 }: { x: number; y: number; s?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={deck} fill="none" stroke={C.blau} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
    <circle cx={-10} cy={-6} r={6} /><circle cx={10} cy={-6} r={6} />
    <path d="M-10,-6L-5,-15H6L10,-6M-5,-15L0,-6H-10M0,-6L6,-15M-7,-18H-2M6,-15L5,-19H9" />
  </g>
);
export const Uhr = ({ x, y, r = 9, spaet, deck = 1 }: { x: number; y: number; r?: number; spaet?: boolean; deck?: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={deck}>
    <circle r={r} fill="#fff" stroke={spaet ? KROT : C.gruen} strokeWidth={2} />
    <path d={spaet ? `M0,0V${-r * 0.65}M0,0L${r * 0.5},${r * 0.35}` : `M0,0V${-r * 0.65}M0,0L${-r * 0.55},${-r * 0.1}`} stroke={C.text} strokeWidth={1.7} strokeLinecap="round" />
  </g>
);
export const Wolke = ({ x, y, regen = 1 }: { x: number; y: number; regen?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-14,5Q-20,5 -20,-1Q-20,-7 -13,-7Q-11,-14 -3,-14Q5,-14 7,-8Q16,-9 16,-1Q16,5 10,5Z" fill="#9fb2bb" />
    <path d="M-11,9l-2,6M-2,9l-2,6M7,9l-2,6" stroke={C.blau} strokeWidth={2} strokeLinecap="round" opacity={regen} />
  </g>
);
export const Sonne = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4).map((w) => `M${f1(11 * Math.cos(w))},${f1(11 * Math.sin(w))}L${f1(15 * Math.cos(w))},${f1(15 * Math.sin(w))}`).join('')} stroke={C.gelb} strokeWidth={2} strokeLinecap="round" />
    <circle r={8} fill={C.gelb} />
  </g>
);
export const Schirm = ({ x, y, s = 1, deck = 1 }: { x: number; y: number; s?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={deck}>
    <path d="M0,-14V12Q0,17 5,16" fill="none" stroke={C.text} strokeWidth={2} strokeLinecap="round" />
    <path d="M-18,0Q-17,-16 0,-16Q17,-16 18,0Q13.5,-4 9,0Q4.5,-4 0,0Q-4.5,-4 -9,0Q-13.5,-4 -18,0Z" fill={C.lila} stroke={C.text} strokeWidth={1.2} strokeLinejoin="round" />
  </g>
);
export const Ball = ({ x, y, r = 8, deck = 1, dreh = 0 }: { x: number; y: number; r?: number; deck?: number; dreh?: number }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${dreh.toFixed(0)})`} opacity={deck}>
    <circle r={r} fill="#E07B2E" stroke="#7a3d10" strokeWidth={1.2} />
    <path d={`M${-r},0H${r}M0,${-r}V${r}`} stroke="#7a3d10" strokeWidth={1} />
  </g>
);
/** Korb mit Brett, (x, y) ist die Mitte des Rings. Der Ball kommt von links. */
export const Korb = ({ x, y, boden }: { x: number; y: number; boden: number }) => (
  <g>
    <path d={`M${x + 24},${boden}V${y - 10}`} stroke="#7d868b" strokeWidth={4} />
    <rect x={x + 16} y={y - 32} width={5} height={40} rx={2} fill="#fff" stroke={C.text} strokeWidth={1.4} />
    <path d={`M${x - 12},${y}L${x - 7},${y + 17}H${x + 7}L${x + 12},${y}M${x - 5},${y}L${x},${y + 17}L${x + 5},${y}`} fill="none" stroke="#9aa3a8" strokeWidth={1.2} />
    <path d={`M${x - 13},${y}H${x + 16}`} stroke={KROT} strokeWidth={3.2} strokeLinecap="round" />
  </g>
);
/** kleines Zeichen für Treffer oder daneben */
export const Wurf = ({ x, y, treffer, r = 10, deck = 1 }: { x: number; y: number; treffer: boolean; r?: number; deck?: number }) => (
  <g opacity={deck}>
    {treffer ? <Ball x={x} y={y} r={r} /> : (
      <>
        <circle cx={x} cy={y} r={r} fill="#fff" stroke={GRAU} strokeWidth={1.8} />
        <path d={`M${x - r * 0.4},${y - r * 0.4}l${r * 0.8},${r * 0.8}m0,${-r * 0.8}l${-r * 0.8},${r * 0.8}`} stroke="#7d868b" strokeWidth={2} strokeLinecap="round" />
      </>
    )}
  </g>
);
export const Ticket = ({ x, y, s = 1, deck = 1 }: { x: number; y: number; s?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={deck}>
    <path d="M-20,-11H20V-4A4,4 0 0 0 20,4V11H-20V4A4,4 0 0 0 -20,-4Z" fill={C.gelb} stroke={C.text} strokeWidth={1.3} strokeLinejoin="round" />
    <path d="M10,-9V9" stroke={C.text} strokeWidth={1} strokeDasharray="2 2" />
    <path d="M-7,5V-6L3,-8V3" fill="none" stroke={C.text} strokeWidth={1.5} />
    <circle cx={-9.2} cy={5} r={2.4} fill={C.text} /><circle cx={0.8} cy={3} r={2.4} fill={C.text} />
  </g>
);

/** Ast eines Baumdiagramms von (x1, y1) nach (x2, y2), an = Anteil, der schon gezeichnet ist */
export const Ast = ({ x1, y1, x2, y2, an = 1, farbe = '#9aa3a8', breite = 2, deck = 1 }: { x1: number; y1: number; x2: number; y2: number; an?: number; farbe?: string; breite?: number; deck?: number }) =>
  an <= 0 ? null : <path d={`M${x1},${y1}L${f1(x1 + (x2 - x1) * an)},${f1(y1 + (y2 - y1) * an)}`} stroke={farbe} strokeWidth={breite} strokeLinecap="round" opacity={deck} />;

/** Vierfeldertafel: Zeilen und Spalten mit Summe. werte[Zeile][Spalte], Felder können leer bleiben. */
export function Tafel({ y = 6, spalten, zeilen, werte, farbe = {}, frage, hoehe = 32 }: { y?: number; spalten: [string, string]; zeilen: [string, string]; werte: string[][]; farbe?: Record<string, string>; /** Feld „Zeile,Spalte“ mit Fragezeichen */ frage?: string; hoehe?: number }) {
  const X = [8, 114, 188, 262, 332], h = hoehe;
  const kopf = [...spalten, 'Summe'], links = [...zeilen, 'Summe'];
  return (
    <g>
      {Object.entries(farbe).map(([k, f]) => { const [z, s] = k.split(',').map(Number); return <rect key={k} x={X[s + 1]} y={y + (z + 1) * h} width={X[s + 2] - X[s + 1]} height={h} fill={f} />; })}
      {kopf.map((n, s) => <text key={n} x={(X[s + 1] + X[s + 2]) / 2} y={y + h * 0.64} fontSize={13} fontWeight={700} textAnchor="middle" fill={s < 2 ? C.blau : C.leise}>{n}</text>)}
      {links.map((n, z) => <text key={n} x={X[1] - 8} y={y + (z + 1) * h + h * 0.64} fontSize={13} fontWeight={700} textAnchor="end" fill={z < 2 ? GOLDTEXT : C.leise}>{n}</text>)}
      {werte.map((zeile, z) => zeile.map((w, s) => {
        const q = frage === `${z},${s}`;
        return <text key={`${z}${s}`} x={(X[s + 1] + X[s + 2]) / 2} y={y + (z + 1) * h + h * 0.67} fontSize={q ? 19 : 16} fontWeight={z < 2 && s < 2 ? 700 : 600} textAnchor="middle" fill={q ? C.lila : z < 2 && s < 2 ? C.text : C.leise}>{q ? '?' : w}</text>;
      }))}
      <path d={`M${X[1]},${y}V${y + 4 * h}M${X[0]},${y + h}H${X[4]}`} stroke={C.achse} strokeWidth={1.8} />
      <path d={`M${X[2]},${y}V${y + 4 * h}M${X[0]},${y + 2 * h}H${X[4]}`} stroke={GRAU} strokeWidth={1} />
      <path d={`M${X[3]},${y}V${y + 4 * h}M${X[0]},${y + 3 * h}H${X[4]}`} stroke={GRAU} strokeWidth={1.8} />
    </g>
  );
}

const Tisch = ({ y }: { y: number }) => <path d={`M20,${y}H320`} stroke="#c9c7c0" strokeWidth={5} strokeLinecap="round" />;
export const SCHWARZ = '#3a3d42';
export const RAD10: Feld[] = [10, 0, 2, 0, 0, 2, 0, 0, 2, 0].map((w) => ({ teil: 0.1, farbe: w === 10 ? C.gelb : w === 2 ? C.blau : '#e3e6e8', text: w ? `${w} €` : '0', hell: w === 2 }));

/** Baum mit zwei Stufen. Beschriftung: Brüche der sechs Äste [links, rechts, links-links, …] */
function SockenBaum({ brueche }: { brueche: [number, number][] }) {
  const O = [170, 14], M = [[90, 74], [250, 74]], U = [[45, 146], [135, 146], [205, 146], [295, 146]];
  const farbe = (i: number) => (i % 2 ? '#fff' : SCHWARZ);
  return (
    <>
      {M.map(([x, y], i) => <Ast key={i} x1={O[0]} y1={O[1]} x2={x} y2={y - 16} />)}
      {U.map(([x, y], i) => <Ast key={i} x1={M[i >> 1][0]} y1={M[i >> 1][1] + 16} x2={x} y2={y - 16} />)}
      <Bruch x={122} y={36} z={brueche[0][0]} n={brueche[0][1]} />
      <Bruch x={218} y={36} z={brueche[1][0]} n={brueche[1][1]} />
      {U.map(([x], i) => <Bruch key={i} x={x + (i % 2 ? -14 : 14)} y={110} z={brueche[i + 2][0]} n={brueche[i + 2][1]} gross={13} />)}
      {M.map(([x, y], i) => <Socke key={i} x={x} y={y} farbe={farbe(i)} />)}
      {U.map(([x, y], i) => <Socke key={i} x={x} y={y} farbe={farbe(i)} />)}
    </>
  );
}

const AMPEL = (x: number, gruen: string) => (
  <g key={x}>
    <path d={`M${x},112V58`} stroke={C.text} strokeWidth={4} />
    <rect x={x - 13} y={6} width={26} height={62} rx={6} fill={C.text} />
    {[['#6b3a34', 17], ['#6b5a34', 37], ['#6fd06f', 57]].map(([f, d]) => <circle key={d} cx={x} cy={Number(d)} r={7} fill={String(f)} />)}
    <Wort x={x + 22} y={62} anker="start" farbe={C.gruen}>{gruen}</Wort>
  </g>
);

export const SKIZZEN_M5 = {
  'm5-zwecke': [86, 'Eine Reißzwecke liegt auf dem Kopf mit der Spitze nach oben, eine andere auf der Seite.', (
    <g key="a"><Tisch y={56} /><Zwecke x={95} y={43} s={1.4} /><Zwecke x={240} y={42} s={1.4} dreh={118} /><Wort x={95} y={80}>Kopf</Wort><Wort x={240} y={80}>Seite</Wort></g>
  )],
  'm5-wuerfel': [62, 'Sechs Würfelseiten, die 5 und die 6 sind farbig.', (
    <g key="b">{[1, 2, 3, 4, 5, 6].map((a) => <Wuerfel key={a} x={a * 52 - 12} y={31} a={a} s={38} farbe={a > 4 ? C.blau : '#fff'} punkt={a > 4 ? '#fff' : C.text} />)}</g>
  )],
  'm5-rad8': [156, 'Glücksrad mit 8 gleich großen Feldern, 3 davon gold.', (
    <Rad key="c" x={170} y={82} r={66} felder={[1, 0, 0, 1, 0, 1, 0, 0].map((g) => ({ teil: 1 / 8, farbe: g ? C.gelb : C.blauHell }))} />
  )],
  'm5-regen': [70, 'Regenwolke und Sonne', <g key="d"><Wolke x={110} y={34} /><Sonne x={230} y={34} /></g>],
  'm5-schublade': [96, 'Schublade mit 3 blauen und 2 gelben Socken. Eine blaue ist schon gezogen, die zweite noch offen.', (
    <g key="e">
      <rect x={14} y={14} width={196} height={70} rx={8} fill="#efe6d8" stroke="#8a7763" strokeWidth={2.4} />
      {[0, 0, 1, 1].map((g, i) => <Socke key={i} x={42 + i * 44} y={48} farbe={g ? C.gelb : C.blau} s={1.25} />)}
      <Socke x={252} y={48} farbe={C.blau} s={1.35} /><Socke x={304} y={48} farbe="" frage s={1.35} />
    </g>
  )],
  'm5-baum-frage': [170, 'Schublade mit 4 schwarzen und 2 weißen Socken als Baumdiagramm mit zwei Stufen.', <SockenBaum key="f" brueche={[[4, 6], [2, 6], [3, 5], [2, 5], [4, 5], [1, 5]]} />],
  'm5-rad5': [140, 'Glücksrad mit 5 gleich großen Feldern, eines davon gold.', (
    <Rad key="g" x={170} y={76} r={58} felder={[1, 0, 0, 0, 0].map((g) => ({ teil: 0.2, farbe: g ? C.gelb : C.blauHell }))} />
  )],
  'm5-wuerfel4': [62, 'Vier Würfe mit einem Würfel, noch unbekannt.', (
    <g key="h">{[2, 6, 3, 1].map((a, i) => <Wuerfel key={i} x={68 + i * 68} y={31} a={a} s={38} farbe={a === 6 ? C.gelb : '#fff'} dreh={[-7, 5, -3, 8][i]} />)}</g>
  )],
  'm5-freikarten': [106, 'Fünf Freunde und zwei Freikarten.', (
    <g key="i">{['A', 'B', 'C', 'D', 'E'].map((n, i) => <Person key={n} x={46 + i * 62} y={96} name={n} farbe={[C.blau, C.gruen, C.lila, KROT, GOLDTEXT][i]} s={1.1} />)}<Ticket x={140} y={20} /><Ticket x={200} y={20} /></g>
  )],
  'm5-podest': [120, 'Siegerpodest mit den Plätzen 1, 2 und 3.', (
    <g key="j">
      {[[110, 26, '2'], [170, 42, '1'], [230, 16, '3']].map(([x, h, n]) => <g key={n}><rect x={Number(x) - 29} y={112 - Number(h)} width={58} height={h} fill={n === '1' ? C.gelb : n === '2' ? '#cfd5d8' : '#d2a27c'} stroke={C.text} strokeWidth={1.4} /><Person x={Number(x)} y={111 - Number(h)} farbe={C.blau} s={0.95} /><text x={x} y={109} fontSize={13} fontWeight={700} textAnchor="middle" fill={C.text}>{n}</text></g>)}
    </g>
  )],
  'm5-haende': [156, 'Sechs Personen im Kreis, jede gibt jeder die Hand.', (() => {
    const p = Array.from({ length: 6 }, (_, i) => [170 + 64 * Math.sin((i * Math.PI) / 3), 78 - 62 * Math.cos((i * Math.PI) / 3)]);
    return <g key="k">{p.flatMap((a, i) => p.slice(i + 1).map((b, j) => <path key={`${i}-${j}`} d={`M${f1(a[0])},${f1(a[1])}L${f1(b[0])},${f1(b[1])}`} stroke={C.blauHell} strokeWidth={2.4} />))}{p.map(([x, y], i) => <Kugel key={i} x={+f1(x)} y={+f1(y)} r={13} farbe={C.blau} text={String(i + 1)} />)}</g>;
  })()],
  'm5-muesli': [84, 'Müslipackung und sechs verschiedene Figuren zum Sammeln.', (
    <g key="l"><Packung x={48} y={76} s={1.3} />{[1, 2, 3, 4, 5, 6].map((n) => <Figur key={n} x={78 + n * 40} y={48} nr={n} s={1.3} />)}</g>
  )],
  'm5-ziffern': [60, 'Fünf Zufallsziffern: 3, 8, 0, 6, 9.', (
    <g key="m">{[3, 8, 0, 6, 9].map((z, i) => <g key={i}><rect x={34 + i * 56} y={8} width={44} height={44} rx={8} fill="#fff" stroke={C.text} strokeWidth={1.8} /><text x={56 + i * 56} y={39} fontSize={25} fontWeight={700} textAnchor="middle" fill={C.text}>{z}</text></g>)}</g>
  )],
  'm5-test': [64, 'Schnelltest mit zwei Strichen: positiv.', <g key="n"><Teststreifen x={128} y={32} positiv s={1.5} /><Wort x={216} y={37} anker="start">positiv</Wort></g>],
  'm5-kino-frage': [142, 'Vierfeldertafel zu 100 Kinogästen, das Feld weder Popcorn noch Getränk ist offen.', <Tafel key="o" spalten={['Popcorn', 'kein P.']} zeilen={['Getränk', 'kein Getränk']} werte={[['35', '', '45'], ['', '?', ''], ['60', '', '100']]} frage="1,1" />],
  'm5-kino': [142, 'Vollständige Vierfeldertafel zu 100 Kinogästen.', <Tafel key="p" spalten={['Popcorn', 'kein P.']} zeilen={['Getränk', 'kein Getränk']} werte={[['35', '10', '45'], ['25', '30', '55'], ['60', '40', '100']]} />],
  'm5-baelle': [142, 'Vierfeldertafel zu 1000 Bällen, noch ohne innere Felder.', <Tafel key="q" spalten={['kaputt', 'gut']} zeilen={['aussortiert', 'bleibt']} werte={[['', '', ''], ['', '', ''], ['100', '900', '1000']]} />],
  'm5-test-tafel': [142, 'Vierfeldertafel zum Schnelltest, Zeile positiv hervorgehoben.', <Tafel key="r" spalten={['krank', 'gesund']} zeilen={['positiv', 'negativ']} werte={[['18', '49', '67'], ['2', '931', '933'], ['20', '980', '1000']]} farbe={{ '0,0': C.gelbHell, '0,1': '#fdf3df', '0,2': '#fdf3df' }} />],
  'm5-muenzen': [50, 'Fünfmal Kopf, der sechste Wurf ist offen.', <g key="s">{[0, 1, 2, 3, 4, 5].map((i) => <Muenze key={i} x={45 + i * 50} y={25} r={19} seite={i < 5 ? 'K' : '?'} />)}</g>],
  'm5-ampeln': [118, 'Zwei Ampeln: Die erste ist mit 60 % grün, die zweite mit 50 %.', <g key="t">{AMPEL(90, '60 %')}{AMPEL(225, '50 %')}<path d="M10,114H330" stroke="#c9c7c0" strokeWidth={5} strokeLinecap="round" /></g>],
  'm5-rad-rb': [140, 'Glücksrad mit einem roten, einem blauen und zwei grauen Feldern.', <Rad key="u" x={170} y={76} r={58} felder={[{ teil: 0.25, farbe: KROT, text: 'Rot', hell: true }, { teil: 0.25, farbe: '#e3e6e8' }, { teil: 0.25, farbe: C.blau, text: 'Blau', hell: true }, { teil: 0.25, farbe: '#e3e6e8' }]} />],
  'm5-wurf3': [96, 'Freiwurf: Mia wirft auf den Korb.', (
    <g key="v"><path d="M10,90H330" stroke="#c9c7c0" strokeWidth={5} strokeLinecap="round" /><Person x={70} y={88} farbe={C.blau} s={1.1} /><path d="M86,42Q160,-22 246,30" fill="none" stroke={GRAU} strokeWidth={1.8} strokeDasharray="5 5" /><Ball x={166} y={9} /><Korb x={252} y={42} boden={88} /></g>
  )],
  'm5-wuerfe5': [40, 'Fünf Freiwürfe: vier Treffer und ein Fehlwurf.', <g key="w">{[1, 1, 0, 1, 1].map((w, i) => <Wurf key={i} x={70 + i * 50} y={20} r={14} treffer={!!w} />)}</g>],
  'm5-rad10': [192, 'Glücksrad mit 10 gleich großen Feldern: einmal 10 Euro, dreimal 2 Euro, sechsmal 0 Euro.', <Rad key="x" x={170} y={88} r={72} felder={RAD10} stand />],
  'm5-lose': [66, 'Zehn Lose: eines bringt 5 Euro, vier bringen 1 Euro, fünf sind Nieten.', (
    <g key="y">{[5, 1, 1, 1, 1, 0, 0, 0, 0, 0].map((w, i) => <g key={i}><rect x={8 + i * 33} y={12} width={28} height={42} rx={4} fill={w === 5 ? C.gelb : w ? C.blau : '#e9ebec'} stroke={C.text} strokeWidth={1.2} /><text x={22 + i * 33} y={38} fontSize={13} fontWeight={700} textAnchor="middle" fill={w === 1 ? '#fff' : C.text}>{w ? `${w} €` : '0'}</text></g>)}</g>
  )],
} satisfies Record<string, [hoehe: number, text: string, bild: React.ReactNode]>;
