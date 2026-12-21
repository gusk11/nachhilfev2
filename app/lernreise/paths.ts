// Lernpfade, die ein Raum laden kann. „tafel" = nur Tafel, kein Pfad.
// Neue Pfade: hier eintragen und in steps.tsx bzw. einer eigenen Datei als Schritte anlegen.
export const PATHS: Record<string, { title: string }> = {
  tafel: { title: 'Nur Tafel' },
  lebkuchen: { title: 'Die Chemie des Lebkuchens' },
  expo: { title: 'Exponentialfunktionen: vom Reel zum Zinseszins' },
  'abi-stochastik': { title: 'Abi Stochastik (GK) unterm Weihnachtsbaum' },
};
