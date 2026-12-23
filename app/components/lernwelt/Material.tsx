import { Tex } from '@/app/components/lernpfad/Aufgaben';
import type { Uebung } from '@/lib/lernwelt/uebungen/typen';

/** Materialien einer Aufgabe (M 1, M 2 …): Text oder Tabelle, erste Zeile und Spalte sind Köpfe */
export function Material({ material }: { material: NonNullable<Uebung['material']> }) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-3">
      {material.map((m, i) => (
        <figure key={i} className="rounded-xl border border-[var(--line)] bg-[#fafaf7] p-4">
          <figcaption className="text-sm font-semibold">
            <span className="text-[#2f6f84]">M {i + 1}</span> {m.titel}
          </figcaption>
          {m.text && <p className="mt-1.5 text-[15px] leading-relaxed"><Tex text={m.text} /></p>}
          {m.tabelle && (
            <div className="mt-2 overflow-x-auto">
              <table className="text-[14px] border-collapse">
                <tbody>
                  {m.tabelle.map((zeile, z) => (
                    <tr key={z} className="border-b border-[var(--line)] last:border-0">
                      {zeile.map((x, s) => {
                        const Zelle = z && s ? 'td' : 'th';
                        return <Zelle key={s} className={`px-2.5 py-1.5 first:pl-0 text-left ${z && s ? '' : 'font-semibold'}`}>{x}</Zelle>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </figure>
      ))}
    </div>
  );
}
