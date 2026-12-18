'use client';

import Link from 'next/link';
import { AuthShell } from '@/app/components/AuthShell';

export default function Landing() {
  const card =
    'flex items-center justify-between w-full bg-white border border-[var(--line)] hover:border-[var(--ink)] rounded-xl px-5 py-4 transition-colors';
  return (
    <AuthShell title="Learn Some" subtitle="Wähle deinen Bereich" back={false}>
      <div className="space-y-3">
        <Link href="/schueler" className={card}>
          <span className="font-medium">Login als Schüler</span>
          <span aria-hidden>→</span>
        </Link>
        <Link href="/lehrer" className={card}>
          <span className="font-medium">Login als Lehrer</span>
          <span aria-hidden>→</span>
        </Link>
      </div>
      <p className="text-xs text-[var(--muted)] mt-10">© {new Date().getFullYear()} Learn Some</p>
    </AuthShell>
  );
}
