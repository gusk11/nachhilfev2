'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_CFG, ITEMS, RARITY, type Award, type Goal, type LsCfg } from '@/lib/learnsome-shop';

// Lehrer: LearnSum-Einstellungen im Schülerprofil (Tagesziel, Sumi-Shop als Beta)
export default function LearnSumEinstellungen({ studentId }: { studentId: number }) {
  const [cfg, setCfg] = useState<LsCfg | null>(null);
  const [state, setState] = useState<'' | 'saving' | 'ok' | 'err'>('');
  const [bank, setBank] = useState<{ sums: number; awards: Award[]; owned: string[] } | null>(null);
  const [gift, setGift] = useState('newtons-apfel');
  const [giftWhy, setGiftWhy] = useState('');
  const [awN, setAwN] = useState(20);
  const [awWhy, setAwWhy] = useState('Stunde');
  const [loadErr, setLoadErr] = useState('');

  useEffect(() => {
    // Bei Fehlern keine Schalter zeigen: sonst würde ein Klick die echten Einstellungen mit Standardwerten überschreiben
    fetch(`/api/students/${studentId}/learnsome`, { credentials: 'include', signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { cfg?: LsCfg; sums?: number; awards?: Award[]; owned?: string[] }) => {
        setCfg(j.cfg ?? DEFAULT_CFG);
        setBank({ sums: j.sums ?? 0, awards: j.awards ?? [], owned: j.owned ?? [] });
      })
      .catch((e) => setLoadErr(e instanceof Error && e.name === 'TimeoutError' ? 'Server antwortet nicht' : `Fehler ${e instanceof Error ? e.message : ''}`.trim()));
  }, [studentId]);

  const save = async (next: LsCfg) => {
    setCfg(next);
    setState('saving');
    try {
      const r = await fetch(`/api/students/${studentId}/learnsome`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(next),
      });
      setState(r.ok ? 'ok' : 'err');
    } catch {
      setState('err');
    }
    setTimeout(() => setState(''), 1800);
  };

  const send = async (body: object) => {
    setState('saving');
    try {
      const r = await fetch(`/api/students/${studentId}/learnsome`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      if (r.ok) setBank(await r.json());
      setState(r.ok ? 'ok' : 'err');
    } catch {
      setState('err');
    }
    setTimeout(() => setState(''), 1800);
  };
  const award = () => (awN ? send({ award: { n: awN, why: awWhy.trim() } }) : undefined);
  const giveItem = () => send({ gift: { item: gift, why: giftWhy.trim() } });

  if (!cfg)
    return (
      <div className="mt-6 text-sm text-white/70">
        <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-1">LearnSum · Sumi-Shop</h3>
        {loadErr ? `Einstellungen konnten nicht geladen werden (${loadErr}). Bitte später noch mal öffnen.` : 'Lädt …'}
      </div>
    );
  const setGoal = (g: Partial<Goal>) => {
    const goal = { ...cfg.goal, ...g };
    if (goal.type !== 'off' && !goal.n) goal.n = goal.type === 'cards' ? 20 : 15;
    void save({ ...cfg, goal });
  };
  const input = 'dark-bg-input px-2 py-2 bg-white/15 border border-white/30 rounded-lg text-white focus:outline-none focus:border-white/60 text-sm';

  return (
    <div className="mb-6 space-y-3">
      <h3 className="text-sm font-semibold text-white uppercase tracking-wide flex items-center gap-2">
        LearnSum
        <span className={`text-xs font-normal normal-case ${state === 'err' ? 'text-red-200' : 'text-green-200'}`}>
          {state === 'saving' ? 'Speichert…' : state === 'ok' ? 'Gespeichert ✓' : state === 'err' ? 'Speichern hat nicht geklappt' : ''}
        </span>
      </h3>
      <div>
        <label className="block text-xs text-white/80 mb-1">Tagesziel</label>
        <div className="flex gap-2 flex-wrap items-center">
          <select value={cfg.goal.type} onChange={(e) => setGoal({ type: e.target.value as Goal['type'] })} className={input}>
            <option value="off" className="text-black">Kein Ziel</option>
            <option value="cards" className="text-black">Karten pro Tag</option>
            <option value="minutes" className="text-black">Minuten pro Tag</option>
          </select>
          {cfg.goal.type !== 'off' && (
            <input
              type="number"
              min={1}
              max={500}
              defaultValue={cfg.goal.n}
              key={cfg.goal.type}
              onBlur={(e) => Number(e.target.value) !== cfg.goal.n && setGoal({ n: Number(e.target.value) || 1 })}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              className={`${input} w-20`}
            />
          )}
          {cfg.goal.type !== 'off' && <span className="text-xs text-white/60">{cfg.goal.type === 'cards' ? 'Karten' : 'Minuten'}</span>}
        </div>
        <p className="text-xs text-white/50 mt-1">Ist das Ziel noch offen, ist LearnSum beim Schüler rot markiert und Sumi erinnert ihn.</p>
      </div>
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" checked={cfg.beta} onChange={(e) => void save({ ...cfg, beta: e.target.checked })} className="mt-1 w-4 h-4" />
        <span>
          <span className="block text-sm text-white">Sumi-Shop (Beta)</span>
          <span className="block text-xs text-white/60">Für Lernzeit im Feed gibt es Sums (1 pro Minute); damit kann der Schüler Sumi oben links Sachen anziehen. Während einer Stunde ist der Shop zu.</span>
        </span>
      </label>
      {cfg.beta && bank && (
        <div className="rounded-lg bg-white/10 p-3 space-y-2">
          <div className="text-xs text-white/80">Kontostand: <b className="text-white">{bank.sums} Sums</b></div>
          <div className="flex gap-2 flex-wrap items-center">
            <input type="number" value={awN} onChange={(e) => setAwN(Number(e.target.value))} className={`${input} w-20`} title="Sums (negativ zieht ab)" />
            <input value={awWhy} onChange={(e) => setAwWhy(e.target.value)} placeholder="wofür? (Stunde, Probetest …)" className={`${input} flex-1 min-w-[140px]`} />
            <button onClick={award} className="bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg text-sm">Sums vergeben</button>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {[['Stunde', 20], ['Probetest', 50], ['Hausaufgabe', 10]].map(([w, n]) => (
              <button key={w} onClick={() => { setAwWhy(String(w)); setAwN(Number(n)); }} className="text-xs text-white/80 border border-white/25 rounded-full px-2 py-0.5 hover:bg-white/10">{w} · {n}</button>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap items-center pt-1">
            <select value={gift} onChange={(e) => setGift(e.target.value)} className={`${input} flex-1 min-w-[160px]`} title="Item schenken">
              {(['l', 'e', 's', 'g'] as const).map((r) => (
                <optgroup key={r} label={RARITY[r].name} className="text-black">
                  {ITEMS.filter((i) => i.rarity === r).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}{i.lehrer ? ' (nur vom Lehrer)' : ''}{bank.owned.includes(i.id) ? ' ✓' : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <input value={giftWhy} onChange={(e) => setGiftWhy(e.target.value)} placeholder="wofür? (Mechanik …)" className={`${input} flex-1 min-w-[120px]`} />
            <button onClick={giveItem} className="bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg text-sm">Schenken</button>
          </div>
          {bank.awards.length > 0 && (
            <ul className="text-xs text-white/60 space-y-0.5">
              {bank.awards.map((a, i) => (
                <li key={i}>{new Date(a.at).toLocaleDateString('de-DE')} · {a.n ? `${a.n > 0 ? '+' : ''}${a.n} Sums${a.why ? ` · ${a.why}` : ''}` : a.why}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
