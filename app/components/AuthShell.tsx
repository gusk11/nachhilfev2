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
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm" ref={box}>
        {back && (
          <Link href="/" className="inline-block text-sm text-[var(--muted)] hover:text-[var(--ink)] mb-8">
            ← Zurück
          </Link>
        )}
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark size={92} hero />
          <h1 className="text-4xl mt-5" style={{ fontFamily: 'var(--f-head)' }}>
            {title}
          </h1>
          {subtitle && <p className="text-[var(--muted)] mt-2 text-sm">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}

export const fieldCls =
  'w-full px-4 py-3 bg-white border border-[var(--line)] focus:border-[var(--steel)] rounded-xl focus:outline-none transition-colors';
export const primaryBtn =
  'w-full bg-[var(--ink)] text-white py-3 rounded-xl font-medium hover:bg-[#34363a] transition-colors disabled:opacity-50';
export const errBox = 'px-4 py-3 bg-[#fbeae7] border border-[#e6c4bd] text-[#b5483a] rounded-xl text-sm';
