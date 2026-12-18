'use client';

import { useEffect, useRef } from 'react';

// Maskottchen „Learn Some" – Bewegungen wie im LearnSum-Artefakt:
// blinzelt, Pupillen folgen dem Finger/Zeiger, Hop/Shake/Flip beim Antippen,
// Ja/Nein-Reaktion auf Antworten (window-Event „logo-react").
type Move = 'hop' | 'shake' | 'flip';
const MOVES: Record<Move, [string[], number]> = {
  hop: [['none', 'translateY(-7px) rotate(6deg)', 'none'], 380],
  shake: [['none', 'rotate(-11deg)', 'rotate(9deg)', 'rotate(-5deg)', 'none'], 460],
  flip: [['none', 'translateY(-9px) rotate(180deg)', 'rotate(360deg)'], 640],
};
const YES = ['none', 'translateY(1px) rotate(4deg)', 'translateY(-5px) rotate(-12deg)', 'translateY(1px) rotate(-3deg)', 'none'];
const NO = ['none', 'translateX(-3px) rotate(-3deg)', 'translateX(2px) rotate(12deg)', 'translateX(-1px) rotate(4deg)', 'none'];
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const reactLogo = (kind: 'yes' | 'no' | 'hop' | 'wink') =>
  window.dispatchEvent(new CustomEvent('logo-react', { detail: kind }));

export function LogoMark({
  size = 36,
  className = '',
  hero = false,
}: {
  size?: number;
  className?: string;
  /** Große Version (Login): folgt dem Zeiger auch ohne Klick, atmet, bewegt sich ab und zu von selbst. */
  hero?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const pupils = svg.querySelector<SVGGElement>('.ls-pupils')!;
    const eyes = svg.querySelector<SVGGElement>('.ls-eyes')!;
    let lookT: ReturnType<typeof setTimeout>;
    let clicks = 0;

    const lookAt = (cx: number, cy: number) => {
      if (reduced()) return;
      const r = svg.getBoundingClientRect();
      const x = cx - r.left - r.width / 2;
      const y = cy - r.top - r.height * 0.3;
      const d = Math.hypot(x, y) || 1;
      pupils.style.transform = `translate(${(x / d) * 2.4 - 1}px,${(y / d) * 3}px)`;
      clearTimeout(lookT);
      lookT = setTimeout(() => (pupils.style.transform = ''), 1100);
    };
    const move = (m: Move) => {
      if (reduced()) return;
      const [steps, duration] = MOVES[m];
      svg.animate(steps.map((transform) => ({ transform })), { duration, easing: 'ease-in-out', composite: 'add' });
    };
    const wink = () => {
      if (reduced()) return;
      eyes.animate([{ transform: 'none' }, { transform: 'scaleY(.08)' }, { transform: 'none' }], { duration: 320 });
    };

    const onPointer = (e: PointerEvent) => {
      if (e.type === 'pointermove' && !e.buttons && !hero) return;
      lookAt(e.clientX, e.clientY);
    };
    // Beim Antippen eines Eingabefelds schaut das Maskottchen dorthin.
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const r = t.getBoundingClientRect();
      lookAt(r.left + Math.min(40, r.width / 2), r.top + r.height / 2);
    };
    const onType = () => {
      if (!hero) return;
      const a = document.activeElement as HTMLElement | null;
      if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) {
        const r = a.getBoundingClientRect();
        lookAt(r.left + Math.min(r.width - 10, 24 + (a as HTMLInputElement).value.length * 9), r.top + r.height / 2);
      }
    };
    const onReact = (e: Event) => {
      if (reduced()) return;
      const k = (e as CustomEvent).detail;
      if (k === 'yes') {
        svg.animate(YES.map((transform) => ({ transform })), { duration: 460, easing: 'ease-in-out', composite: 'add' });
        eyes.animate([{ transform: 'none' }, { transform: 'scaleY(.08)' }, { transform: 'none' }], { duration: 460, delay: 80 });
        pupils.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-1px,-3.3px)' }, { transform: 'translate(0,0)' }], { duration: 460 });
      } else if (k === 'no') {
        svg.animate(NO.map((transform) => ({ transform })), { duration: 420, easing: 'ease-in-out', composite: 'add' });
        pupils.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-3.4px,-.7px)' }, { transform: 'translate(.1px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 560 });
      } else if (k === 'wink') wink();
      else move('hop');
    };
    const onTap = () => {
      // Antippen: abwechselnd hüpfen, wackeln, überschlagen – dazu ein Zwinkern
      const order: Move[] = ['hop', 'shake', 'hop', 'flip'];
      move(order[clicks++ % order.length]);
      wink();
    };

    for (const t of ['pointerdown', 'pointermove'] as const) addEventListener(t, onPointer, { passive: true });
    addEventListener('focusin', onFocus);
    addEventListener('input', onType, true);
    addEventListener('logo-react', onReact);
    svg.addEventListener('click', onTap);

    // Hero: ab und zu von allein hüpfen/zwinkern, damit er lebendig wirkt
    let idle: ReturnType<typeof setTimeout>;
    if (hero) {
      const loop = () => {
        idle = setTimeout(() => {
          if (Math.random() < 0.5) wink();
          else move(Math.random() < 0.7 ? 'hop' : 'shake');
          loop();
        }, 5500 + Math.random() * 5000);
      };
      loop();
      // Begrüßung
      setTimeout(() => move('hop'), 450);
    }
    return () => {
      clearTimeout(lookT);
      clearTimeout(idle);
      for (const t of ['pointerdown', 'pointermove'] as const) removeEventListener(t, onPointer);
      removeEventListener('focusin', onFocus);
      removeEventListener('input', onType, true);
      removeEventListener('logo-react', onReact);
      svg.removeEventListener('click', onTap);
    };
  }, [hero]);
  return (
    <svg
      ref={ref}
      width={(size * 52) / 54}
      height={size}
      viewBox="0 0 52 54"
      className={`ls-mark ${hero ? 'ls-hero' : ''} ${className}`}
      aria-hidden
    >
      <path
        fill="#4f95aa"
        d="M5 5Q24 6 44 4L46 17H43Q41 10 34 10H16L30 26 13 43H36Q43 43 46 34H49L46 49H4V46L22 28 5 8Z"
      />
      <g className="ls-eyes">
        <g stroke="#161719" strokeWidth="1.6" fill="#fff">
          <ellipse cx="22" cy="16" rx="6.1" ry="7.5" />
          <ellipse cx="33.5" cy="15.5" rx="6.1" ry="7.5" />
        </g>
        <g className="ls-pupils">
          <circle cx="23.7" cy="17" r="3.6" fill="#11354b" />
          <circle cx="34.5" cy="16.5" r="3.6" fill="#71462b" />
          <path d="M23 15h.2m10.5-.5h.2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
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

/** Ladeanzeige wie im LearnSum-Artefakt: Maskottchen tanzt, Pupillen huschen hin und her. */
export function Loading({ label = 'Wird geladen …', full = false, size = 64, className = '' }: { label?: string; full?: boolean; size?: number; className?: string }) {
  return (
    <div
      role="status"
      className={`ls-loading flex flex-col items-center justify-center gap-4 text-[var(--muted)] text-sm ${full ? 'min-h-[70vh] w-full' : 'py-10'} ${className}`}
    >
      <LogoMark size={size} className="ls-dance" />
      <span>{label}</span>
    </div>
  );
}
