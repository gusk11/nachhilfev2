'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { LogoMark, reactLogo } from './Logo';

export function AuthShell({
  title,
  subtitle,
  back = true,
  children,
}: {
  title: string;
  subtitle?: string;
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
    return () => mo.disconnect();
  }, []);
  // Logo und Titel stehen auf allen Login-Seiten an derselben Stelle (oben verankert, nicht zentriert),
  // damit beim Wechsel zwischen Auswahl, Schüler- und Lehrer-Login nichts springt.
  return (
    <div className="min-h-[100dvh] flex justify-center px-6 pb-12" style={{ paddingTop: 'clamp(40px, 12vh, 120px)' }}>
      <div className="w-full max-w-sm" ref={box}>
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark size={92} hero />
          <h1 className="text-4xl mt-5" style={{ fontFamily: 'var(--f-head)' }}>
            {title}
          </h1>
          {subtitle && <p className="text-[var(--muted)] mt-2 text-sm">{subtitle}</p>}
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
