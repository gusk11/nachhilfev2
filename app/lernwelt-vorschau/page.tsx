'use client';

/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { Mascot, MascotSay } from '@/app/components/Mascot';
import { GlassIcon } from '@/app/components/GlassEffect';
import { Graph, GOLD, PETROL } from '@/app/components/lernpfad/Graph';
import { Tex } from '@/app/components/lernpfad/Aufgaben';

// Nur Vorschau (Mockup) der geplanten Lernwelt. Keine Logik, keine Daten.

type Schirm = 'start' | 'auswahl' | 'pfade' | 'ueben' | 'aufgabe' | 'karten' | 'stand' | 'freunde';
const t = String.raw;

const Muenze = ({ s = 18 }: { s?: number }) => <img src="/learnsum/shop/muenze.webp" alt="" width={s} height={s} className="inline-block" />;

function Kopf({ titel, setS }: { titel: string; setS: (s: Schirm) => void }) {
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-[var(--line)]">
      <div className="px-4 h-14 flex items-center gap-3">
        <Mascot size={30} />
        <span className="flex-1 text-[19px]" style={{ fontFamily: 'var(--f-head)' }}>
          {titel}
        </span>
        <span className="flex items-center gap-1.5 text-sm font-semibold px-2.5 py-1 rounded-full bg-[#fdf3dc] text-[#8a5a12]">
          <Muenze /> 245
        </span>
        <button onClick={() => setS('freunde')} className="w-9 h-9 rounded-full bg-[#eef6f8] grid place-items-center text-[#2f6f84] font-bold text-sm">
          TK
        </button>
      </div>
    </header>
  );
}

function Leiste({ s, setS }: { s: Schirm; setS: (s: Schirm) => void }) {
  const reiter: [Schirm, string, React.ReactNode][] = [
    ['pfade', 'Pfade', <path key="p" d="M5 19c3-6 11-2 14-12M5 19h.01M19 7h.01" />],
    ['ueben', 'Üben', <path key="u" d="M4 5h16M4 12h16M4 19h10" />],
    ['karten', 'Karten', <path key="k" d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />],
    ['stand', 'Stand', <path key="s" d="M5 20V10M12 20V4M19 20v-7" />],
  ];
  return (
    <nav className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-[var(--line)] grid grid-cols-4">
      {reiter.map(([k, name, ic]) => {
        const an = s === k || (k === 'ueben' && s === 'aufgabe');
        return (
          <button key={k} onClick={() => setS(k)} className={`py-2.5 flex flex-col items-center gap-0.5 text-xs font-medium ${an ? 'text-[#2f6f84]' : 'text-[var(--muted)]'}`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {ic}
            </svg>
            {name}
          </button>
        );
      })}
    </nav>
  );
}

function Werbung({ klein = false }: { klein?: boolean }) {
  return klein ? (
    <div className="rounded-2xl border border-[#f1dfb5] bg-[#fdf6e7] px-4 py-3 flex items-center gap-3">
      <Mascot size={40} expression="idea" />
      <div className="flex-1 text-sm">
        <b>Hier hakt’s noch?</b> In der Nachhilfe mit Gustav klärst du das in einer Stunde.
      </div>
      <span className="text-sm font-semibold text-[#2f6f84] whitespace-nowrap">Anfragen →</span>
    </div>
  ) : (
    <div className="rounded-2xl bg-[#16323d] text-white p-5 relative overflow-hidden">
      <div className="text-xs font-bold uppercase tracking-widest text-[#f3cd70]">New Year Sale · −20 %</div>
      <div className="text-2xl mt-1" style={{ fontFamily: 'var(--f-head)', color: '#fff' }}>
        Ich erkläre es dir.
        <br />
        Sumi sorgt dafür, dass es bleibt.
      </div>
      <p className="text-sm mt-2 pr-16" style={{ color: 'rgba(255,255,255,.82)' }}>Nachhilfe in Mathe und Chemie in kleinen Gruppen, online oder vor Ort in Dresden-Pieschen.</p>
      <div className="mt-4 flex gap-2">
        <span className="bg-[#f3cd70] text-[#16323d] font-semibold text-sm px-4 py-2 rounded-xl">Kostenlos anfragen</span>
        <span className="text-sm px-3 py-2 text-white/80">Später</span>
      </div>
      <div className="absolute -right-3 -bottom-3 opacity-90">
        <Mascot size={92} expression="joy" />
      </div>
    </div>
  );
}

const PFADE_MA = [
  { n: 'Differentialrechnung', st: 11, ok: 7, item: 'zauberhut', tone: 'petrol' as const },
  { n: 'Integralrechnung', st: 7, ok: 2, item: 'krone', tone: 'hell' as const },
  { n: 'Vektoren, Geraden, Ebenen', st: 8, ok: 0, item: 'rakete', tone: 'hell' as const },
  { n: 'Abstände und Winkel', st: 5, ok: 0, item: 'stern', tone: 'grau' as const },
  { n: 'Wahrscheinlichkeit', st: 8, ok: 0, item: 'kleeblatt', tone: 'grau' as const },
];

// 10 mL Essigsäure (0,1 mol/L) mit Natronlauge (0,1 mol/L), V in mL
function titration(v: number) {
  if (v <= 0.02) return 2.88;
  if (v < 9.9) return 4.76 + Math.log10(v / (10 - v));
  if (v <= 10.1) return 8.7 + (v - 10) * 12;
  return Math.min(14 + Math.log10((0.1 * (v - 10)) / (10 + v)), 13);
}

export default function Vorschau() {
  const [s, setS] = useState<Schirm>('start');
  const [offen, setOffen] = useState(1);
  return (
    <div className="min-h-[100dvh] bg-[var(--bg,#f6f5f1)]">
      {/* Schirmwahl für die Vorschau */}
      <div className="flex flex-wrap gap-1.5 justify-center p-2 text-xs bg-[#16323d]">
        {(['start', 'auswahl', 'pfade', 'ueben', 'aufgabe', 'karten', 'stand', 'freunde'] as Schirm[]).map((k) => (
          <button key={k} onClick={() => setS(k)} className={`px-2.5 py-1 rounded-full ${s === k ? 'bg-white text-[#16323d]' : 'text-white/80'}`}>
            {k}
          </button>
        ))}
      </div>
      <div className="max-w-md mx-auto min-h-[calc(100dvh-40px)] flex flex-col bg-[var(--bg,#f6f5f1)] lp-karo-hell">
        {s === 'start' && (
          <main className="flex-1 p-5 flex flex-col gap-5">
            <div className="flex flex-col items-center text-center pt-6">
              <Mascot size={110} expression="joy" />
              <h1 className="text-3xl mt-3" style={{ fontFamily: 'var(--f-head)' }}>
                Abi-Welt Sachsen
              </h1>
              <p className="text-[var(--muted)] mt-1">Mathe und Chemie. Kostenlos. Mit Sumi.</p>
            </div>
            <div className="bg-white border border-[var(--line)] rounded-2xl p-5 grid gap-3">
              <label className="text-sm font-medium">
                Dein Name
                <input className="mt-1 w-full h-12 px-4 rounded-xl border border-[var(--line)]" defaultValue="Tilman K." />
              </label>
              <label className="text-sm font-medium">
                PIN (4 Ziffern)
                <div className="mt-1 flex gap-2">
                  {['•', '•', '•', ''].map((d, i) => (
                    <span key={i} className="w-12 h-12 rounded-xl border border-[var(--line)] grid place-items-center text-2xl">
                      {d}
                    </span>
                  ))}
                </div>
              </label>
              <button className="okto-dark py-3 rounded-xl font-medium mt-1">Los geht’s</button>
              <p className="text-xs text-[var(--muted)] text-center">Mit Name und PIN kommst du von jedem Gerät an deinen Stand.</p>
            </div>
            <Werbung />
          </main>
        )}

        {s === 'auswahl' && (
          <main className="flex-1 p-5 flex flex-col gap-5">
            <MascotSay expression="curious" size={56}>
              Hi Tilman! Zwei kurze Fragen, dann passe ich alles an dich an.
            </MascotSay>
            <section className="bg-white border border-[var(--line)] rounded-2xl p-5">
              <div className="font-semibold mb-3">Wann schreibst du Abi?</div>
              <div className="flex gap-2">
                {['2027', '2028'].map((j, i) => (
                  <span key={j} className={`flex-1 text-center py-3 rounded-xl border font-semibold ${i === 0 ? 'bg-[#2f6f84] text-white border-[#2f6f84]' : 'border-[var(--line)]'}`}>
                    {j}
                  </span>
                ))}
              </div>
            </section>
            <section className="bg-white border border-[var(--line)] rounded-2xl p-5 grid gap-3">
              <div className="font-semibold">Welche Fächer, welcher Kurs?</div>
              {[
                ['Mathe', 'LK', true],
                ['Chemie', 'GK', true],
              ].map(([f, k, an]) => (
                <div key={f as string} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
                  <GlassIcon size="sm" tone={f === 'Mathe' ? 'petrol' : 'gold'} icon={<span className="font-bold text-sm">{f === 'Mathe' ? 'Σ' : 'H⁺'}</span>} />
                  <span className="flex-1 font-medium">{f}</span>
                  <span className="flex rounded-lg bg-[var(--soft,#efeee9)] p-0.5 text-sm">
                    {['GK', 'LK'].map((x) => (
                      <span key={x} className={`px-3 py-1 rounded-md ${x === k ? 'bg-white shadow font-semibold' : 'text-[var(--muted)]'}`}>
                        {x}
                      </span>
                    ))}
                  </span>
                  <span className={`w-6 h-6 rounded-md grid place-items-center text-white ${an ? 'bg-[#2f6f84]' : 'border'}`}>✓</span>
                </div>
              ))}
            </section>
            <section className="bg-white border border-[var(--line)] rounded-2xl p-5 flex items-center gap-3">
              <div className="flex-1">
                <div className="font-semibold">Wo stehst du?</div>
                <div className="text-sm text-[var(--muted)]">10 Minuten Einstufung pro Fach. Danach weißt du, wo du anfangen solltest.</div>
              </div>
              <span className="okto-dark px-4 py-2 rounded-xl text-sm">Starten</span>
            </section>
          </main>
        )}

        {s === 'pfade' && (
          <>
            <Kopf titel="Pfade" setS={setS} />
            <main className="flex-1 p-4 flex flex-col gap-3">
              <div className="flex rounded-xl bg-[#efeee9] p-1 text-sm font-medium">
                <span className="flex-1 text-center py-2 rounded-lg bg-white shadow">Mathe · LK</span>
                <span className="flex-1 text-center py-2 text-[var(--muted)]">Chemie · GK</span>
              </div>
              {PFADE_MA.map((p, i) => (
                <div key={p.n} className="bg-white border border-[var(--line)] rounded-2xl p-4 flex items-center gap-3">
                  <GlassIcon tone={p.tone} icon={<span className="text-xl font-bold">{i + 1}</span>} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold leading-tight">{p.n}</div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {p.ok} von {p.st} Stationen
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-[#ebeae6] overflow-hidden">
                      <i className="block h-full bg-[#2f6f84]" style={{ width: `${(p.ok / p.st) * 100}%` }} />
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className={`ls-rahmen r-${i === 0 ? 'e' : i === 1 ? 'l' : 's'}`} style={{ width: 52, height: 52, '--rc': i === 0 ? '#7b4fc9' : i === 1 ? '#d9a21f' : '#2f74d0' } as React.CSSProperties}>
                      <img src={`/learnsum/items/${p.item}.webp`} alt="" width={30} height={30} style={{ filter: p.ok === p.st ? '' : 'grayscale(1) opacity(.5)' }} />
                    </span>
                    <span className="text-[10px] text-[var(--muted)] mt-1">am Ziel</span>
                  </div>
                </div>
              ))}
              <Werbung klein />
            </main>
            <Leiste s={s} setS={setS} />
          </>
        )}

        {s === 'ueben' && (
          <>
            <Kopf titel="Übungskatalog" setS={setS} />
            <main className="flex-1 p-4 flex flex-col gap-3">
              <div className="flex gap-2 overflow-x-auto pb-1 text-sm">
                {['Alle Themen ▾', 'ohne Hilfsmittel', 'mit CAS', 'leicht · mittel · schwer', 'noch offen'].map((f, i) => (
                  <span key={f} className={`px-3 py-1.5 rounded-full border whitespace-nowrap ${i === 1 ? 'bg-[#2f6f84] text-white border-[#2f6f84]' : 'bg-white border-[var(--line)]'}`}>
                    {f}
                  </span>
                ))}
              </div>
              {[
                ['Ableitungsregeln', 'Leite ab: $f(x)=3x^2 \\cdot e^{2x+1}$', 'leicht', 1, true],
                ['Funktionsuntersuchung', 'Bestimme Hoch- und Tiefpunkte von $f(x)=x^3-3x$', 'mittel', 2, false],
                ['Steckbriefaufgaben', 'Ganzrationale Funktion 3. Grades mit Wendepunkt $W(1\\mid 2)$ …', 'schwer', 3, false],
                ['Integrale', 'Berechne $\\int_0^2 (x^2+1)\\,dx$', 'leicht', 1, true],
              ].map(([th, a, sw, sums, ok]) => (
                <button key={th as string} onClick={() => setS('aufgabe')} className="text-left bg-white border border-[var(--line)] rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-wider text-[#2f6f84]">{th}</span>
                    <span className="text-[var(--muted)]">· ohne Hilfsmittel · {sw}</span>
                    <span className="ml-auto flex items-center gap-1 font-semibold text-[#8a5a12]">
                      +{sums} <Muenze s={14} />
                    </span>
                  </div>
                  <div className="mt-1.5 text-[16px]">
                    <Tex text={a as string} />
                  </div>
                  {ok && <div className="text-xs text-[#2f6e45] mt-1.5 font-medium">✓ gelöst</div>}
                </button>
              ))}
            </main>
            <Leiste s={s} setS={setS} />
          </>
        )}

        {s === 'aufgabe' && (
          <>
            <Kopf titel="Aufgabe" setS={setS} />
            <main className="flex-1 p-4 flex flex-col gap-3">
              <div className="bg-white border border-[var(--line)] rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6f84]">Funktionsuntersuchung · ohne Hilfsmittel</div>
                <p className="mt-2 text-[17px] leading-relaxed">
                  <Tex text={t`Gegeben ist $f(x) = x^3 - 3x$. Bestimme die Koordinaten der lokalen Extrempunkte und gib ihre Art an.`} />
                </p>
                <Graph x={[-2.5, 2.5]} y={[-3, 3]} kurven={[{ f: (x) => x ** 3 - 3 * x, label: 'f' }]} punkte={[{ x: -1, y: 2, farbe: GOLD, label: 'H(−1 | 2)' }, { x: 1, y: -2, farbe: GOLD, label: 'T(1 | −2)' }]} className="mt-3 border border-[var(--line)]" />
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <input className="h-11 px-3 rounded-xl border border-[var(--line)]" placeholder="Hochpunkt x =" />
                  <input className="h-11 px-3 rounded-xl border border-[var(--line)]" placeholder="Tiefpunkt x =" />
                </div>
              </div>
              <div className="bg-white border border-[var(--line)] rounded-2xl overflow-hidden">
                <div className="px-5 pt-4 pb-2 font-semibold">Lösung Schritt für Schritt</div>
                {[
                  ['Ableitungen bilden', t`$f'(x) = 3x^2 - 3$, $f''(x) = 6x$`],
                  ['Notwendige Bedingung', t`$f'(x) = 0 \Rightarrow x^2 = 1 \Rightarrow x_1 = -1,\ x_2 = 1$`],
                  ['Hinreichende Bedingung', t`$f''(-1) = -6 < 0$: Hochpunkt, $f''(1) = 6 > 0$: Tiefpunkt`],
                  ['y-Werte', t`$f(-1) = 2$, $f(1) = -2$, also $H(-1 \mid 2)$, $T(1 \mid -2)$`],
                ].map(([k, v], i) => (
                  <button key={k} onClick={() => setOffen(i + 1)} className="w-full text-left border-t border-[var(--line)] px-5 py-3">
                    <div className="flex items-center gap-2 font-medium text-[15px]">
                      <span className={`w-6 h-6 rounded-full grid place-items-center text-xs ${i < offen ? 'bg-[#2f6f84] text-white' : 'bg-[#efeee9]'}`}>{i + 1}</span>
                      {k}
                      <span className="ml-auto text-[var(--muted)]">{i < offen ? '' : 'aufdecken'}</span>
                    </div>
                    {i < offen && (
                      <div className="mt-1.5 pl-8 text-[15px]">
                        <Tex text={v} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {['hatte ich', 'teilweise', 'nicht'].map((x, i) => (
                  <span key={x} className={`flex-1 text-center py-2.5 rounded-xl border text-sm font-medium ${i === 0 ? 'border-[#2f6e45] bg-[#e8f5ea]' : 'border-[var(--line)] bg-white'}`}>
                    {x}
                  </span>
                ))}
              </div>
            </main>
            <Leiste s={s} setS={setS} />
          </>
        )}

        {s === 'karten' && (
          <>
            <Kopf titel="Karten" setS={setS} />
            <main className="flex-1 p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold">Heute: 18 Karten</span>
                <span className="text-[var(--muted)]">· 6 neu · 🔥 4 Tage</span>
              </div>
              <div className="bg-white border border-[var(--line)] rounded-3xl p-6 min-h-[380px] flex flex-col shadow-sm">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#a3701d]">Chemie · Säuren und Basen</div>
                <div className="flex-1 grid place-items-center text-center">
                  <div>
                    <div className="text-xl" style={{ fontFamily: 'var(--f-head)' }}>
                      Essigsäure wird mit Natronlauge titriert. Wo liegt der Äquivalenzpunkt?
                    </div>
                    <Graph
                      x={[0, 20]}
                      y={[0, 14]}
                      hoehe={210}
                      kurven={[{ f: titration, breite: 3 }]}
                      punkte={[{ x: 10, y: 8.7, farbe: GOLD, label: 'ÄP' }, { x: 5, y: 4.76, farbe: PETROL, hohl: true, label: 'HÄP' }]}
                      className="mt-3 border border-[var(--line)]"
                    />
                    <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                      {['pH 7', 'pH ≈ 8,7', 'pH 4,76'].map((x, i) => (
                        <span key={x} className={`px-2 py-2.5 rounded-xl border text-center ${i === 1 ? 'border-[#2f6e45] bg-[#e8f5ea] font-semibold' : 'border-[var(--line)]'}`}>
                          {x}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 text-sm text-left text-[var(--muted)]">Schwache Säure: Am Äquivalenzpunkt liegt nur Acetat vor, eine schwache Base. Darum ist die Lösung leicht basisch.</p>
                  </div>
                </div>
                <div className="text-xs text-center text-[var(--muted)]">nach oben wischen für die nächste Karte</div>
              </div>
            </main>
            <Leiste s={s} setS={setS} />
          </>
        )}

        {s === 'stand' && (
          <>
            <Kopf titel="Wo stehst du?" setS={setS} />
            <main className="flex-1 p-4 flex flex-col gap-3">
              <div className="bg-white border border-[var(--line)] rounded-2xl p-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold">Mathe · LK</span>
                  <span className="text-sm text-[var(--muted)]">Abi in 118 Tagen</span>
                </div>
                <div className="mt-4 grid gap-3">
                  {[
                    ['Ableitungsregeln', 4],
                    ['Funktionsuntersuchung', 3],
                    ['Steckbriefaufgaben', 1],
                    ['Integrale berechnen', 2],
                    ['Flächen und Bestand', 1],
                    ['Rotationskörper', 0],
                  ].map(([n, l]) => (
                    <div key={n as string}>
                      <div className="flex justify-between text-sm">
                        <span>{n}</span>
                        <span className="font-semibold" style={{ color: ['#9a9b97', '#c4862a', PETROL, PETROL, '#2f6e45'][l as number] }}>
                          {['neu', 'angefangen', 'gelernt', 'sicher', 'abiturfit'][l as number]}
                        </span>
                      </div>
                      <div className="mt-1 flex gap-1">
                        {[0, 1, 2, 3].map((k) => (
                          <i key={k} className="h-2 flex-1 rounded-full" style={{ background: k < (l as number) ? ((l as number) === 4 ? '#2f6e45' : PETROL) : '#ebeae6' }} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <MascotSay expression="idea" size={48}>
                Steckbriefaufgaben sind noch wackelig. Probier den Pfad ab Station 9 oder drei Übungsaufgaben.
              </MascotSay>
              <Werbung klein />
            </main>
            <Leiste s={s} setS={setS} />
          </>
        )}

        {s === 'freunde' && (
          <>
            <Kopf titel="Freunde" setS={setS} />
            <main className="flex-1 p-4 flex flex-col gap-3">
              <div className="bg-white border border-[var(--line)] rounded-2xl p-4 flex gap-2">
                <input className="flex-1 h-11 px-3 rounded-xl border border-[var(--line)]" placeholder="Freundescode, z. B. SUMI-4821" />
                <span className="okto-dark px-4 grid place-items-center rounded-xl text-sm">Hinzufügen</span>
              </div>
              <div className="text-sm text-[var(--muted)]">
                Dein Code: <b className="text-[var(--ink)]">TILM-2093</b>
              </div>
              {[
                ['Lena S.', 'krone', 412, 12],
                ['Tilman K. (du)', 'zauberhut', 245, 4],
                ['Jonas M.', 'cowboyhut', 180, 0],
              ].map(([n, it, sums, serie], i) => (
                <div key={n as string} className={`bg-white border rounded-2xl p-3 flex items-center gap-3 ${i === 1 ? 'border-[#2f6f84]' : 'border-[var(--line)]'}`}>
                  <span className="w-6 text-center font-bold text-[var(--muted)]">{i + 1}</span>
                  <img src={`/learnsum/items/${it}.webp`} alt="" width={36} height={36} />
                  <span className="flex-1 font-medium">{n}</span>
                  <span className="text-sm">🔥 {serie}</span>
                  <span className="flex items-center gap-1 text-sm font-semibold">
                    {sums} <Muenze s={14} />
                  </span>
                </div>
              ))}
            </main>
            <Leiste s={s} setS={setS} />
          </>
        )}
      </div>
    </div>
  );
}

