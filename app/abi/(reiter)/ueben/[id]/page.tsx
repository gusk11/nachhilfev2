import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { UEBUNGEN, uebung } from '@/lib/lernwelt/uebungen';
import { naechsteUebung, sortiert } from '@/lib/lernwelt/vorschlag';
import { sichtbar } from '@/lib/lernwelt/zugang';
import { AufgabeAnsicht } from './AufgabeAnsicht';

export default async function Seite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = (await aktuellerSpieler())!;
  const u = uebung(id);
  const rows = await lw()<{ aufgabe: string; bewertung: number }[]>`select aufgabe, bewertung from lw_aufgabe where spieler_id = ${s.id}`;
  const bew = Object.fromEntries(rows.map((r) => [r.aufgabe, r.bewertung]));
  const n = u && naechsteUebung(sortiert(UEBUNGEN.filter((x) => sichtbar(s, x))), bew, u);
  return <AufgabeAnsicht key={id} id={id} naechste={n && { id: n.id, titel: n.titel }} />;
}
