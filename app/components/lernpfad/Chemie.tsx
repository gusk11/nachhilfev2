'use client';

// Chemie-Darstellungen für Lernpfade: Becher mit Bürette und Protonenübergang.

import { universal } from '@/lib/lernwelt/chemie';

export type BecherProps = {
  /** Farbe der Lösung (z. B. Indikatorfarbe) */
  farbe: string;
  /** Füllstand 0–1 */
  fuellung?: number;
  /** Beschriftung unter dem Becher */
  label?: string;
  /** Anzeige rechts oben, z. B. „pH 4,2“ */
  wert?: string;
  /** Bürette darüber: Füllstand 0–1 und Beschriftung */
  buerette?: { fuellung: number; label?: string };
  /** Niederschlag am Boden (Farbe) */
  niederschlag?: string;
  /** Gasblasen */
  blasen?: boolean;
  /** schmaler Ausschnitt für mehrere Gläser nebeneinander, Wert über dem Glas */
  schmal?: boolean;
};

export function Becher({ farbe, fuellung = 0.55, label, wert, buerette, niederschlag, blasen, schmal }: BecherProps) {
  const B = 340;
  const H = buerette ? 300 : 210;
  const by = buerette ? 120 : 30; // Oberkante Becher
  const bh = 150;
  const bx = 115;
  const bw = 110;
  const fy = by + bh - 8 - (bh - 16) * fuellung;
  const bild = (
    <svg viewBox={schmal ? `95 0 150 ${by + bh + 6}` : `0 0 ${B} ${H}`} className="w-full max-w-[340px] mx-auto block" role="img" aria-label={label ?? 'Becherglas'}>
      {buerette && (
        <g>
          <rect x={B / 2 - 9} y={6} width={18} height={96} rx={4} fill="#f6f7f7" stroke="#9aa3a6" strokeWidth={2} />
          <rect x={B / 2 - 7} y={8 + 92 * (1 - buerette.fuellung)} width={14} height={92 * buerette.fuellung} fill="#cfe3ea" />
          {[0.2, 0.4, 0.6, 0.8].map((t) => (
            <line key={t} x1={B / 2 - 9} x2={B / 2 - 2} y1={8 + 92 * t} y2={8 + 92 * t} stroke="#9aa3a6" strokeWidth={1} />
          ))}
          <path d={`M${B / 2 - 3} 102 L${B / 2 - 2} 116 L${B / 2 + 2} 116 L${B / 2 + 3} 102`} fill="#9aa3a6" />
          {buerette.fuellung < 1 && <circle cx={B / 2} cy={122} r={2.5} fill="#cfe3ea" className="ch-tropfen" />}
          {buerette.label && (
            <text x={B / 2 + 16} y={40} fontSize={12} fill="#5f5f5c">
              {buerette.label}
            </text>
          )}
        </g>
      )}
      <clipPath id="ch-becher">
        <path d={`M${bx + 4} ${by} L${bx + 4} ${by + bh - 10} Q${bx + 4} ${by + bh - 2} ${bx + 14} ${by + bh - 2} L${bx + bw - 14} ${by + bh - 2} Q${bx + bw - 4} ${by + bh - 2} ${bx + bw - 4} ${by + bh - 10} L${bx + bw - 4} ${by}Z`} />
      </clipPath>
      <g clipPath="url(#ch-becher)">
        <rect x={bx} y={fy} width={bw} height={by + bh - fy} fill={farbe} style={{ transition: 'fill .4s, y .4s' }} opacity={0.85} />
        <rect x={bx} y={fy} width={bw} height={4} fill="#fff" opacity={0.35} />
        {niederschlag && (
          <g>
            <ellipse cx={bx + bw / 2} cy={by + bh - 4} rx={bw / 2 - 10} ry={9} fill={niederschlag} stroke="#aebbc0" strokeWidth={1.5} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <circle key={i} cx={bx + 20 + i * 12} cy={fy + 8} r={2.2} fill={niederschlag} stroke="#aebbc0" strokeWidth={0.8} className="ch-flocke" style={{ animationDelay: `-${(i * 0.71) % 2.2}s` }} />
            ))}
          </g>
        )}
        {blasen &&
          [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={bx + 25 + i * 15} cy={by + bh - 12} r={3 + (i % 2)} fill="none" stroke="#fff" strokeWidth={1.5} className="ch-blase" style={{ animationDelay: `-${i * 0.35}s` }} />)}
      </g>
      <path d={`M${bx} ${by - 4} L${bx + 4} ${by} L${bx + 4} ${by + bh - 10} Q${bx + 4} ${by + bh} ${bx + 14} ${by + bh} L${bx + bw - 14} ${by + bh} Q${bx + bw - 4} ${by + bh} ${bx + bw - 4} ${by + bh - 10} L${bx + bw - 4} ${by}`} fill="none" stroke="#7d8a8f" strokeWidth={3} strokeLinejoin="round" />
      {wert && schmal && (
        <text x={B / 2} y={18} fontSize={17} fontWeight={700} fill="#16323d" textAnchor="middle">
          {wert}
        </text>
      )}
      {wert && !schmal && (
        <g>
          <rect x={bx + bw + 14} y={by + 20} width={86} height={34} rx={10} fill="#16323d" />
          <text x={bx + bw + 57} y={by + 42} fontSize={15} fontWeight={700} fill="#fff" textAnchor="middle">
            {wert}
          </text>
        </g>
      )}
      {label && !schmal && (
        <text x={B / 2} y={H - 6} fontSize={13} fill="#5f5f5c" textAnchor="middle">
          {label}
        </text>
      )}
    </svg>
  );
  if (!schmal) return bild;
  return (
    <figure className="min-w-0">
      {bild}
      {label && <figcaption className="mt-1 text-center text-[12px] sm:text-sm leading-tight text-[#5f5f5c] break-words hyphens-auto">{label}</figcaption>}
    </figure>
  );
}

export type ProtolyseProps = {
  /** Säure (gibt H⁺ ab) und Base (nimmt H⁺ auf), vorher und nachher */
  saeure: string;
  base: string;
  saeureNach: string;
  baseNach: string;
  /** Doppelpfeil für Gleichgewicht */
  gleichgewicht?: boolean;
};

/** Ein Proton springt von der Säure zur Base (Endlosschleife). */
export function Protolyse({ saeure, base, saeureNach, baseNach, gleichgewicht }: ProtolyseProps) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-white p-4">
      <svg viewBox="0 0 340 120" className="w-full max-w-[340px] mx-auto block" role="img" aria-label={`${saeure} gibt ein Proton an ${base} ab`}>
        <circle cx={80} cy={60} r={34} fill="#fbeae7" stroke="#d24b3a" strokeWidth={2} />
        <circle cx={260} cy={60} r={34} fill="#e6f0f4" stroke="#2f6f84" strokeWidth={2} />
        <text x={80} y={66} textAnchor="middle" fontSize={17} fontWeight={700} fill="#161719">
          {saeure}
        </text>
        <text x={260} y={66} textAnchor="middle" fontSize={17} fontWeight={700} fill="#161719">
          {base}
        </text>
        <text x={80} y={112} textAnchor="middle" fontSize={11} fill="#5f5f5c">
          Säure (Donator)
        </text>
        <text x={260} y={112} textAnchor="middle" fontSize={11} fill="#5f5f5c">
          Base (Akzeptor)
        </text>
        <path d="M118 40 Q170 6 222 40" fill="none" stroke="#d69a35" strokeWidth={2} strokeDasharray="4 5" />
        <g opacity={0}>
          <animateMotion dur="2.4s" repeatCount="indefinite" path="M118 40 Q170 6 222 40" keyPoints="0;0;1;1" keyTimes="0;0.15;0.75;1" calcMode="linear" />
          <animate attributeName="opacity" dur="2.4s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;0.15;0.25;0.75;0.9;1" />
          <circle r={12} fill="#d69a35" />
          <text y={5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff">
            H⁺
          </text>
        </g>
      </svg>
      <div className="mt-2 text-center text-[17px] font-semibold">
        {saeure} + {base} {gleichgewicht ? '⇌' : '→'} {saeureNach} + {baseNach}
      </div>
    </div>
  );
}

/** pH-Skala als Streifen, mit markierten Werten */
export function PhStreifen({ marken = [], stumm = false }: { marken?: { ph: number; text: string }[]; /** ohne sauer/neutral/basisch, als Frage */ stumm?: boolean }) {
  const x = (p: number) => 20 + (p / 14) * 300;
  return (
    <svg viewBox={`0 ${marken.length ? 0 : 26} 340 ${marken.length ? 100 : 74}`} className="w-full max-w-[420px] mx-auto block" role="img" aria-label={`pH-Skala von 0 bis 14${marken.map((m) => `, ${m.text} bei pH ${m.ph}`).join('')}`}>
      {Array.from({ length: 15 }, (_, p) => (
        <g key={p}>
          <rect x={x(p) - 10.8} y={32} width={21.6} height={24} fill={universal(p)} />
          <text x={x(p)} y={71} fontSize={11} textAnchor="middle" fill="#161719">{p}</text>
        </g>
      ))}
      {!stumm && [[3, 'sauer'], [7, 'neutral'], [11, 'basisch']].map(([p, n]) => (
        <text key={n} x={x(p as number)} y={91} fontSize={13} fontWeight={600} textAnchor="middle" fill="#5f5f5c">{n}</text>
      ))}
      {marken.map((m) => (
        <g key={m.ph}>
          <path d={`M${x(m.ph)} 30l-5-8h10z`} fill="#161719" />
          <text x={x(m.ph)} y={16} fontSize={13} fontWeight={700} textAnchor="middle" fill="#161719">{m.text}</text>
        </g>
      ))}
    </svg>
  );
}

type IonProps = { text: string; ladung: number; anzahl: number };
export type IonenProps = { kation: IonProps; anion: IonProps; formel: string };
/** Ladungsausgleich zum Sehen: Ein Ion ist so breit wie seine Ladung. Passt die Formel, sind beide Reihen gleich lang. */
export function Ionen({ kation, anion, formel }: IonenProps) {
  const breite = Math.max(kation.ladung * kation.anzahl, anion.ladung * anion.anzahl);
  return (
    <div className="flex items-center gap-3 text-[13px] font-semibold" role="img" aria-label={`${formel}: ${kation.anzahl} mal ${kation.text}, ${anion.anzahl} mal ${anion.text}`}>
      <div className="flex-1 min-w-0 grid gap-1">
        {[kation, anion].map((ion, z) => (
          <div key={z} className="flex gap-1">
            {Array.from({ length: ion.anzahl }, (_, i) => (
              <span key={i} className={`h-8 grid place-items-center rounded-lg text-[14px] ${z ? 'bg-[#1a7f9e]' : 'bg-[#8E5FC0]'}`} style={{ width: `${(ion.ladung / breite) * 100}%`, color: '#fff' }}>{ion.text}</span>
            ))}
          </div>
        ))}
      </div>
      <span className="w-24 shrink-0 text-[16px] text-[var(--ink)]">{formel}</span>
    </div>
  );
}
