// Standbilder für den Pfad m6: [Höhe, Beschreibung, Bild], Breite 340. Eingebunden in Skizzen.tsx.
import { farben } from '@/app/components/animation/stil';
import { SKIZZEN_M6_START } from './SkizzenM6Start';

const C = farben();
type Abb = (v: number) => number;
/** Graph von f zwischen a und b als SVG-Pfad */
const kurve = (f: Abb, sx: Abb, sy: Abb, a: number, b: number) =>
  `M${Array.from({ length: 41 }, (_, i) => a + ((b - a) * i) / 40).map((x) => `${sx(x).toFixed(1)},${sy(f(x)).toFixed(1)}`).join('L')}`;
/** Fläche zwischen f und der x-Achse */
const flaeche = (f: Abb, sx: Abb, sy: Abb, a: number, b: number) => `${kurve(f, sx, sy, a, b)}V${sy(0)}H${sx(a)}Z`;

/** Pfeil nach rechts (Achse) und optional nach oben */
const Achsen = ({ x0, x1, y, hoch, name = 'x' }: { x0: number; x1: number; y: number; hoch?: { x: number; von: number; bis: number }; name?: string }) => (
  <g>
    <path d={`M${x0},${y}H${x1}m-6,-4l6,4l-6,4${hoch ? `M${hoch.x},${hoch.von}V${hoch.bis}m-4,6l4,-6l4,6` : ''}`} fill="none" stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    <text x={x1} y={y - 8} fontSize={13} fontStyle="italic" textAnchor="end" fill={C.leise}>{name}</text>
  </g>
);
const Wort = ({ x, y, farbe = C.text, anker = 'middle', gross = 14, children }: { x: number; y: number; farbe?: string; anker?: 'start' | 'middle' | 'end'; gross?: number; children: string }) => (
  <text x={x} y={y} fontSize={gross} fontWeight={700} textAnchor={anker} fill={farbe} stroke={C.halo} strokeWidth={3} paintOrder="stroke">{children}</text>
);
const Graph = ({ d, farbe = C.blau }: { d: string; farbe?: string }) => <path d={d} fill="none" stroke={farbe} strokeWidth={3} strokeLinecap="round" />;

function Flaeche({ frage }: { frage: boolean }) {
  const f = (x: number) => 0.3 * x * x + 0.5;
  const sx = (v: number) => 30 + v * 90, sy = (v: number) => 142 - v * 38;
  return (
    <>
      {!frage && <path d={flaeche(f, sx, sy, 0, 1)} fill={C.gelbHell} />}
      <path d={flaeche(f, sx, sy, 1, 3)} fill={C.blauHell} />
      <Achsen x0={14} x1={330} y={sy(0)} hoch={{ x: 30, von: 150, bis: 8 }} />
      <Graph d={kurve(f, sx, sy, -0.1, 3.1)} />
      <Wort x={sx(2.6)} y={sy(f(2.6)) - 12} farbe={C.blau}>f</Wort>
      <Wort x={sx(1)} y={160}>a</Wort>
      <Wort x={sx(3)} y={160}>b</Wort>
      {frage ? <Wort x={sx(2.15)} y={sy(0.7)} farbe={C.lila} gross={20}>?</Wort> : <Wort x={sx(2.1)} y={sy(0.7)} farbe={C.lila}>F(b) − F(a)</Wort>}
    </>
  );
}

function Gerade({ frage }: { frage: boolean }) {
  const f = (x: number) => x - 1;
  const sx = (v: number) => 50 + v * 115, sy = (v: number) => 82 - v * 62;
  return (
    <>
      {!frage && (
        <>
          <path d={flaeche(f, sx, sy, 0, 1)} fill={C.rot} opacity={0.35} />
          <path d={flaeche(f, sx, sy, 1, 2)} fill={C.blauHell} />
          <Wort x={sx(0.3)} y={sy(-0.3) + 6} farbe={C.rot} gross={22}>−</Wort>
          <Wort x={sx(1.7)} y={sy(0.3) + 6} farbe={C.blau} gross={22}>+</Wort>
        </>
      )}
      <Achsen x0={24} x1={330} y={sy(0)} />
      <path d={[0, 1, 2].map((v) => `M${sx(v)},${sy(0) - 4}v8`).join('')} stroke={C.achse} strokeWidth={1.6} />
      <Graph d={kurve(f, sx, sy, 0, 2)} />
      <Wort x={sx(0)} y={sy(0) - 10}>0</Wort>
      <Wort x={sx(1)} y={sy(0) - 10}>1</Wort>
      <Wort x={sx(2)} y={sy(0) + 20}>2</Wort>
      <Wort x={sx(2) - 26} y={sy(1) + 1} farbe={C.blau} anker="end">y = x − 1</Wort>
    </>
  );
}

function IntegralfunktionFrage() {
  const f = (t: number) => 2 * t;
  const sx = (v: number) => 40 + v * 105, sy = (v: number) => 142 - v * 25;
  return (
    <>
      <Achsen x0={18} x1={330} y={sy(0)} hoch={{ x: 40, von: 150, bis: 8 }} name="t" />
      <Graph d={kurve(f, sx, sy, 0, 2.6)} />
      <path d={`M${sx(1)},${sy(0)}V${sy(f(1))}`} stroke={C.text} strokeWidth={2.6} />
      <path d={`M${sx(2)},${sy(0)}V${sy(f(2))}`} stroke={C.gelb} strokeWidth={3.4} />
      <path d={`M${sx(2) + 10},${sy(1)}h20m-5,-4l5,4l-5,4`} fill="none" stroke={C.gelb} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      <Wort x={sx(1)} y={160}>1</Wort>
      <Wort x={sx(2)} y={160} farbe={C.gelb}>x</Wort>
      <Wort x={sx(1.5) - 10} y={sy(3) - 4} farbe={C.blau} anker="end">y = 2t</Wort>
    </>
  );
}

function IntegralfunktionBild() {
  const I = (x: number) => x * x - 1;
  const sx = (v: number) => 40 + v * 105, sy = (v: number) => 132 - v * 25;
  return (
    <>
      <Achsen x0={18} x1={330} y={sy(0)} hoch={{ x: 40, von: 166, bis: 8 }} />
      <Graph d={kurve(I, sx, sy, 0, 2.4)} farbe={C.lila} />
      <circle cx={sx(1)} cy={sy(0)} r={5.5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
      <Wort x={sx(1) + 4} y={sy(0) + 20}>1</Wort>
      <Wort x={sx(1) - 8} y={sy(0) - 12}>I₁(1) = 0</Wort>
      <Wort x={sx(2) - 14} y={sy(3) - 2} farbe={C.lila} anker="end">I₁(x) = x² − 1</Wort>
    </>
  );
}

export const SKIZZEN_M6 = {
  ...SKIZZEN_M6_START,
  'm6-flaeche-frage': [168, 'Graph von f mit der Fläche von a bis b.', <Flaeche key="a" frage />],
  'm6-flaeche': [168, 'Die Fläche von a bis b ist F(b) − F(a). Das Stück davor ist abgezogen.', <Flaeche key="b" frage={false} />],
  'm6-gerade-frage': [152, 'Die Gerade y = x − 1 von 0 bis 2.', <Gerade key="e" frage />],
  'm6-gerade': [152, 'Von 0 bis 1 liegt ein Dreieck unter der Achse und zählt negativ, von 1 bis 2 ein gleich großes darüber und zählt positiv.', <Gerade key="f" frage={false} />],
  'm6-integralfunktion-frage': [168, 'Die Gerade y = 2t mit einer festen Grenze bei 1 und einer beweglichen Grenze bei x.', <IntegralfunktionFrage key="g" />],
  'm6-integralfunktion': [172, 'Die Parabel x² − 1 mit der Nullstelle bei 1.', <IntegralfunktionBild key="h" />],
} satisfies Record<string, [hoehe: number, text: string, bild: React.ReactNode]>;
