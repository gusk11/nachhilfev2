import Link from 'next/link';
import type { PfadDef } from '@/lib/lernwelt/themen';

const ZEILE = 146; // Höhe einer Ebene
const RING = 54;
// Trennstellen, damit lange Wörter am Handy in die Spalte passen
const trennen = (t: string) => t.replace(/(Differential|Integral|Wahrschein|Normal|Komplex|Beur|Gleich|Verbin|verbin|Anwen|Kunst|Natur|Redox|Elektro)(?=[a-zäöü]{4})/g, '$1\u00AD');

/** Wie die Themen aufeinander aufbauen (oben zuerst) und wie weit man ist. Lage und Kanten stehen in themen.ts. */
export function Themenkarte({ pfade, erledigt, mitInhalt }: { pfade: PfadDef[]; erledigt: Record<string, number>; mitInhalt: string[] }) {
  const nach = new Map(pfade.map((p) => [p.id, p]));
  const fertig = (p: PfadDef) => (erledigt[p.id] ?? 0) >= p.stationen.length;
  const hoehe = (Math.max(...pfade.map((p) => p.lage[1])) + 1) * ZEILE;
  return (
    <div className="relative mt-5" style={{ height: hoehe }}>
      <svg className="absolute inset-0 w-full h-full" viewBox={`0 0 100 ${hoehe}`} preserveAspectRatio="none" fill="none" aria-hidden>
        {pfade.flatMap((p) =>
          p.braucht.map((id) => {
            const v = nach.get(id);
            if (!v) return null;
            const [x1, y1, x2, y2] = [v.lage[0], v.lage[1] * ZEILE + RING, p.lage[0], p.lage[1] * ZEILE];
            const bogen = 60;
            return <path key={id + p.id} d={`M${x1} ${y1}C${x1} ${y2 - bogen} ${x2} ${y2 - bogen} ${x2} ${y2}`} stroke={fertig(v) ? '#2f6f84' : '#cfd8da'} strokeWidth={fertig(v) ? 3 : 2} vectorEffect="non-scaling-stroke" />;
          }),
        )}
      </svg>
      <ul>
        {pfade.map((p) => {
          const n = Math.min(erledigt[p.id] ?? 0, p.stationen.length);
          const da = mitInhalt.includes(p.id);
          const inhalt = (
            <>
              <svg width={RING} height={RING} viewBox="0 0 54 54" className="mx-auto" aria-hidden>
                <circle cx="27" cy="27" r="24" fill={fertig(p) ? '#2f6f84' : '#fff'} stroke={da ? '#d5e4e9' : '#e2e0da'} strokeWidth="5" />
                {n > 0 && <circle cx="27" cy="27" r="24" fill="none" stroke="#2f6f84" strokeWidth="5" strokeLinecap="round" pathLength={p.stationen.length} strokeDasharray={`${n} ${p.stationen.length}`} transform="rotate(-90 27 27)" />}
                {fertig(p) ? (
                  <path d="M18 27.5l6 6 12-13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <text x="27" y="31.5" textAnchor="middle" fontSize="13" fontWeight="600" fill={da ? '#2f6f84' : '#8d8b85'}>{n}/{p.stationen.length}</text>
                )}
              </svg>
              <span className={`mt-1 inline-block bg-white px-1 text-[11.5px] sm:text-[13px] leading-tight ${da ? 'font-semibold' : 'text-[var(--muted)]'}`}>{trennen(p.titel)}</span>
              <span className="sr-only">: {n} von {p.stationen.length} Stationen geschafft{!da && ', kommt noch'}{p.braucht.some((b) => nach.has(b)) && `, baut auf ${p.braucht.flatMap((b) => nach.get(b)?.titel ?? []).join(' und ')} auf`}</span>
            </>
          );
          return (
            <li key={p.id} className="absolute w-[23%] max-w-[150px] -translate-x-1/2 text-center" style={{ left: `${p.lage[0]}%`, top: p.lage[1] * ZEILE }}>
              {da ? <Link href={`/abi/pfade/${p.id}`} className="block rounded-xl">{inhalt}</Link> : inhalt}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
