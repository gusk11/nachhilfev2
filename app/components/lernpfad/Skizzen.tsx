// Ruhige Standbilder für Karten und als Platzhalter, bis eine Animation fertig ist. Nur Daten, keine Funktionen (Karten gehen als JSON durch die API).

import { SKIZZEN_C2 } from './SkizzenC2';
import { SKIZZEN_C7 } from './SkizzenC7';
import { SKIZZEN_M6 } from './SkizzenM6';

export type Saeule = { name: string; wert: number; /** Text über der Säule, sonst der Wert */ anzeige?: string; farbe?: string };
export type SkizzeId = 'leitet' | 'leitet-frage' | 'proton' | 'proton-frage' | 'neutralisation' | 'naoh' | 'teilchen' | 'hydroxide' | 'kristall' | keyof typeof SKIZZEN_C2 | keyof typeof SKIZZEN_C7 | keyof typeof SKIZZEN_M6;

const ROT = '#d9503f', BLAU = '#1a7f9e', LILA = '#8E5FC0', GRAU = '#7b838c', TEXT = '#161719', LEISE = '#5f5f5c', WASSER = '#e3f1f6', LINIE = '#c9d3d7';

/** Säulendiagramm, Höhen maßstäblich (kleine Werte bleiben als Strich sichtbar) */
export function Saeulen({ saeulen }: { saeulen: Saeule[] }) {
  const max = Math.max(...saeulen.map((s) => s.wert)), W = 340, B = W / saeulen.length;
  return (
    <svg viewBox={`0 0 ${W} 200`} className="w-full max-w-[420px] mx-auto block" role="img" aria-label={saeulen.map((s) => `${s.name}: ${s.anzeige ?? s.wert}`).join(', ')}>
      {saeulen.map((s, i) => {
        const h = Math.max(2, (s.wert / max) * 138), x = B * (i + 0.5), b = Math.min(56, B * 0.62);
        return (
          <g key={s.name}>
            <rect x={x - b / 2} y={168 - h} width={b} height={h} rx={Math.min(5, h / 2)} fill={s.farbe ?? ROT} />
            <text x={x} y={160 - h} fontSize={14} fontWeight={700} textAnchor="middle" fill={TEXT}>{s.anzeige ?? s.wert}</text>
            <text x={x} y={188} fontSize={14} fontWeight={600} textAnchor="middle" fill={LEISE}>{s.name}</text>
          </g>
        );
      })}
      <line x1={8} x2={W - 8} y1={168} y2={168} stroke={LINIE} strokeWidth={2} />
    </svg>
  );
}

const Ion = ({ x, y, f, t, r = 12 }: { x: number; y: number; f: string; t: string; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={f} />
    <text x={x} y={y + r * 0.32} fontSize={r * (t.length > 3 ? 0.72 : 0.86)} fontWeight={700} textAnchor="middle" fill="#fff">{t}</text>
  </g>
);
const Titel = ({ x, y = 16, children }: { x: number; y?: number; children: string }) => (
  <text x={x} y={y} fontSize={14} fontWeight={600} textAnchor="middle" fill={TEXT}>{children}</text>
);
const Pfeil = ({ d }: { d: string }) => <path d={d} fill="none" stroke={TEXT} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />;
const Glas = ({ x, y, b = 130, h = 96, farbe = WASSER }: { x: number; y: number; b?: number; h?: number; farbe?: string }) => (
  <g>
    <rect x={x + 2} y={y + 16} width={b - 4} height={h - 18} rx={6} fill={farbe} />
    <path d={`M${x} ${y}V${y + h - 8}q0 8 8 8H${x + b - 8}q8 0 8 -8V${y}`} fill="none" stroke="#6d7b80" strokeWidth={2.5} strokeLinecap="round" />
  </g>
);
const Lampe = ({ x, y, an }: { x: number; y: number; an: boolean | null }) => (
  <g>
    {an && Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return <line key={i} x1={x + 17 * Math.cos(a)} y1={y + 17 * Math.sin(a)} x2={x + 23 * Math.cos(a)} y2={y + 23 * Math.sin(a)} stroke="#e0a021" strokeWidth={2.5} strokeLinecap="round" />;
    })}
    <circle cx={x} cy={y} r={12} fill={an ? '#f7c948' : '#eceeef'} stroke="#6d7b80" strokeWidth={2} />
    <path d={an === null ? '' : `M${x - 5} ${y + 3}l3 -6l4 6l3 -6`} fill="none" stroke="#6d7b80" strokeWidth={1.5} />
    {an === null && <text x={x} y={y + 5} fontSize={14} fontWeight={700} textAnchor="middle" fill={TEXT}>?</text>}
    <rect x={x - 5} y={y + 12} width={10} height={6} rx={2} fill="#6d7b80" />
  </g>
);

function Leitet({ frage }: { frage: boolean }) {
  const frei: [number, number, 0 | 1][] = [[212, 92, 0], [252, 112, 1], [290, 90, 0], [222, 140, 1], [262, 146, 0], [300, 128, 1]];
  return (
    <>
      <Titel x={82}>fest</Titel>
      <Titel x={256}>in Wasser gelöst</Titel>
      <Lampe x={82} y={44} an={frage ? null : false} />
      <Lampe x={256} y={44} an={frage ? null : true} />
      {Array.from({ length: 12 }, (_, i) => <Ion key={i} x={43 + (i % 4) * 26} y={92 + Math.floor(i / 4) * 26} f={(i + Math.floor(i / 4)) % 2 ? BLAU : LILA} t={(i + Math.floor(i / 4)) % 2 ? 'OH⁻' : 'Na⁺'} />)}
      <Glas x={190} y={66} b={132} h={102} />
      {frei.map(([x, y, a], i) => <Ion key={i} x={x} y={y} f={a ? BLAU : LILA} t={a ? 'OH⁻' : 'Na⁺'} />)}
      {!frage && <Pfeil d="M226 92h12m-4 -4l4 4l-4 4M286 128h-12m4 -4l-4 4l4 4M276 146h12m-4 -4l4 4l-4 4" />}
    </>
  );
}

function Proton({ frage }: { frage: boolean }) {
  return (
    <>
      <Ion x={50} y={80} f={ROT} t="H₃O⁺" r={28} />
      <Ion x={136} y={80} f={BLAU} t="OH⁻" r={28} />
      {frage ? <text x={93} y={36} fontSize={22} fontWeight={700} textAnchor="middle" fill={TEXT}>?</text> : (
        <>
          <Pfeil d="M60 46C74 24 110 24 124 44m-1 -9l1 9l-9 -1" />
          <Ion x={92} y={29} f="#fff" t="" r={12} />
          <text x={92} y={34} fontSize={14} fontWeight={700} textAnchor="middle" fill={ROT}>H⁺</text>
        </>
      )}
      <Pfeil d="M182 80h30m-7 -6l7 6l-7 6" />
      {frage ? <text x={272} y={90} fontSize={28} fontWeight={700} textAnchor="middle" fill={TEXT}>?</text> : (
        <>
          <Ion x={246} y={80} f="#5b9fb5" t="H₂O" r={24} />
          <Ion x={302} y={80} f="#5b9fb5" t="H₂O" r={24} />
        </>
      )}
    </>
  );
}

function NeutralisationBild() {
  return (
    <>
      <Titel x={62}>Temperatur</Titel>
      <path d="M52 40a8 8 0 0 1 16 0v78a15 15 0 1 1 -16 0Z" fill="#fff" stroke="#6d7b80" strokeWidth={2.5} />
      <path d="M60 62v64" stroke={ROT} strokeWidth={8} strokeLinecap="round" />
      <circle cx={60} cy={131} r={10} fill={ROT} />
      <Pfeil d="M92 118V62m-6 7l6 -7l6 7" />
      <Titel x={232}>Leitfähigkeit</Titel>
      <Pfeil d="M150 30V142H326" />
      <path d="M154 42L240 118L320 88" fill="none" stroke={BLAU} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={240} x2={240} y1={118} y2={142} stroke={LEISE} strokeDasharray="4 4" strokeWidth={1.5} />
      <circle cx={240} cy={118} r={5} fill={BLAU} />
      <text x={240} y={160} fontSize={13} fontWeight={600} textAnchor="middle" fill={LEISE}>Neutralpunkt</text>
    </>
  );
}

function Naoh() {
  const felder = ['weißer Feststoff', 'zerfließt an Luft', 'wird heiß', 'stark ätzend'];
  return (
    <>
      {felder.map((f, i) => <text key={f} x={i % 2 ? 255 : 85} y={i < 2 ? 88 : 186} fontSize={13} fontWeight={600} textAnchor="middle" fill={TEXT}>{f}</text>)}
      {[[62, 60], [84, 62], [106, 59], [73, 46], [96, 45], [85, 32]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={12} ry={8} fill="#fff" stroke="#9aa6ab" strokeWidth={2} />)}
      <path d="M206 64c4 -10 24 -6 32 -10c14 -6 34 -2 40 4c12 2 26 0 26 7c0 8 -98 8 -98 -1Z" fill="#bfe0ea" />
      <ellipse cx={246} cy={52} rx={12} ry={7} fill="#fff" stroke="#9aa6ab" strokeWidth={2} />
      <ellipse cx={268} cy={54} rx={9} ry={5} fill="#fff" stroke="#9aa6ab" strokeWidth={2} />
      <Pfeil d="M236 14v20m-5 -5l5 5l5 -5M276 14v20m-5 -5l5 5l5 -5" />
      <Glas x={48} y={108} b={74} h={58} />
      <path d="M85 104v36" stroke={ROT} strokeWidth={7} strokeLinecap="round" />
      <circle cx={85} cy={146} r={8} fill={ROT} />
      {/* Echtes Piktogramm, nicht nachzeichnen: public/lernwelt/ghs */}
      <image href="/lernwelt/ghs/ghs05.svg" x={218} y={98} width={74} height={74} />
    </>
  );
}

function Teilchen() {
  const plaetze: [number, number][] = [[18, 20], [51, 17], [84, 22], [33, 47], [68, 50], [17, 76], [51, 84], [84, 80]];
  const rot = [6, 4, 2];
  return (
    <>
      {['sauer', 'neutral', 'basisch'].map((n, s) => (
        <g key={n} transform={`translate(${8 + s * 112} 26)`}>
          <Titel x={50} y={-8}>{n}</Titel>
          <rect width={102} height={106} rx={10} fill={WASSER} />
          {plaetze.map(([x, y], i) => <Ion key={i} x={x} y={y} f={(i * 3) % 8 < rot[s] ? ROT : BLAU} t={(i * 3) % 8 < rot[s] ? 'H₃O⁺' : 'OH⁻'} r={13} />)}
        </g>
      ))}
    </>
  );
}

function Hydroxide() {
  const zeilen: [string, string, number][] = [['NaOH', 'Na⁺', 1], ['KOH', 'K⁺', 1], ['Ca(OH)₂', 'Ca²⁺', 2]];
  return (
    <>
      {zeilen.map(([f, k, n], z) => (
        <g key={f} transform={`translate(0 ${30 + z * 48})`}>
          <text x={16} y={5} fontSize={16} fontWeight={600} fill={TEXT}>{f}</text>
          <Pfeil d="M98 0h30m-7 -6l7 6l-7 6" />
          <Ion x={166} y={0} f={LILA} t={k} r={18} />
          <text x={198} y={6} fontSize={18} textAnchor="middle" fill={TEXT}>+</text>
          {Array.from({ length: n }, (_, i) => <Ion key={i} x={230 + i * 42} y={0} f={BLAU} t="OH⁻" r={18} />)}
        </g>
      ))}
    </>
  );
}

function Kristall() {
  return (
    <>
      <Titel x={76}>Salzlösung</Titel>
      <Titel x={270}>festes Salz</Titel>
      <Glas x={12} y={36} b={128} h={116} />
      {[[36, 74], [72, 66], [112, 80], [48, 112], [86, 104], [116, 126]].map(([x, y], i) => <Ion key={i} x={x} y={y} f={i % 2 ? GRAU : LILA} t={i % 2 ? 'Cl⁻' : 'Na⁺'} />)}
      <Pfeil d="M156 96h36m-7 -6l7 6l-7 6" />
      {/* Dampf */}
      <path d="M50 34q-6 -5 0 -9M76 34q-6 -5 0 -9M102 34q-6 -5 0 -9" fill="none" stroke="#8fb6c4" strokeWidth={2.5} strokeLinecap="round" />
      {Array.from({ length: 16 }, (_, i) => { const z = Math.floor(i / 4), a = (i + z) % 2; return <Ion key={i} x={231 + (i % 4) * 26} y={60 + z * 26} f={a ? GRAU : LILA} t={a ? 'Cl⁻' : 'Na⁺'} />; })}
    </>
  );
}

const BILDER: Record<SkizzeId, [hoehe: number, text: string, bild: React.ReactNode]> = {
  leitet: [174, 'Links fester Kristall, Lampe aus. Rechts gelöste, bewegliche Ionen, Lampe an.', <Leitet key="a" frage={false} />],
  'leitet-frage': [174, 'Fester Kristall und Lösung: Welche Lampe leuchtet?', <Leitet key="b" frage />],
  proton: [118, 'Ein Proton springt von H₃O⁺ zu OH⁻, es entstehen zwei Wassermoleküle.', <Proton key="c" frage={false} />],
  'proton-frage': [118, 'H₃O⁺ und OH⁻ reagieren: Was wird übertragen, was entsteht?', <Proton key="d" frage />],
  neutralisation: [168, 'Die Temperatur steigt. Die Leitfähigkeit sinkt bis zum Neutralpunkt und steigt dann wieder.', <NeutralisationBild key="e" />],
  naoh: [194, 'Natriumhydroxid: weißer Feststoff, zerfließt an der Luft, wird beim Lösen heiß, stark ätzend.', <Naoh key="f" />],
  teilchen: [138, 'Sauer: mehr H₃O⁺. Neutral: gleich viele. Basisch: mehr OH⁻.', <Teilchen key="g" />],
  hydroxide: [152, 'NaOH und KOH geben ein OH⁻ ab, Ca(OH)₂ gibt zwei ab.', <Hydroxide key="h" />],
  kristall: [160, 'Aus Salzlösung wird beim Eindampfen ein Kristall aus Na⁺ und Cl⁻.', <Kristall key="i" />],
  ...SKIZZEN_C2,
  ...SKIZZEN_C7,
  ...SKIZZEN_M6,
};

export function Skizze({ id }: { id: SkizzeId }) {
  const [h, text, bild] = BILDER[id];
  return (
    <svg viewBox={`0 0 340 ${h}`} className="w-full max-w-[460px] mx-auto block" role="img" aria-label={text}>
      {bild}
    </svg>
  );
}
