// Bearbeitungsmodus: Login per Knopf (Lehrer / Test-Schüler) statt normaler Logins.
// Standardmäßig AUS, auch in Vercel-Vorschauen. Nur lokal oder in einer Vorschau
// mit der Umgebungsvariable EDIT_MODE=1. Auf der Live-Seite (VERCEL_ENV=production) nie aktiv.
export function editModeOn(): boolean {
  if (process.env.VERCEL_ENV === 'production') return false;
  return process.env.EDIT_MODE === '1';
}

export const EDIT_STUDENT = process.env.EDIT_MODE_STUDENT || 'TEST';
