// Einstiegsbilder für den Pfad m6: Jede Station beginnt mit einer Visualisierung und einer Frage dazu.
// Kleine Bewegung per CSS, das Standbild (reduzierte Bewegung) zeigt alles, was für die Frage nötig ist.
import { farben } from '@/app/components/animation/stil';

const C = farben();
const GRAU = '#9aa3a8', GRUEN = '#3f8f57', HOLZ = '#7a4b22';
const Wort = ({ x, y, farbe = C.text, anker = 'middle', gross = 14, children }: { x: number; y: number; farbe?: string; anker?: 'start' | 'middle' | 'end'; gross?: number; children: string }) => (
  <text x={x} y={y} fontSize={gross} fontWeight={700} textAnchor={anker} fill={farbe} stroke={C.halo} strokeWidth={3} paintOrder="stroke">{children}</text>
);

/** Straße von oben gezählt in Metern: Lage nach 0, 1, 2 und 3 Sekunden bei s = t² */
function AutoSpur() {
  const sx = (m: number) => 40 + m * 28;
  // Fahrt über 3 s mit s = t², danach 2 s stehen bleiben
  const fahrt = Array.from({ length: 13 }, (_, i) => `${((i / 12) * 60).toFixed(1)}%{transform:translateX(${((i / 4) ** 2 * 28).toFixed(1)}px)}`).join('');
  return (
    <>
      <style>{`@keyframes m6-auto{${fahrt}100%{transform:translateX(${9 * 28}px)}}.m6-auto{animation:m6-auto 5s linear infinite}@media (prefers-reduced-motion:reduce){.m6-auto{animation:none;transform:translateX(${9 * 28}px)}}`}</style>
      {/* Ampel */}
      <path d="M16,96V52" stroke={GRAU} strokeWidth={4} />
      <rect x={7} y={14} width={18} height={42} rx={5} fill="#3b4348" />
      <circle cx={16} cy={22} r={4.5} fill="#6b7479" /><circle cx={16} cy={35} r={4.5} fill="#6b7479" /><circle cx={16} cy={48} r={4.5} fill="#4cc46a" />
      <path d="M4,96H336" stroke={GRAU} strokeWidth={5} strokeLinecap="round" />
      {[0, 1, 2, 3].map((t) => (
        <g key={t}>
          <path d={`M${sx(t * t)},58V104`} stroke={C.blau} strokeWidth={2} strokeDasharray="4 4" />
          <Wort x={sx(t * t)} y={50} farbe={C.blau} gross={13}>{`${t} s`}</Wort>
          <Wort x={sx(t * t)} y={122}>{`${t * t} m`}</Wort>
        </g>
      ))}
      {/* Die vordere Stoßstange steht auf der Marke */}
      <g className="m6-auto">
        <path d={`M${sx(0) - 36},90v-10q0,-4 5,-5l5,-9h13l7,9q6,1 6,5v10z`} fill={C.gelb} stroke={C.halo} strokeWidth={1} />
        <circle cx={sx(0) - 27} cy={90} r={5} fill="#3b4348" /><circle cx={sx(0) - 9} cy={90} r={5} fill="#3b4348" />
      </g>
    </>
  );
}

function Blume({ x, h, gross }: { x: number; h: number; gross: number }) {
  const oben = 150 - h;
  return (
    <g>
      <path d={`M${x},150V${oben}`} stroke={GRUEN} strokeWidth={4} strokeLinecap="round" />
      <path d={`M${x},${150 - h * 0.35}q${gross},${-gross * 0.9} ${gross * 1.5},${-gross * 0.3}q${-gross * 0.5},${gross * 0.7} ${-gross * 1.5},${gross * 0.3}`} fill={GRUEN} />
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={x} cy={oben - gross * 0.95} rx={gross * 0.24} ry={gross * 0.5} fill={C.gelb} transform={`rotate(${i * 30} ${x} ${oben})`} />)}
      <circle cx={x} cy={oben} r={gross * 0.62} fill={HOLZ} />
    </g>
  );
}

function Sonnenblume() {
  return (
    <>
      <style>{`@keyframes m6-wachs{0%{transform:scale(.3)}70%,100%{transform:scale(1)}}.m6-wachs{transform-origin:236px 150px;animation:m6-wachs 5s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.m6-wachs{animation:none}}`}</style>
      <path d="M10,152H330" stroke={HOLZ} strokeWidth={5} strokeLinecap="round" />
      <Blume x={62} h={26} gross={9} />
      <path d="M92,120V150M88,120h8M88,150h8" stroke={C.text} strokeWidth={1.8} />
      <Wort x={102} y={140} anker="start">5 cm</Wort>
      <g className="m6-wachs"><Blume x={236} h={104} gross={20} /></g>
      <path d="M282,46V150M278,46h8M278,150h8" stroke={C.lila} strokeWidth={1.8} />
      <Wort x={292} y={104} anker="start" farbe={C.lila} gross={18}>? cm</Wort>
      <path d="M118,84H190m-7,-5l7,5l-7,5" fill="none" stroke={C.blau} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <Wort x={152} y={74} farbe={C.blau} gross={13}>wächst mit w(t)</Wort>
      <Wort x={62} y={172} gross={13}>Start</Wort>
      <Wort x={236} y={172} gross={13}>nach 4 Wochen</Wort>
    </>
  );
}

/** Tank füllt sich in 4 gleichen Stufen, nur die erste ist beschriftet */
function TankStart() {
  const B = 158, S = 27, L = 96, W = 120;
  return (
    <>
      <style>{`@keyframes m6-pegel{0%{transform:scaleY(0)}80%,100%{transform:scaleY(1)}}.m6-pegel{transform-origin:0 ${B}px;animation:m6-pegel 6s linear infinite}@media (prefers-reduced-motion:reduce){.m6-pegel{animation:none}}`}</style>
      <path d={`M${L - 34},16H${L + 34}V28`} fill="none" stroke={GRAU} strokeWidth={12} strokeLinejoin="round" />
      <path d={`M${L - 6},3v10M${L - 16},3h20`} stroke={C.rot} strokeWidth={4} strokeLinecap="round" />
      <rect x={L + 30} y={30} width={8} height={B - 30} fill={C.blau} opacity={0.6} />
      <rect className="m6-pegel" x={L} y={B - 4 * S} width={W} height={4 * S} fill={C.blau} opacity={0.42} />
      {[1, 2, 3, 4].map((m) => (
        <g key={m}>
          <path d={`M${L},${B - m * S}h${W}`} stroke={C.blau} strokeWidth={1.4} strokeDasharray="4 4" />
          <Wort x={L - 10} y={B - m * S + 5} anker="end" gross={13}>{`${m} min`}</Wort>
        </g>
      ))}
      <Wort x={L + W + 12} y={B - S + 5} anker="start" farbe={C.blau}>3 Liter</Wort>
      <Wort x={L + W + 12} y={B - 4 * S + 6} anker="start" farbe={C.lila} gross={18}>? Liter</Wort>
      <path d={`M${L},36V${B}H${L + W}V36`} fill="none" stroke={C.achse} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <Wort x={L + 48} y={24} anker="start" gross={13}>3 Liter pro Minute</Wort>
    </>
  );
}

const Person = ({ x, y, farbe }: { x: number; y: number; farbe: string }) => (
  <g fill={farbe}><circle cx={x} cy={y - 17} r={4.5} /><path d={`M${x - 6},${y}v-7q0,-4 6,-4t6,4v7z`} /></g>
);
function Museum() {
  return (
    <>
      <style>{`@keyframes m6-geh{from{transform:translateX(0)}to{transform:translateX(30px)}}.m6-geh{animation:m6-geh 2s linear infinite}@media (prefers-reduced-motion:reduce){.m6-geh{animation:none}}`}</style>
      <g className="m6-geh">{[16, 46, 76, 106].map((x) => <Person key={x} x={x} y={140} farbe={C.blau} />)}</g>
      <path d="M160,58L240,16L320,58Z" fill="#e7e2d6" stroke={C.achse} strokeWidth={2} strokeLinejoin="round" />
      <rect x={168} y={58} width={144} height={82} fill="#f4f1ea" stroke={C.achse} strokeWidth={2} />
      {[182, 212, 268, 298].map((x) => <rect key={x} x={x - 5} y={64} width={10} height={76} fill="#d9d3c4" />)}
      <Wort x={240} y={50} gross={12}>MUSEUM</Wort>
      <Wort x={240} y={92} gross={20}>30</Wort>
      <Wort x={240} y={110} gross={12}>um 9 Uhr</Wort>
      <path d="M4,142H336" stroke={GRAU} strokeWidth={4} strokeLinecap="round" />
      <Wort x={76} y={100} farbe={C.blau} gross={13}>r(t) pro Stunde</Wort>
      <Wort x={240} y={164} farbe={C.lila}>um 11 Uhr: ?</Wort>
    </>
  );
}

export const SKIZZEN_M6_START = {
  'm6-auto-spur': [130, 'Ein Auto fährt an der Ampel los: nach 1 Sekunde ist es 1 Meter weit, nach 2 Sekunden 4 Meter, nach 3 Sekunden 9 Meter', <AutoSpur key="a" />],
  'm6-sonnenblume': [180, 'Links eine Sonnenblume, 5 cm hoch, rechts nach 4 Wochen viel höher, Höhe unbekannt', <Sonnenblume key="s" />],
  'm6-tank-start': [168, 'Ein Tank füllt sich mit 3 Litern pro Minute. Nach 1 Minute sind es 3 Liter, nach 4 Minuten ist die Menge unbekannt', <TankStart key="t" />],
  'm6-museum': [172, 'Im Museum sind um 9 Uhr 30 Personen, weitere kommen mit der Rate r(t) dazu', <Museum key="m" />],
} satisfies Record<string, [number, string, React.ReactNode]>;
