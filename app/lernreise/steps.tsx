'use client';

import { useEffect, useState } from 'react';
import {
  Balancer,
  Btn,
  CalcChain,
  Card,
  Ctx,
  DrawChip,
  Explain,
  H,
  Kicker,
  MC,
  Tex,
  parseNum,
} from './ui';
import { useShared } from './shared';
import { DoughAnim, ELEMS, ElectronJump, Flame, Lebkuchen, ZoneKey } from './visuals';

export type StepDef = {
  title: string;
  scored?: boolean;
  gate?: boolean; // Weiter erst nach Abschluss
  tip?: string; // Hinweis für den Lehrer
  render: (ctx: Ctx, extra: { score: number; total: number }) => React.ReactNode;
};

/* ---------- 1: Schätzfrage Stunden bis Bescherung ---------- */
function StundenSchaetzung({ ctx }: { ctx: Ctx }) {
  const [hours, setHours] = useState<number | null>(null);
  const [guess, setGuess] = useShared<string>(`${ctx.sk}:guess`, '');
  const [shown, setShown] = useShared<boolean>(`${ctx.sk}:shown`, false);

  useEffect(() => {
    const now = new Date();
    let t = new Date(now.getFullYear(), 11, 24, 18, 0, 0);
    if (t.getTime() < now.getTime()) t = new Date(now.getFullYear() + 1, 11, 24, 18, 0, 0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Datum nur im Browser berechnen (Hydration)
    setHours(Math.ceil((t.getTime() - now.getTime()) / 3600000));
  }, []);

  const g = parseNum(guess);
  return (
    <div>
      <Kicker>Warm-up · Schätzfrage</Kicker>
      <H>Wie viele Stunden sind es noch bis zur Bescherung?</H>
      <p className="text-[var(--muted)] mb-4">
        Bescherung = 24. Dezember, 18 Uhr. Schätze – ohne Taschenrechner, nur Bauchgefühl!
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <input
          inputMode="numeric"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Stunden"
          className="w-32 rounded-lg bg-[var(--card)] border border-[var(--line)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--steel)]"
        />
        <Btn
          disabled={isNaN(g) || hours === null}
          onClick={() => {
            setShown(true);
            ctx.complete(1);
          }}
        >
          Auflösen
        </Btn>
      </div>
      {shown && hours !== null && (
        <Explain>
          <p>
            Es sind genau <b>{hours} Stunden</b> – das sind etwa <b>{(hours / 24).toFixed(1).replace('.', ',')} Tage</b>.
          </p>
          {!isNaN(g) && (
            <p className="mt-1">
              Dein Tipp lag {Math.abs(g - hours) <= 12 ? 'richtig nah dran 🎯' : `um ${Math.round(Math.abs(g - hours))} Stunden daneben`}.
            </p>
          )}
          <p className="mt-2">
            <b>Rechenweg:</b> Tage × 24 h/Tag + Stunden bis 18 Uhr. Genau das ist ein Dreisatz mit Einheiten – wir
            brauchen ihn gleich in der Chemie wieder.
          </p>
        </Explain>
      )}
    </div>
  );
}

/* ---------- 4: Teig-Animation ---------- */
function TeigAnimation({ ctx }: { ctx: Ctx }) {
  const [temp, setTemp] = useShared<number>(`${ctx.sk}:temp`, 25);
  useEffect(() => {
    if (temp >= 120 && !ctx.completed) ctx.complete(1);
  }, [temp, ctx]);
  return (
    <div>
      <Kicker>Experiment im Kopf</Kicker>
      <H>Der Lebkuchen im Backofen</H>
      <p className="text-[var(--muted)] mb-3">
        Schiebe die Temperatur hoch und beobachte den Teig. Was passiert – und ab wann?
      </p>
      <DoughAnim temp={temp} />
      <input
        type="range"
        min={20}
        max={200}
        value={temp}
        onChange={(e) => setTemp(Number(e.target.value))}
        className="w-full max-w-md mx-auto block mt-4 accent-[var(--steel)]"
      />
      <p className="text-center text-sm text-[var(--muted)] mt-1">Backofen-Temperatur: 20 … 200 °C</p>
      {temp >= 120 && (
        <Explain>
          Im heißen Teig <b>zerfällt das Triebmittel</b> und setzt Gas frei. Die Gasbläschen blähen den zähen Teig auf –
          beim Abkühlen bleiben die Löcher als „Krume“. Hirschhornsalz startet früher (ca. 60 °C), Natron etwas später
          (ca. 80 °C).
        </Explain>
      )}
      <DrawChip ctx={ctx} text="Teig mit Bläschen (Querschnitt) und beschrifte, woher das Gas kommt" />
    </div>
  );
}

/* ---------- 9: Kerzenflamme ---------- */
const ZONES: Record<ZoneKey, { name: string; text: string }> = {
  wick: {
    name: 'Docht',
    text: 'Der Docht saugt flüssiges Wachs hoch (Kapillareffekt, wie ein Küchentuch im Wasser). Er brennt dabei kaum selbst.',
  },
  dark: {
    name: 'Dunkler Kern',
    text: 'Hier verdampft das Wachs. Es ist kühl (ca. 600 °C) und fast kein Sauerstoff kommt hin – nichts verbrennt.',
  },
  yellow: {
    name: 'Gelbe Leuchtzone',
    text: 'Unvollständige Verbrennung: Rußteilchen glühen gelb (ca. 1000–1200 °C). Das ist das Licht der Kerze.',
  },
  blue: {
    name: 'Blauer Saum',
    text: 'Viel Sauerstoff von außen → vollständige Verbrennung. Hier ist es am heißesten (ca. 1400 °C).',
  },
};

function KerzenFlamme({ ctx }: { ctx: Ctx }) {
  const [active, setActive] = useShared<ZoneKey | null>(`${ctx.sk}:zone`, null);
  return (
    <div>
      <Kicker>Kerze · Physik trifft Chemie</Kicker>
      <H>Die Flamme hat Zonen</H>
      <p className="text-[var(--muted)] mb-3">Tippe die Zonen an und lies nach. Dann beantworte die Frage darunter.</p>
      <div className="grid md:grid-cols-2 gap-5 items-center">
        <Flame active={active} onPick={setActive} />
        <div className="min-h-[7rem]">
          {active ? (
            <div className="rounded-xl bg-[var(--soft)] border border-[var(--line)] p-4">
              <div className="text-[var(--steel-dk)] font-bold mb-1">{ZONES[active].name}</div>
              <div className="text-[var(--ink)]">{ZONES[active].text}</div>
            </div>
          ) : (
            <div className="text-[var(--muted)]">👆 Tippe eine Zone an.</div>
          )}
        </div>
      </div>
      <div className="mt-6">
        <MC
          ctx={ctx}
          question="Wo ist die Flamme am heißesten?"
          options={['Im dunklen Kern', 'In der gelben Leuchtzone', 'Im blauen Saum außen', 'Am Docht']}
          correct={2}
          explain={
            <>
              Der blaue Saum bekommt am meisten Sauerstoff aus der Luft → die Verbrennung ist dort vollständig und
              liefert die meiste Energie. Ihr könnt es testen: Ein Holzstäbchen quer durch die Flamme verkohlt außen
              zuerst (Ring), nicht in der Mitte.
            </>
          }
        />
      </div>
      <DrawChip ctx={ctx} text="Kerzenflamme mit den 3 Zonen und schreibe die Temperaturen dazu" />
    </div>
  );
}

/* ---------- 13: Flammenfarben zuordnen ---------- */
function FarbenZuordnen({ ctx }: { ctx: Ctx }) {
  const options = ['–', 'gelb-orange', 'rot', 'grün', 'violett'];
  const [sel, setSel] = useShared<string[]>(`${ctx.sk}:sel`, ELEMS.map(() => '–'));
  const [checked, setChecked] = useShared<boolean>(`${ctx.sk}:checked`, false);
  const [tries, setTries] = useShared<number>(`${ctx.sk}:tries`, 0);
  const allRight = ELEMS.every((e, i) => sel[i] === e.label);

  return (
    <div>
      <Kicker>Wunderkerze · Feuerwerk</Kicker>
      <H>Welches Metall – welche Farbe?</H>
      <p className="text-[var(--muted)] mb-4">
        Metallsalze färben die Flamme. Ordne zu – falls du es nicht weißt, rate und lerne aus dem Feedback.
      </p>
      <div className="grid gap-3">
        {ELEMS.map((e, i) => {
          const ok = checked && sel[i] === e.label;
          const bad = checked && !ok;
          return (
            <div
              key={e.sym}
              className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${
                ok ? 'border-[var(--ok)] bg-[var(--ok-soft)]' : bad ? 'border-[var(--err)] bg-[var(--err-soft)]' : 'border-[var(--line)] bg-[var(--card)]'
              }`}
            >
              <span className="w-12 text-2xl font-bold text-[var(--ink)]">{e.sym}</span>
              <span className="text-[var(--ink)] w-28">{e.name}</span>
              <select
                value={sel[i]}
                disabled={checked && allRight}
                onChange={(ev) => {
                  const val = ev.target.value;
                  setSel((cur) => cur.map((x, j) => (j === i ? val : x)));
                  setChecked(false);
                }}
                style={{ colorScheme: "dark" }}
                className="rounded-lg bg-[var(--card)] border border-[var(--line)] text-[var(--ink)] px-3 py-2"
              >
                {options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              {ok && <span className="text-[var(--ok-t)]">✓</span>}
            </div>
          );
        })}
      </div>
      {!(checked && allRight) && (
        <div className="mt-4">
          <Btn
            onClick={() => {
              setChecked(true);
              if (allRight) ctx.complete(tries === 0 ? 1 : 0);
              else setTries((t) => t + 1);
            }}
          >
            Prüfen
          </Btn>
        </div>
      )}
      {checked && allRight && (
        <Explain>
          Jedes Element hat sein „Farb-Fingerabdruck“. Genau so entstehen die Farben im Feuerwerk: Natrium gelb (auch
          Straßenlaternen!), Strontium rot, Kupfer grün-blau, Kalium violett. Nächste Frage: <b>Warum</b> eigentlich?
        </Explain>
      )}
    </div>
  );
}

/* ---------- 14: Elektronensprung ---------- */
function ElektronenSprung({ ctx }: { ctx: Ctx }) {
  const [idx, setIdx] = useShared<number>(`${ctx.sk}:el`, 0);
  const el = ELEMS[idx];
  return (
    <div>
      <Kicker>Atombau</Kicker>
      <H>Warum leuchtet das Metall?</H>
      <div className="flex flex-wrap gap-2 mb-3">
        {ELEMS.map((e, i) => (
          <button
            key={e.sym}
            onClick={() => setIdx(i)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold border transition ${
              i === idx ? 'bg-[var(--prim)] text-[var(--prim-t)] border-[var(--prim)]' : 'bg-[var(--card)] text-[var(--ink)] border-[var(--line)]'
            }`}
          >
            {e.sym}
          </button>
        ))}
      </div>
      <ElectronJump key={el.sym} el={el} />
      <p className="text-[var(--muted)] text-sm mt-3">
        Das Elektron nimmt Energie auf und springt auf eine höhere Bahn. Beim Zurückfallen gibt es genau diese Energie als{' '}
        <b>Lichtteilchen (Photon)</b> wieder ab. Die Energiestufen sind bei jedem Element anders → andere Farbe.
      </p>
      <div className="mt-6">
        <MC
          ctx={ctx}
          question={
            <>
              Rotes Licht hat ca. 650 nm, grünes ca. 520 nm. Welches Lichtteilchen trägt <b>mehr Energie</b>?
            </>
          }
          options={['Rot (650 nm)', 'Grün (520 nm)', 'Beide gleich viel']}
          correct={1}
          explain={
            <>
              Je <b>kürzer</b> die Wellenlänge, desto energiereicher. Mit <Tex t="E \approx \dfrac{1240\,\text{eV·nm}}{\lambda}" />:
              <br />
              Rot: <Tex t="1240/650 \approx 1{,}9\,\text{eV}" /> · Grün: <Tex t="1240/520 \approx 2{,}4\,\text{eV}" />. Violett (ca. 400 nm)
              wäre sogar ca. 3,1 eV.
            </>
          }
        />
      </div>
      <DrawChip ctx={ctx} text="Atom mit zwei Bahnen, Elektronensprung und das ausgesendete Licht" />
    </div>
  );
}

/* ---------- 15: Finale ---------- */
function Finale({ score, total }: { score: number; total: number }) {
  const pct = total ? Math.round((score / total) * 100) : 0;
  const level =
    pct >= 85 ? 'Chemie-Profi 🧪' : pct >= 60 ? 'Lebkuchen-Laborant 🍪' : 'Weihnachts-Entdecker ⭐';
  return (
    <div className="text-center">
      <Kicker>Geschafft!</Kicker>
      <H>Frohe Weihnachten! 🎄</H>
      <div className="flex justify-center my-4">
        <Lebkuchen size={140} />
      </div>
      <div className="text-5xl font-extrabold text-[var(--steel-dk)]">
        {score} / {total}
      </div>
      <div className="text-xl text-[var(--ink)] mt-1">{level}</div>
      <p className="text-[var(--muted)] mt-4 max-w-md mx-auto">Punkte gibt es nur für Antworten beim ersten Versuch.</p>
      <Card className="text-left mt-6 max-w-lg mx-auto">
        <div className="text-[var(--steel-dk)] font-bold mb-2">Das nehmen wir mit</div>
        <ul className="text-[var(--ink)] space-y-2 list-disc pl-5">
          <li>Gase lassen Teig aufgehen – <Tex t="\text{NaHCO}_3" /> liefert <Tex t="\text{CO}_2" />.</li>
          <li>Stöchiometrie: <b>m → n → n(Produkt) → V oder m</b>, immer mit dem Verhältnis der Gleichung.</li>
          <li>Eine Kerze verbrennt <b>Wachsdampf</b>; die Flamme hat 3 Zonen, außen ist es am heißesten.</li>
          <li>Flammenfarben = Elektronensprünge: kurze Wellenlänge → viel Energie.</li>
        </ul>
      </Card>
      <p className="text-[var(--muted)] mt-6">
        Hausaufgabe (freiwillig, mit Lebkuchen-Belohnung): Berechne, wie viel Wachs eine Kerze verliert, wenn bei einer
        Brennstunde ca. 6 g Wachs verbrannt werden – wie viel Gramm CO₂ entstehen?
      </p>
    </div>
  );
}

/* ================= Schritte ================= */

export function buildSteps(): StepDef[] {
  return [
    {
      title: 'Start',
      render: () => (
        <div className="text-center">
          <Kicker>Weihnachts-Abschlussstunde</Kicker>
          <div className="flex justify-center my-4">
            <Lebkuchen size={190} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[var(--ink)] leading-tight">Die Chemie des Lebkuchens</h1>
          <p className="text-[var(--muted)] mt-4 text-lg max-w-xl mx-auto">
            Backpulver, Kerzenflammen und Wunderkerzen: Wir lösen kleine Rätsel aus Chemie, Physik und Mathe.
            Ihr arbeitet euch Schritt für Schritt durch. Mit der Tafel (unten rechts) könnt ihr jederzeit
            skizzieren.
          </p>
          <div className="mt-6 text-sm text-[var(--muted)]">
            ca. 60 Minuten · 16 Stationen · Punkte für richtige Antworten im ersten Versuch
          </div>
        </div>
      ),
    },
    {
      title: 'Schätzfrage',
      gate: true,
      tip: 'Kurz schätzen lassen, wer am nächsten dran ist. Dann den Dreisatz (Tage → Stunden) laut ansprechen.',
      render: (ctx) => <StundenSchaetzung ctx={ctx} />,
    },
    {
      title: 'Schätzfrage CO₂',
      scored: true,
      gate: true,
      tip: 'Wenn es 0,7 L sind: Ein Liter ist eine Milchtüte-Packung. Aus einem Teelöffel Pulver! Danach auf die Rechnung hinarbeiten.',
      render: (ctx) => (
        <div>
          <Kicker>Zahlenquiz</Kicker>
          <MC
            ctx={ctx}
            question={
              <>
                <b>Ein Teelöffel Natron</b> (ca. 5 g) wird im Backofen heiß und zersetzt sich. Wie viel CO₂-Gas entsteht
                ungefähr?
              </>
            }
            options={['ca. 0,007 L (ein Schluck)', 'ca. 0,7 L (eine Milchtüte)', 'ca. 7 L (ein Eimer)', 'ca. 70 L (eine Badewanne)']}
            correct={1}
            explain={
              <>
                Es sind rund <b>0,7 Liter</b> – aus nur 5 g Pulver! Wie man darauf kommt, rechnen wir gleich selbst aus.
              </>
            }
          />
        </div>
      ),
    },
    {
      title: 'Warum geht er auf?',
      scored: true,
      gate: true,
      render: (ctx) => (
        <div>
          <Kicker>Lebkuchen-Rätsel</Kicker>
          <MC
            ctx={ctx}
            question="Lebkuchenteig geht im Ofen auf, auch ganz ohne Hefe. Was ist dafür verantwortlich?"
            options={[
              'Der Zucker dehnt sich beim Erhitzen aus',
              'Ein Triebmittel setzt Gas frei, das Blasen im Teig bildet',
              'Die Gewürze quellen auf',
              'Der Honig wird fest und drückt den Teig hoch',
            ]}
            correct={1}
            explain={
              <>
                Traditionell nimmt man <b>Hirschhornsalz</b> (Ammoniumhydrogencarbonat) oder <b>Natron</b>/Pottasche. Beim
                Erhitzen entstehen Gase (v. a. CO₂), die den zähen Teig aufblähen.
              </>
            }
          />
        </div>
      ),
    },
    {
      title: 'Animation Teig',
      gate: true,
      tip: 'Schüler schieben lassen und beschreiben: Was passiert bei 50 °C, bei 100 °C, bei 180 °C?',
      render: (ctx) => <TeigAnimation ctx={ctx} />,
    },
    {
      title: 'Gleichung Natron',
      scored: true,
      gate: true,
      tip: 'Tipp: Erst Na ausgleichen, dann den Rest. Das Ergebnis ist 2 NaHCO₃ → Na₂CO₃ + H₂O + CO₂.',
      render: (ctx) => (
        <div>
          <Kicker>Reaktionsgleichung</Kicker>
          <H>Wie zerfällt Natron?</H>
          <p className="text-[var(--muted)] mb-4">
            Natron (Natriumhydrogencarbonat) zerfällt in Natriumcarbonat, Wasser und CO₂. Gleiche aus, bis rechts und
            links gleich viele Atome stehen.
          </p>
          <Balancer
            ctx={ctx}
            elements={['Na', 'H', 'C', 'O']}
            left={[{ name: 'NaHCO3', formula: <Tex t="\text{NaHCO}_3" />, atoms: { Na: 1, H: 1, C: 1, O: 3 } }]}
            right={[
              { name: 'Na2CO3', formula: <Tex t="\text{Na}_2\text{CO}_3" />, atoms: { Na: 2, C: 1, O: 3 } },
              { name: 'H2O', formula: <Tex t="\text{H}_2\text{O}" />, atoms: { H: 2, O: 1 } },
              { name: 'CO2', formula: <Tex t="\text{CO}_2" />, atoms: { C: 1, O: 2 } },
            ]}
            solution={[2, 1, 1, 1]}
          />
          <DrawChip ctx={ctx} text="Zeichne die Teilchen: je Kugel ein Atom – links und rechts" />
        </div>
      ),
    },
    {
      title: 'Rechnung Natron',
      scored: true,
      gate: true,
      tip: 'Rechenweg an der Tafel mitschreiben lassen: m → n → n(CO₂) → V. Verhältnis aus der Gleichung: 2 : 1.',
      render: (ctx) => (
        <div>
          <Kicker>Stöchiometrie</Kicker>
          <H>Wie viel CO₂ steckt in einem Teelöffel Natron?</H>
          <p className="text-[var(--muted)] mb-2">
            Gegeben: <b>m(NaHCO₃) = 5,0 g</b>, <Tex t="M(\text{NaHCO}_3) = 84{,}0\ \text{g/mol}" />, Molvolumen{' '}
            <Tex t="V_m \approx 24\ \text{L/mol}" /> (Raumtemperatur, vereinfacht).
          </p>
          <div className="my-3 text-[var(--ink)]">
            <Tex block t="2\,\text{NaHCO}_3 \longrightarrow \text{Na}_2\text{CO}_3 + \text{H}_2\text{O} + \text{CO}_2" />
          </div>
          <CalcChain
            ctx={ctx}
            rows={[
              {
                label: (
                  <>
                    Stoffmenge <Tex t="n(\text{NaHCO}_3) = m / M" />
                  </>
                ),
                answer: 5 / 84,
                unit: 'mol',
                hint: '5 g geteilt durch 84 g/mol.',
              },
              {
                label: (
                  <>
                    Aus 2 mol NaHCO₃ entsteht 1 mol CO₂. Also <Tex t="n(\text{CO}_2)" />?
                  </>
                ),
                answer: 5 / 84 / 2,
                unit: 'mol',
                hint: 'Halbiere die Stoffmenge aus der ersten Zeile (Verhältnis 2 : 1).',
              },
              {
                label: (
                  <>
                    Volumen <Tex t="V = n \cdot V_m" />
                  </>
                ),
                answer: (5 / 84 / 2) * 24,
                unit: 'L',
                hint: 'n(CO₂) mal 24 L/mol.',
              },
            ]}
          />
        </div>
      ),
    },
    {
      title: 'Transfer Hirschhornsalz',
      scored: true,
      gate: true,
      tip: 'Hirschhornsalz hat M = 79,1 g/mol und liefert 3 Gase pro Formeleinheit. Pro Gramm also mehr als 3-mal so viele Gasteilchen wie Natron.',
      render: (ctx) => (
        <div>
          <Kicker>Transfer</Kicker>
          <H>Hirschhornsalz oder Natron?</H>
          <div className="text-[var(--ink)] my-3">
            <Tex block t="\text{NH}_4\text{HCO}_3 \longrightarrow \text{NH}_3 + \text{CO}_2 + \text{H}_2\text{O}" />
          </div>
          <p className="text-[var(--muted)] mb-4">
            Hirschhornsalz: <Tex t="M \approx 79\ \text{g/mol}" />. Es zerfällt komplett in drei Gase (NH₃, CO₂, Wasserdampf).
            Natron: <Tex t="M = 84\ \text{g/mol}" />, aber 2 NaHCO₃ liefern nur CO₂ und Wasserdampf.
          </p>
          <MC
            ctx={ctx}
            question="Welches Triebmittel liefert pro Gramm mehr Gas?"
            options={['Natron – ca. doppelt so viel', 'Beide gleich viel', 'Hirschhornsalz – ca. dreimal so viel', 'Hirschhornsalz – ca. halb so viel']}
            correct={2}
            explain={
              <>
                Pro Gramm: Hirschhornsalz ≈ 1/79 mol × 3 Gase ≈ <b>0,038 mol Gas</b>, Natron ≈ 1/84 mol × 1 Gas ≈ <b>0,012 mol</b> → rund
                dreimal so viel. Deshalb treibt es flache Lebkuchen so gut. Es riecht aber nach <b>Ammoniak (NH₃)</b> – das muss
                aus dem Gebäck entweichen. Bei dicken Broten bleibt es drin, deshalb nur bei flachem Gebäck.
              </>
            }
          />
        </div>
      ),
    },
    {
      title: 'Bräunung',
      scored: true,
      gate: true,
      render: (ctx) => (
        <div>
          <Kicker>Warum ist er braun?</Kicker>
          <MC
            ctx={ctx}
            question="Lebkuchen wird beim Backen braun und riecht aromatisch. Welche Reaktion steckt hauptsächlich dahinter?"
            options={[
              'Maillard-Reaktion: Aminosäuren reagieren mit Zuckern',
              'Photosynthese',
              'Neutralisation von Säure und Base',
              'Gefrierpunktserniedrigung',
            ]}
            correct={0}
            explain={
              <>
                Die <b>Maillard-Reaktion</b> läuft ab ca. 140 °C ab: Aminosäuren + reduzierende Zucker → braune Farbstoffe
                und viele Aromastoffe. Beim reinen Zucker ohne Eiweiß spricht man von Karamellisierung.
              </>
            }
          />
        </div>
      ),
    },
    {
      title: 'Kerzenflamme',
      scored: true,
      gate: true,
      tip: 'Die Kerze danach echt anzünden (Sicherheit!) und das Holzstäbchen-Experiment kurz zeigen.',
      render: (ctx) => <KerzenFlamme ctx={ctx} />,
    },
    {
      title: 'Was brennt?',
      scored: true,
      gate: true,
      render: (ctx) => (
        <div>
          <Kicker>Kerze</Kicker>
          <MC
            ctx={ctx}
            question="Was verbrennt in einer Kerzenflamme eigentlich?"
            options={['Festes Wachs', 'Der Docht', 'Verdampftes Wachs (Wachsdampf)', 'Die Luft']}
            correct={2}
            explain={
              <>
                Feste Stoffe brennen nur über ihre Dämpfe. Die Flamme schmilzt das Wachs, der Docht saugt es hoch, es
                <b> verdampft</b> und der Dampf verbrennt. Ohne Docht brennt ein Wachsblock nicht.
              </>
            }
          />
        </div>
      ),
    },
    {
      title: 'Gleichung Wachs',
      scored: true,
      gate: true,
      tip: 'Reihenfolge: C → H → O. Den Sauerstoff zuletzt, weil er in zwei Produkten steckt.',
      render: (ctx) => (
        <div>
          <Kicker>Verbrennung</Kicker>
          <H>Die Wachsgleichung</H>
          <p className="text-[var(--muted)] mb-4">
            Kerzenwachs ist vereinfacht Paraffin <Tex t="\text{C}_{25}\text{H}_{52}" />. Bei vollständiger Verbrennung
            entstehen CO₂ und Wasser. Gleiche aus!
          </p>
          <Balancer
            ctx={ctx}
            elements={['C', 'H', 'O']}
            left={[
              { name: 'C25H52', formula: <Tex t="\text{C}_{25}\text{H}_{52}" />, atoms: { C: 25, H: 52 } },
              { name: 'O2', formula: <Tex t="\text{O}_2" />, atoms: { O: 2 } },
            ]}
            right={[
              { name: 'CO2', formula: <Tex t="\text{CO}_2" />, atoms: { C: 1, O: 2 } },
              { name: 'H2O', formula: <Tex t="\text{H}_2\text{O}" />, atoms: { H: 2, O: 1 } },
            ]}
            solution={[1, 38, 25, 26]}
          />
        </div>
      ),
    },
    {
      title: 'Rechnung Wachs',
      scored: true,
      gate: true,
      tip: 'Aha-Moment: 10 g Wachs → 31 g CO₂. Die Masse „vermehrt“ sich, weil Sauerstoff aus der Luft mitreagiert (Massenerhaltung!).',
      render: (ctx) => (
        <div>
          <Kicker>Stöchiometrie</Kicker>
          <H>10 g Wachs verbrennen – wie viel CO₂?</H>
          <p className="text-[var(--muted)] mb-2">
            Gegeben: <Tex t="M(\text{C}_{25}\text{H}_{52}) \approx 352{,}7\ \text{g/mol}" />,{' '}
            <Tex t="M(\text{CO}_2) = 44{,}0\ \text{g/mol}" />.
          </p>
          <div className="my-3 text-[var(--ink)]">
            <Tex block t="\text{C}_{25}\text{H}_{52} + 38\,\text{O}_2 \longrightarrow 25\,\text{CO}_2 + 26\,\text{H}_2\text{O}" />
          </div>
          <CalcChain
            ctx={ctx}
            rows={[
              {
                label: <>Stoffmenge <Tex t="n(\text{Wachs})" /> aus 10 g</>,
                answer: 10 / 352.7,
                unit: 'mol',
                hint: 'm geteilt durch M: 10 g / 352,7 g/mol.',
              },
              {
                label: <><Tex t="n(\text{CO}_2)" /> (Verhältnis 1 : 25)</>,
                answer: (10 / 352.7) * 25,
                unit: 'mol',
                hint: 'Aus 1 mol Wachs entstehen 25 mol CO₂ – also mal 25.',
              },
              {
                label: <>Masse <Tex t="m(\text{CO}_2) = n \cdot M" /></>,
                answer: (10 / 352.7) * 25 * 44.01,
                unit: 'g',
                hint: 'n(CO₂) mal 44 g/mol.',
              },
            ]}
          />
          <Explain>
            Aus 10 g Wachs werden ca. <b>31 g CO₂</b>? Ja – denn der <b>Sauerstoff</b> aus der Luft reagiert mit. Die Masse
            insgesamt bleibt erhalten (Massenerhaltung), nur der Wachs-Anteil verschwindet als Gas.
          </Explain>
        </div>
      ),
    },
    {
      title: 'Flammenfarben',
      scored: true,
      gate: true,
      render: (ctx) => <FarbenZuordnen ctx={ctx} />,
    },
    {
      title: 'Elektronensprung',
      scored: true,
      gate: true,
      tip: 'Tipp: Mit den Elementen durchklicken lassen und die Farbe vorhersagen lassen.',
      render: (ctx) => <ElektronenSprung ctx={ctx} />,
    },
    {
      title: 'Finale',
      render: (_ctx, { score, total }) => <Finale score={score} total={total} />,
    },
  ];
}
