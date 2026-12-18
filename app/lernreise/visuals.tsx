'use client';

import { useEffect, useState } from 'react';

export function Lebkuchen({ size = 180 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-label="Lebkuchen">
      <defs>
        <radialGradient id="lk" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#c47a3a" />
          <stop offset="100%" stopColor="#7a3f14" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="188" rx="62" ry="7" fill="#000" opacity="0.25" />
      <circle cx="100" cy="100" r="82" fill="url(#lk)" stroke="#5a2d0d" strokeWidth="4" />
      <circle cx="100" cy="100" r="68" fill="none" stroke="#fff7e6" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <path d="M62 88 q38 -34 76 0" fill="none" stroke="#fff7e6" strokeWidth="6" strokeLinecap="round" />
      <circle cx="78" cy="95" r="6" fill="#fff7e6" />
      <circle cx="122" cy="95" r="6" fill="#fff7e6" />
      <path d="M72 122 q28 28 56 0" fill="none" stroke="#fff7e6" strokeWidth="6" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={100} cy={132 + i * 14} r="3.5" fill="#ef4444" />
      ))}
    </svg>
  );
}

/* Teig mit Bläschen: Temperatur steuert, wie viele Gasblasen aufsteigen */
export function DoughAnim({ temp }: { temp: number }) {
  const n = temp < 60 ? 0 : Math.round(((temp - 60) / 140) * 22) + 2;
  const rise = temp < 60 ? 1 : 1 + Math.min(0.55, ((temp - 60) / 140) * 0.55);
  return (
    <svg viewBox="0 0 320 200" className="w-full max-w-md mx-auto">
      <style>{`
        @keyframes lr-rise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translateY(-95px); opacity: 0; } }
      `}</style>
      <rect x="0" y="0" width="320" height="200" rx="16" fill="#0b1f3f" />
      {/* Backblech */}
      <rect x="20" y="170" width="280" height="10" rx="3" fill="#94a3b8" />
      {/* Teig */}
      <g style={{ transformOrigin: '160px 170px', transform: `scaleY(${rise})`, transition: 'transform .6s ease' }}>
        <rect x="55" y="105" width="210" height="65" rx="30" fill="#a8672a" stroke="#6b3a12" strokeWidth="3" />
        <rect x="75" y="115" width="170" height="8" rx="4" fill="#c58545" opacity=".6" />
      </g>
      {/* Bläschen */}
      {Array.from({ length: n }).map((_, i) => {
        const x = 70 + ((i * 37) % 180);
        const r = 3 + (i % 4);
        return (
          <circle
            key={i}
            cx={x}
            cy={150}
            r={r}
            fill="#e0f2fe"
            opacity={0}
            style={{ animation: `lr-rise ${1.6 + (i % 5) * 0.35}s ${(i % 7) * 0.22}s infinite ease-out` }}
          />
        );
      })}
      <text x="160" y="30" textAnchor="middle" fill="#fcd34d" fontSize="22" fontWeight="700">
        {temp} °C
      </text>
      <text x="160" y="52" textAnchor="middle" fill="#cbd5e1" fontSize="13">
        {temp < 60 ? 'zu kalt – nichts passiert' : temp < 80 ? 'Hirschhornsalz startet' : 'Natron & Hirschhornsalz zerfallen'}
      </text>
    </svg>
  );
}

export type ZoneKey = 'dark' | 'yellow' | 'blue' | 'wick';

/* Kerzenflamme in Zonen, anklickbar */
export function Flame({
  active,
  onPick,
}: {
  active: ZoneKey | null;
  onPick: (z: ZoneKey) => void;
}) {
  const stroke = (z: ZoneKey) => (active === z ? '#ffffff' : 'transparent');
  return (
    <svg viewBox="0 0 220 340" className="w-full max-w-[260px] mx-auto">
      <style>{`
        @keyframes lr-flicker { 0%,100% { transform: scale(1,1) skewX(0deg);} 25% { transform: scale(1.03,0.97) skewX(1.5deg);} 50% { transform: scale(0.97,1.04) skewX(-1.5deg);} 75% { transform: scale(1.02,0.99) skewX(1deg);} }
        .lr-flame { transform-origin: 110px 215px; animation: lr-flicker 1.4s infinite ease-in-out; }
      `}</style>
      <rect x="0" y="0" width="220" height="340" rx="16" fill="#071a38" />
      {/* Kerze */}
      <rect x="80" y="225" width="60" height="105" rx="6" fill="#fff4dc" />
      <ellipse cx="110" cy="225" rx="30" ry="6" fill="#ffe9b8" />
      <path d="M100 225 q10 6 20 0" stroke="#f3d99a" strokeWidth="3" fill="none" />
      {/* Docht */}
      <g onClick={() => onPick('wick')} style={{ cursor: 'pointer' }}>
        <rect x="107" y="205" width="6" height="24" rx="3" fill="#2b2b2b" stroke={stroke('wick')} strokeWidth="2" />
      </g>
      <g className="lr-flame">
        {/* blauer Saum */}
        <path
          d="M110 40 C150 100 160 150 150 185 C145 210 128 222 110 222 C92 222 75 210 70 185 C60 150 70 100 110 40 Z"
          fill="#60a5fa"
          opacity=".75"
          stroke={stroke('blue')}
          strokeWidth="3"
          style={{ cursor: 'pointer' }}
          onClick={() => onPick('blue')}
        />
        {/* gelbe Leuchtzone */}
        <path
          d="M110 62 C140 108 146 150 138 180 C133 200 122 212 110 212 C98 212 87 200 82 180 C74 150 80 108 110 62 Z"
          fill="#fbbf24"
          stroke={stroke('yellow')}
          strokeWidth="3"
          style={{ cursor: 'pointer' }}
          onClick={() => onPick('yellow')}
        />
        {/* dunkler Kern */}
        <path
          d="M110 140 C124 160 127 180 122 196 C119 206 114 210 110 210 C106 210 101 206 98 196 C93 180 96 160 110 140 Z"
          fill="#7c3a0e"
          opacity=".85"
          stroke={stroke('dark')}
          strokeWidth="3"
          style={{ cursor: 'pointer' }}
          onClick={() => onPick('dark')}
        />
      </g>
    </svg>
  );
}

export type Elem = { sym: string; name: string; color: string; label: string; nm: number };
export const ELEMS: Elem[] = [
  { sym: 'Na', name: 'Natrium', color: '#fbbf24', label: 'gelb-orange', nm: 589 },
  { sym: 'Sr', name: 'Strontium', color: '#ef4444', label: 'rot', nm: 650 },
  { sym: 'Cu', name: 'Kupfer', color: '#22c55e', label: 'grün', nm: 520 },
  { sym: 'K', name: 'Kalium', color: '#a78bfa', label: 'violett', nm: 400 },
];

/* Elektronensprung: Energie zuführen → Elektron springt hoch → fällt zurück → Lichtteilchen */
export function ElectronJump({ el }: { el: Elem }) {
  const [phase, setPhase] = useState<0 | 1 | 2>(0); // 0 Grundzustand, 1 angeregt, 2 Photon

  useEffect(() => {
    if (phase === 1) {
      const t = setTimeout(() => setPhase(2), 1400);
      return () => clearTimeout(t);
    }
    if (phase === 2) {
      const t = setTimeout(() => setPhase(0), 2200);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const ex = phase === 1 ? 85 : 45; // Abstand des Elektrons vom Kern (= Bahnradius)
  return (
    <div>
      <svg viewBox="0 0 360 200" className="w-full max-w-lg mx-auto rounded-xl bg-[#071a38]">
        <circle cx="70" cy="100" r="12" fill="#ef4444" />
        <text x="70" y="104" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">
          Kern
        </text>
        <circle cx="70" cy="100" r="45" fill="none" stroke="#475569" strokeDasharray="4 5" />
        <circle cx="70" cy="100" r="85" fill="none" stroke="#475569" strokeDasharray="4 5" />
        <text x="205" y="30" fill="#94a3b8" fontSize="11">
          innere Bahn = wenig Energie
        </text>
        <text x="205" y="48" fill="#94a3b8" fontSize="11">
          äußere Bahn = viel Energie
        </text>
        <g style={{ transform: `translate(${70 + ex}px, 100px)`, transition: 'transform 0.7s ease' }}>
          <circle r="8" fill="#38bdf8" />
        </g>
        {phase === 1 && (
          <text x="205" y="100" fill="#fbbf24" fontSize="13" fontWeight="700">
            ⚡ Energie aufgenommen!
          </text>
        )}
        {phase === 2 && (
          <g>
            <circle cx="115" cy="100" r="9" fill={el.color}>
              <animate attributeName="cx" from="115" to="330" dur="1.4s" fill="freeze" />
              <animate attributeName="cy" from="100" to="150" dur="1.4s" fill="freeze" />
              <animate attributeName="opacity" from="1" to="0.3" dur="1.4s" fill="freeze" />
            </circle>
            <text x="172" y="100" fill={el.color} fontSize="12" fontWeight="700">
              Licht! Farbe: {el.label}
            </text>
            <text x="172" y="118" fill={el.color} fontSize="11">
              (Wellenlänge ca. {el.nm} nm)
            </text>
          </g>
        )}
      </svg>
      <div className="text-center mt-3">
        <button
          onClick={() => phase === 0 && setPhase(1)}
          disabled={phase !== 0}
          className="rounded-full bg-amber-400 text-slate-900 font-semibold px-5 py-2.5 text-sm disabled:opacity-40"
        >
          ✨ Wunderkerze anzünden (Energie zuführen)
        </button>
      </div>
    </div>
  );
}
