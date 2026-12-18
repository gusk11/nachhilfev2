'use client';

import { useEffect, useState } from 'react';

type Lesson = { room: string; title: string };

// Zeigt dem Schüler laufende Stunden (vom Lehrer gestartet) als Knopf zum Beitreten.
export function LiveLessonLink() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const r = await fetch('/api/lernreise/lessons?live=1', { cache: 'no-store' });
        if (r.ok && !stop) setLessons((await r.json()).lessons ?? []);
      } catch {
        /* offline */
      }
    };
    void tick();
    const id = setInterval(tick, 8000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, []);
  if (!lessons.length) return null;
  return (
    <>
      {lessons.map((l) => (
        <a key={l.room} href={`/lernreise?raum=${l.room}`} className="okto-dark px-4 py-2 rounded-lg font-medium text-sm">
          ● Stunde beitreten
        </a>
      ))}
    </>
  );
}
