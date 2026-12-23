// Taschenrechner: wertet einen Ausdruck ohne eval aus. Winkel in Grad. Prüfung: scripts/pruefe-pfade.mjs
const FN: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  lg: Math.log10,
  ln: Math.log,
  sin: (x) => Math.sin((x * Math.PI) / 180),
  cos: (x) => Math.cos((x * Math.PI) / 180),
  tan: (x) => Math.tan((x * Math.PI) / 180),
};

/** Ergebnis oder null, wenn der Ausdruck (noch) keinen Sinn ergibt */
export function rechne(text: string): number | null {
  const s = text.replace(/,/g, '.').replace(/[·×]/g, '*').replace(/[:÷]/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\s/g, '');
  const teile = s.match(/\d+(?:\.\d+)?|sqrt|lg|ln|sin|cos|tan|pi|e|[-+*/^()]/g) ?? [];
  if (!s || teile.join('') !== s) return null;
  let i = 0;
  const summe = (): number => {
    let x = produkt();
    while (teile[i] === '+' || teile[i] === '-') x = teile[i++] === '+' ? x + produkt() : x - produkt();
    return x;
  };
  const produkt = (): number => {
    let x = vorzeichen();
    for (;;) {
      if (teile[i] === '*') { i++; x *= vorzeichen(); }
      else if (teile[i] === '/') { i++; x /= vorzeichen(); }
      else if (teile[i] !== undefined && !/^[-+^)]$/.test(teile[i])) x *= potenz(); // 2(3+4), 2π
      else return x;
    }
  };
  const vorzeichen = (): number => {
    if (teile[i] === '-') { i++; return -vorzeichen(); }
    if (teile[i] === '+') { i++; return vorzeichen(); }
    return potenz();
  };
  const potenz = (): number => {
    const x = wert();
    if (teile[i] !== '^') return x;
    i++;
    return x ** vorzeichen(); // rechts zuerst, -2^2 = -4
  };
  const wert = (): number => {
    const w = teile[i++];
    if (w === '(') {
      const x = summe();
      if (teile[i++] !== ')') throw 0;
      return x;
    }
    if (w === 'pi') return Math.PI;
    if (w === 'e') return Math.E;
    if (w in FN) return FN[w](wert());
    if (w === undefined || !/^\d/.test(w)) throw 0;
    return Number(w);
  };
  try {
    const x = summe();
    return i === teile.length && Number.isFinite(x) ? x : null;
  } catch {
    return null;
  }
}
