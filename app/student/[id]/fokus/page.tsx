'use client';

import Link from 'next/link';
import { useSumiSkinBilder } from '@/lib/sumi-skin';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Mascot } from '@/app/components/Mascot';
import { Icon } from '@/app/components/Icons';

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'fokus-timer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        assets?: string;
        schueler?: string;
        sumi?: string;
        'sumi-pause'?: string;
      };
    }
  }
}

interface Datei {
  id: number;
  filename: string;
  display_name: string | null;
}

// Nur was der Browser selbst anzeigen kann
const ZEIGBAR = /\.(pdf|png|jpe?g|webp|gif)$/i;

function ladeTimer() {
  if (customElements.get('fokus-timer') || document.querySelector('script[data-fokus-timer]')) return;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = '/fokus-timer/fokus-timer.js';
  s.dataset.fokusTimer = '1';
  document.head.appendChild(s);
}

/** Fokus-Timer: eine Seite, feste Größe. Optional daneben ein Dokument aus den Unterlagen. */
export default function FokusSeite() {
  const { id } = useParams<{ id: string }>();
  const [dateien, setDateien] = useState<Datei[] | null>(null);
  const [offen, setOffen] = useState(false); // Dokument-Leiste sichtbar
  const [doc, setDoc] = useState<number | null>(null);
  // Sumi im Timer trägt denselben Skin wie überall (aus dem Shop)
  const sumi = useSumiSkinBilder({ laufend: '/fokus-timer/sumi-basis-laufend.png', schlafend: '/fokus-timer/sumi-basis-schlafend.png' });

  useEffect(() => {
    ladeTimer();
  }, []);

  // Unterlagen erst laden, wenn das Dokument-Fenster zum ersten Mal aufgeht
  useEffect(() => {
    if (!offen || dateien) return;
    fetch(`/api/students/${id}/files`, { signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : []))
      .then((l: Datei[]) => {
        const z = (Array.isArray(l) ? l : []).filter((d) => ZEIGBAR.test(d.filename));
        setDateien(z);
        if (z.length) setDoc((d) => d ?? z[0].id);
      })
      .catch(() => setDateien([]));
  }, [offen, dateien, id]);

  const aktuell = dateien?.find((d) => d.id === doc);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="shrink-0 bg-white/90 border-b border-[var(--line)]">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Link href={`/student/${id}`} className="flex items-center gap-2 text-[var(--ink)] shrink-0" title="Zurück zum Dashboard">
            <Mascot size={30} listen />
            <span style={{ fontFamily: 'var(--f-head)', fontSize: 20 }}>Fokus-Timer</span>
          </Link>
          <button
            onClick={() => setOffen((o) => !o)}
            aria-pressed={offen}
            className={`h-10 px-3.5 rounded-xl border inline-flex items-center gap-2 text-sm font-medium transition-colors ${offen ? 'border-[#2f6f84] text-[#2f6f84] bg-[#eef6f8]' : 'border-[var(--line)] text-[var(--ink)] bg-white'}`}
          >
            <Icon name="file" size={18} />
            <span className="hidden sm:inline">{offen ? 'Dokument ausblenden' : 'Dokument daneben'}</span>
          </button>
        </div>
      </header>

      <main className={`flex-1 w-full mx-auto p-3 sm:p-5 ${offen ? 'fokus-mit-doc' : 'fokus-allein'}`}>
        <div className="fokus-timer-box">
          <fokus-timer assets="/fokus-timer/" schueler={String(id)} sumi={sumi?.laufend} sumi-pause={sumi?.schlafend} />
        </div>

        {offen && (
          <aside className="fokus-doc rounded-2xl bg-white border border-[var(--line)] flex flex-col overflow-hidden">
            <div className="shrink-0 p-3 border-b border-[var(--line)] flex items-center gap-2">
              {dateien && dateien.length > 0 ? (
                <select
                  value={doc ?? ''}
                  onChange={(e) => setDoc(Number(e.target.value))}
                  className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm font-medium text-[var(--ink)]"
                  aria-label="Dokument auswählen"
                >
                  {dateien.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.display_name || d.filename}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-sm text-[var(--muted)] px-1">{dateien ? 'Noch keine Dokumente in deinen Unterlagen.' : 'Unterlagen werden geladen …'}</span>
              )}
              {aktuell && (
                <a href={`/api/files/${aktuell.id}/download`} target="_blank" rel="noopener noreferrer" className="h-10 w-10 shrink-0 grid place-items-center rounded-xl border border-[var(--line)] text-[var(--ink)]" title="In neuem Tab öffnen" aria-label="In neuem Tab öffnen">
                  <Icon name="download" size={18} />
                </a>
              )}
            </div>
            {aktuell &&
              (/\.pdf$/i.test(aktuell.filename) ? (
                <iframe key={aktuell.id} src={`/api/files/${aktuell.id}/download`} title={aktuell.display_name || aktuell.filename} className="flex-1 w-full border-0 bg-[#f6f5f2]" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={aktuell.id} src={`/api/files/${aktuell.id}/download`} alt={aktuell.display_name || aktuell.filename} className="flex-1 min-h-0 w-full object-contain bg-[#f6f5f2]" />
              ))}
          </aside>
        )}
      </main>
    </div>
  );
}
