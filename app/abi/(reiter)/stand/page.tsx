import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { pfadeFuer, type Fach, type Kurs } from '@/lib/lernwelt/themen';
import { MascotSay } from '@/app/components/Mascot';
import { Werbung } from '@/app/components/lernwelt/Teile';
import { Abmelden } from './Abmelden';

// Grobe Schätzung: schriftliches Abi ab Mitte/Ende April
async function tageBis(ziel: Date) {
  const [{ t }] = await lw()<{ t: number }[]>`select ceil(extract(epoch from (${ziel}::timestamptz - now())) / 86400)::int as t`;
  return Math.max(0, t);
}

export default async function StandSeite() {
  const s = (await aktuellerSpieler())!;
  const fertig = await lw()<{ pfad: string; n: number }[]>`
    select pfad, count(*)::int as n from lw_station where spieler_id = ${s.id} and fertig_am is not null group by pfad`;
  const erledigt = Object.fromEntries(fertig.map((r) => [r.pfad, r.n]));
  const tage = s.abi_jahr ? await tageBis(new Date(s.abi_jahr, 3, 20)) : null;
  return (
    <>
      {(Object.entries(s.faecher) as [Fach, Kurs][]).map(([fach, kurs]) => (
        <section key={fach} className="bg-white border border-[var(--line)] rounded-2xl p-5">
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">
              {fach === 'mathe' ? 'Mathe' : 'Chemie'} · {kurs}
            </span>
            {tage !== null && <span className="text-sm text-[var(--muted)]">Abi in etwa {tage} Tagen</span>}
          </div>
          <div className="mt-4 grid gap-3">
            {pfadeFuer(fach, kurs).map((p) => {
              const n = erledigt[p.id] ?? 0;
              return (
                <div key={p.id}>
                  <div className="flex justify-between text-sm">
                    <span>{p.titel}</span>
                    <span className="text-[var(--muted)]">
                      {n}/{p.stationen.length}
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-[#ebeae6] overflow-hidden">
                    <i className="block h-full bg-[#2f6f84]" style={{ width: `${(n / p.stationen.length) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <MascotSay expression="idea" size={48}>
        Bald kannst du hier mit „Wo stehst du?“ jedes Thema einstufen lassen.
      </MascotSay>
      <Werbung klein />
      <Abmelden />
    </>
  );
}
