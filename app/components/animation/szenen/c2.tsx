'use client';

import { EL, Elektron, Fo, GLAS2, Glas, Kette, Kugel, LEISE2, Loeffel, Oz, ROST, Schiene, Tablette, UmC, VIOLETT, Weinglas, misch } from '@/app/components/lernpfad/SkizzenC2';
import { Buehne, K, bahn, fenster, lerp, sanft } from '../Zeit';

// Pfad c2 · Redoxreaktionen. Elektronen sind immer goldene Punkte und wandern sichtbar vom Donator zum Akzeptor.
// Auf den Teilchen steht nur das Symbol, die Oxidationszahl steht lila daneben. Der Gegenstand aus dem Alltag läuft mit.
type P = [number, number];
const uhr = (t: number) => (von: number, bis: number) => sanft(fenster(t, von, bis));

/** Elektron auf einem Bogen von a nach b, auf 0–1 */
function Flug({ a, b, auf, bogen = 26, deck = 1 }: { a: P; b: P; auf: number; bogen?: number; deck?: number }) {
  return <Elektron x={lerp(a[0], b[0], auf)} y={lerp(a[1], b[1], auf) - bogen * Math.sin(Math.PI * auf)} deck={deck} />;
}
/** Oxidationszahl wechselt von a nach b */
const Wechsel = ({ x, y, a, b, auf, deck = 1, g }: { x: number; y: number; a: string; b: string; auf: number; deck?: number; g?: number }) => (
  <>
    <Oz x={x} y={y} g={g} deck={deck * Math.max(0, 1 - 2 * auf)}>{a}</Oz>
    <Oz x={x} y={y} g={g} deck={deck * Math.max(0, 2 * auf - 1)}>{b}</Oz>
  </>
);
/** Formelzeilen unter dem Bild, übereinander, je mit Deckkraft */
const Zeilen = ({ z, h = 30 }: { z: [string, number][]; h?: number }) => (
  <div className="relative text-center text-[16px]" style={{ height: h }}>
    {z.map(([tex, deck]) => <div key={tex} className="absolute inset-0" style={{ opacity: deck }}><K tex={tex} /></div>)}
  </div>
);
const Bild = ({ h, text, children }: { h: number; text: string; children: React.ReactNode }) => <svg viewBox={`0 0 340 ${h}`} className="w-full" role="img" aria-label={text}>{children}</svg>;
const Tropfen = ({ x, y, farbe, deck = 1 }: { x: number; y: number; farbe: string; deck?: number }) => <path d={`M${x} ${y - 11}c5 7 7 10 7 13a7 7 0 0 1 -14 0c0 -3 2 -6 7 -13Z`} fill={farbe} opacity={deck} />;

/* ---------- Station 1 ---------- */
export function OzWasser() {
  const O: P = [170, 92], H: P[] = [[92, 146], [248, 146]];
  return (
    <Buehne
      titel="Wem gehören die Elektronen?"
      dauer={21}
      schritte={[
        { ab: 0, text: 'In einem Wassertropfen stecken $\\text{H}_2\\text{O}$-Moleküle. Zwischen $\\text{O}$ und jedem $\\text{H}$ liegt ein Elektronenpaar.' },
        { ab: 4, text: 'Sauerstoff zieht stärker an den Elektronen. Darum tun wir so, als bekäme er beide Paare ganz.' },
        { ab: 9, text: 'Jedem $\\text{H}$ fehlt jetzt gedacht ein Elektron. Seine Oxidationszahl ist $+\\text{I}$.' },
        { ab: 13, text: 'Der Sauerstoff hat gedacht zwei Elektronen mehr. Seine Oxidationszahl ist $-\\text{II}$.' },
        { ab: 17, text: 'Zusammen ergibt das $0$. Das passt, denn das Molekül ist nach außen neutral.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), zu = u(4.6, 7.4);
        return (
          <>
            <Bild h={214} text="Wassertropfen mit einem Wassermolekül. Die Elektronenpaare rutschen zum Sauerstoff.">
              <path d="M170 4C214 44 298 84 298 138C298 186 240 208 170 208S42 186 42 138C42 84 126 44 170 4Z" fill="#e3f1f6" stroke="#a9d3e2" strokeWidth={2} />
              {H.map((h) => <path key={h[0]} d={`M${O[0]} ${O[1]}L${h[0]} ${h[1]}`} stroke="#b7c6cc" strokeWidth={3} opacity={1 - 0.7 * zu} />)}
              <Kugel x={O[0]} y={O[1]} el="O" r={27} />
              {H.map(([x, y]) => <Kugel key={x} x={x} y={y} el="H" r={18} />)}
              {H.map((h, i) => {
                const s = i ? 1 : -1, m = lerp(0.56, 0.36, zu), x = lerp(O[0], h[0], m), y = lerp(O[1], h[1], m);
                // das Paar steht quer zur Bindung
                return [-1, 1].map((k) => <Elektron key={`${i}${k}`} x={x + k * 4 * s} y={y - k * 5.5} r={5} />);
              })}
              <Oz x={74} y={186} g={20} deck={u(9.5, 10.6)}>+I</Oz>
              <Oz x={266} y={186} g={20} deck={u(9.5, 10.6)}>+I</Oz>
              <Oz x={170} y={54} g={20} deck={u(13.5, 14.6)}>−II</Oz>
            </Bild>
            <Zeilen z={[['2 \\cdot (+1) + (-2) = 0', u(17.4, 18.4)]]} />
          </>
        );
      }}
    </Buehne>
  );
}

export function OzRost() {
  const FE: P[] = [[96, 116], [96, 180]], OX: P[] = [[244, 100], [244, 148], [244, 196]];
  // [Fe, Platz am Fe, O, Platz am O]
  const WEG: [number, number, number, number][] = [[0, 0, 0, 0], [0, 1, 0, 1], [0, 2, 1, 0], [1, 0, 1, 1], [1, 1, 2, 0], [1, 2, 2, 1]];
  const PLATZ_O: P[] = [[-17, -7], [-17, 7]];
  return (
    <Buehne
      titel="Eine Kette rostet"
      dauer={25}
      schritte={[
        { ab: 0, text: 'Die Kette ist noch blank. Eisen und Sauerstoff sind Elemente, beide haben die Oxidationszahl $0$.' },
        { ab: 4.5, text: 'Jedes Eisen-Atom gibt $3$ Elektronen ab. Jedes Sauerstoff-Atom nimmt $2$ auf.' },
        { ab: 10.5, text: 'Eisen: Die Oxidationszahl steigt von $0$ auf $+\\text{III}$. Das ist die Oxidation.' },
        { ab: 14.5, text: 'Sauerstoff: Die Oxidationszahl sinkt von $0$ auf $-\\text{II}$. Das ist die Reduktion.' },
        { ab: 18.5, text: '$6$ Elektronen abgegeben, $6$ aufgenommen. Aus $2$ Eisen und $3$ Sauerstoff wird $\\text{Fe}_2\\text{O}_3$, der Hauptteil von Rost.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), zus = u(19, 21.6), rost = u(5, 10);
        const fe = (i: number): P => [lerp(FE[i][0], 142, zus), lerp(FE[i][1], i ? 172 : 124, zus)];
        const ox = (i: number): P => [lerp(OX[i][0], 190, zus), lerp(OX[i][1], 100 + 48 * i, zus)];
        const ozFe = u(11, 12.4), ozO = u(15, 16.4);
        return (
          <>
            <Bild h={222} text="Oben eine Fahrradkette, die braun wird. Darunter geben zwei Eisen-Atome sechs Elektronen an drei Sauerstoff-Atome ab.">
              <Kette x={26} y={26} rost={rost} />
              {[0, 1].map((i) => <Kugel key={i} x={fe(i)[0]} y={fe(i)[1]} el="Fe" r={21} farbe={misch(EL.Fe, ROST, ozFe)} />)}
              {[0, 1, 2].map((i) => <Kugel key={i} x={ox(i)[0]} y={ox(i)[1]} el="O" r={18} />)}
              {WEG.map(([f, p, o, q], k) => {
                const a: P = [fe(f)[0] + 25 - 4 * Math.abs(p - 1), fe(f)[1] + 13 * (p - 1)];
                const b: P = [ox(o)[0] + PLATZ_O[q][0] - 3, ox(o)[1] + PLATZ_O[q][1]];
                return <Flug key={k} a={a} b={b} auf={u(5 + 0.55 * k, 7 + 0.55 * k)} bogen={16} deck={1 - u(18.8, 19.6)} />;
              })}
              {[0, 1].map((i) => <Wechsel key={i} x={fe(i)[0] - 46} y={fe(i)[1] + 6} g={19} a="0" b="+III" auf={ozFe} />)}
              {[0, 1, 2].map((i) => <Wechsel key={i} x={ox(i)[0] + 40} y={ox(i)[1] + 6} g={19} a="0" b="−II" auf={ozO} />)}
            </Bild>
            <Zeilen z={[['4\\,\\text{Fe} + 3\\,\\text{O}_2 \\rightarrow 2\\,\\text{Fe}_2\\text{O}_3', u(22, 23)]]} />
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 2 ---------- */
export function SilberAlu() {
  const AL: P = [62, 176], AG: P[] = [[184, 176], [236, 176], [288, 176]];
  return (
    <Buehne
      titel="Der Löffel wird wieder blank"
      dauer={25}
      schritte={[
        { ab: 0, text: 'Der Löffel ist schwarz von Silbersulfid. Darin stecken $\\text{Ag}^+$-Ionen. Er liegt auf Alufolie in heißem Salzwasser.' },
        { ab: 5, text: 'Aluminium ist unedler als Silber. Ein Aluminium-Atom gibt $3$ Elektronen ab: Oxidation.' },
        { ab: 10, text: 'Jedes $\\text{Ag}^+$ nimmt $1$ Elektron auf und wird zu Silber: Reduktion. Der Löffel glänzt.' },
        { ab: 15.5, text: 'Ohne Abgeben kein Aufnehmen. Beides läuft immer gleichzeitig, das ist eine Redoxreaktion.' },
        { ab: 20, text: '$3$ Elektronen abgegeben, $3$ aufgenommen. Darum gehören zu einem Aluminium drei Silber-Ionen.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), ozAl = u(7.6, 8.8), ozAg = u(12.8, 14);
        return (
          <>
            <Bild h={216} text="Oben liegt ein Löffel auf Alufolie im Wasser und wird blank. Unten gibt ein Aluminium-Atom drei Elektronen an drei Silber-Ionen ab.">
              <path d="M22 14V88q0 10 10 10H308q10 0 10 -10V14" fill="#e3f1f6" stroke={GLAS2} strokeWidth={2.2} strokeLinecap="round" />
              <path d="M30 80l14 -5l16 6l18 -6l20 6l20 -6l20 6l20 -6l20 6l20 -6l20 6l20 -6l20 6l18 -5l24 5v11H30Z" fill="#bcc6cd" stroke="#96a3ab" strokeWidth={1.2} />
              <Loeffel x={82} y={57} glanz={u(11, 15)} />
              <Fo x={62} y={128} g={13} f={LEISE2}>Alufolie</Fo>
              <Fo x={236} y={128} g={13} f={LEISE2}>Löffel</Fo>
              <Kugel x={AL[0]} y={AL[1]} el="Al" r={21} />
              {AG.map(([x, y]) => <Kugel key={x} x={x} y={y} el="Ag" r={19} />)}
              {AG.map(([x, y], i) => {
                const start: P = [AL[0] + 25 - 4 * Math.abs(i - 1), AL[1] + 13 * (i - 1)], mitte: P = [112 + 13 * i, 176], ziel: P = [x, y - 23];
                const auf1 = u(5.6 + 0.4 * i, 7.4 + 0.4 * i), auf2 = u(10.4 + 0.5 * (2 - i), 12.2 + 0.5 * (2 - i));
                return auf2 > 0 ? <Flug key={x} a={mitte} b={ziel} auf={auf2} bogen={14} /> : <Flug key={x} a={start} b={mitte} auf={auf1} bogen={8} />;
              })}
              <Wechsel x={AL[0]} y={213} g={18} a="0" b="+III" auf={ozAl} />
              {AG.map(([x]) => <Wechsel key={x} x={x} y={213} g={18} a="+I" b="0" auf={ozAg} />)}
            </Bild>
            <Zeilen z={[
              ['\\text{Al} \\rightarrow \\text{Al}^{3+} + 3\\,\\text{e}^-', u(8, 9) * (1 - u(10, 10.6))],
              ['\\text{Ag}^+ + \\text{e}^- \\rightarrow \\text{Ag}', u(13, 14) * (1 - u(15.5, 16.1))],
              ['\\text{Al} + 3\\,\\text{Ag}^+ \\rightarrow \\text{Al}^{3+} + 3\\,\\text{Ag}', u(21, 22)],
            ]} />
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 3 ---------- */
const UM_MN: P[] = [[0, -34], [34, 0], [0, 34], [-34, 0]];
export function RedoxTeil() {
  const MN: P = [196, 92];
  return (
    <Buehne
      titel="Wohin verschwindet das Violett?"
      dauer={31}
      schritte={[
        { ab: 0, text: 'Schritt 1: Teilchen aufschreiben. Aus violettem $\\text{MnO}_4^-$ wird fast farbloses $\\text{Mn}^{2+}$.' },
        { ab: 4.5, text: 'Schritt 2: Elektronen. Mangan geht von $+\\text{VII}$ auf $+\\text{II}$, es nimmt also $5$ Elektronen auf.' },
        { ab: 11, text: 'Schritt 3: Ladung. Links steht $-6$, rechts $+2$. Links fehlen $8$ positive Ladungen, also $8\\,\\text{H}^+$.' },
        { ab: 18, text: 'Schritt 4: Sauerstoff. Die $4\\,\\text{O}$ und $8\\,\\text{H}$ ergeben zusammen $4\\,\\text{H}_2\\text{O}$.' },
        { ab: 25, text: 'Probe: Auf beiden Seiten stehen dieselben Atome und die Ladung $+2$. Das violette Teilchen ist weg.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), farb = u(7.6, 10.4), oz = u(8.8, 10.2), weg = u(19, 21.6);
        const wasser: P[] = [[128, 42], [276, 42], [276, 148], [128, 148]];
        return (
          <>
            <Bild h={196} text="Links ein Glas mit violetter Lösung, die farblos wird. Rechts ein Permanganat-Teilchen: Mangan nimmt fünf Elektronen auf, vier Wassermoleküle entstehen.">
              <Glas x={10} y={56} b={72} h={84} farbe={VIOLETT} deck={0.75 * (1 - farb)} />
              <Tablette x={46} y={133} r={12} />
              <Fo x={46} y={160} g={12} f={LEISE2}>Tablette</Fo>
              {UM_MN.map(([dx, dy], i) => {
                const ziel = wasser[i], x = lerp(MN[0] + dx, ziel[0], weg), y = lerp(MN[1] + dy, ziel[1], weg);
                return (
                  <g key={i}>
                    {[-1, 1].map((s) => {
                      const da = u(12.4 + 0.45 * i, 14 + 0.45 * i), seite = i === 0 || i === 3 ? -1 : 1;
                      // H⁺ warten außen, dann gehen sie mit dem O mit
                      const wx = MN[0] + seite * 118, wy = MN[1] + (i < 2 ? -56 : 40) + 12 * s;
                      return <Kugel key={s} x={lerp(wx, x + s * 15, weg)} y={lerp(wy, y + 12, weg)} el="H" r={9} deck={da} />;
                    })}
                    <Kugel x={x} y={y} el="O" r={15} />
                  </g>
                );
              })}
              <Kugel x={MN[0]} y={MN[1]} el="Mn" r={23} farbe={misch('#7d3fa0', '#b98fa6', farb)} />
              {Array.from({ length: 5 }, (_, i) => {
                const auf = u(5.4 + 0.45 * i, 7.2 + 0.45 * i);
                const w = Math.PI * (0.25 + 0.5 * i);
                const ziel: P = i < 4 ? [MN[0] + 27 * Math.cos(w), MN[1] + 27 * Math.sin(w)] : [MN[0], MN[1] + 13];
                return <Flug key={i} a={[150 + 23 * i, 186]} b={ziel} auf={auf} bogen={0} deck={u(4.6, 5.2) * (1 - u(18.2, 19))} />;
              })}
              <Wechsel x={MN[0] + 54} y={MN[1] - 28} g={18} a="+VII" b="+II" auf={oz} deck={u(0.6, 1.4)} />
            </Bild>
            <Zeilen z={[
              ['\\text{MnO}_4^- \\rightarrow \\text{Mn}^{2+}', u(1.2, 2.2) * (1 - u(9.4, 9.8))],
              ['\\text{MnO}_4^- + 5\\,\\text{e}^- \\rightarrow \\text{Mn}^{2+}', u(9.8, 10.6) * (1 - u(15.4, 15.8))],
              ['\\text{MnO}_4^- + 8\\,\\text{H}^+ + 5\\,\\text{e}^- \\rightarrow \\text{Mn}^{2+}', u(15.8, 16.8) * (1 - u(22, 22.4))],
              ['\\text{MnO}_4^- + 8\\,\\text{H}^+ + 5\\,\\text{e}^- \\rightarrow \\text{Mn}^{2+} + 4\\,\\text{H}_2\\text{O}', u(22.4, 23.6)],
            ]} />
            <Zeilen h={28} z={[
              ['\\textcolor{#5f5f5c}{\\text{Ladung links } -6,\\ \\text{rechts } +2}', u(11.2, 12) * (1 - u(15.4, 15.8))],
              ['\\textcolor{#5f5f5c}{\\text{Ladung links } +2,\\ \\text{rechts } +2}', u(25.4, 26.4)],
            ]} />
          </>
        );
      }}
    </Buehne>
  );
}

export function RedoxGesamt() {
  const MN: P = [284, 128], FE: P[] = [[132, 60], [132, 98], [132, 136], [132, 174], [132, 212]];
  return (
    <Buehne
      titel="Fünf Eisen für ein Permanganat"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Ein $\\text{Fe}^{2+}$ aus der Tablette gibt nur $1$ Elektron ab. Das Permanganat braucht aber $5$.' },
        { ab: 5, text: 'Also müssen fünf $\\text{Fe}^{2+}$ mitmachen. Die Teilgleichung vom Eisen wird mal $5$ genommen.' },
        { ab: 9.5, text: 'Jetzt wandern $5$ Elektronen vom Eisen zum Mangan. Der violette Tropfen wird farblos.' },
        { ab: 16, text: 'Abgegeben und aufgenommen sind gleich viele. In der Gesamtgleichung stehen deshalb keine Elektronen mehr.' },
        { ab: 21.5, text: 'Solange noch $\\text{Fe}^{2+}$ da ist, verschwindet auch der nächste violette Tropfen.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), oz = u(13.6, 15), farb = u(13, 15.4);
        const fall = t < 21.5 ? u(9.8, 11.4) : u(22, 23.6), weg = t < 21.5 ? u(11.4, 14.6) : u(23.6, 25.8);
        return (
          <>
            <Bild h={236} text="Links ein Glas mit der gelösten Tablette, in das ein violetter Tropfen fällt. Rechts geben fünf Eisen-Ionen je ein Elektron an Mangan ab.">
              <Glas x={8} y={118} b={74} h={88} />
              <Tablette x={45} y={199} r={12} />
              <Tropfen x={45} y={lerp(70, 156, fall)} farbe={VIOLETT} deck={1 - weg} />
              <circle cx={45} cy={162} r={10 + 22 * weg} fill={VIOLETT} opacity={weg > 0 ? 0.4 * (1 - weg) : 0} />
              {FE.map(([x, y], i) => {
                const da = i === 2 ? 1 : u(5.4 + 0.35 * i, 6.6 + 0.35 * i);
                return (
                  <g key={y} opacity={da}>
                    <Kugel x={x} y={y} el="Fe" r={16} farbe={misch('#6f9a7c', '#c07a2c', oz)} />
                    <Wechsel x={x - 32} y={y + 6} g={15} a="+II" b="+III" auf={oz} />
                  </g>
                );
              })}
              {UM_MN.map(([dx, dy], i) => <Kugel key={i} x={MN[0] + dx * lerp(1, 1.12, farb)} y={MN[1] + dy * lerp(1, 1.12, farb)} el="O" r={14} />)}
              <Kugel x={MN[0]} y={MN[1]} el="Mn" r={22} farbe={misch('#7d3fa0', '#b98fa6', farb)} />
              {FE.map(([x, y], i) => {
                const w = Math.PI * (0.75 + 0.5 * i), ziel: P = i < 4 ? [MN[0] + 26 * Math.cos(w), MN[1] + 26 * Math.sin(w)] : [MN[0], MN[1] + 13];
                return <Flug key={y} a={[x + 20, y]} b={ziel} auf={u(10 + 0.5 * i, 12 + 0.5 * i)} bogen={10} deck={i === 2 ? 1 : u(5.4 + 0.35 * i, 6.6 + 0.35 * i)} />;
              })}
              <Wechsel x={MN[0]} y={66} g={18} a="+VII" b="+II" auf={oz} />
            </Bild>
            <Zeilen z={[
              ['\\text{Fe}^{2+} \\rightarrow \\text{Fe}^{3+} + \\text{e}^-', u(1, 2) * (1 - u(5.8, 6.2))],
              ['5\\,\\text{Fe}^{2+} \\rightarrow 5\\,\\text{Fe}^{3+} + 5\\,\\text{e}^-', u(6.2, 7.2) * (1 - u(16, 16.4))],
              ['\\text{MnO}_4^- + 5\\,\\text{Fe}^{2+} + 8\\,\\text{H}^+', u(16.6, 17.6)],
            ]} />
            <Zeilen z={[
              ['\\text{MnO}_4^- + 8\\,\\text{H}^+ + 5\\,\\text{e}^- \\rightarrow \\text{Mn}^{2+} + 4\\,\\text{H}_2\\text{O}', u(7.6, 8.6) * (1 - u(16, 16.4))],
              ['\\rightarrow \\text{Mn}^{2+} + 5\\,\\text{Fe}^{3+} + 4\\,\\text{H}_2\\text{O}', u(17.4, 18.4)],
            ]} />
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 4 ---------- */
export function Hochofen() {
  const wand = 'M62 34L38 150Q34 176 46 190V224H134V190Q146 176 142 150L118 34Z';
  const C3: P[] = [[216, 78], [258, 78], [300, 78]], FE2: P[] = [[232, 172], [284, 172]];
  return (
    <Buehne
      titel="Im Hochofen: vom Erz zum Eisen"
      dauer={32}
      schritte={[
        { ab: 0, text: 'Oben kommen abwechselnd Eisenerz (rotbraun) und Koks (schwarz) hinein. Koks ist fast reiner Kohlenstoff.' },
        { ab: 5.5, text: 'Unten strömt heiße Luft ein. Der Koks verbrennt, es wird sehr heiß.' },
        { ab: 10.5, text: 'Das $\\text{CO}_2$ reagiert mit weiterem Koks. Es entsteht Kohlenstoffmonooxid $\\text{CO}$, das nach oben steigt.' },
        { ab: 16, text: 'Der Kohlenstoff im $\\text{CO}$ gibt Elektronen an das Eisen im Erz ab. Eisen wird reduziert.' },
        { ab: 25, text: 'Das flüssige Eisen sammelt sich ganz unten. Darüber schwimmt die Schlacke.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), sinkt = u(0.4, 4.8), glut = u(6, 8), co = u(11.6, 13), oz = u(21.4, 22.8), eisen = u(25.4, 28.4), zoom = u(16.3, 17.4);
        return (
          <>
            <Bild h={250} text="Links ein Hochofen mit Schichten aus Erz und Koks, unten Glut und flüssiges Eisen. Rechts wandern Elektronen vom Kohlenstoff zum Eisen.">
              <clipPath id="c2-ofen"><path d={wand} /></clipPath>
              <g clipPath="url(#c2-ofen)">
                <rect x={30} y={30} width={120} height={200} fill="#f6efe6" />
                {Array.from({ length: 9 }, (_, i) => <rect key={i} x={30} y={lerp(-160, 40, sinkt) + i * 17} width={120} height={16} fill={i % 2 ? '#3c4148' : ROST} opacity={0.92} />)}
                <rect x={30} y={150} width={120} height={80} fill="#f08a24" opacity={0.85 * glut} />
                <rect x={30} y={lerp(226, 192, eisen)} width={120} height={40} fill="#b9b2a4" opacity={eisen} />
                <rect x={30} y={lerp(228, 206, eisen)} width={120} height={30} fill="#ffd34d" opacity={eisen} />
                {Array.from({ length: 7 }, (_, i) => {
                  const l = ((t * 0.22 + i / 7) % 1 + 1) % 1;
                  return <g key={i} opacity={co * Math.min(1, 5 * l, 5 * (1 - l))}><circle cx={64 + ((i * 37) % 54)} cy={lerp(170, 44, l)} r={10} fill="#fff" stroke={EL.C} strokeWidth={1.4} /><text x={64 + ((i * 37) % 54)} y={lerp(170, 44, l) + 3.6} fontSize={10} fontWeight={700} textAnchor="middle" fill={EL.C}>CO</text></g>;
                })}
              </g>
              <path d={wand} fill="none" stroke={GLAS2} strokeWidth={3.5} strokeLinejoin="round" />
              <g opacity={glut} fill="none" stroke="#d9503f" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 184H34m-7 -5l7 5l-7 5M172 184H146m7 -5l-7 5l7 5" />
              </g>
              <Fo x={90} y={20} g={13} f={LEISE2} deck={1 - glut}>Erz und Koks</Fo>
              <Fo x={186} y={189} g={13} anker="start" f={LEISE2} deck={glut * (1 - u(15.8, 16.3))}>heiße Luft</Fo>
              <g opacity={zoom * (1 - u(25, 25.8))}>
                <rect x={176} y={26} width={160} height={204} rx={12} fill="#f4f7f8" />
                {C3.map(([x, y]) => <g key={x}><Kugel x={x} y={y} el="C" r={16} /><Wechsel x={x} y={52} g={15} a="+II" b="+IV" auf={oz} /></g>)}
                {FE2.map(([x, y]) => <g key={x}><Kugel x={x} y={y} el="Fe" r={19} farbe={misch(ROST, EL.Fe, oz)} /><Wechsel x={x} y={215} g={16} a="+III" b="0" auf={oz} /></g>)}
                {Array.from({ length: 6 }, (_, k) => {
                  const c = C3[Math.floor(k / 2)], f = FE2[Math.floor(k / 3)];
                  return <Flug key={k} a={[c[0] + (k % 2 ? 7 : -7), c[1] + 20]} b={[f[0] + 13 * ((k % 3) - 1), f[1] - 23 + 3 * Math.abs((k % 3) - 1)]} auf={u(18 + 0.4 * k, 19.8 + 0.4 * k)} bogen={0} />;
                })}
              </g>
              <g opacity={u(28, 29)}>
                <path d="M140 218H176M140 199H176" stroke={LEISE2} strokeWidth={1.4} />
                <Fo x={181} y={204} g={14} anker="start">Schlacke</Fo>
                <Fo x={181} y={223} g={14} anker="start" f="#8f5d08">flüssiges Eisen</Fo>
              </g>
            </Bild>
            <Zeilen z={[
              ['\\text{C} + \\text{O}_2 \\rightarrow \\text{CO}_2', u(7.4, 8.4) * (1 - u(10.5, 11))],
              ['\\text{CO}_2 + \\text{C} \\rightarrow 2\\,\\text{CO}', u(12.6, 13.6) * (1 - u(16, 16.5))],
              ['\\text{Fe}_2\\text{O}_3 + 3\\,\\text{CO} \\rightarrow 2\\,\\text{Fe} + 3\\,\\text{CO}_2', u(22.8, 23.8)],
            ]} />
          </>
        );
      }}
    </Buehne>
  );
}

export function Thermit() {
  const AL: P[] = [[206, 84], [206, 150]], FE: P[] = [[306, 84], [306, 150]], O_VON: P[] = [[306, 40], [306, 117], [306, 194]], O_NACH: P[] = [[206, 40], [206, 117], [206, 194]];
  return (
    <Buehne
      titel="Schienen schweißen mit Aluminium"
      dauer={29}
      schritte={[
        { ab: 0, text: 'Zwischen zwei Schienen ist eine Lücke. Im Tiegel darüber liegen Eisenoxid und Aluminiumpulver.' },
        { ab: 5, text: 'Nach dem Zünden gibt jedes Aluminium-Atom $3$ Elektronen an ein Eisen-Ion ab.' },
        { ab: 11.5, text: 'Der Sauerstoff geht zum Aluminium. Übrig bleibt reines Eisen.' },
        { ab: 17, text: 'Dabei wird es über $2000$ °C heiß. Das Eisen ist flüssig und läuft in die Lücke.' },
        { ab: 23.5, text: 'Es wird fest, die Schiene ist wieder ein Stück. Das Verfahren heißt Aluminothermie.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), oz = u(9.4, 10.8), o = u(12, 14.8), fluss = u(18, 21.5), kalt = u(24, 27), glut = u(5.4, 8) * (1 - u(20, 22));
        return (
          <>
            <Bild h={216} text="Links ein Tiegel über zwei Schienen, flüssiges Eisen füllt die Lücke. Rechts geben zwei Aluminium-Atome sechs Elektronen an zwei Eisen-Ionen ab.">
              <Schiene x1={4} x2={66} y={166} /><Schiene x1={90} x2={152} y={166} />
              <path d={`M44 46H112L98 112H58Z`} fill="#d8cdbc" stroke="#8f8068" strokeWidth={2.4} strokeLinejoin="round" />
              <path d={`M${lerp(50, 60, fluss)} ${lerp(58, 106, fluss)}H${lerp(106, 96, fluss)}L97 108H59Z`} fill={misch('#9a6a50', '#ff9a2e', Math.max(glut, u(5.4, 8)))} />
              {[-1, 0, 1].map((k) => <path key={k} d={`M${78 + 22 * k} ${40 - 5 * Math.sin(5 * t + k)}q-6 -10 0 -18q6 8 0 18Z`} fill="#f7a53c" opacity={glut} />)}
              <rect x={74} y={112} width={8} height={56} fill="#ffb133" opacity={fluss > 0 && fluss < 1 ? 1 : 0} />
              <rect x={66} y={lerp(199, 166, u(18.6, 22))} width={24} height={lerp(0, 33, u(18.6, 22))} fill={misch('#ffb133', '#7a8691', kalt)} />
              <Fo x={78} y={14} g={13} f={LEISE2} deck={1 - u(5, 5.6)}>Tiegel</Fo>
              {O_VON.map((v, i) => <Kugel key={i} x={lerp(v[0], O_NACH[i][0], o)} y={v[1] - 16 * Math.sin(Math.PI * o)} el="O" r={13} />)}
              {AL.map(([x, y]) => <g key={y}><Kugel x={x} y={y} el="Al" r={19} /><Wechsel x={x - 36} y={y + 6} g={15} a="0" b="+III" auf={oz} /></g>)}
              {FE.map(([x, y]) => <g key={y}><Kugel x={x} y={y} el="Fe" r={19} farbe={misch(ROST, EL.Fe, oz)} /><Wechsel x={x - 38} y={y - 14} g={15} a="+III" b="0" auf={oz} /></g>)}
              {AL.flatMap((a, i) => [-1, 0, 1].map((k) => (
                <Flug key={`${i}${k}`} a={[a[0] + 23 - 3 * Math.abs(k), a[1] + 12 * k]} b={[FE[i][0] - 23 + 3 * Math.abs(k), FE[i][1] + 12 * k]} auf={u(6 + 0.4 * (k + 1), 8.2 + 0.4 * (k + 1))} bogen={0} deck={1 - u(11.4, 12)} />
              )))}
            </Bild>
            <Zeilen z={[['\\text{Fe}_2\\text{O}_3 + 2\\,\\text{Al} \\rightarrow 2\\,\\text{Fe} + \\text{Al}_2\\text{O}_3', u(15, 16)]]} />
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 5 ---------- */
export function Manganometrie() {
  const PLATZ: P[] = [[56, 178], [82, 170], [110, 176], [68, 202], [97, 199], [48, 222], [76, 226], [104, 223], [126, 208], [128, 230]];
  return (
    <Buehne
      titel="Eisen zählen mit violetten Tropfen"
      dauer={31}
      schritte={[
        { ab: 0, text: 'Im Kolben ist die gelöste Tablette mit etwas Säure. Wie viel $\\text{Fe}^{2+}$ steckt darin (grün)?' },
        { ab: 5, text: 'Ein Permanganat fällt hinein und nimmt $5$ Elektronen auf. Fünf $\\text{Fe}^{2+}$ werden zu $\\text{Fe}^{3+}$ (gelb). Das Violett verschwindet.' },
        { ab: 12, text: 'Das nächste Permanganat verbraucht die nächsten fünf $\\text{Fe}^{2+}$.' },
        { ab: 18, text: 'Jetzt ist kein $\\text{Fe}^{2+}$ mehr da. Der nächste Tropfen bleibt: Die Lösung wird rosa. Das ist der Endpunkt.' },
        { ab: 24.5, text: 'An der Bürette liest du das Volumen ab. Aus dem Volumen berechnest du die Menge Eisen.' },
      ]}
    >
      {(t) => {
        const u = uhr(t);
        const fall = [u(5.4, 7), u(12.4, 14), u(18.4, 20)], weg = [u(8.2, 10.4), u(15, 17), 0], rosa = u(20, 22.4);
        const stand = lerp(16, 92, (fall[0] + fall[1] + 0.35 * fall[2]) / 2.35);
        return (
          <Bild h={250} text="Bürette mit violetter Lösung über einem Kolben mit zehn Eisen-Ionen. Jeder Tropfen verbraucht fünf davon, der dritte färbt die Lösung rosa.">
            <rect x={78} y={6} width={20} height={104} rx={4} fill="#f6f7f7" stroke="#9aa3a6" strokeWidth={2} />
            <rect x={80} y={stand} width={16} height={108 - stand} fill={VIOLETT} />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M78 ${16 + 19 * i}h8`} stroke={GLAS2} strokeWidth={1.4} />)}
            <path d="M84 110l2 12h4l2 -12Z" fill={GLAS2} />
            <path d="M75 128V152L28 226Q22 242 38 242H138Q154 242 148 226L101 152V128" fill="#e3f1f6" />
            <path d="M58 180L28 226Q22 242 38 242H138Q154 242 148 226L118 180Z" fill="#e98fc0" opacity={0.75 * rosa} />
            <path d="M75 128V152L28 226Q22 242 38 242H138Q154 242 148 226L101 152V128" fill="none" stroke={GLAS2} strokeWidth={2.2} strokeLinejoin="round" />
            {PLATZ.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill={misch('#5e9e6b', '#dca03a', i < 5 ? u(9, 10.4) : u(15.6, 17))} />)}
            {[0, 1].map((k) => fall[k] > 0 && weg[k] < 1 && <Tropfen key={k} x={88} y={lerp(128, k ? 208 : 187, fall[k])} farbe={VIOLETT} deck={1 - weg[k]} />)}
            {fall[2] > 0 && rosa < 1 && <Tropfen x={88} y={lerp(128, 187, fall[2])} farbe={VIOLETT} deck={1 - rosa} />}
            {PLATZ.map(([x, y], i) => {
              const k = i < 5 ? 0 : 1, a = k ? 14 : 7;
              return <Flug key={i} a={[x, y]} b={[88, k ? 210 : 189]} auf={u(a + 0.2, a + 1.8)} bogen={0} deck={u(a, a + 0.3) * (1 - u(a + 1.7, a + 2.2))} />;
            })}
            {/* rechts: fester Platz für die Zählung */}
            <g transform="translate(172 0)">
              <circle cx={12} cy={42} r={8} fill="#5e9e6b" /><Fo x={27} y={47} g={15} anker="start">Fe^2+</Fo>
              <circle cx={12} cy={72} r={8} fill="#dca03a" /><Fo x={27} y={77} g={15} anker="start">Fe^3+</Fo>
              <Tropfen x={12} y={104} farbe={VIOLETT} /><Fo x={27} y={109} g={15} anker="start">MnO_4^−</Fo>
              <Fo x={150} y={47} g={17} anker="end">{String(10 - 5 * (t > 10 ? 1 : 0) - 5 * (t > 16.6 ? 1 : 0))}</Fo>
              <Fo x={150} y={77} g={17} anker="end">{String(5 * (t > 10 ? 1 : 0) + 5 * (t > 16.6 ? 1 : 0))}</Fo>
              <Fo x={150} y={109} g={12} anker="end" f={LEISE2}>{t > 16.6 ? '2 verbraucht' : t > 10 ? '1 verbraucht' : '0 verbraucht'}</Fo>
              <Fo x={4} y={170} g={15} anker="start" f="#a8417b" deck={u(21.4, 22.6)}>Endpunkt: bleibt rosa</Fo>
              <Fo x={4} y={202} g={14} anker="start" deck={u(25, 26)}>1 MnO_4^− : 5 Fe^2+</Fo>
            </g>
            <path d={`M104 ${stand}H164`} stroke="#8f5d08" strokeWidth={2} strokeDasharray="4 3" opacity={u(25, 26)} />
          </Bild>
        );
      }}
    </Buehne>
  );
}

export function Peroxid() {
  const Y = { oben: 42, mitte: 112, unten: 182 };
  return (
    <Buehne
      titel="Ein Stoff, zwei Rollen"
      dauer={29}
      schritte={[
        { ab: 0, text: 'In Wasserstoffperoxid $\\text{H}_2\\text{O}_2$ hat Sauerstoff die Oxidationszahl $-\\text{I}$. Sie liegt zwischen $0$ und $-\\text{II}$.' },
        { ab: 5, text: 'Haare bleichen: Der dunkle Farbstoff im Haar gibt Elektronen an $\\text{H}_2\\text{O}_2$ ab. Es entsteht Wasser.' },
        { ab: 11.5, text: 'Hier nimmt $\\text{H}_2\\text{O}_2$ Elektronen auf. Es ist das Oxidationsmittel.' },
        { ab: 15, text: 'Mit Permanganat ist es umgekehrt: $\\text{H}_2\\text{O}_2$ gibt $2$ Elektronen ab, das Violett verschwindet. Es sprudelt Sauerstoff.' },
        { ab: 22, text: 'Hier ist $\\text{H}_2\\text{O}_2$ das Reduktionsmittel. Ein Stoff, der beides kann, heißt Redoxampholyt.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), hell = u(7.6, 10.6), entf = u(18, 21);
        const y = bahn(t, [[8, Y.mitte], [10, Y.unten], [14.9, Y.unten], [15.8, Y.mitte], [18.4, Y.mitte], [20.4, Y.oben]]);
        const rechts = u(15, 16);
        return (
          <>
            <Bild h={226} text="In der Mitte eine Leiter der Oxidationszahlen von Sauerstoff: 0, −I, −II. Links eine Haarsträhne, die hell wird. Rechts ein Glas mit Permanganat, das farblos wird und sprudelt.">
              {/* Haarsträhne */}
              {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${26 + 7 * i} 40C${12 + 8 * i} 90 ${46 + 6 * i} 130 ${22 + 8 * i} 188`} fill="none" stroke={misch(i % 2 ? '#4a2f20' : '#5d3b28', i % 2 ? '#e6c46a' : '#f0d68c', hell)} strokeWidth={7} strokeLinecap="round" />)}
              <rect x={20} y={32} width={48} height={12} rx={5} fill="#c2536b" />
              <Fo x={44} y={216} g={13} f={LEISE2}>Haar</Fo>
              {/* Leiter */}
              {([['0', 'O_2', Y.oben], ['−I', 'H_2O_2', Y.mitte], ['−II', 'H_2O', Y.unten]] as const).map(([oz, f, h]) => (
                <g key={oz}>
                  <path d={`M136 ${h}H204`} stroke="#c9d3d7" strokeWidth={3} strokeLinecap="round" />
                  <Oz x={118} y={h + 6} g={17}>{oz}</Oz>
                  <Fo x={170} y={h + 34} g={14} f={LEISE2}>{f}</Fo>
                </g>
              ))}
              <Kugel x={156} y={y} el="O" r={13} /><Kugel x={184} y={y} el="O" r={13} />
              {/* zwei Elektronen vom Haar zum Sauerstoff */}
              {[0, 1].map((k) => <Flug key={k} a={[72, 104 + 14 * k]} b={[156 + 28 * k, Y.mitte - 16]} auf={u(6 + 0.5 * k, 8 + 0.5 * k)} bogen={22} deck={u(5.2, 5.8) * (1 - u(8.6, 9.4))} />)}
              {/* Permanganat */}
              <g opacity={lerp(0.35, 1, rechts)}>
                <Glas x={248} y={78} b={76} h={96} farbe={VIOLETT} deck={0.75 * (1 - entf)} />
                <Fo x={286} y={198} g={13} f={LEISE2}>Permanganat</Fo>
              </g>
              {Array.from({ length: 6 }, (_, i) => {
                const l = (t * 0.5 + i / 6) % 1;
                return <circle key={i} cx={262 + ((i * 23) % 50)} cy={lerp(166, 108, l)} r={3.5} fill="#fff" stroke="#8fb6c4" strokeWidth={1.2} opacity={u(19, 20.4) * Math.min(1, 5 * (1 - l))} />;
              })}
              {[0, 1].map((k) => <Flug key={k} a={[156 + 28 * k, Y.mitte - 16]} b={[278 + 16 * k, 130]} auf={u(16.8 + 0.5 * k, 18.8 + 0.5 * k)} bogen={24} deck={u(16.1, 16.7) * (1 - u(19.4, 20.2))} />)}
            </Bild>
            <Zeilen z={[
              ['\\text{H}_2\\text{O}_2 + 2\\,\\text{H}^+ + 2\\,\\text{e}^- \\rightarrow 2\\,\\text{H}_2\\text{O}', u(10, 11) * (1 - u(15, 15.5))],
              ['\\text{H}_2\\text{O}_2 \\rightarrow \\text{O}_2 + 2\\,\\text{H}^+ + 2\\,\\text{e}^-', u(20, 21)],
            ]} />
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 6 ---------- */
export function WeinEssig() {
  const X = 214, Y = 84;
  return (
    <Buehne
      titel="Wie aus Wein Essig wird"
      dauer={29}
      schritte={[
        { ab: 0, text: 'Im Wein steckt Ethanol. Das markierte Kohlenstoff-Atom hat die Oxidationszahl $-\\text{I}$.' },
        { ab: 4.5, text: 'Bakterien und Luft: Das Kohlenstoff-Atom gibt $2$ Elektronen ab. Es entsteht Ethanal, ein Aldehyd.' },
        { ab: 11.5, text: 'Noch einmal gehen $2$ Elektronen weg. Es entsteht Ethansäure. Das ist die Säure im Essig.' },
        { ab: 18.5, text: 'Zusammen sind es $4$ Elektronen. Ein Sauerstoff-Molekül nimmt genau $4$ auf und steckt am Ende in Wasser und Säure.' },
        { ab: 24, text: 'Ist die Flasche zu, fehlt der Sauerstoff. Dann nimmt niemand die Elektronen auf, der Wein bleibt Wein.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), a = u(7.8, 9.8), b = u(14.8, 16.8);
        const O2: P[] = [[290, 176], [318, 176]];
        const vorne = (x: number, von: number, bis: number) => (x <= von ? 1 : x >= bis ? 0 : 1 - (x - von) / (bis - von));
        return (
          <>
            <Bild h={212} text="Links ein offenes Weinglas. Rechts wird aus Ethanol zuerst Ethanal, dann Ethansäure. Vier Elektronen gehen zum Sauerstoff.">
              <Weinglas x={62} y={62} />
              {/* Bakterien im Glas */}
              <g opacity={u(4.8, 6) * (1 - u(24, 25))} fill="#f3dfae">
                {[[48, 106, 20], [68, 100, -30], [60, 118, 60], [78, 112, 10]].map(([x, y, w]) => <rect key={x} x={x - 5} y={y - 2.4 + 1.2 * Math.sin(2 * t + x)} width={10} height={4.8} rx={2.4} transform={`rotate(${w} ${x} ${y})`} />)}
              </g>
              {/* Luft über dem Glas, am Ende der Deckel */}
              {[[44, 24], [84, 36], [64, 12]].map(([x, y], i) => <g key={x} opacity={u(4.6, 5.6) * (1 - u(24.4, 25.6))}><circle cx={x - 5} cy={y + 3 * Math.sin(1.6 * t + i)} r={6} fill={EL.O} /><circle cx={x + 5} cy={y + 3 * Math.sin(1.6 * t + i)} r={6} fill={EL.O} /></g>)}
              <rect x={30} y={lerp(20, 54, u(24.6, 26.4))} width={64} height={9} rx={3} fill="#b58a5a" opacity={u(24.4, 25)} />
              <Fo x={62} y={200} g={13} f={LEISE2}>Wein</Fo>

              <UmC x={X} y={Y} bind={[[0, -1, 'OH'], [1, 0, 'H'], [0, 1, 'H']]} deck={vorne(a, 0, 0.5)} />
              <UmC x={X} y={Y} bind={[[0, -1, 'O', true], [1, 0, 'H']]} deck={Math.max(0, 2 * a - 1) * vorne(b, 0, 0.5)} />
              <UmC x={X} y={Y} bind={[[0, -1, 'O', true], [1, 0, 'OH']]} deck={Math.max(0, 2 * b - 1)} />
              <Oz x={X + 34} y={Y - 16} g={18} deck={vorne(a, 0, 0.5)}>−I</Oz>
              <Oz x={X + 34} y={Y - 16} g={18} deck={Math.max(0, 2 * a - 1) * vorne(b, 0, 0.5)}>+I</Oz>
              <Oz x={X + 34} y={Y - 16} g={18} deck={Math.max(0, 2 * b - 1)}>+III</Oz>
              <Fo x={182} y={182} g={15} deck={vorne(a, 0, 0.5)}>Ethanol</Fo>
              <Fo x={182} y={182} g={15} deck={Math.max(0, 2 * a - 1) * vorne(b, 0, 0.5)}>Ethanal</Fo>
              <Fo x={182} y={182} g={15} deck={Math.max(0, 2 * b - 1)}>Ethansäure</Fo>
              <g opacity={u(4.8, 5.8)}>
                {O2.map(([x, y]) => <Kugel key={x} x={x} y={y} el="O" r={14} />)}
                <Fo x={304} y={208} g={12} f={LEISE2}>Sauerstoff</Fo>
              </g>
              {[0, 1, 2, 3].map((k) => {
                const s = k < 2 ? 5.8 : 12.6, ziel: P = [O2[k < 2 ? 0 : 1][0] + (k % 2 ? 6 : -6), 157];
                return <Flug key={k} a={[X + (k % 2 ? 9 : -3), Y + 11]} b={ziel} auf={u(s + 0.4 * (k % 2), s + 2 + 0.4 * (k % 2))} bogen={-6} deck={u(s - 0.7, s)} />;
              })}
            </Bild>
            <Zeilen z={[['\\text{C}_2\\text{H}_5\\text{OH} + \\text{O}_2 \\rightarrow \\text{CH}_3\\text{COOH} + \\text{H}_2\\text{O}', u(20, 21)]]} />
          </>
        );
      }}
    </Buehne>
  );
}

export function Silberspiegel() {
  const AG: P[] = [[186, 178], [250, 178]], X = 210, Y = 66;
  return (
    <Buehne
      titel="Ein Spiegel im Reagenzglas"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Im Reagenzglas sind Silber-Ionen und ein Aldehyd. Es steht in heißem Wasser.' },
        { ab: 4.5, text: 'Das Kohlenstoff-Atom im Aldehyd gibt $2$ Elektronen ab. Aus $+\\text{I}$ wird $+\\text{III}$, es entsteht eine Carbonsäure.' },
        { ab: 11, text: 'Zwei $\\text{Ag}^+$ nehmen je $1$ Elektron auf. Das Silber setzt sich als Spiegel am Glas ab.' },
        { ab: 17, text: 'Gegenprobe mit einem Keton: Am Kohlenstoff-Atom mit dem Doppelbindungs-$\\text{O}$ sitzt kein $\\text{H}$.' },
        { ab: 21.5, text: 'Das Keton gibt keine Elektronen ab. Das Glas bleibt klar.' },
      ]}
    >
      {(t) => {
        const u = uhr(t), keton = u(17, 18.4), ox = u(8.2, 9.8), ag = u(13.4, 14.8) * (1 - keton), spiegel = u(12.6, 16) * (1 - keton);
        const alt = 1 - keton;
        return (
          <>
            <Bild h={222} text="Links ein Reagenzglas im Wasserbad, das innen verspiegelt wird. Rechts gibt ein Aldehyd zwei Elektronen an zwei Silber-Ionen ab.">
              <defs><linearGradient id="c2-spiegel"><stop offset="0" stopColor="#8b98a2" /><stop offset=".35" stopColor="#f4f7f9" /><stop offset=".6" stopColor="#a3b0b9" /><stop offset="1" stopColor="#74828d" /></linearGradient></defs>
              <path d="M14 104V204q0 8 8 8H106q8 0 8 -8V104" fill="#f7e3da" stroke={GLAS2} strokeWidth={2.2} strokeLinecap="round" />
              <path d="M47 86H81V172A17 17 0 0 1 47 172Z" fill="#e3f1f6" />
              <path d="M47 86H81V172A17 17 0 0 1 47 172Z" fill="url(#c2-spiegel)" opacity={spiegel} />
              <path d="M45 24V172A19 19 0 0 0 83 172V24M40 24H88" fill="none" stroke={GLAS2} strokeWidth={2.2} strokeLinecap="round" />
              {[26, 98].map((x) => <path key={x} d={`M${x} ${98 - 3 * Math.sin(2 * t)}q-5 -7 0 -13t0 -13`} fill="none" stroke="#e0a08a" strokeWidth={2} strokeLinecap="round" />)}
              <UmC x={X} y={Y} rest="R" bind={[[0, -1, 'O', true], [1, 0, 'H']]} deck={alt * Math.max(0, 1 - 2 * ox)} />
              <UmC x={X} y={Y} rest="R" bind={[[0, -1, 'O', true], [1, 0, 'OH']]} deck={alt * Math.max(0, 2 * ox - 1)} />
              <UmC x={X} y={Y} rest="R" bind={[[0, -1, 'O', true], [1, 0, 'R']]} deck={keton} />
              <Wechsel x={X + 34} y={Y - 16} a="+I" b="+III" auf={ox} deck={alt} g={18} />
              <Oz x={X + 34} y={Y - 16} g={18} deck={keton}>+II</Oz>
              <Fo x={X} y={Y + 44} g={14} f={LEISE2} deck={alt * Math.max(0, 1 - 2 * ox)}>Aldehyd</Fo>
              <Fo x={X} y={Y + 44} g={14} f={LEISE2} deck={alt * Math.max(0, 2 * ox - 1)}>Carbonsäure</Fo>
              <Fo x={X} y={Y + 44} g={14} f={LEISE2} deck={keton}>Keton</Fo>
              {AG.map(([x, y], i) => (
                <g key={x}>
                  <Kugel x={x} y={y} el="Ag" r={19} />
                  <Wechsel x={x} y={y + 38} g={16} a="+I" b="0" auf={ag} />
                  {t < 18.4 && (u(11.4, 11.41) > 0
                    ? <Flug a={[200 + 36 * i, 134]} b={[x, y - 23]} auf={u(11.4 + 0.4 * i, 13.2 + 0.4 * i)} bogen={0} deck={alt} />
                    : <Flug a={[X + (i ? 8 : -8), Y + 11]} b={[200 + 36 * i, 134]} auf={u(5.8 + 0.4 * i, 7.8 + 0.4 * i)} bogen={0} deck={u(5, 5.6)} />)}
                </g>
              ))}
            </Bild>
            <Zeilen z={[
              ['\\text{R–CHO} + 2\\,\\text{OH}^- \\rightarrow \\text{R–COOH} + \\text{H}_2\\text{O} + 2\\,\\text{e}^-', u(9.4, 10.2) * (1 - u(11, 11.5))],
              ['2\\,\\text{Ag}^+ + 2\\,\\text{e}^- \\rightarrow 2\\,\\text{Ag}', u(14.4, 15.4) * (1 - u(17, 17.5))],
            ]} />
          </>
        );
      }}
    </Buehne>
  );
}
