// Bearbeitungsmodus: Login per Knopf (Lehrer / Test-Schüler), nur in Vercel-Vorschauen
// oder lokal mit EDIT_MODE=1. Auf der Live-Seite (VERCEL_ENV=production) nie aktiv.
// Abschalten in der Vorschau: Umgebungsvariable EDIT_MODE=0.
export function editModeOn(): boolean {
  if (process.env.VERCEL_ENV === 'production') return false;
  if (process.env.EDIT_MODE === '0') return false;
  return process.env.EDIT_MODE === '1' || process.env.VERCEL_ENV === 'preview';
}

export const EDIT_STUDENT = process.env.EDIT_MODE_STUDENT || 'Test';
