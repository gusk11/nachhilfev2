// Pfade und Stationen der Lernwelt (Stand: lernwelt/THEMEN.md, noch nicht abgesegnet).
// Eine Station mit lk: true gibt es nur im Leistungskurs; ein Pfad mit lk: true ebenso.

export type Fach = 'mathe' | 'chemie';
export type Kurs = 'GK' | 'LK';
export type StationDef = { id: string; titel: string; lk?: boolean };
export type PfadDef = { id: string; fach: Fach; titel: string; item: string; lk?: boolean; stationen: StationDef[] };

// "Titel" oder "id=Titel", ein ! davor heißt: nur LK. Mit id= muss die id zu den Inhalten passen.
const st = (liste: string): StationDef[] =>
  liste.split('|').map((x) => {
    const lk = x.startsWith('!');
    const roh = x.replace(/^!/, '').trim();
    const [eigeneId, titel] = roh.includes('=') ? roh.split('=') : [null, roh];
    const id = eigeneId ?? titel.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return lk ? { id, titel, lk } : { id, titel };
  });

export const FAECHER: Record<Fach, string> = { mathe: 'Mathe', chemie: 'Chemie' };

export const PFADE: PfadDef[] = [
  { id: 'm1', fach: 'mathe', titel: 'Differentialrechnung', item: 'zauberhut', stationen: st('grenzwerte=Grenzwerte|stetigkeit=Stetigkeit|aenderungsraten=Änderungsraten|ableitung-definition=Ableitung nach Definition|ableitungsregeln=Ableitungsregeln|ableitung-rueckwaerts=Ableitung rückwärts|funktionsuntersuchung=Funktionsuntersuchung|f-und-fstrich=Von f zu f′|steckbrief=Steckbriefaufgaben|extremwert=Extremwertprobleme|regression=Regression') },
  { id: 'm2', fach: 'mathe', titel: 'Matrizen', item: 'buch', stationen: st('Gleichungssysteme als Matrix|Matrizen multiplizieren|Gauß-Jordan-Verfahren|Anwendungen') },
  { id: 'm3', fach: 'mathe', titel: 'Vektoren, Geraden, Ebenen', item: 'rakete', stationen: st('Punkte im Raum|Rechnen mit Vektoren|!Lineare Abhängigkeit|Geraden|Ebenen|Lage Gerade–Gerade|Lage Gerade–Ebene|Lage Ebene–Ebene') },
  { id: 'm4', fach: 'mathe', titel: 'Abstände und Winkel', item: 'stern', stationen: st('Skalar- und Vektorprodukt|Normalenvektor|!Hessesche Normalenform|Schnittwinkel|Abstände') },
  { id: 'm5', fach: 'mathe', titel: 'Wahrscheinlichkeit', item: 'kleeblatt', stationen: st('!Wahrscheinlichkeitsbegriff|Mehrstufige Zufallsversuche|!Abzählverfahren|Simulation|Bedingte Wahrscheinlichkeit|Unabhängigkeit|Bernoulli-Kette|Erwartungswert und Streuung') },
  { id: 'm6', fach: 'mathe', titel: 'Integralrechnung', item: 'krone', stationen: st('Stammfunktion|Integrale berechnen|Bestand und Fläche|Eigenschaften des Integrals|Hauptsatz|Flächeninhalte|!Rotationskörper') },
  { id: 'm7', fach: 'mathe', titel: 'Normalverteilung', item: 'mond', lk: true, stationen: st('Dichte und Verteilungsfunktion|Erwartungswert und Streuung|Binomial und Normal') },
  { id: 'm8', fach: 'mathe', titel: 'Beurteilende Statistik', item: 'doktorhut', stationen: st('Stichprobe und Grundgesamtheit|Schätzen|Hypothesentests') },
  { id: 'm9', fach: 'mathe', titel: 'Weitere Anwendungen', item: 'komet', stationen: st('Minimale Abstände|Spiegelung an einer Ebene|Flächen auf drei Wegen|Funktionsscharen|Geradenscharen') },
  { id: 'c1', fach: 'chemie', titel: 'Atombau und Bindung', item: 'heiligenschein', stationen: st('Atommodelle|Elektronenkonfiguration|Bindungsarten|Stoffklassen|Zwischenmolekulare Kräfte|!Hybridisierung') },
  { id: 'c2', fach: 'chemie', titel: 'Redoxreaktionen', item: 'newtons-apfel', stationen: st('Oxidationszahlen|Redoxpaare|Redoxgleichungen|Metallherstellung|!Redox im Alltag und Titration|!Redox in der Organik') },
  { id: 'c3', fach: 'chemie', titel: 'Komplexverbindungen', item: 'fliege-goldpunkte', lk: true, stationen: st('Bau und Nomenklatur|Ligandenaustausch|Nachweise|Komplexe in Natur und Technik') },
  { id: 'c4', fach: 'chemie', titel: 'Kinetik und Gleichgewicht', item: 'segelboot', stationen: st('Reaktionsgeschwindigkeit|Chemisches Gleichgewicht|Le Chatelier|Massenwirkungsgesetz|!Löslichkeitsprodukt') },
  { id: 'c5', fach: 'chemie', titel: 'Säuren und Basen', item: 'zitrone', stationen: st('bronsted=Säuren und Basen nach Brønsted|autoprotolyse=Autoprotolyse des Wassers|ph-wert=pH-Wert und Säurestärke|ph-berechnen=pH-Werte berechnen|salze=Salzlösungen|!puffer=Puffer|titration=Titration|nachweise=Ionennachweise') },
  { id: 'c6', fach: 'chemie', titel: 'Energetik', item: 'sonnenblume', stationen: st('Reaktionsenthalpie|Kalorimetrie|Satz von Hess|!Gitter- und Hydratationsenthalpie|!Entropie und freie Enthalpie') },
  { id: 'c7', fach: 'chemie', titel: 'Elektrochemie', item: 'gewitterwolke', stationen: st('!Redoxreihe der Metalle|Elektrodenpotenzial|Galvanische Zelle|Konzentrationsabhängigkeit|Korrosion|Elektrolyse|Batterien und Brennstoffzelle') },
  { id: 'c8', fach: 'chemie', titel: 'Organische Chemie', item: 'keimling', stationen: st('Funktionelle Gruppen|Nachweise|Oxidationszahlen in der Organik|Reaktionsmechanismen|!Aromaten|!Elementaranalyse') },
  { id: 'c9', fach: 'chemie', titel: 'Kunststoffe und Naturstoffe', item: 'trauben', stationen: st('Kunststoffklassen|Polymerisation und Polykondensation|Kohlenhydrate|!Aminosäuren und Proteine|!Isomerie|!Chromatografie|!Nanomaterialien') },
  { id: 'c10', fach: 'chemie', titel: 'Farbstoffe', item: 'papierboot', lk: true, stationen: st('Licht und Farbe|Farbstoffklassen und Indikatoren|Modelle im Vergleich|Arzneimittel') },
];

/** Pfade eines Fachs für einen Kurs, mit den passenden Stationen. */
export function pfadeFuer(fach: Fach, kurs: Kurs) {
  return PFADE.filter((p) => p.fach === fach && (kurs === 'LK' || !p.lk)).map((p) => ({
    ...p,
    stationen: p.stationen.filter((s) => kurs === 'LK' || !s.lk),
  }));
}

export const pfadDef = (id: string) => PFADE.find((p) => p.id === id);
