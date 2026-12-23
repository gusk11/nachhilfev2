'use client';

// Gemeinsame Bausteine des Labors: Gefahrensymbole, Etiketten, Glasgeräte, Messkurve, Fragen, Laborbuch.
import { useId, useState } from 'react';
import { AufgabeKarte, type Aufgabe } from '@/app/components/lernpfad/Aufgaben';
import { stoff, type Ghs, type StoffId } from '@/lib/lernwelt/labor';

export const INK = '#1b1d21', LEISE = '#5f666b', PETROL = '#2f6f84', GLASRAND = '#8fa3ab';

/* ---------- Gefahrensymbole ---------- */
const GHS_NAME: Record<Ghs, string> = { entzuendlich: 'Entzündbar', aetzend: 'Ätzend', reizend: 'Reizend', umwelt: 'Umweltgefährlich' };
const GHS_BILD: Record<Ghs, React.ReactNode> = {
  entzuendlich: <><path d="M50 22c3 12 17 17 17 32 0 11-8 17-17 17s-17-6-17-16c0-7 4-11 7-16 1 5 3 7 5 8 0-9 1-17 5-25Z" /><path d="M31 76h38v4H31z" /></>,
  aetzend: <><path d="M28 34l16-7 3 6-16 7zM56 29l16 5-2 6-16-5z" /><path d="M37 42q3 5 0 8-3-3 0-8ZM60 41q3 5 0 8-3-3 0-8Z" /><path d="M25 56h9l3 4 3-4h8v7H25zM25 70h24v4H25z" /><path d="M54 62c4-5 12-7 21-7v5c-5 0-9 1-11 4h11v6H57c-3 0-5-4-3-8Z" /></>,
  reizend: <><path d="M45 24h10l-2 32h-6z" /><circle cx="50" cy="67" r="6" /></>,
  umwelt: <><path d="M20 70h60v4H20z" /><path d="M35 69l2-20-9-10 3-2 7 8 1-15h4l1 17 8-8 2 3-9 10 1 17z" /><path d="M50 62c5-7 14-8 21-3l7-4-2 7 2 6-7-3c-7 4-16 3-21-3Z" /></>,
};
export function GhsBild({ art, s = 40 }: { art: Ghs; s?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={s} height={s} role="img" aria-label={`Gefahrensymbol: ${GHS_NAME[art]}`} className="shrink-0">
      <path d="M50 4 96 50 50 96 4 50Z" fill="#fff" stroke="#d3202a" strokeWidth={7} strokeLinejoin="round" />
      <g fill="#111">{GHS_BILD[art]}</g>
    </svg>
  );
}

/** Etikett einer Flasche mit allen Gefahrenhinweisen */
export function Etikett({ id }: { id: StoffId }) {
  const s = stoff(id);
  return (
    <div className="rounded-xl border-2 border-[#cfd6d9] bg-white p-3.5">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="text-[17px] font-semibold leading-tight">{s.name}</div>
          <div className="text-[15px] text-[var(--muted)]">{s.formel}{s.gehalt ? ` · ${s.gehalt}` : ''}</div>
          {s.signal && <div className={`mt-1 text-sm font-bold ${s.signal === 'Gefahr' ? 'text-[#b51a23]' : 'text-[#a85a10]'}`}>{s.signal}</div>}
        </div>
        <div className="flex gap-1">{s.ghs.map((g) => <GhsBild key={g} art={g} s={42} />)}</div>
      </div>
      {s.h.length > 0 && <ul className="mt-2 text-sm leading-snug text-[#34363a] grid gap-1">{s.h.map((h) => <li key={h}><b>{h.slice(0, 4)}</b>{h.slice(4)}</li>)}</ul>}
      <p className="mt-2 text-sm leading-snug bg-[#f3f7f8] rounded-lg px-2.5 py-1.5">{s.hinweis}</p>
    </div>
  );
}

/* ---------- Bühne: Fliesenwand und Labortisch ---------- */
export function Buehne({ children, text, h = 440 }: { children: React.ReactNode; text: string; h?: number }) {
  const id = useId();
  return (
    <svg viewBox={`0 0 440 ${h}`} className="w-full block rounded-2xl border border-[var(--line)] select-none" role="group" aria-label={text}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef3f4" /><stop offset="1" stopColor="#dbe4e6" /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#56636a" /><stop offset=".18" stopColor="#3d484e" /><stop offset="1" stopColor="#2c353a" /></linearGradient>
        <pattern id={`${id}f`} width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0H0V55" fill="none" stroke="#fff" strokeWidth="2.5" /><path d="M54 1V54H1" fill="none" stroke="#c8d3d6" strokeWidth="1" /></pattern>
      </defs>
      <rect width="440" height={h} fill={`url(#${id}w)`} />
      <rect width="440" height={h - 46} fill={`url(#${id}f)`} />
      <rect y={h - 48} width="440" height="48" fill={`url(#${id}t)`} />
      <rect y={h - 48} width="440" height="3" fill="#8b999f" />
      {children}
    </svg>
  );
}

/** Antippbarer Gegenstand in der Szene */
export function Ding({ name, onTipp, leuchtet, children, x, y, b, h }: { name: string; onTipp?: () => void; leuchtet?: boolean; children: React.ReactNode; x: number; y: number; b: number; h: number }) {
  return (
    <g
      role={onTipp ? 'button' : undefined}
      tabIndex={onTipp ? 0 : undefined}
      aria-label={onTipp ? name : undefined}
      onClick={onTipp}
      onKeyDown={(e) => { if (onTipp && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onTipp(); } }}
      className={onTipp ? 'labor-ding' : undefined}
    >
      {leuchtet && <rect x={x - 5} y={y - 5} width={b + 10} height={h + 10} rx={12} className="labor-licht" />}
      {children}
      <rect x={x} y={y} width={b} height={h} fill="transparent" />
    </g>
  );
}

/* ---------- Glasgeräte ---------- */
const Glanz = ({ d }: { d: string }) => <path d={d} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.75} />;

/** Laborflasche mit Etikett, (x, y) = Mitte unten */
export function Flasche({ x, y, id, farbe = '#e8f1f4', braun, onTipp, leuchtet, kurz }: { x: number; y: number; id: StoffId; farbe?: string; braun?: boolean; onTipp?: () => void; leuchtet?: boolean; kurz?: string }) {
  const s = stoff(id), text = kurz ?? s.formel;
  return (
    <Ding name={`${s.name} ${s.gehalt ?? ''}`} onTipp={onTipp} leuchtet={leuchtet} x={x - 25} y={y - 88} b={50} h={88}>
      <ellipse cx={x} cy={y} rx={27} ry={4} fill="#000" opacity={0.25} />
      <path d={`M${x - 9} ${y - 76}v10q0 5-8 8-6 3-6 9V${y - 5}q0 5 5 5h36q5 0 5-5V${y - 49}q0-6-6-9-8-3-8-8v-10z`} fill={braun ? '#9a5b22' : '#f4fafb'} fillOpacity={braun ? 0.88 : 0.9} stroke={braun ? '#6d3d12' : GLASRAND} strokeWidth={2} />
      {!braun && <path d={`M${x - 21} ${y - 44}h42v39q0 3-3 3h-36q-3 0-3-3z`} fill={farbe} />}
      <rect x={x - 11} y={y - 88} width={22} height={13} rx={3} fill="#2c4f8f" />
      <rect x={x - 20} y={y - 42} width={40} height={32} rx={2} fill="#fff" stroke="#c9d1d4" />
      <text x={x} y={y - 31} fontSize={text.length > 7 ? 8 : 10} fontWeight={700} textAnchor="middle" fill={INK}>{text}</text>
      <g transform={`translate(${x - s.ghs.length * 7} ${y - 28})`}>
        {s.ghs.map((g, i) => <g key={g} transform={`translate(${i * 14} 0) scale(.14)`}><path d="M50 4 96 50 50 96 4 50Z" fill="#fff" stroke="#d3202a" strokeWidth={9} /><g fill="#111">{GHS_BILD[g]}</g></g>)}
      </g>
      <Glanz d={`M${x - 19} ${y - 50}v5`} />
    </Ding>
  );
}

/** Erlenmeyerkolben, (x, y) = Mitte unten */
export function Kolben({ x, y, fuell, farbe, deck = 0.8, schliere }: { x: number; y: number; fuell: number; farbe: string; deck?: number; schliere?: string }) {
  const id = useId(), H = 92, o = y - 4 - fuell * 70;
  const d = `M${x - 14} ${y - H}v26L${x - 44} ${y - 10}q-4 10 7 10h74q11 0 7-10L${x + 14} ${y - 66}v-26`;
  return (
    <g>
      <clipPath id={id}><path d={`${d}z`} /></clipPath>
      <path d={`${d}z`} fill="#fff" opacity={0.35} />
      <g clipPath={`url(#${id})`}>
        {fuell > 0 && <rect x={x - 50} y={o} width={100} height={80} fill={farbe} opacity={deck} style={{ transition: 'fill .35s' }} />}
        {fuell > 0 && <ellipse cx={x} cy={o} rx={44 - fuell * 24} ry={3} fill="#fff" opacity={0.4} />}
        {schliere && <ellipse cx={x} cy={o + 11} rx={11} ry={9} fill={schliere} opacity={0.75} className="labor-schliere" />}
      </g>
      <path d={d} fill="none" stroke={GLASRAND} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M${x - 17} ${y - H}h34`} stroke={GLASRAND} strokeWidth={3.6} strokeLinecap="round" />
      <Glanz d={`M${x - 11} ${y - 60}L${x - 33} ${y - 18}`} />
    </g>
  );
}

/** Becherglas, (x, y) = Mitte unten */
export function Becherglas({ x, y, b, h, fuell, farbe, deck = 0.8, children }: { x: number; y: number; b: number; h: number; fuell: number; farbe: string; deck?: number; children?: React.ReactNode }) {
  const l = x - b / 2, o = y - 3 - fuell * (h - 6);
  return (
    <g>
      <rect x={l} y={y - h} width={b} height={h} rx={6} fill="#fff" opacity={0.3} />
      {children}
      <path d={`M${l + 2} ${o}H${l + b - 2}V${y - 8}q0 6-6 6H${l + 8}q-6 0-6-6z`} fill={farbe} opacity={deck} style={{ transition: 'fill .4s' }} />
      <ellipse cx={x} cy={o} rx={b / 2 - 2} ry={3.4} fill="#fff" opacity={0.45} />
      <path d={`M${l - 4} ${y - h}l4 4V${y - 8}q0 8 8 8H${l + b - 8}q8 0 8-8V${y - h + 4}l3-4`} fill="none" stroke={GLASRAND} strokeWidth={2.6} strokeLinejoin="round" />
      {[0.3, 0.5, 0.7].map((k) => <path key={k} d={`M${l + b - 4} ${y - h * k}h-12`} stroke="#fff" strokeWidth={1.8} opacity={0.9} />)}
      <Glanz d={`M${l + 8} ${y - h + 14}V${y - 20}`} />
    </g>
  );
}

/* ---------- Messkurve ---------- */
export function Messkurve({ punkte, x, y, nameX, nameY, linien = [], schrittX, schrittY }: { punkte: [number, number][]; x: [number, number]; y: [number, number]; nameX: string; nameY: string; linien?: { von: [number, number]; bis: [number, number]; farbe: string; voll?: boolean }[]; schrittX: number; schrittY: number }) {
  const W = 360, H = 210, L = 38, R = 350, O = 22, U = 180;
  const gx = (v: number) => L + ((v - x[0]) / (x[1] - x[0])) * (R - L), gy = (v: number) => U - ((v - y[0]) / (y[1] - y[0])) * (U - O);
  const marken = (a: number, b: number, s: number) => Array.from({ length: Math.floor((b - a) / s + 1e-6) + 1 }, (_, i) => +(a + i * s).toFixed(3));
  const letzter = punkte.at(-1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full block rounded-xl border border-[var(--line)] bg-white" role="img" aria-label={`Messkurve ${nameY} über ${nameX}`}>
      {marken(x[0], x[1], schrittX).map((v) => <g key={v}><path d={`M${gx(v)} ${O}V${U}`} stroke="#eceeee" /><text x={gx(v)} y={U + 15} fontSize={11.5} textAnchor="middle" fill={LEISE}>{v.toLocaleString('de-DE')}</text></g>)}
      {marken(y[0], y[1], schrittY).map((v) => <g key={v}><path d={`M${L} ${gy(v)}H${R}`} stroke="#eceeee" /><text x={L - 6} y={gy(v) + 4} fontSize={11.5} textAnchor="end" fill={LEISE}>{v.toLocaleString('de-DE')}</text></g>)}
      <path d={`M${L} ${O - 6}V${U}H${R}`} fill="none" stroke={INK} strokeWidth={1.6} />
      <text x={L + 5} y={14} fontSize={12} fontWeight={600} fill={INK}>{nameY}</text>
      <text x={R} y={U + 28} fontSize={12} fontWeight={600} textAnchor="end" fill={INK}>{nameX}</text>
      {linien.map((l, i) => <path key={i} d={`M${gx(l.von[0])} ${gy(l.von[1])}L${gx(l.bis[0])} ${gy(l.bis[1])}`} stroke={l.farbe} strokeWidth={2.2} strokeDasharray={l.voll ? undefined : '5 4'} />)}
      {punkte.length > 1 && <path d={`M${punkte.map(([a, b]) => `${gx(a).toFixed(1)} ${gy(b).toFixed(1)}`).join('L')}`} fill="none" stroke={PETROL} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />}
      {letzter && <circle cx={gx(letzter[0])} cy={gy(letzter[1])} r={4.5} fill="#d69a35" stroke="#fff" strokeWidth={1.5} />}
    </svg>
  );
}

/* ---------- Bedienung ---------- */
export function Knopf({ children, onClick, haupt, an, aus }: { children: React.ReactNode; onClick: () => void; haupt?: boolean; an?: boolean; aus?: boolean }) {
  return (
    <button onClick={onClick} disabled={aus} aria-pressed={an} className={`min-h-12 px-4 py-2.5 rounded-xl text-[15px] font-medium leading-tight border disabled:opacity-40 ${haupt ? 'okto-dark border-transparent' : an ? 'bg-[#e3f0f4] border-[#2f6f84] text-[#1f4f5f]' : 'bg-white border-[var(--line)]'}`}>
      {children}
    </button>
  );
}
export const Kasten = ({ titel, children }: { titel?: string; children: React.ReactNode }) => (
  <section className="rounded-2xl bg-white border border-[var(--line)] p-4 sm:p-5 min-w-0">
    {titel && <h2 className="text-xl mb-2" style={{ fontFamily: 'var(--f-head)' }}>{titel}</h2>}
    {children}
  </section>
);

export type Eintrag = { text: string; art?: 'gut' | 'fehler' };
export function Laborbuch({ eintraege }: { eintraege: Eintrag[] }) {
  if (!eintraege.length) return null;
  return (
    <Kasten titel="Laborbuch">
      <ul className="grid gap-1.5 text-[15px] leading-snug max-h-64 overflow-y-auto" aria-live="polite">
        {eintraege.map((e, i) => (
          <li key={i} className={`pl-3 border-l-[3px] ${e.art === 'fehler' ? 'border-[#d9822b] text-[#8a4a0c]' : e.art === 'gut' ? 'border-[#2f8a55]' : 'border-[#cfd6d9]'}`}>{e.text}</li>
        )).reverse()}
      </ul>
    </Kasten>
  );
}

/** Fragen nacheinander, mit Tipp, zweitem Versuch und Lösung wie im Lernpfad */
export function Fragen({ liste, onFertig }: { liste: Aufgabe[]; onFertig: () => void }) {
  const [i, setI] = useState(0);
  const [fuss, setFuss] = useState<HTMLElement | null>(null);
  if (i >= liste.length) return null;
  return (
    <div className="min-w-0">
      <div className="text-sm text-[var(--muted)] mb-2">Frage {i + 1} von {liste.length}</div>
      <AufgabeKarte key={i} a={liste[i]} vn="" fuss={fuss} onFertig={() => { setI(i + 1); if (i + 1 >= liste.length) onFertig(); }} />
      <div ref={setFuss} className="mt-3" />
    </div>
  );
}

/* ---------- Entsorgung ---------- */
export type Tonne = 'abfluss' | 'schwermetall' | 'organisch' | 'restmuell';
const TONNEN: Record<Tonne, [string, string]> = { abfluss: ['Abfluss, mit viel Wasser', '#7fa8b8'], schwermetall: ['Schwermetalle', '#c0392b'], organisch: ['Organische Lösungsmittel', '#c98a24'], restmuell: ['Restmüll', '#6d7378'] };
export function Entsorgen({ was, richtig, warum, falsch, onFertig }: { was: string; richtig: Tonne; warum: string; falsch: Partial<Record<Tonne, string>>; onFertig: () => void }) {
  const [wahl, setWahl] = useState<Tonne | null>(null);
  const ok = wahl === richtig;
  return (
    <Kasten titel="Wohin mit den Resten?">
      <p className="text-[16px] mb-3">{was}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {(Object.keys(TONNEN) as Tonne[]).map((t) => (
          <button key={t} onClick={() => !ok && setWahl(t)} className={`rounded-xl border p-3 flex flex-col items-center gap-1.5 text-sm font-medium leading-tight ${wahl === t ? (ok ? 'border-[#2f6e45] bg-[#e8f5ea]' : 'border-[#d9822b] bg-[#fdf0e1]') : 'border-[var(--line)] bg-white'}`}>
            <svg viewBox="0 0 60 60" width={56} height={56} aria-hidden>
              {t === 'abfluss' ? (
                <><path d="M6 26h48v6q0 16-16 16H22Q6 48 6 32z" fill="#eef3f5" stroke={GLASRAND} strokeWidth={2.5} /><path d="M40 24V12q0-6-7-6t-7 6v3" fill="none" stroke="#7d8a8f" strokeWidth={4} /><path d="M26 19v14" stroke="#58a9c9" strokeWidth={3} strokeLinecap="round" /></>
              ) : (
                <><rect x={12} y={16} width={36} height={38} rx={5} fill={TONNEN[t][1]} /><rect x={22} y={7} width={16} height={10} rx={2} fill="#333c41" /><rect x={17} y={27} width={26} height={16} rx={2} fill="#fff" /><path d="M21 33h18M21 38h12" stroke="#9aa3a8" strokeWidth={2} /></>
              )}
            </svg>
            {TONNEN[t][0]}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {wahl && <p className={`mt-3 rounded-xl px-3.5 py-2.5 text-[15px] ${ok ? 'bg-[#e8f5ea]' : 'bg-[#fdf0e1]'}`}>{ok ? warum : (falsch[wahl] ?? 'Das passt hier nicht. Schau noch einmal auf die Gefahrensymbole der Stoffe.')}</p>}
      </div>
      {ok && <div className="mt-3 grid"><Knopf haupt onClick={onFertig}>Tisch wischen, Hände waschen, fertig</Knopf></div>}
    </Kasten>
  );
}
