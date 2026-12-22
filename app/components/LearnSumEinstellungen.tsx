'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_CFG, type Goal, type LsCfg } from '@/lib/learnsome-shop';

// Lehrer: LearnSum-Einstellungen im Schülerprofil (Tagesziel, Sumi-Shop als Beta)
export default function LearnSumEinstellungen({ studentId }: { studentId: number }) {
  const [cfg, setCfg] = useState<LsCfg | null>(null);
  const [state, setState] = useState<'' | 'saving' | 'ok' | 'err'>('');

  useEffect(() => {
    fetch(`/api/students/${studentId}/learnsome`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { cfg: LsCfg } | null) => setCfg(j?.cfg ?? DEFAULT_CFG))
      .catch(() => setCfg(DEFAULT_CFG));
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

  if (!cfg) return null;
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
          <span className="block text-xs text-white/60">Für Lernzeit im Feed gibt es Sterne; damit kann der Schüler Sumi oben links Weihnachtssachen anziehen.</span>
        </span>
      </label>
    </div>
  );
}
