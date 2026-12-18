'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { mascot } from '@/app/components/Mascot';
import { AuthShell, fieldCls, primaryBtn, errBox } from '@/app/components/AuthShell';

export default function TeacherLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/teacher/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Login fehlgeschlagen');
        return;
      }

      mascot('joy');
      await new Promise((r) => setTimeout(r, 700));
      router.push('/lehrer/dashboard');
    } catch {
      setError('Netzwerkfehler');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell say="PIN eingeben, ich halte mir so lange die Augen zu." title="Lehrer-Login" subtitle="Melde dich mit deiner PIN an">
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="PIN eingeben" autoComplete="current-password" className={fieldCls} required />
        {error && <div className={errBox}>{error}</div>}
        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? 'Wird angemeldet…' : 'Anmelden'}
        </button>
      </form>
    </AuthShell>
  );
}
