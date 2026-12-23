'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SumiTour, type TourStep } from '@/app/components/SumiTour';

// Kurze Führung durch die Bereiche. Läuft beim ersten Besuch von selbst, danach über den Knopf.
const GESEHEN = 'lw-tour';
const SCHRITTE: TourStep[] = [
  { title: 'Willkommen bei LearnSum!', text: 'Ich bin Sumi. In einer Minute zeige ich dir, was es hier gibt.', e: 'joy' },
  { target: 'Pfade', title: 'Pfade', text: 'Hier lernst du ein Thema Station für Station, mit Animationen und kurzen Fragen.', e: 'curious' },
  { target: 'Üben', title: 'Üben', text: 'Ganze Aufgaben wie in der Prüfung. Ich schlage dir ein Thema vor, du kannst aber auch suchen und filtern.', e: 'idea' },
  { target: 'Karten', title: 'Karten', text: 'Nach jeder Station bekommst du Karten. Sie kommen wieder, kurz bevor du sie vergisst.' },
  { target: 'Stand', title: 'Stand', text: 'Deine Themenkarte: Was baut worauf auf, und wie weit bist du?', e: 'curious' },
  { target: 'Freunde', title: 'Freunde', text: 'Hier fügst du Freunde hinzu und vergleichst, wer mehr Sums gesammelt hat.' },
  { target: 'Shop', title: 'Sums und Shop', text: 'Beim Lernen sammelst du Sums. Damit öffnest du im Shop Kisten mit Sachen für mich.', e: 'celebrate' },
];

export function Tour({ neu }: { neu: boolean }) {
  const [offen, setOffen] = useState(false);
  useEffect(() => {
    if (!neu || localStorage.getItem(GESEHEN)) return;
    const t = setTimeout(() => setOffen(true), 600);
    return () => clearTimeout(t);
  }, [neu]);
  const zu = () => {
    localStorage.setItem(GESEHEN, '1');
    setOffen(false);
  };
  return (
    <>
      <button onClick={() => setOffen(true)} className="self-center px-4 py-2 text-sm font-semibold text-[#2f6f84]">Kurz zeigen, was es hier gibt</button>
      {offen && createPortal(<SumiTour steps={SCHRITTE} onClose={zu} />, document.body)}
    </>
  );
}
