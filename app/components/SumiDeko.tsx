'use client';

import { Mascot, type Expression } from './Mascot';
import type { Shop } from '@/lib/learnsome-shop';

// Sumi mit Shop-Items (Beta). Die Zeichnungen liegen im Koordinatensystem von Sumi (52 × 54).
// Inline-Style pointerEvents statt Klasse: eine globale Regel blendet [aria-hidden].pointer-events-none aus.

const RED = '#c8363f';
const GREEN = '#2f7a4c';
const GOLD = '#e0ac2b';
const BROWN = '#8a5a35';

function Art({ id }: { id: string }) {
  switch (id) {
    case 'muetze':
      return (
        <g transform="translate(18.7 -18.7) rotate(14 16.1 13.7) scale(.806)">
          <path d="M5 27C7 15 15 5 27 4c6-.4 9 4 8 12l-4.5 1c.4-4-1-6.5-3.5-6-4 1-2 9 7 16Z" fill={RED} />
          <path d="M8 19c4-1 8-1 11 1" stroke="#fff" strokeOpacity=".25" strokeWidth="1.4" fill="none" />
          <rect x="2" y="23.5" width="34" height="8" rx="4" fill="#fff" stroke="#e4e2dc" strokeWidth=".8" />
          <circle cx="33" cy="17" r="4.2" fill="#fff" stroke="#e4e2dc" strokeWidth=".8" />
        </g>
      );
    case 'elf':
      return (
        <g transform="translate(20 -21) rotate(10 15 14)">
          <path d="M3 23 C8 14 14 6 22 -2 C23 6 25 14 29 23Z" fill={GREEN} />
          <path d="M22 -2 C27 -1 31 2 33 6" stroke={GREEN} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="33.5" cy="7.5" r="2.6" fill={GOLD} stroke="#b9861a" strokeWidth=".6" />
          <path d="M1 22.5h30" stroke={RED} strokeWidth="4" strokeLinecap="round" />
          <path d="M6 22.5h2M13 22.5h2M20 22.5h2M27 22.5h2" stroke="#fff" strokeWidth="4" />
        </g>
      );
    case 'geweih':
      return (
        <g stroke={BROWN} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M16 5 C15 -2 12 -6 9 -9 M14.5 -1 C11 -2 8 -1 6 1 M12 -5 C13 -8 15 -10 17 -11" />
          <path d="M36 4 C37 -3 40 -7 43 -10 M37.5 -2 C41 -3 44 -2 46 0 M40 -6 C39 -9 37 -11 35 -12" />
        </g>
      );
    case 'schal':
      return (
        <g transform="translate(24.5 27) scale(.72) translate(-24.5 -27)">
          <path d="M14 23.5 C20 28 28 28 35 23.5 L36 28.5 C29 33 20 33 13 28.5Z" fill={RED} />
          <path d="M18 26.3 L17.5 31M24.5 28 L24.5 32.4M31 26.5 L31.5 31" stroke="#fff" strokeWidth="1.6" />
          <path d="M30 29 L33 42 L38 41 L34.5 28Z" fill={RED} />
          <path d="M31.4 35 L35.8 34.2M32.4 39 L36.9 38.2" stroke="#fff" strokeWidth="1.5" />
        </g>
      );
    case 'flocke':
      return (
        <g transform="translate(-6 16)">
          <animateTransform attributeName="transform" type="translate" values="-6 16;-7 13;-6 16" dur="3.2s" repeatCount="indefinite" />
          <g stroke="#6fb4dd" strokeWidth="1.3" strokeLinecap="round">
            {[0, 60, 120].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M0 -6V6M0 -4l-1.8 -1.8M0 -4l1.8 -1.8M0 4l-1.8 1.8M0 4l1.8 1.8" />
              </g>
            ))}
          </g>
        </g>
      );
    default:
      return null;
  }
}

/** Sumi mit angezogenen Items. Ohne Items sieht er aus wie immer. */
export function SumiDeko({ size = 30, equipped, listen, expression, follow }: { size?: number; equipped?: Shop['equipped']; listen?: boolean; expression?: Expression; follow?: boolean }) {
  const ids = [equipped?.extra, equipped?.hals, equipped?.kopf].filter(Boolean) as string[];
  if (!ids.length) return <Mascot size={size} listen={listen} expression={expression} follow={follow} />;
  return (
    <span className="relative inline-block align-middle shrink-0" style={{ width: size, height: (size * 54) / 52 }}>
      <Mascot size={size} listen={listen} expression={expression} follow={follow} />
      <svg viewBox="0 0 52 54" aria-hidden className="absolute inset-0" style={{ pointerEvents: 'none', overflow: 'visible', width: size, height: (size * 54) / 52 }}>
        {ids.map((id) => (
          <Art key={id} id={id} />
        ))}
      </svg>
    </span>
  );
}

/** Nur das Item (für den Shop). */
export function ItemBild({ id, size = 56, onSumi = true }: { id: string; size?: number; onSumi?: boolean }) {
  if (onSumi) {
    const slot = id === 'schal' ? 'hals' : ['muetze', 'elf', 'geweih'].includes(id) ? 'kopf' : 'extra';
    return <SumiDeko size={size} equipped={{ [slot]: id }} />;
  }
  return null;
}
