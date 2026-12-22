'use client';

import katex from 'katex';

// Tutorial: Sumi führt im Kleinen vor, wie man im LearnSum-Feed durch die Karten wischt.
// Nur Anzeige: nichts wird bewertet oder gespeichert. Ohne eigene Karten gibt es Beispielkarten.

export type DemoCard = { deck: string; q: string; options?: string[] };

export const BEISPIELKARTEN: DemoCard[] = [
  { deck: 'Beispiel · Analysis', q: 'Was ist die Ableitung von $f(x) = x^2$?' },
  { deck: 'Beispiel · Geometrie', q: 'Welche Zahl fehlt? $3^2 + 4^2 = ?^2$', options: ['$4$', '$5$', '$7$'] },
  { deck: 'Beispiel · Zahlen', q: 'Welche Zahl ist eine Primzahl?', options: ['$9$', '$11$', '$15$'] },
];

function Mathe({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\$[^$]+\$)/g).map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 2 ? (
          <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false }) }} />
        ) : (
          <span key={i}>{p.replace(/\\n/g, ' ')}</span>
        ),
      )}
    </>
  );
}

export function TourFeedDemo({ cards }: { cards: DemoCard[] }) {
  const list = (cards.length ? cards : BEISPIELKARTEN).slice(0, 3);
  return (
    <div className="ls-demo relative mx-auto w-[210px] h-[250px] rounded-[26px] border-[5px] border-[#16323f] bg-[#f8f7f3] overflow-hidden shadow-lg" aria-hidden>
      <div className="absolute inset-x-0 top-0 z-10 h-6 bg-white/90 border-b border-[var(--line)] flex items-center justify-center text-[9px] font-semibold tracking-widest text-[var(--steel)]">
        LEARNSUM
      </div>
      <div className="ls-demo-band" style={{ '--n': list.length } as React.CSSProperties}>
        {[...list, list[0]].map((c, i) => (
          <div key={i} className="h-[240px] pt-8 px-4 flex flex-col justify-center">
            <div className="text-[9px] uppercase tracking-widest text-[var(--steel)] mb-1">{c.deck}</div>
            <div className="text-[14px] leading-snug text-[var(--ink)] line-clamp-4" style={{ fontFamily: 'var(--f-head)' }}>
              <Mathe text={c.q} />
            </div>
            {c.options ? (
              <div className="mt-2 space-y-1">
                {c.options.slice(0, 3).map((o, k) => (
                  <div key={k} className="text-[11px] bg-white border border-[var(--line)] rounded-md px-2 py-1 truncate">
                    <Mathe text={o} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 self-start text-[11px] bg-white border border-[var(--line)] rounded-md px-2 py-1">Umdrehen</div>
            )}
          </div>
        ))}
      </div>
      {/* Finger, der nach oben wischt */}
      <span className="ls-demo-finger absolute left-1/2 bottom-6 -ml-4 h-8 w-8 rounded-full bg-[#e0ac2b]/70 ring-4 ring-[#e0ac2b]/30" />
    </div>
  );
}
