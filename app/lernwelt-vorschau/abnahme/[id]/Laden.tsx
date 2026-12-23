'use client';

import dynamic from 'next/dynamic';

// Nur im Browser zeichnen: Die Notizen liegen dort, und manche Graphen runden auf dem Server anders.
export const AbnahmeLaden = dynamic(() => import('./Abnahme').then((m) => m.Abnahme), { ssr: false, loading: () => <p className="p-6">Lädt …</p> });
