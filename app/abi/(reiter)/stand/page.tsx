import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { MIT_INHALT, tageBis } from '@/lib/lernwelt/stand';
import { pfadeFuer, type Fach, type Kurs } from '@/lib/lernwelt/themen';
import { MascotSay } from '@/app/components/Mascot';
import { Werbung } from '@/app/components/lernwelt/Teile';
import { Abmelden } from './Abmelden';
import { Themenkarte } from './Themenkarte';

// Grobe Schätzung: schriftliches Abi ab Mitte/Ende April
export default async function StandSeite() {
  const s = (await aktuellerSpieler())!;
  const fertig = await lw()<{ pfad: string; n: number }[]>`
    select pfad, count(*)::int as n from lw_station where spieler_id = ${s.id} and fertig_am is not null group by pfad`;
  const erledigt = Object.fromEntries(fertig.map((r) => [r.pfad, r.n]));
  const tage = s.abi_jahr ? await tageBis(new Date(s.abi_jahr, 3, 20)) : null;
  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-3">
      <MascotSay expression="idea" size={48}>
        Das ist deine Themenkarte. Unten baut auf oben auf, die Linien zeigen, was du wofür brauchst. Graue Themen kommen noch.
      </MascotSay>
      {(Object.entries(s.faecher) as [Fach, Kurs][]).map(([fach, kurs]) => (
        <section key={fach} className="bg-white border border-[var(--line)] rounded-2xl p-5">
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">
              {fach === 'mathe' ? 'Mathe' : 'Chemie'} · {kurs}
            </span>
            {tage !== null && <span className="text-sm text-[var(--muted)]">Abi in etwa {tage} Tagen</span>}
          </div>
          <Themenkarte pfade={pfadeFuer(fach, kurs)} erledigt={erledigt} mitInhalt={MIT_INHALT} />
        </section>
      ))}
      <Werbung klein />
      <Abmelden />
    </div>
  );
}
