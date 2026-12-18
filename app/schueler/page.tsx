'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { mascot } from '@/app/components/Mascot';
import { AuthShell, fieldCls, primaryBtn, errBox } from '@/app/components/AuthShell';

export default function StudentLogin() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, pin, mode: 'login' }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Login fehlgeschlagen');
        return;
      }

      const data = await res.json();
      mascot('joy');
      await new Promise((r) => setTimeout(r, 700));
      router.push(`/student/${data.studentId}`);
    } catch {
      setError('Netzwerkfehler');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell say="Name und PIN, dann geht’s los. Keine Sorge, ich schau nicht hin." title="Schüler-Login" subtitle="Melde dich mit deinem Namen und deiner PIN an">
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Dein Name" autoComplete="username" className={fieldCls} required />
        <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Deine PIN" autoComplete="current-password" className={fieldCls} required />
        {error && <div className={errBox}>{error}</div>}
        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? 'Wird angemeldet…' : 'Anmelden'}
        </button>
      </form>
    </AuthShell>
  );
}
