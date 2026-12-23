'use client';

import Link from 'next/link';
import { FAECHER, PFADE, STUFEN, stufenName, type PfadDef } from '@/lib/lernwelt/themen';
import { useNotizen } from './notizen';
import { sammeln } from './sammeln';

function Zeile({ p }: { p: PfadDef }) {
  const n = useNotizen(p.id);
  const alle = sammeln(p.id).flatMap((g) => g.eintraege);
  const wuensche = Object.values(n).filter((x) => x.text?.trim()).length;
  const passt = alle.filter((e) => n[e.key]?.ok).length;
  return (
    <Link href={`/lernwelt-vorschau/abnahme/${p.id}`} className="flex items-center gap-3 border-b border-[var(--line)] py-3">
      <span className="flex-1 min-w-0">
        <span className="block font-semibold">{p.titel}</span>
        <span className="text-sm text-[var(--muted)]">{FAECHER[p.fach]} · {alle.length} Grafiken</span>
      </span>
      <span className="shrink-0 text-sm text-right">
        <span className="block text-[#2f7a3d]">{passt} von {alle.length} passt</span>
        {wuensche > 0 && <span className="block text-[#8a5a12]">{wuensche} {wuensche === 1 ? 'Änderung' : 'Änderungen'}</span>}
      </span>
    </Link>
  );
}

export function Uebersicht() {
  const fertig = PFADE.filter((p) => sammeln(p.id).length > 0);
  return (
    <div className="min-h-[100dvh] bg-white">
      <main className="max-w-2xl mx-auto p-4 lg:p-6">
        <h1 className="text-3xl" style={{ fontFamily: 'var(--f-head)' }}>Abnahme</h1>
        {STUFEN.map((s) => {
          const liste = fertig.filter((p) => p.stufe === s);
          return liste.length > 0 && (
            <section key={s} className="mt-6">
              <h2 className="text-xl" style={{ fontFamily: 'var(--f-head)' }}>{stufenName(s)}</h2>
              {liste.map((p) => <Zeile key={p.id} p={p} />)}
            </section>
          );
        })}
      </main>
    </div>
  );
}
