import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { UEBUNGEN, uebung } from '@/lib/lernwelt/uebungen';
import { sortiert, themaVorschlag, type Ereignis } from '@/lib/lernwelt/vorschlag';
import { sichtbar } from '@/lib/lernwelt/zugang';
import { Katalog } from './Katalog';

export default async function UebenSeite() {
  const s = (await aktuellerSpieler())!;
  const sql = lw();
  const [aufgaben, stationen] = await Promise.all([
    sql<{ aufgabe: string; bewertung: number; zeit: Date }[]>`select aufgabe, bewertung, zeit from lw_aufgabe where spieler_id = ${s.id}`,
    sql<{ pfad: string; station: string; fertig_am: Date }[]>`select pfad, station, fertig_am from lw_station where spieler_id = ${s.id} and fertig_am is not null`,
  ]);
  const bew = Object.fromEntries(aufgaben.map((a) => [a.aufgabe, a.bewertung]));
  const meine = sortiert(UEBUNGEN.filter((u) => sichtbar(s, u)));
  const ereignisse: Ereignis[] = [
    ...stationen.map((r) => ({ pfad: r.pfad, thema: r.station, zeit: r.fertig_am.getTime() })),
    ...aufgaben.flatMap((a) => {
      const u = uebung(a.aufgabe);
      return u ? [{ pfad: u.pfad, thema: u.thema, zeit: a.zeit.getTime(), bewertung: a.bewertung }] : [];
    }),
  ];
  return (
    <div className="w-full max-w-4xl mx-auto">
      <Katalog ids={meine.map((u) => u.id)} bew={bew} vorschlag={themaVorschlag(meine, bew, ereignisse)} />
    </div>
  );
}
