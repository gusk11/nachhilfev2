'use client';

import Link from 'next/link';
import { AuthShell } from '@/app/components/AuthShell';

export default function Landing() {
  const card =
    'flex items-center justify-between w-full bg-white border border-[var(--line)] hover:border-[var(--ink)] rounded-xl px-5 py-4 transition-colors';
  return (
    <AuthShell title="Learn Some" subtitle="Anmelden als" back={false}>
      <div className="space-y-3">
        <Link href="/schueler" className={card}>
          <span className="flex items-center gap-3 font-medium"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4 2 9l10 5 10-5-10-5ZM6 11.500V16q0 2 6 2t6-2v-4.500" /></svg> Schüler</span>
          <span aria-hidden>→</span>
        </Link>
        <Link href="/lehrer" className={card}>
          <span className="flex items-center gap-3 font-medium"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 5h16q1 0 1 1v9q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM8 20l2-5m6 5-2-5M7 10h5" /></svg> Lehrer</span>
          <span aria-hidden>→</span>
        </Link>
      </div>
      <p className="text-xs text-[var(--muted)] mt-10 text-center">© {new Date().getFullYear()} Learn Some</p>
    </AuthShell>
  );
}
