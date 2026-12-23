import { ITEMS } from '@/lib/learnsome-shop';
// Pfade und Stationen der Lernwelt. Kl. 7–10: lernwelt/PLAN-7-12.md, Oberstufe: lernwelt/THEMEN.md.
// Eine Station mit lk: true gibt es nur im Leistungskurs; ein Pfad mit lk: true ebenso.

export type Fach = 'mathe' | 'chemie';
export type Kurs = 'GK' | 'LK';
export type StationDef = { id: string; titel: string; lk?: boolean };
export type Stufe = 'G' | '7' | '8' | '9' | '10' | '11/12';
/**
 * Ein Pfad = ein Pflicht-Lernbereich des Lehrplans Gymnasium Sachsen (wie bei Castor, S1).
 * stufe und lb verweisen auf den Lehrplan (lernwelt/lehrplan/), std ist der Zeitrichtwert in Unterrichtsstunden.
 * Items: nicht an jedem Pfadende, sondern so verteilt, dass es bei intensiver Vorbereitung
 * (45 min am Tag je Fach) etwa alle 3 Tage eins gibt. wunsch: Item, das dieser Pfad bekommt, falls er eins bekommt.
 * braucht: Pfade, auf denen dieser aufbaut. lage: Platz in der Themenkarte (Stand), [x in %, Ebene von oben].
 */
export type PfadDef = { id: string; fach: Fach; titel: string; stufe: Stufe; lb?: number; std?: number; lk?: boolean; wunsch?: string; braucht: string[]; lage: [number, number]; stationen: StationDef[] };

// "Titel" oder "id=Titel", ein ! davor heißt: nur LK. Mit id= muss die id zu den Inhalten passen.
const st = (liste: string): StationDef[] =>
  liste.split('|').map((x) => {
    const lk = x.startsWith('!');
    const roh = x.replace(/^!/, '').trim();
    const [eigeneId, titel] = roh.includes('=') ? roh.split('=') : [null, roh];
    const id = eigeneId ?? titel.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return lk ? { id, titel, lk } : { id, titel };
  });

/** Überschrift einer Stufe. G: Grundlagen fürs Abi, die man oft vergisst */
export const stufenName = (s: Stufe) => (s === 'G' ? 'Grundlagen' : s === '11/12' ? 'Abitur' : `Klasse ${s}`);

export const FAECHER: Record<Fach, string> = { mathe: 'Mathe', chemie: 'Chemie' };

export const PFADE: PfadDef[] = [
  // ── Grundlagen fürs Abi (Gustav, 23.12.): kurz auffrischen, was man oft vergisst. Für GK und LK gleich.
  { id: 'mg1', fach: 'mathe', titel: 'Rechnen mit Termen', stufe: 'G', braucht: [], lage: [12, 0], stationen: st('Klammern und Vorzeichen|Binomische Formeln|Bruchrechnung|Potenzgesetze|Wurzelgesetze|Logarithmus') },
  { id: 'mg2', fach: 'mathe', titel: 'Gleichungen lösen', stufe: 'G', braucht: [], lage: [38, 0], stationen: st('Gleichungen umstellen|Ausklammern und Nullprodukt|pq-Formel|Substitution|Exponentialgleichungen|Gleichungssysteme') },
  { id: 'mg3', fach: 'mathe', titel: 'Funktionen', stufe: 'G', braucht: [], lage: [62, 0], stationen: st('Lineare Funktionen|Quadratische Funktionen|Potenzfunktionen und Polynome|Verschieben und Strecken|e-Funktion und ln|Sinus und Kosinus') },
  { id: 'mg4', fach: 'mathe', titel: 'Geometrie und Prozente', stufe: 'G', braucht: [], lage: [88, 0], stationen: st('Einheiten umrechnen|Satz des Pythagoras|Sinus, Kosinus, Tangens im Dreieck|Flächen und Umfang|Körper|Prozentrechnung') },
  { id: 'cg1', fach: 'chemie', titel: 'Teilchen und Bindung', stufe: 'G', braucht: [], lage: [80, 0], stationen: st('Atome und Periodensystem|Ionen und Salze|Formeln aufstellen|Atombindung und Lewis-Formeln|Polare Bindung und Dipole|Wasserstoffbrücken und Löslichkeit') },
  { id: 'cg2', fach: 'chemie', titel: 'Reaktionen und Rechnen', stufe: 'G', braucht: [], lage: [50, 0], stationen: st('Reaktionsgleichungen|Stoffmenge und molare Masse|Konzentration|Rechnen mit Reaktionsgleichungen|Energie bei Reaktionen|Protonen und Elektronen übertragen') },
  { id: 'cg3', fach: 'chemie', titel: 'Organische Grundlagen', stufe: 'G', braucht: [], lage: [18, 0], stationen: st('Alkane|Moleküle benennen|Isomerie|Alkene und Alkine|Alkohole und Carbonsäuren') },
  // ── Klasse 9 (Testlauf 23.12.)
  { id: 'ch9-1', wunsch: 'orange', fach: 'chemie', titel: 'Saure, basische und neutrale Lösungen', stufe: '9', lb: 1, std: 9, braucht: [], lage: [15, 1], stationen: st('indikatoren=Indikatoren und pH-Skala|natronlauge=Natronlauge|hydroxide=Hydroxide und Dissoziation|neutralisation=Neutralisation|salze=Salze und Salzlösungen') },
  // ── Oberstufe
  { id: 'm1', wunsch: 'zauberhut', fach: 'mathe', titel: 'Differentialrechnung', stufe: '11/12', braucht: ['mg3'], lage: [50, 1], stationen: st('grenzwerte=Grenzwerte im Unendlichen|grenzwerte-brueche=Grenzwerte von Brüchen|grenzwert-stelle=Grenzwert an einer Stelle|stetigkeit=Stetigkeit|aenderungsraten=Änderungsraten|ableitung-definition=Ableitung nach Definition|ableitungsregeln=Ableitungsregeln|ableitung-rueckwaerts=Ableitung rückwärts|funktionsuntersuchung=Funktionsuntersuchung|f-und-fstrich=Von f zu f′|steckbrief=Steckbriefaufgaben|extremwert=Extremwertprobleme|regression=Regression') },
  { id: 'm2', wunsch: 'buch', fach: 'mathe', titel: 'Matrizen', stufe: '11/12', braucht: ['mg2'], lage: [17, 1], stationen: st('Gleichungssysteme als Matrix|Matrizen multiplizieren|Gauß-Jordan-Verfahren|Anwendungen') },
  { id: 'm3', wunsch: 'rakete', fach: 'mathe', titel: 'Vektoren, Geraden, Ebenen', stufe: '11/12', braucht: ['m2'], lage: [17, 2], stationen: st('Punkte im Raum|Rechnen mit Vektoren|!Lineare Abhängigkeit|Geraden|Ebenen|Lage Gerade–Gerade|Lage Gerade–Ebene|Lage Ebene–Ebene') },
  { id: 'm4', wunsch: 'stern', fach: 'mathe', titel: 'Abstände und Winkel', stufe: '11/12', braucht: ['m3'], lage: [17, 3], stationen: st('Skalar- und Vektorprodukt|Normalenvektor|!Hessesche Normalenform|Schnittwinkel|Abstände') },
  { id: 'm5', wunsch: 'kleeblatt', fach: 'mathe', titel: 'Wahrscheinlichkeit', stufe: '11/12', braucht: ['mg1'], lage: [84, 1], stationen: st('!Wahrscheinlichkeitsbegriff|Mehrstufige Zufallsversuche|!Abzählverfahren|Simulation|Bedingte Wahrscheinlichkeit|Unabhängigkeit|Bernoulli-Kette|Erwartungswert und Streuung') },
  { id: 'm6', wunsch: 'krone', fach: 'mathe', titel: 'Integralrechnung', stufe: '11/12', braucht: ['m1'], lage: [50, 2], stationen: st('Stammfunktion|Integrationsregeln|Bestand und Fläche|Eigenschaften des Integrals|Hauptsatz|Flächeninhalte|!Rotationskörper') },
  { id: 'm7', wunsch: 'mond', fach: 'mathe', titel: 'Normalverteilung', stufe: '11/12', lk: true, braucht: ['m5', 'm6'], lage: [58, 3], stationen: st('Dichte und Verteilungsfunktion|Erwartungswert und Streuung|Binomial und Normal') },
  { id: 'm8', wunsch: 'doktorhut', fach: 'mathe', titel: 'Beurteilende Statistik', stufe: '11/12', braucht: ['m5'], lage: [86, 3], stationen: st('Stichprobe und Grundgesamtheit|Schätzen|Hypothesentests') },
  { id: 'm9', wunsch: 'komet', fach: 'mathe', titel: 'Weitere Anwendungen', stufe: '11/12', braucht: ['m4', 'm6'], lage: [34, 4], stationen: st('Minimale Abstände|Spiegelung an einer Ebene|Flächen auf drei Wegen|Funktionsscharen|Geradenscharen') },
  { id: 'c1', wunsch: 'heiligenschein', fach: 'chemie', titel: 'Atombau und Bindung', stufe: '11/12', braucht: ['cg1'], lage: [80, 1], stationen: st('Atommodelle|Elektronenkonfiguration|Bindungsarten|Stoffklassen|Zwischenmolekulare Kräfte|!Hybridisierung') },
  { id: 'c2', wunsch: 'newtons-apfel', fach: 'chemie', titel: 'Redoxreaktionen', stufe: '11/12', braucht: ['c1'], lage: [60, 2], stationen: st('Oxidationszahlen|Redoxpaare|Redoxgleichungen|Metallherstellung|!Redox im Alltag und Titration|!Redox in der Organik') },
  { id: 'c3', wunsch: 'fliege-goldpunkte', fach: 'chemie', titel: 'Komplexverbindungen', stufe: '11/12', lk: true, braucht: ['c2', 'c4'], lage: [42, 3], stationen: st('Bau und Nomenklatur|Ligandenaustausch|Nachweise|Komplexe in Natur und Technik') },
  { id: 'c4', wunsch: 'segelboot', fach: 'chemie', titel: 'Kinetik und Gleichgewicht', stufe: '11/12', braucht: ['cg2'], lage: [46, 1], stationen: st('Reaktionsgeschwindigkeit|Chemisches Gleichgewicht|Le Chatelier|Massenwirkungsgesetz|!Löslichkeitsprodukt') },
  { id: 'c5', wunsch: 'zitrone', fach: 'chemie', titel: 'Säuren und Basen', stufe: '11/12', braucht: ['ch9-1', 'c4'], lage: [20, 2], stationen: st('bronsted=Säuren und Basen nach Brønsted|autoprotolyse=Autoprotolyse des Wassers|ph-wert=pH-Wert und Säurestärke|ph-berechnen=pH-Werte berechnen|salze=Salzlösungen|!puffer=Puffer|titration=Titration|nachweise=Ionennachweise') },
  { id: 'c6', wunsch: 'sonnenblume', fach: 'chemie', titel: 'Energetik', stufe: '11/12', braucht: ['c1', 'cg2'], lage: [86, 2], stationen: st('Reaktionsenthalpie|Kalorimetrie|Satz von Hess|!Gitter- und Hydratationsenthalpie|!Entropie und freie Enthalpie') },
  { id: 'c7', wunsch: 'gewitterwolke', fach: 'chemie', titel: 'Elektrochemie', stufe: '11/12', braucht: ['c2'], lage: [64, 3], stationen: st('!Redoxreihe der Metalle|Elektrodenpotenzial|Galvanische Zelle|Konzentrationsabhängigkeit|Korrosion|Elektrolyse|Batterien und Brennstoffzelle') },
  { id: 'c8', wunsch: 'keimling', fach: 'chemie', titel: 'Organische Chemie', stufe: '11/12', braucht: ['c2'], lage: [87, 3], stationen: st('Funktionelle Gruppen|Nachweise|Oxidationszahlen in der Organik|Reaktionsmechanismen|!Aromaten|!Elementaranalyse') },
  { id: 'c9', wunsch: 'trauben', fach: 'chemie', titel: 'Kunststoffe und Naturstoffe', stufe: '11/12', braucht: ['c8'], lage: [80, 4], stationen: st('Kunststoffklassen|Polymerisation und Polykondensation|Kohlenhydrate|!Aminosäuren und Proteine|!Isomerie|!Chromatografie|!Nanomaterialien') },
  { id: 'c10', wunsch: 'papierboot', fach: 'chemie', titel: 'Farbstoffe', stufe: '11/12', lk: true, braucht: ['c5', 'c8'], lage: [30, 4], stationen: st('Licht und Farbe|Farbstoffklassen und Indikatoren|Modelle im Vergleich|Arzneimittel') },
];

export const STUFEN: Stufe[] = ['G', '7', '8', '9', '10', '11/12'];

// ── Items am Pfadende, verteilt nach Lernzeit
export const MIN_PRO_STATION = 10; // geschätzte aktive Lernzeit je Station (Info, Animation, Rezept, 4–6 Aufgaben)
export const ITEM_MINUTEN = 3 * 45; // 45 min am Tag je Fach, ein Item alle 3 Tage
const FREI = ITEMS.filter((i) => !i.lehrer).map((i) => i.id);

/**
 * Welche Pfade ein Item am Ende haben: Die geschätzten Minuten werden in Pfad-Reihenfolge aufsummiert.
 * Ein Pfad bekommt ein Item, wenn mit ihm wieder 135 Minuten voll werden. Grundlagen (G, Kl. 7–10) und Abitur (11/12)
 * werden getrennt gezählt, damit beide Bereiche für sich den Takt halten. In Kl. 7–10 bekommt ein Pfad mit wunsch immer eins.
 */
function verteileItems(pfade: (PfadDef & { stationen: StationDef[] })[]): Map<string, string> {
  const vergeben = new Map<string, string>();
  const benutzt = new Set<string>(pfade.map((p) => p.wunsch).filter((x): x is string => !!x));
  const frei = FREI.filter((id) => !benutzt.has(id));
  for (const gruppe of [pfade.filter((p) => p.stufe !== '11/12'), pfade.filter((p) => p.stufe === '11/12')]) {
    let summe = 0;
    for (const p of gruppe) {
      const vorher = Math.floor(summe / ITEM_MINUTEN);
      summe += p.stationen.length * MIN_PRO_STATION;
      const fest = p.stufe !== '11/12' && p.wunsch;
      const item = fest || Math.floor(summe / ITEM_MINUTEN) > vorher ? (p.wunsch ?? frei.shift()) : undefined;
      if (item) vergeben.set(p.id, item);
    }
  }
  return vergeben;
}

/** Pfade eines Fachs für einen Kurs, mit den passenden Stationen (Klasse 7–10 für alle, LK-Teile nur im LK). */
export function pfadeFuer(fach: Fach, kurs: Kurs) {
  const pfade = PFADE.filter((p) => p.fach === fach && (kurs === 'LK' || !p.lk))
    .map((p) => ({ ...p, stationen: p.stationen.filter((s) => kurs === 'LK' || !s.lk) }))
    .sort((a, b) => STUFEN.indexOf(a.stufe) - STUFEN.indexOf(b.stufe));
  const items = verteileItems(pfade);
  return pfade.map((p) => ({ ...p, item: items.get(p.id) ?? null, minuten: p.stationen.length * MIN_PRO_STATION }));
}

/** Items, die am Ende der eigenen Pfade warten. Sie kommen nicht aus Kisten. */
export const zielItems = (faecher: Partial<Record<Fach, Kurs>>) =>
  (Object.entries(faecher) as [Fach, Kurs][]).flatMap(([f, k]) => pfadeFuer(f, k)).flatMap((p) => (p.item ? [p.item] : []));

export const pfadDef = (id: string) => PFADE.find((p) => p.id === id);
