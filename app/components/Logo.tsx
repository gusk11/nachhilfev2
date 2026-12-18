'use client';

import { useEffect, useRef } from 'react';

// Eigenes Maskottchen für „Learn Some": eine Lern-Kachel mit Gesicht und Summenzeichen.
// Augen blinzeln, folgen dem Zeiger und reagieren auf richtige/falsche Antworten (window-Event „logo-react").
let tracking = false;
function trackPointer() {
  if (tracking || typeof window === 'undefined') return;
  tracking = true;
  let t: ReturnType<typeof setTimeout>;
  window.addEventListener(
    'pointermove',
    (e) => {
      const r = document.documentElement;
      r.style.setProperty('--px', String(Math.max(-1, Math.min(1, (e.clientX / innerWidth - 0.5) * 2))));
      r.style.setProperty('--py', String(Math.max(-1, Math.min(1, (e.clientY / innerHeight - 0.5) * 2))));
      clearTimeout(t);
      t = setTimeout(() => {
        r.style.setProperty('--px', '0');
        r.style.setProperty('--py', '0');
      }, 2500);
    },
    { passive: true },
  );
}

export const reactLogo = (kind: 'yes' | 'no' | 'hop') => window.dispatchEvent(new CustomEvent('logo-react', { detail: kind }));

export function LogoMark({ size = 36, className = '' }: { size?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    trackPointer();
    const run = (kind: string) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const frames: Record<string, Keyframe[]> = {
        yes: [{ transform: 'none' }, { transform: 'translateY(-6px) rotate(-8deg)' }, { transform: 'translateY(1px) rotate(3deg)' }, { transform: 'none' }],
        no: [{ transform: 'none' }, { transform: 'translateX(-3px) rotate(-6deg)' }, { transform: 'translateX(3px) rotate(6deg)' }, { transform: 'none' }],
        hop: [{ transform: 'none' }, { transform: 'translateY(-5px) rotate(5deg)' }, { transform: 'none' }],
      };
      ref.current?.animate(frames[kind] ?? frames.hop, { duration: 460, easing: 'ease-in-out' });
    };
    const on = (e: Event) => run((e as CustomEvent).detail);
    window.addEventListener('logo-react', on);
    return () => window.removeEventListener('logo-react', on);
  }, []);
  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`ls-mark ${className}`}
      onClick={() => reactLogo('hop')}
      aria-hidden
    >
      <rect x="4" y="4" width="40" height="40" rx="12" />
      <g className="ls-eyes" stroke="none">
        <ellipse cx="18" cy="17" rx="4.4" ry="5.2" fill="#fff" stroke="currentColor" strokeWidth="2" />
        <ellipse cx="30" cy="17" rx="4.4" ry="5.2" fill="#fff" stroke="currentColor" strokeWidth="2" />
        <g className="ls-pupils" fill="currentColor">
          <circle cx="18" cy="18" r="2.2" />
          <circle cx="30" cy="18" r="2.2" />
        </g>
      </g>
      <path d="M30 27.500H19l5.500 6.500L19 40.500h11" strokeWidth="2.4" />
    </svg>
  );
}

export function Brand({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span style={{ fontFamily: 'var(--f-head)', fontSize: size * 0.72, letterSpacing: '-0.02em', fontWeight: 500 }}>
        Learn Some
      </span>
    </span>
  );
}
