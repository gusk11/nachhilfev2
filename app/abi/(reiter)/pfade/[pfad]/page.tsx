import { notFound } from 'next/navigation';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { pfadDef, pfadeFuer, type Fach } from '@/lib/lernwelt/themen';
import { PfadSeite } from './PfadSeite';

export default async function Pfad({ params }: { params: Promise<{ pfad: string }> }) {
  const { pfad } = await params;
  const s = (await aktuellerSpieler())!;
  const def = pfadDef(pfad);
  const kurs = def ? s.faecher[def.fach as Fach] : undefined;
  const p = kurs && def ? pfadeFuer(def.fach, kurs).find((x) => x.id === def.id) : undefined;
  if (!p || !kurs) notFound();
  const zeilen = await lw()<{ station: string; beste: number; fertig: boolean }[]>`
    select station, beste, fertig_am is not null as fertig from lw_station where spieler_id = ${s.id} and pfad = ${p.id}`;
  const stand = Object.fromEntries(zeilen.map((z) => [z.station, { fertig: z.fertig, beste: z.beste }]));
  // Hat dieser Pfad kein Item, zeigen wir, an welchem Pfad das nächste wartet.
  const alle = pfadeFuer(def!.fach, kurs);
  const ab = alle.findIndex((x) => x.id === p.id);
  const naechster = p.item ? null : alle.slice(ab + 1).find((x) => x.item && x.stufe === p.stufe) ?? null;
  const [hat] = p.item ? await lw()`select 1 from lw_inventar where spieler_id = ${s.id} and item = ${p.item}` : [];
  return (
    <PfadSeite
      pfad={{ id: p.id, titel: p.titel, stufe: p.stufe, item: p.item, stationen: p.stationen }}
      naechster={naechster ? { titel: naechster.titel, item: naechster.item! } : null}
      kurs={kurs}
      stand={stand}
      itemDa={!!hat}
      name={s.name}
    />
  );
}
