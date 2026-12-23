import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { pfadeFuer, type Fach, type Kurs } from '@/lib/lernwelt/themen';
import { PfadListe } from './PfadListe';

export default async function PfadeSeite() {
  const s = (await aktuellerSpieler())!;
  const fertig = await lw()<{ pfad: string; n: number }[]>`
    select pfad, count(*)::int as n from lw_station where spieler_id = ${s.id} and fertig_am is not null group by pfad`;
  const erledigt = Object.fromEntries(fertig.map((r) => [r.pfad, r.n]));
  const faecher = (Object.entries(s.faecher) as [Fach, Kurs][]).map(([fach, kurs]) => ({
    fach,
    kurs,
    pfade: pfadeFuer(fach, kurs).map((p) => ({ id: p.id, titel: p.titel, stufe: p.stufe, item: p.item, stationen: p.stationen.length, fertig: erledigt[p.id] ?? 0 })),
  }));
  return <div className="w-full max-w-2xl mx-auto flex flex-col gap-3"><PfadListe faecher={faecher} /></div>;
}
