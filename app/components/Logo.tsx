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
      width={(size * 52) / 54}
      height={size}
      viewBox="0 0 52 54"
      className={`ls-mark ${className}`}
      onClick={() => reactLogo('hop')}
      aria-hidden
    >
      <path
        fill="#4f95aa"
        d="M5 5Q24 6 44 4L46 17H43Q41 10 34 10H16L30 26 13 43H36Q43 43 46 34H49L46 49H4V46L22 28 5 8Z"
      />
      <g className="ls-eyes">
        <g stroke="#161719" strokeWidth="1.6" fill="#fff">
          <ellipse cx="22" cy="16" rx="6.1" ry="7.5" />
          <ellipse cx="33.500" cy="15.500" rx="6.1" ry="7.5" />
        </g>
        <g className="ls-pupils">
          <circle cx="23.700" cy="17" r="3.600" fill="#11354b" />
          <circle cx="34.500" cy="16.500" r="3.600" fill="#71462b" />
          <path d="M23 15h.2m10.500-.5h.2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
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
