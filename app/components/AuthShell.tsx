'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { reactLogo } from './Logo';
import { Mascot, mascot } from './Mascot';

export function AuthShell({
  title,
  subtitle,
  say,
  back = true,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Sprechblase des Maskottchens unter dem Titel (statt Untertitel) */
  say?: string;
  back?: boolean;
  children: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  // Erscheint eine Fehlermeldung (errBox), schüttelt das Maskottchen den Kopf.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const mo = new MutationObserver((ms) => {
      for (const m of ms)
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLElement && n.className.includes('fbeae7')) reactLogo('no');
        });
    });
    mo.observe(el, { childList: true, subtree: true });
    // PIN-Feld: Maskottchen schaut nach unten und hält sich beim Tippen die Augen zu.
    const isPin = (t: EventTarget | null): t is HTMLInputElement => t instanceof HTMLInputElement && t.type === 'password';
    let closed = false;
    const onIn = (e: Event) => {
      if (!isPin(e.target)) return;
      if (e.target.value && !closed) {
        closed = true;
        mascot('privacy', { hold: true });
      } else if (!e.target.value) {
        closed = false;
        window.dispatchEvent(new CustomEvent('mascot', { detail: { e: 'reset' } }));
      }
    };
    const onOut = (e: Event) => {
      if (isPin(e.target) && closed) {
        closed = false;
        window.dispatchEvent(new CustomEvent('mascot', { detail: { e: 'reset' } }));
      }
    };
    el.addEventListener('input', onIn);
    el.addEventListener('focusout', onOut);
    return () => {
      mo.disconnect();
      el.removeEventListener('input', onIn);
      el.removeEventListener('focusout', onOut);
    };
  }, []);
  // Logo und Titel stehen auf allen Login-Seiten an derselben Stelle (oben verankert, nicht zentriert),
  // damit beim Wechsel zwischen Auswahl, Schüler- und Lehrer-Login nichts springt.
  return (
    <div className="min-h-[100dvh] flex justify-center px-6 pb-12" style={{ paddingTop: 'clamp(40px, 12vh, 120px)' }}>
      <div className="w-full max-w-sm" ref={box}>
        <div className="mb-8 flex flex-col items-center text-center">
          <Mascot size={92} listen follow expression="curious" />
          <h1 className="text-4xl mt-5" style={{ fontFamily: 'var(--f-head)' }}>
            {title}
          </h1>
          {say ? (
            <p role="note" className="relative mt-4 bg-white border border-[var(--line)] rounded-2xl px-4 py-2.5 text-sm shadow-sm animate-[ls-pop_.35s_ease-out] before:content-[''] before:absolute before:-top-[7px] before:left-1/2 before:-translate-x-1/2 before:w-3 before:h-3 before:bg-white before:border-l before:border-t before:border-[var(--line)] before:rotate-45">
              {say}
            </p>
          ) : (
            subtitle && <p className="text-[var(--muted)] mt-2 text-sm">{subtitle}</p>
          )}
        </div>
        {children}
        {back && (
          <Link href="/" className="block w-fit mx-auto mt-6 text-sm text-[var(--muted)] hover:text-[var(--ink)]">
            ← Zurück zur Auswahl
          </Link>
        )}
      </div>
    </div>
  );
}

export const fieldCls =
  'w-full px-4 py-3 bg-white border border-[var(--line)] focus:border-[var(--steel)] rounded-xl focus:outline-none transition-colors';
// okto-dark erzwingt weiße Schrift (die Haut färbt .text-white sonst dunkel)
export const primaryBtn = 'okto-dark w-full py-3 rounded-xl font-medium transition-colors disabled:opacity-50';
export const errBox = 'px-4 py-3 bg-[#fbeae7] border border-[#e6c4bd] text-[#b5483a] rounded-xl text-sm';
