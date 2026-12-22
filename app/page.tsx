'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AuthShell } from '@/app/components/AuthShell';

const ERSTGESPRAECH = 'https://calendly.com/nachhilfemitgustav/kostenloses-erstgesprach';

export default function Landing() {
  const router = useRouter();
  // Bearbeitungsmodus (nur Vorschau): Knöpfe statt Logins
  const [edit, setEdit] = useState<{ enabled: boolean; student: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch('/api/auth/edit').then((r) => r.json()).then(setEdit).catch(() => setEdit({ enabled: false, student: null }));
  }, []);
  const enter = async (role: 'teacher' | 'student') => {
    setBusy(true);
    const r = await fetch('/api/auth/edit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.to) router.push(d.to);
    else setBusy(false);
  };
  const card =
    'flex items-center justify-between w-full bg-white border border-[var(--line)] hover:border-[var(--ink)] rounded-xl px-5 py-4 transition-colors';
  return (
    <AuthShell title="LearnSum" subtitle={edit?.enabled ? 'Bearbeitungsmodus' : 'Anmelden als'} say={edit?.enabled ? undefined : 'Hi, ich bin Sumi! Wer bist du heute?'} back={false}>
      {edit?.enabled ? (
        <div className="space-y-3">
          <button disabled={busy} onClick={() => enter('teacher')} className="okto-dark w-full py-3 rounded-xl font-medium disabled:opacity-50">Als Lehrer rein</button>
          <button disabled={busy} onClick={() => enter('student')} className={card + ' justify-center font-medium disabled:opacity-50'}>Als Schüler rein ({edit.student})</button>
          <p className="text-xs text-center text-[var(--muted)] pt-1">Nur in der Vorschau, ohne Passwort. Auf der Live-Seite gibt es das nicht.</p>
        </div>
      ) : (
      <div className="space-y-3" style={{ visibility: edit ? 'visible' : 'hidden' }}>
        <Link href="/schueler" className={card}>
          <span className="flex items-center gap-3 font-medium"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4 2 9l10 5 10-5-10-5ZM6 11.500V16q0 2 6 2t6-2v-4.500" /></svg> Schüler</span>
          <span aria-hidden>→</span>
        </Link>
        <Link href="/lehrer" className={card}>
          <span className="flex items-center gap-3 font-medium"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 5h16q1 0 1 1v9q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM8 20l2-5m6 5-2-5M7 10h5" /></svg> Lehrer</span>
          <span aria-hidden>→</span>
        </Link>
        {/* Reiner Link: erst beim Klick gehen Daten an Calendly, darum ohne Einbettung und ohne Cookie-Abfrage */}
        <div className="pt-4 mt-2 border-t border-[var(--line)]">
          <a href={ERSTGESPRAECH} target="_blank" rel="noopener noreferrer" className="okto-dark flex items-center justify-center gap-2 w-full py-3 rounded-xl font-medium">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4" /></svg>
            Neu hier? Kostenloses Erstgespräch buchen
          </a>
          <p className="text-xs text-center text-[var(--muted)] pt-2">Öffnet die Terminbuchung bei Calendly in einem neuen Tab.</p>
        </div>
      </div>
      )}
    </AuthShell>
  );
}
