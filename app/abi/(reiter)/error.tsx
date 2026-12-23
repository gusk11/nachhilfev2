'use client';

import { MascotSay } from '@/app/components/Mascot';

// Fängt Abstürze einer Seite ab: Leiste und Kopf bleiben stehen, man kommt ohne Neuladen weiter.
export default function Fehler({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return (
    <div className="w-full max-w-md mx-auto my-10 flex flex-col gap-4">
      <MascotSay expression="curious" size={56}>Da ist etwas schiefgegangen. Dein Stand ist gespeichert.</MascotSay>
      <button onClick={() => unstable_retry()} className="okto-dark h-12 rounded-xl font-semibold">Noch mal versuchen</button>
    </div>
  );
}
