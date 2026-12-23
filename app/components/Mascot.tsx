'use client';

import { useEffect, useRef } from 'react';
import { useDeko } from '@/lib/sumi-deko';
import { DekoOverlay, dekoIds } from './DekoArt';

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'learnsome-mark': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}

// Sumi, das LearnSum-Maskottchen (Sigma mit Augen) mit Mimik. Die Grafik und die zwölf Ausdrücke kommen aus
// public/learnsum-mark.js (Web Component <learnsome-mark>).
// Reaktionen überall in der App: mascot('joy') oder das ältere reactLogo('yes' | 'no' | 'wink' | 'hop').

export type Expression =
  | 'curious' | 'wink' | 'joy' | 'surprise' | 'focus' | 'think'
  | 'idea' | 'proud' | 'unsure' | 'privacy' | 'tired' | 'celebrate';

interface Mark extends HTMLElement {
  play(id: Expression, options?: { hold?: boolean; speed?: number }): void;
  pose(id: Expression): void;
  look(x: number, y: number): void;
  reset(): void;
}

const SRC = '/learnsum-mark.js';
const OLD: Record<string, Expression> = { yes: 'joy', no: 'unsure', wink: 'wink', hop: 'curious' };
const LEN: Partial<Record<Expression, number>> = { think: 2200, tired: 2100, celebrate: 2200, curious: 1900, proud: 1950, idea: 1900 };

/** Ausdruck an allen Maskottchen mit `listen` abspielen. */
export const mascot = (e: Expression, opts?: { hold?: boolean }) =>
  window.dispatchEvent(new CustomEvent('mascot', { detail: { e, hold: !!opts?.hold } }));

function loadScript() {
  if (customElements.get('learnsome-mark') || document.querySelector('script[data-learnsum-mark]')) return;
  const s = document.createElement('script');
  s.src = SRC;
  s.dataset.learnsumMark = '';
  s.onerror = () => s.remove();
  document.head.appendChild(s);
}

export function Mascot({
  size = 56,
  expression,
  hold = false,
  replay = 0,
  listen = false,
  follow = false,
  className = '',
  plain = false,
}: {
  size?: number;
  /** Ausdruck beim Erscheinen / bei Änderung */
  expression?: Expression;
  hold?: boolean;
  /** Ändern, um denselben Ausdruck erneut abzuspielen */
  replay?: number;
  /** Auf mascot()/reactLogo()-Ereignisse reagieren */
  listen?: boolean;
  /** Pupillen folgen dem Zeiger (große Version) */
  follow?: boolean;
  className?: string;
  /** Ohne die gespeicherten Shop-Sachen (SumiDeko legt seine eigenen darüber) */
  plain?: boolean;
}) {
  const ref = useRef<Mark>(null);
  const ids = dekoIds(useDeko(!plain));
  const busy = useRef(0);

  useEffect(() => {
    loadScript();
    let live = true;
    customElements.whenDefined('learnsome-mark').then(() => {
      const m = ref.current;
      if (!live || !m) return;
      if (expression) {
        busy.current = Date.now() + (LEN[expression] ?? 1800);
        m.play(expression, { hold });
      } else m.reset();
    });
    return () => {
      live = false;
    };
  }, [expression, hold, replay]);

  useEffect(() => {
    if (!listen && !follow) return;
    const play = (e: Expression, h = false) => {
      const m = ref.current;
      if (!m || !customElements.get('learnsome-mark')) return;
      busy.current = h ? Infinity : Date.now() + (LEN[e] ?? 1800);
      m.play(e, { hold: h });
    };
    const onMascot = (ev: Event) => {
      const d = (ev as CustomEvent<{ e: Expression | 'reset'; hold: boolean }>).detail;
      if (d.e === 'reset') {
        busy.current = 0;
        ref.current?.reset();
      } else play(d.e, d.hold);
    };
    const onOld = (ev: Event) => {
      const e = OLD[(ev as CustomEvent<string>).detail];
      if (e) play(e);
    };
    let raf = 0;
    const onMove = (ev: PointerEvent) => {
      if (raf || Date.now() < busy.current) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const m = ref.current;
        if (!m || !customElements.get('learnsome-mark') || Date.now() < busy.current) return;
        const r = m.getBoundingClientRect();
        const dx = (ev.clientX - (r.left + r.width / 2)) / 300;
        const dy = (ev.clientY - (r.top + r.height * 0.35)) / 300;
        m.look(Math.max(-1, Math.min(1, dx)), Math.max(-1, Math.min(1, dy)));
      });
    };
    if (listen) {
      window.addEventListener('mascot', onMascot);
      window.addEventListener('logo-react', onOld);
    }
    if (follow) window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('mascot', onMascot);
      window.removeEventListener('logo-react', onOld);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [listen, follow]);

  const mark = (
    <learnsome-mark
      ref={ref as React.Ref<HTMLElement>}
      className={ids.length ? '' : className}
      style={{ display: 'inline-block', width: size, aspectRatio: '52 / 54', verticalAlign: 'middle', flexShrink: 0 }}
      aria-hidden
    />
  );
  if (!ids.length) return mark;
  // Sumi trägt überall, was der Schüler im Shop angezogen hat
  return (
    <span className={`relative inline-block align-middle shrink-0 ${className}`} style={{ width: size, height: (size * 54) / 52 }}>
      {mark}
      <DekoOverlay ids={ids} size={size} />
    </span>
  );
}

/** Sprechblase mit Spitze nach links unten (zu Sumi hin). */
export function Bubble({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      role="note"
      className={`relative bg-white border border-[var(--line)] rounded-2xl rounded-bl-md px-3.5 py-2 text-sm text-[var(--ink)] shadow-sm animate-[ls-pop_.35s_ease-out] ${className}`}
    >
      {children}
    </div>
  );
}

/** Sumi mit Sprechblase: ersetzt Hinweistexte auf den Seiten. */
export function MascotSay({
  children,
  expression = 'wink',
  size = 44,
  replay,
  className = '',
}: {
  children: React.ReactNode;
  expression?: Expression;
  size?: number;
  replay?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <Mascot size={size} expression={expression} replay={replay} />
      <Bubble className="max-w-prose">{children}</Bubble>
    </div>
  );
}
