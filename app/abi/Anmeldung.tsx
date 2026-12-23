'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export function Anmeldung() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [frei, setFrei] = useState(false);
  const [fehler, setFehler] = useState('');
  const [laeuft, setLaeuft] = useState(false);
  const pinRef = useRef<HTMLInputElement>(null);

  async function senden(anlegen = false) {
    setFehler('');
    setLaeuft(true);
    try {
      const r = await fetch('/api/abi/anmelden', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, pin, anlegen }) });
      const d = await r.json();
      if (d.frei) return setFrei(true);
      if (!r.ok) return setFehler(d.fehler ?? 'Das hat nicht geklappt.');
      router.replace(d.neu ? '/abi/start' : '/abi/pfade');
      router.refresh();
    } catch {
      setFehler('Keine Verbindung. Probier es gleich noch mal.');
    } finally {
      setLaeuft(false);
    }
  }

  const bereit = name.trim().length >= 2 && /^\d{4}$/.test(pin);

  return (
    <form
      className="bg-white border border-[var(--line)] rounded-2xl p-5 grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (bereit && !laeuft) senden();
      }}
    >
      <label className="text-sm font-medium">
        Dein Name
        <input
          className="mt-1 w-full h-12 px-4 rounded-xl border border-[var(--line)] text-base"
          value={name}
          maxLength={24}
          autoComplete="username"
          onChange={(e) => {
            setName(e.target.value);
            setFrei(false);
          }}
        />
      </label>
      <label className="text-sm font-medium">
        PIN (4 Ziffern)
        <span className="mt-1 flex gap-2 relative" onClick={() => pinRef.current?.focus()}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`w-12 h-12 rounded-xl border grid place-items-center text-2xl ${i === pin.length ? 'border-[#2f6f84]' : 'border-[var(--line)]'}`}>
              {pin[i] ? '•' : ''}
            </span>
          ))}
          <input
            ref={pinRef}
            className="absolute inset-0 opacity-0"
            inputMode="numeric"
            autoComplete="current-password"
            aria-label="PIN"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
              setFrei(false);
            }}
          />
        </span>
      </label>
      {fehler && <p className="text-sm text-[#b23a2a]">{fehler}</p>}
      {frei ? (
        <div className="rounded-xl bg-[#eef6f8] p-3 text-sm grid gap-2">
          <span>
            <b>{name.trim()}</b> gibt es noch nicht. Neues Konto mit dieser PIN anlegen? Merk dir die PIN gut, damit kommst du auch vom Handy oder Laptop rein.
          </span>
          <div className="flex gap-2">
            <button type="button" disabled={laeuft} onClick={() => senden(true)} className="okto-dark px-4 py-2 rounded-xl font-medium">
              Ja, anlegen
            </button>
            <button type="button" onClick={() => setFrei(false)} className="px-3 py-2 text-[var(--muted)]">
              Name ändern
            </button>
          </div>
        </div>
      ) : (
        <button disabled={!bereit || laeuft} className="okto-dark py-3 rounded-xl font-medium mt-1 disabled:opacity-40">
          {laeuft ? '…' : 'Los geht’s'}
        </button>
      )}
      <p className="text-xs text-[var(--muted)] text-center">Kein E-Mail nötig. Mit Name und PIN kommst du von jedem Gerät an deinen Stand.</p>
    </form>
  );
}
