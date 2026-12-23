import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { kartenStand, MIT_INHALT, tageBis } from '@/lib/lernwelt/stand';
import { PFADE, pfadeFuer, type Fach, type Kurs } from '@/lib/lernwelt/themen';
import { UEBUNGEN } from '@/lib/lernwelt/uebungen';
import { sichtbar } from '@/lib/lernwelt/zugang';
import { Start } from './Start';

export default async function HeuteSeite() {
  const s = (await aktuellerSpieler())!;
  const sql = lw();
  const [[zeit], stationen, inventar, geloest, karten, [{ stunde, tagNr }]] = await Promise.all([
    sql<{ sekunden: number }[]>`select sekunden from lw_lernzeit where spieler_id = ${s.id} and tag = (now() at time zone 'Europe/Berlin')::date`,
    sql<{ pfad: string; station: string; fertig_am: Date }[]>`select pfad, station, fertig_am from lw_station where spieler_id = ${s.id} and fertig_am is not null order by fertig_am desc`,
    sql<{ item: string }[]>`select item from lw_inventar where spieler_id = ${s.id} order by erhalten`,
    sql<{ aufgabe: string }[]>`select aufgabe from lw_aufgabe where spieler_id = ${s.id} and bewertung = 2`,
    kartenStand(s),
    sql<{ stunde: number; tagNr: number }[]>`select extract(hour from now() at time zone 'Europe/Berlin')::int as stunde, (now() at time zone 'Europe/Berlin')::date - date '2026-01-01' as "tagNr"`,
  ]);

  // Weiter lernen: im zuletzt benutzten Pfad die nächste offene Station, sonst der erste Pfad mit Inhalt
  const fertig = new Set(stationen.map((r) => `${r.pfad}:${r.station}`));
  const meine = (Object.entries(s.faecher) as [Fach, Kurs][]).flatMap(([f, k]) => pfadeFuer(f, k)).filter((p) => MIT_INHALT.includes(p.id));
  const reihenfolge = [...new Set([...stationen.map((r) => r.pfad), ...meine.map((p) => p.id)])];
  let weiter: { pfad: string; pfadTitel: string; station: string } | null = null;
  for (const id of reihenfolge) {
    const p = meine.find((x) => x.id === id);
    const offen = p?.stationen.find((st) => !fertig.has(`${p.id}:${st.id}`));
    if (p && offen) {
      weiter = { pfad: p.id, pfadTitel: p.titel, station: offen.titel };
      break;
    }
  }

  // Aufgabe des Tages: wechselt täglich, noch nicht gelöst
  const offeneAufgaben = UEBUNGEN.filter((u) => sichtbar(s, u) && !geloest.some((g) => g.aufgabe === u.id));
  const aufgabe = offeneAufgaben.length ? offeneAufgaben[tagNr % offeneAufgaben.length] : null;

  return (
    <Start
      name={s.name}
      deko={(s.deko as Record<string, string>) ?? {}}
      inventar={inventar.map((i) => i.item)}
      sekunden={zeit?.sekunden ?? 0}
      faellig={karten.faellig.length + karten.neu.length}
      weiter={weiter}
      aufgabe={aufgabe ? { id: aufgabe.id, titel: aufgabe.titel, thema: PFADE.find((p) => p.id === aufgabe.pfad)?.stationen.find((x) => x.id === aufgabe.thema)?.titel ?? '' } : null}
      tage={s.abi_jahr ? await tageBis(new Date(s.abi_jahr, 3, 20)) : null}
      stunde={stunde}
      tagNr={tagNr}
      fertigeStationen={stationen.length}
    />
  );
}
