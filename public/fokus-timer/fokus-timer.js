/* Angepasst für LearnSum: Einstellungen im hellen Seitenstil (weiße Karte, Petrol).
   <fokus-timer> – Fokus-Timer mit gemalten Wegen, auf denen Sumi mitläuft.
   Eigenständiges Web Component ohne Abhängigkeiten. Einbau, Attribute und Ereignisse: UEBERGABE.md */

export const VORGABEN = [[25, 5, 4], [50, 10, 3], [90, 20, 2]];
const GRENZEN = { einzel: [1, 99], fokus: [1, 99], pause: [1, 30], runden: [1, 8] };
const STANDARD = { modus: 'pomodoro', einzel: 25, fokus: 50, pause: 10, runden: 3, szene: 'gipfel' };
const TIPPS = ['Steh kurz auf und streck dich.', 'Trink ein Glas Wasser.', 'Schau aus dem Fenster in die Ferne.', 'Atme ein paar Mal tief durch.'];
const W = 1600, H = 900;

/* ---------- Zeitlogik (rein, testbar) ---------- */
export function plan(w) {
  if (w.modus === 'einzel') return [['fokus', w.einzel * 60]];
  const p = [];
  for (let i = 0; i < w.runden; i++) p.push(['fokus', w.fokus * 60], ['pause', w.pause * 60]);
  return p.slice(0, -1);
}
/** Vergangene Sekunden -> Phasenindex, Restzeit, Wegfortschritt 0..1. In Pausen steht Sumi still. */
export function stand(phasen, t) {
  const ziel = phasen.reduce((s, [a, d]) => s + (a === 'fokus' ? d : 0), 0);
  let weg = 0; t = Math.max(0, t);
  for (let i = 0; i < phasen.length; i++) {
    const [art, d] = phasen[i];
    if (t < d) return { i, rest: d - t, f: (weg + (art === 'fokus' ? t : 0)) / ziel };
    t -= d; if (art === 'fokus') weg += d;
  }
  return { i: phasen.length, rest: 0, f: 1 };
}
export function uhr(s) {
  s = Math.ceil(s - 1e-6);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

/* ---------- Weg: geglättete Kurve durch die Wegpunkte ---------- */
function kurve(punkte) {
  const q = punkte.map(([x, y]) => [x * W, y * H]), xy = [q[0]], s = [0], marken = [0];
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)];
    for (let k = 1; k <= 8; k++) {
      const u = k / 8, p = [0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3));
      const v = xy[xy.length - 1];
      s.push(s[s.length - 1] + Math.hypot(p[0] - v[0], p[1] - v[1])); xy.push(p);
    }
    marken.push(s[s.length - 1]);
  }
  const L = s[s.length - 1];
  return {
    anteil: i => marken[i] / L,
    d: 'M' + xy.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L'),
    bei(f) {
      const z = Math.min(1, Math.max(0, f)) * L;
      let i = s.findIndex(v => v >= z); if (i < 1) i = 1;
      const u = (z - s[i - 1]) / (s[i] - s[i - 1] || 1), a = xy[i - 1], b = xy[i];
      return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, links: b[0] < a[0] };
    },
  };
}

const I = {
  start: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>', halt: '<path d="M8 6v12M16 6v12"/>',
  neu: '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4"/>', weiter: '<path d="M6 6l8 6-8 6zM18 6v12"/>',
  optionen: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* Neutraler PLATZHALTER, bis das Attribut "sumi" auf das echte Sumi-Bild zeigt. */
const PLATZHALTER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="42" r="32" fill="#F6CF7A" stroke="#fff" stroke-width="4"/><circle cx="30" cy="38" r="4" fill="#1b2348"/><circle cx="50" cy="38" r="4" fill="#1b2348"/><path d="M29 50q11 10 22 0" fill="none" stroke="#1b2348" stroke-width="4" stroke-linecap="round"/></svg>');

const CSS = `
:host{--gold:#F6CF7A;--eis:#BFE3F2;--nacht:12,18,40;display:block;container-type:inline-size;color:#fff;font-family:inherit,system-ui,sans-serif}
*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}
.rahmen{display:grid;gap:14px}.seite{display:grid;gap:14px;min-width:0;align-content:start}
.buehne{container-type:inline-size;width:100%;max-width:calc(var(--ft-hoehe,100vh) * 16 / 9);justify-self:center;position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:20px;background:#0c1228;box-shadow:0 0 0 1px rgba(255,255,255,.16),0 14px 40px rgba(12,18,40,.28);isolation:isolate}
.karte{position:absolute;inset:0;transition:opacity .35s}canvas{transition:opacity .35s}
.lade{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.07) 50%,transparent 70%) 0 0/200% 100%,linear-gradient(160deg,#1a2442,#0f1630)}
.laedt .lade{opacity:1;animation:schimmer 1.3s linear infinite}.laedt .karte,.laedt canvas{opacity:0}
@keyframes schimmer{to{background-position:-200% 0,0 0}}
.karte>img,.karte>svg,canvas{position:absolute;inset:0;width:100%;height:100%}
.ziel{transition:opacity 1s linear}.vorne{pointer-events:none}
.spur{fill:none;stroke:var(--gold);stroke-linecap:butt;stroke-linejoin:round}
.punkt{stroke:rgba(var(--nacht),.8);stroke-width:3;fill:#fff}.punkt.da{fill:var(--gold)}
.schild{position:absolute;padding:.3em .8em;border-radius:99px;background:rgba(var(--nacht),.86);border:1px solid rgba(255,255,255,.24);font-size:clamp(11px,1.25cqw,17px);font-weight:600;white-space:nowrap}
.schild.r{transform:translate(1.1em,-50%)}.schild.l{transform:translate(calc(-100% - 1.1em),-50%)}.schild.o{transform:translate(-50%,calc(-100% - .9em))}.schild.naechstes{color:var(--gold)}
/* Sumi wird mit der Bildtiefe kleiner: oben im Bild = weit weg (--tiefe aus der Wegposition) */
.sumi{position:absolute;width:clamp(34px,6cqw,80px);aspect-ratio:1;transform-origin:50% 84%;transform:translate(-50%,-84%) scale(var(--tiefe,1));transition:transform .6s ease-out}
.sumi::before{content:"";position:absolute;inset:-18%;border-radius:50%;background:radial-gradient(rgba(255,205,110,.6),rgba(255,170,60,0) 68%)}
.sumi img{position:relative;width:100%;height:100%;object-fit:contain;display:block}
/* nicht spiegeln: sonst steht das Σ verkehrt herum */
.laeuft .sumi img{transform-origin:50% 84%;animation:gehen .55s cubic-bezier(.45,0,.55,1) infinite alternate}
@keyframes gehen{from{translate:0 0;scale:1 1}to{translate:0 -5%;scale:.98 1.02}}
.zeit{position:absolute;left:2.2%;top:3.4%;width:26%;min-width:176px;padding:1.1cqw 1.5cqw .9cqw;border-radius:clamp(12px,1.6cqw,22px);background:rgba(var(--nacht),.64);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(10px)}
.titel{color:var(--gold);font-weight:600;font-size:clamp(12px,1.35cqw,19px)}
.uhr{font-size:clamp(34px,6cqw,90px);line-height:1.08;font-weight:350;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.leiste{position:relative;display:flex;gap:.4cqw;height:clamp(5px,.6cqw,9px);margin:clamp(18px,2.8cqw,40px) 0 .5cqw}
.leiste i{height:100%;border-radius:9px;background:rgba(255,255,255,.3);overflow:hidden}
.leiste i b{display:block;height:100%;border-radius:9px;background:var(--gold)}.leiste i.pause b{background:var(--eis)}
.leiste img{position:absolute;bottom:20%;width:clamp(40px,5.4cqw,76px);aspect-ratio:1;object-fit:contain;translate:-50% 16%}
.ort{font-size:clamp(11px,1.1cqw,16px);font-weight:500}.ort b{margin-right:.9em}
.pausebild{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;background:rgba(10,18,42,.78);opacity:0;visibility:hidden;transition:opacity .8s,visibility .8s}
.pausebild::before{content:"";position:absolute;left:50%;top:50%;width:46%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(rgba(150,210,235,.36),rgba(150,210,235,0) 70%);animation:atem 9s ease-in-out infinite}
@keyframes atem{50%{scale:1.18}}
.pausebild>*{position:relative}.pausebild .titel{color:var(--eis);display:flex;gap:.4em;align-items:center}.pausebild img{width:clamp(54px,11cqw,150px);aspect-ratio:1;object-fit:contain}
.pausebild p{margin:.2em 0 0;font-weight:600;font-size:clamp(14px,1.9cqw,26px)}.pausebild small{font-size:clamp(12px,1.4cqw,19px);opacity:.85}
.in-pause .pausebild{opacity:1;visibility:visible}.in-pause .zeit,.in-pause .schild,.in-pause .sumi{opacity:0}
svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.knoepfe{position:absolute;right:2.2%;bottom:3.6%;display:flex;gap:8px;transition:opacity .3s}
/* Ruhige Ansicht: im Lauf ausgeblendet, aber per Tastatur erreichbar (kein visibility/display, damit Fokus und Platz bleiben) */
.knoepfe.ruhig{opacity:0;pointer-events:none}
.glas{width:44px;height:44px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.42);background:linear-gradient(rgba(255,255,255,.3),rgba(255,255,255,.08)),rgba(var(--nacht),.5);backdrop-filter:blur(8px);box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.glas:hover{background:linear-gradient(rgba(255,255,255,.42),rgba(255,255,255,.18)),rgba(var(--nacht),.5)}
.glas svg{width:20px;height:20px;pointer-events:none}.glas.go{background:var(--gold);color:#1c2238;border-color:#ffe6b0}.glas.go:hover{background:#ffe0a0}
:focus-visible{outline:3px solid var(--gold);outline-offset:2px}.optionen :focus-visible{outline-color:#2f6f84}[hidden]{display:none!important}
.optionen{padding:20px;border-radius:20px;background:#fff;border:1px solid var(--ls-line,#deddd8);color:var(--ls-ink,#161719);display:grid;gap:16px}
.optionen h3{margin:0;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ls-muted,#6b6d72)}
.schalter{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:3px;border-radius:13px;background:#f1f0ec;max-width:360px}
.schalter::before{content:"";position:absolute;inset:3px 50% 3px 3px;border-radius:10px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12);transition:translate .2s}
.schalter[data-modus=pomodoro]::before{translate:100% 0}
.schalter button{position:relative;min-height:44px;border:0;background:none;font-weight:600;color:var(--ls-muted,#6b6d72)}.schalter [aria-checked=true]{color:var(--ls-ink,#161719)}
.chips{display:flex;gap:8px;flex-wrap:wrap}.chips button{min-height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--ls-line,#deddd8);background:#fff;font-weight:600;color:var(--ls-ink,#161719)}
.chips [aria-pressed=true]{border-color:#2f6f84;background:#2f6f84;color:#fff}.wege [aria-pressed=true]{border-color:#2f6f84;color:#2f6f84;box-shadow:0 0 0 1px #2f6f84}
.regler{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px 24px}
.regler label{display:grid;grid-template-columns:1fr auto;align-items:center;font-size:14px;gap:4px 8px}
.zahl{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--ls-muted,#6b6d72)}.zahl i{font-style:normal}
.zahl input{width:58px;height:34px;padding:0 8px;border-radius:10px;border:1px solid var(--ls-line,#deddd8);background:#fff;color:var(--ls-ink,#161719);font:inherit;font-weight:600;font-size:15px;text-align:right;font-variant-numeric:tabular-nums}
.zahl input:focus{outline:none;border-color:#2f6f84;box-shadow:0 0 0 3px rgba(47,111,132,.18)}.regler input[type=range]{grid-column:1/-1;width:100%;height:28px;accent-color:#2f6f84}
.wege{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px}
.wege button{padding:0;border-radius:13px;overflow:hidden;border:1px solid var(--ls-line,#deddd8);background:#fff;font-size:14px;font-weight:600;color:var(--ls-ink,#161719)}
.wege img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#ecebe7}.wege span{display:block;padding:7px}
fieldset{border:0;margin:0;padding:0;display:grid;gap:14px;min-width:0}fieldset:disabled{opacity:.5}.hinweis{margin:0;font-size:14px;color:var(--ls-muted,#6b6d72)}
.auswahl{padding:20px;border-radius:20px;background:#fff;border:1px solid var(--ls-line,#deddd8);color:var(--ls-ink,#161719);display:grid;gap:16px}
.auswahl .schritt{margin:0;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ls-muted,#6b6d72)}
.auswahl h2{margin:-8px 0 0;font-size:22px;font-weight:600;line-height:1.25}.auswahl h2:focus{outline:none}.auswahl :focus-visible{outline-color:#2f6f84}
.auswahl .schalter,.auswahl fieldset>h3{display:none}
.wahl{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.wahl button{min-height:118px;padding:18px;border-radius:16px;border:1px solid var(--ls-line,#deddd8);background:#fff;text-align:left;display:grid;align-content:center;gap:4px;color:var(--ls-ink,#161719)}
.wahl button:hover{border-color:#2f6f84}.wahl b{font-size:18px}.wahl span{font-size:14px;color:var(--ls-muted,#6b6d72)}
.wahl [aria-pressed=true]{border-color:#2f6f84;box-shadow:0 0 0 1px #2f6f84;background:#f3f8f9}
.nav{display:flex;gap:8px;flex-wrap:wrap}.nav button{min-height:44px;padding:0 20px;border-radius:12px;border:1px solid var(--ls-line,#deddd8);background:#fff;font-weight:600;color:var(--ls-ink,#161719)}
.nav .primaer{margin-left:auto;background:#2f6f84;border-color:#2f6f84;color:#fff;display:inline-flex;align-items:center;gap:8px}.nav .primaer svg{width:16px;height:16px}
.vorlesen{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
/* Neben der Szene: Auswahl und Einstellungen rechts, damit nichts gescrollt werden muss */
@container (min-width:900px){
.rahmen:has(>.seite>:not([hidden])){grid-template-columns:minmax(0,1fr) 340px;align-items:start}
.seite{max-height:var(--ft-hoehe,100vh);overflow:auto;border-radius:20px}
.seite .wahl,.seite .regler{grid-template-columns:1fr}.seite .wahl button{min-height:92px}.seite .wege{grid-template-columns:1fr 1fr}.auswahl h2{font-size:20px}}
@container (max-width:620px){
.schild{display:none}.sumi{width:44px}
.zeit{left:8px;top:8px;width:40%;min-width:0;padding:6px 10px 5px;border-radius:12px}
.titel{font-size:11px}.uhr{font-size:26px}.leiste{height:4px;margin:14px 0 3px;gap:3px}.leiste img{width:34px}.ort{display:none}
.knoepfe{right:8px;bottom:8px;gap:6px}.glas{width:40px;height:40px}.glas svg{width:18px;height:18px}
.wahl{grid-template-columns:1fr 1fr;gap:8px}.wahl button{min-height:84px;padding:12px}.wahl b{font-size:16px}.wahl span{font-size:13px}
.auswahl,.optionen{padding:14px;gap:12px;border-radius:16px}.auswahl h2{font-size:19px;margin-top:-6px}
.regler{gap:4px 16px}.regler input[type=range]{height:24px}.wege{grid-template-columns:1fr 1fr;gap:8px}.wege span{padding:5px;font-size:13px}.nav button{min-height:42px}
.pausebild img{width:64px}.pausebild::before{width:80%}.pausebild p{font-size:15px}.pausebild small{font-size:13px}}
@media (prefers-reduced-motion:reduce){*,*::before{animation:none!important;transition:none!important}}
`;

let nr = 0;
class FokusTimer extends HTMLElement {
  static observedAttributes = ['sumi', 'sumi-pause'];

  async connectedCallback() {
    if (this.shadowRoot) { this.lauf(); return; }
    this.basis = new URL(this.getAttribute('assets') || '.', this.getAttribute('assets') ? document.baseURI : import.meta.url).href.replace(/\/?$/, '/');
    this.speicher = 'fokus-timer:' + (this.getAttribute('schueler') || 'standard');
    this.attachShadow({ mode: 'open' });
    let alt = {};
    try { alt = JSON.parse(localStorage.getItem(this.speicher)) || {}; } catch { /* kein Speicher */ }
    this.w = { ...STANDARD, ...alt.w };
    this.szenen = await (await fetch(this.basis + 'wege.json')).json();
    if (!this.szenen[this.w.szene]) this.w.szene = Object.keys(this.szenen)[0];
    this.phasen = plan(this.w); this.t = alt.t || 0; this.seit = alt.seit || null;
    this.i = Math.min(alt.i || 0, this.phasen.length);
    this.bauen(); this.setzeSzene(this.w.szene); this.neuerStand();
    // Auswahl zuerst: ohne laufende oder angehaltene Sitzung sind die Einstellungen gleich offen
    if (this.offen) this.auswahlZeigen(1, false); else this.optionenZeigen(false);
    this.lauf();
  }
  disconnectedCallback() { clearInterval(this.takt); cancelAnimationFrame(this.raf); clearTimeout(this.ruheTimer); }
  attributeChangedCallback() { if (this.$) this.sumiBild(); }

  /* ----- Zustand ----- */
  get laeuft() { return this.seit !== null; }
  get fertig() { return this.i >= this.phasen.length; }
  get offen() { return !this.laeuft && (this.t === 0 || this.fertig); }
  get art() { return this.fertig ? 'fertig' : this.phasen[this.i][0]; }
  get gesamt() { return this.phasen.reduce((s, p) => s + p[1], 0); }
  vergangen() { return this.t + (this.laeuft ? (Date.now() - this.seit) / 1000 : 0); }
  sichern() { try { localStorage.setItem(this.speicher, JSON.stringify({ w: this.w, t: this.t, seit: this.seit, i: this.i })); } catch { /* privat */ } }
  melde(name, detail) { this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true })); }

  start() {
    if (this.laeuft) return;
    this.eingabenUebernehmen();
    if (this.fertig) this.neu();
    this.tonBereit(); this.seit = Date.now(); this.auswahlZeigen(0); this.optionenZeigen(false); this.neuerStand();
    this.melde('fokus-start', { modus: this.w.modus, szene: this.w.szene });
  }
  halt() { if (this.laeuft) { this.t = this.vergangen(); this.seit = null; this.neuerStand(); } }
  neu() { this.phasen = plan(this.w); this.t = 0; this.seit = null; this.i = 0; this.neuerStand(); }
  setze(werte) {
    if (!this.offen) return;
    for (const [k, v] of Object.entries(werte)) this.w[k] = GRENZEN[k] ? Math.min(GRENZEN[k][1], Math.max(GRENZEN[k][0], +v)) : v;
    this.neu();
  }
  /** Eingetippte, noch nicht bestätigte Zahlen übernehmen (z. B. eintippen und direkt Start klicken). */
  eingabenUebernehmen() {
    if (!this.$ || !this.offen) return;
    for (const inp of this.shadowRoot.querySelectorAll('.regler input[type=number]')) {
      const v = Math.round(+inp.value);
      if (inp.value !== '' && Number.isFinite(v) && v !== this.w[inp.name]) this.setze({ [inp.name]: v });
    }
  }
  /** Schrittweise Auswahl (1–3) oder 0 = aus. Zeiten und Wege werden zwischen Auswahl und Einstellungen umgehängt,
      damit es jede Bedienung nur einmal gibt. */
  auswahlZeigen(n, fokus = true) {
    const A = this.$.auswahl;
    if (!n) {
      if (!A.hidden) { this.$.optionen.prepend(this.$.fs); this.$.wegTitel.after(this.$.wege); A.hidden = true; }
      return;
    }
    this.optionenZeigen(false);
    A.querySelector('.s2').append(this.$.fs); A.querySelector('.s3').append(this.$.wege);
    this.schritt = n; A.hidden = false;
    A.querySelector('.schritt').textContent = `Schritt ${n} von 3`;
    A.querySelector('h2').textContent = ['Wie möchtest du arbeiten?', 'Wie lange?', 'Welcher Weg?'][n - 1];
    ['.s1', '.s2', '.s3'].forEach((k, i) => { A.querySelector(k).hidden = i !== n - 1; });
    A.querySelector('[data-schritt=zurueck]').hidden = n === 1;
    A.querySelector('[data-schritt=weiter]').hidden = n === 3;
    A.querySelector('[data-tat=start]').hidden = n !== 3;
    if (fokus) A.querySelector('h2').focus();
  }
  optionenZeigen(an) {
    if (an) this.auswahlZeigen(0);
    this.$.optionen.hidden = !an;
    this.shadowRoot.querySelector('[data-tat=optionen]').setAttribute('aria-expanded', String(an));
  }
  /* Knöpfe im Lauf: Klick/Tippen auf die Szene zeigt sie, erneuter Klick oder 2,5 s Ruhe blendet sie aus. */
  knoepfeZeigen(an) {
    clearTimeout(this.ruheTimer);
    this.knoepfeSichtbar = an;
    if (an && this.laeuft) this.ruheTimer = setTimeout(() => { this.knoepfeSichtbar = false; this.knoepfeAbgleichen(); }, 2500);
    this.knoepfeAbgleichen();
  }
  knoepfeAbgleichen() { this.$?.knoepfe.classList.toggle('ruhig', this.laeuft && !this.knoepfeSichtbar); }
  pauseUeberspringen() { if (this.art === 'pause') this.vorspulen(stand(this.phasen, this.vergangen()).rest); }
  /** Zum Testen: Sitzung um n Sekunden vorstellen. */
  vorspulen(n) { this.t += n; this.tick(); this.sichern(); }

  tick() {
    const neu = stand(this.phasen, this.vergangen()).i;
    // jede beendete Fokusrunde einzeln melden, auch wenn der Tab geschlafen hat
    while (this.i < neu) {
      const [art, s] = this.phasen[this.i++];
      if (art === 'fokus') this.melde('fokus-runde', { minuten: s / 60, szene: this.w.szene });
      if (this.i === neu) {
        if (this.fertig) { this.t = this.gesamt; this.seit = null; }
        this.ton(); this.neuerStand();
        this.$.live.textContent = { fokus: 'Fokus beginnt.', pause: 'Zeit für eine Pause.', fertig: 'Geschafft! Sumi ist am Ziel.' }[this.art];
        if (this.fertig) this.melde('fokus-fertig', { minuten: this.phasen.reduce((x, p) => x + (p[0] === 'fokus' ? p[1] / 60 : 0), 0), modus: this.w.modus, szene: this.w.szene });
      }
    }
    this.zeichnen();
  }
  tonBereit() { try { this.audio ??= new AudioContext(); this.audio.resume(); } catch { /* kein Ton */ } }
  ton() {
    if (!this.audio || this.hasAttribute('stumm')) return;
    [523, 659, 784].forEach((hz, n) => {
      const o = this.audio.createOscillator(), g = this.audio.createGain(), t = this.audio.currentTime + n * 0.18;
      o.frequency.value = hz; o.connect(g).connect(this.audio.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.start(t); o.stop(t + 0.75);
    });
  }

  /* ----- Aufbau ----- */
  bauen() {
    const id = 'ft' + ++nr, regler = (k, n) => `<label data-regler="${k}"><span>${n}</span><span class="zahl"><input type="number" inputmode="numeric" step="1" min="${GRENZEN[k][0]}" max="${GRENZEN[k][1]}" name="${k}" aria-label="${n} eintippen">${k === 'runden' ? '' : '<i>min</i>'}</span><input type="range" min="${GRENZEN[k][0]}" max="${GRENZEN[k][1]}" name="${k}" aria-label="${n}"></label>`;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="rahmen"><section class="buehne laedt" aria-label="Fokus-Timer">
  <div class="karte"><img class="basis" alt=""><img class="ziel" alt=""><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="spur" pathLength="1" stroke-width="12" stroke-opacity=".25"/><path class="spur" pathLength="1" stroke-width="4" stroke-opacity=".85"/><g></g></svg>
    <div class="sumi"><img alt=""></div><div class="schilder"></div><img class="vorne" alt=""></div>
  <canvas aria-hidden="true"></canvas><div class="lade" aria-hidden="true"></div>
  <div class="zeit"><div class="titel"></div><div class="uhr" role="timer"></div><div class="leiste" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="100"></div><div class="ort"></div></div>
  <div class="pausebild"><img alt=""><div class="titel">Pause</div><div class="uhr"></div><p></p><small></small></div>
  <div class="knoepfe"><button class="glas" data-tat="weiter" aria-label="Pause überspringen" title="Pause überspringen">${icon('weiter')}</button><button class="glas go" data-tat="los"></button><button class="glas" data-tat="neu" aria-label="Zurücksetzen" title="Zurücksetzen">${icon('neu')}</button><button class="glas" data-tat="optionen" aria-label="Einstellungen" title="Einstellungen" aria-expanded="false" aria-controls="${id}">${icon('optionen')}</button></div>
  <div class="vorlesen" aria-live="polite"></div>
</section>
<div class="seite"><section class="auswahl" hidden aria-label="Auswahl vor dem Start">
  <p class="schritt"></p><h2 tabindex="-1" aria-live="polite"></h2>
  <div class="s1 wahl"><button data-wahl="einzel"><b>Einzeln</b><span>Eine Fokuszeit am Stück</span></button><button data-wahl="pomodoro"><b>Pomodoro</b><span>Mehrere Runden mit Pausen</span></button></div>
  <div class="s2"></div><div class="s3"></div>
  <div class="nav"><button data-schritt="zurueck">Zurück</button><button class="primaer" data-schritt="weiter">Weiter</button><button class="primaer" data-tat="start">${icon('start')}Start</button></div>
</section>
<section class="optionen" id="${id}" hidden aria-label="Einstellungen">
  <fieldset><h3>Zeiten</h3><div class="schalter" role="radiogroup" aria-label="Modus"><button role="radio" data-modus="einzel">Einzeln</button><button role="radio" data-modus="pomodoro">Pomodoro</button></div>
    <div class="chips">${VORGABEN.map(v => `<button data-vorgabe="${v}" title="${v[0]} min Fokus, ${v[1]} min Pause, ${v[2]} Runden">${v[0]} · ${v[1]}</button>`).join('')}</div>
    <div class="regler">${regler('einzel', 'Dauer')}${regler('fokus', 'Fokus')}${regler('pause', 'Pause')}${regler('runden', 'Runden')}</div></fieldset>
  <p class="hinweis">Die Sitzung läuft. Setze sie zurück, um die Zeiten zu ändern.</p>
  <h3 class="weg-titel">Weg</h3><div class="wege" role="group" aria-label="Weg auswählen">${Object.entries(this.szenen).map(([k, s]) => `<button data-szene="${k}"><img src="${this.basis}szenen/${k}_klein.webp" alt=""><span>${s.name}</span></button>`).join('')}</div>
</section></div></div>`;
    const q = s => this.shadowRoot.querySelector(s);
    this.$ = { buehne: q('.buehne'), basis: q('.basis'), ziel: q('.ziel'), vorne: q('.vorne'), spuren: this.shadowRoot.querySelectorAll('.spur'), punkte: q('g'), schilder: q('.schilder'), sumi: q('.sumi'), canvas: q('canvas'), titel: q('.zeit .titel'), uhr: q('.zeit .uhr'), leiste: q('.leiste'), ort: q('.ort'), pause: q('.pausebild'), live: q('.vorlesen'), optionen: q('.optionen'), fs: q('fieldset'), knoepfe: q('.knoepfe'), auswahl: q('.auswahl'), wege: q('.wege'), wegTitel: q('.weg-titel') };
    this.shadowRoot.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.modus) this.setze({ modus: d.modus });
      else if (d.vorgabe) { const [fokus, pause, runden] = d.vorgabe.split(',').map(Number); this.setze({ fokus, pause, runden }); }
      else if (d.szene) { this.setzeSzene(d.szene); this.neuerStand(); }
      else if (d.tat === 'los') { if (this.laeuft) this.halt(); else { this.start(); this.knoepfeZeigen(true); } }
      else if (d.tat === 'neu') this.neu();
      else if (d.tat === 'weiter') this.pauseUeberspringen();
      else if (d.tat === 'optionen') this.optionenZeigen(this.$.optionen.hidden);
      else if (d.wahl) { this.setze({ modus: d.wahl }); this.auswahlZeigen(2); }
      else if (d.schritt === 'zurueck') this.auswahlZeigen(this.schritt - 1);
      else if (d.schritt === 'weiter') { this.eingabenUebernehmen(); this.auswahlZeigen(this.schritt + 1); }
      else if (d.tat === 'start') this.start();
    });
    // Enter geht in der Auswahl weiter (Knöpfe lösen selbst aus; im letzten Schritt startet nur der Startknopf)
    this.$.auswahl.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.target.closest('button') || this.schritt >= 3) return;
      e.preventDefault(); this.eingabenUebernehmen(); this.auswahlZeigen(this.schritt + 1);
    });
    // Szene: Klick/Tippen schaltet die Knöpfe um; Bedienung der Knöpfe selbst verlängert nur die Anzeige. Hover zeigt nichts.
    this.$.buehne.addEventListener('click', e => {
      if (!this.laeuft) return;
      this.knoepfeZeigen(e.target.closest('.knoepfe') ? true : !this.knoepfeSichtbar);
    });
    // Tastatur: Fokus oder Tastendruck auf einem Knopf blendet sie ein
    this.$.knoepfe.addEventListener('focusin', () => this.knoepfeZeigen(true));
    this.$.knoepfe.addEventListener('keydown', () => this.knoepfeZeigen(true));
    q('.schalter').addEventListener('keydown', e => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault(); this.setze({ modus: this.w.modus === 'einzel' ? 'pomodoro' : 'einzel' }); q(`[data-modus=${this.w.modus}]:not(.schalter)`).focus();
    });
    // Regler sofort, Zahlenfeld erst beim Bestätigen (Enter oder Feld verlassen); leere Eingabe stellt den alten Wert wieder her
    q('.regler').addEventListener('input', e => { if (e.target.type === 'range') this.setze({ [e.target.name]: e.target.value }); });
    q('.regler').addEventListener('change', e => {
      if (e.target.type !== 'number') return;
      const v = Math.round(+e.target.value);
      if (e.target.value === '' || !Number.isFinite(v)) { this.neuerStand(); return; }
      this.setze({ [e.target.name]: v }); this.neuerStand();
    });
    q('.regler').addEventListener('keydown', e => {
      if (e.target.type !== 'number') return;
      if (e.key === 'Enter') e.target.blur();
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.target.value = this.w[e.target.name]; e.target.blur(); }
    });
    this.sumiBild();
  }
  sumiBild() {
    const s = this.getAttribute('sumi') || PLATZHALTER;
    this.shadowRoot.querySelectorAll('.sumi img,.leiste img').forEach(i => { i.src = s; });
    this.$.pause.querySelector('img').src = this.getAttribute('sumi-pause') || s;
  }
  setzeSzene(k) {
    const s = this.szenen[k]; if (!s) return;
    this.w.szene = k; this.weg = kurve(s.weg);
    // Bild, Weg und Sumi erscheinen zusammen: bis alle Ebenen geladen sind, zeigt die Bühne einen Schimmer
    const bilder = ['basis', 'ziel', 'vorne'].map(l => { const i = this.$[l]; i.src = `${this.basis}szenen/${k}_${l}.webp`; return i.decode().catch(() => {}); });
    const marke = this.ladeMarke = (this.ladeMarke || 0) + 1;
    this.$.buehne.classList.add('laedt');
    Promise.all(bilder).then(() => { if (marke === this.ladeMarke) this.$.buehne.classList.remove('laedt'); });
    this.$.spuren.forEach(p => p.setAttribute('d', this.weg.d));
    this.stationen = s.stationen.map(t => ({ ...t, f: this.weg.anteil(t.punkt), x: s.weg[t.punkt][0], y: s.weg[t.punkt][1] }));
    this.$.punkte.innerHTML = this.stationen.map(t => `<circle class="punkt" cx="${t.x * W}" cy="${t.y * H}" r="7"/>`).join('');
    this.$.schilder.innerHTML = this.stationen.map(t => `<div class="schild ${t.seite}" style="left:${t.x * 100}%;top:${t.y * 100}%">${t.name}&ensp;${t.hoehe} m</div>`).join('');
    this.hz = null;
  }
  neuerStand() {
    if (!this.$) return;
    const r = this.shadowRoot, los = r.querySelector('[data-tat=los]'), n = this.phasen.filter(p => p[0] === 'fokus').length, runde = Math.min(n, (this.i >> 1) + 1);
    const name = this.laeuft ? 'Pause machen' : this.t > 0 && !this.fertig ? 'Weiter' : 'Start';
    // Symbol nur bei Wechsel ersetzen: sonst ginge ein Klick verloren, wenn ein Zahlenfeld beim Mausdruck übernommen wird
    const sym = this.laeuft ? 'halt' : 'start'; if (los.dataset.sym !== sym) { los.innerHTML = icon(sym); los.dataset.sym = sym; }
    los.title = name; los.setAttribute('aria-label', name);
    r.querySelector('[data-tat=weiter]').hidden = this.art !== 'pause';
    this.$.buehne.classList.toggle('laeuft', this.laeuft && this.art === 'fokus');
    if (!this.laeuft) { clearTimeout(this.ruheTimer); this.knoepfeSichtbar = false; }
    this.knoepfeAbgleichen();
    this.$.buehne.classList.toggle('in-pause', this.art === 'pause');
    let t = { fokus: 'Fokus', pause: 'Pause', fertig: 'Angekommen' }[this.art];
    if (!this.laeuft && this.t > 0 && !this.fertig) t = 'Angehalten';
    this.$.titel.textContent = n > 1 && !this.fertig ? `${t} · Runde ${runde} von ${n}` : t;
    this.$.pause.querySelector('p').textContent = TIPPS[(this.i >> 1) % TIPPS.length];
    this.$.pause.querySelector('small').textContent = `Danach Runde ${Math.min(n, runde + 1)} von ${n}`;
    this.$.leiste.innerHTML = this.phasen.map(([a, d]) => `<i class="${a}" style="flex:${d}"><b></b></i>`).join('') + '<img alt="">';
    this.sumiBild();
    // Einstellungen abgleichen
    this.$.fs.disabled = !this.offen; r.querySelector('.hinweis').hidden = this.offen;
    const pomo = this.w.modus === 'pomodoro'; r.querySelector('.schalter').dataset.modus = this.w.modus; r.querySelector('.chips').hidden = !pomo;
    r.querySelectorAll('.schalter button').forEach(b => { const an = b.dataset.modus === this.w.modus; b.setAttribute('aria-checked', an); b.tabIndex = an ? 0 : -1; });
    r.querySelectorAll('[data-vorgabe]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vorgabe === [this.w.fokus, this.w.pause, this.w.runden].join()));
    r.querySelectorAll('[data-wahl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.wahl === this.w.modus));
    r.querySelectorAll('[data-szene]').forEach(b => b.setAttribute('aria-pressed', b.dataset.szene === this.w.szene));
    r.querySelectorAll('[data-regler]').forEach(l => { const k = l.dataset.regler; l.hidden = (k === 'einzel') === pomo; l.querySelectorAll('input').forEach(i => { i.value = this.w[k]; }); });
    this.sichern(); this.zeichnen();
  }
  zeichnen() {
    if (!this.$) return;
    let t = this.vergangen(); const { rest, f } = stand(this.phasen, t), p = this.weg.bei(f), S = this.$;
    S.uhr.textContent = S.pause.querySelector('.uhr').textContent = uhr(rest);
    S.ziel.style.opacity = f; S.spuren.forEach(s => { s.style.strokeDasharray = `${f} 2`; });
    S.sumi.style.left = p.x / W * 100 + '%'; S.sumi.style.top = p.y / H * 100 + '%'; S.sumi.style.setProperty('--tiefe', (0.55 + 0.6 * (p.y / H)).toFixed(3)); S.sumi.classList.toggle('links', p.links);
    const st = this.stationen, n = st.find(s => s.f > f + 1e-9), j = n ? st.indexOf(n) : st.length - 1, a = st[Math.max(0, j - 1)], b = st[j];
    const hoehe = n ? a.hoehe + (b.hoehe - a.hoehe) * (f - a.f) / (b.f - a.f) : b.hoehe;
    [...S.punkte.children].forEach((c, i) => c.classList.toggle('da', st[i].f <= f + 1e-9));
    [...S.schilder.children].forEach((c, i) => { c.hidden = !n || (i !== j && i !== st.length - 1); c.classList.toggle('naechstes', i === j); });
    // Schild ausblenden, solange die Figur dahinter stehen wuerde
    const figur = S.sumi.getBoundingClientRect();
    for (const c of S.schilder.children) {
      if (c.hidden) continue;
      const b = c.getBoundingClientRect();
      c.style.visibility = b.left < figur.right && b.right > figur.left && b.top < figur.bottom && b.bottom > figur.top ? 'hidden' : '';
    }
    S.ort.innerHTML = `<b>${Math.round(hoehe)} m</b>${n ? 'Nächstes Ziel: ' + n.name : 'Ziel erreicht'}`;
    // Fortschrittsleiste: Sumi steht am Ende des gefüllten Stücks, Lücken zwischen den Phasen eingerechnet
    const teile = [...S.leiste.querySelectorAll('i')]; let x = 0;
    this.phasen.forEach(([, d], i) => { const v = Math.min(1, Math.max(0, t / d)); teile[i].firstChild.style.width = v * 100 + '%'; if (v > 0 || i === 0) x = teile[i].offsetLeft + teile[i].offsetWidth * v; t -= d; });
    S.leiste.lastChild.style.left = x + 'px';
    S.leiste.setAttribute('aria-valuenow', Math.round(100 * Math.min(1, this.vergangen() / this.gesamt)));
  }

  /* ----- Takt und Partikel ----- */
  lauf() {
    clearInterval(this.takt); cancelAnimationFrame(this.raf);
    this.takt = setInterval(() => { if (this.laeuft) this.tick(); }, 250);
    if (this.laeuft) this.tick();
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const flocken = Array.from({ length: 110 }, () => Array.from({ length: 5 }, Math.random)), c = this.$.canvas, g = c.getContext('2d');
    let letzte = 0;
    const bild = ms => {
      this.raf = requestAnimationFrame(bild);
      if (ms - letzte < 40) return; letzte = ms;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio);
      if (!w) return;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const t = ms / 1000, k = Math.max(0.45, w / W), art = this.szenen[this.w.szene].partikel, T = Math.PI * 2;
      flocken.forEach(([a, b, d, e, z], n) => {
        g.beginPath();
        if (art === 'schnee') {
          g.fillStyle = `rgba(255,255,255,${0.27 + 0.6 * d})`;
          g.arc(((a + 0.018 * Math.sin(t * (0.25 + e / 2) + z * T) + t * 0.004) % 1) * w, ((b + t * (0.018 + 0.035 * d)) % 1) * h, (0.9 + 2.3 * d) * k, 0, T);
        } else if (art === 'blueten') {
          if (n % 3) return;
          g.fillStyle = `rgba(255,${190 + 40 * d},212,.75)`;
          g.ellipse(((a + t * (0.01 + 0.012 * e) + 0.02 * Math.sin(t * 0.7 + z * T) + 1) % 1) * w, ((b + t * (0.012 + 0.02 * d)) % 1) * h, (2.5 + 2.5 * d) * k, (1.4 + 1.2 * d) * k, t * (e - 0.5) + z * T, 0, T);
        } else {
          if (n % 4) return;
          g.fillStyle = `rgba(255,225,140,${0.6 * Math.max(0, Math.sin(t * (0.4 + d) + z * T))})`;
          g.arc((a + 0.012 * Math.sin(t * 0.3 + e * T)) * w, (0.58 + 0.4 * b) * h, 2 * k, 0, T);
        }
        g.fill();
      });
    };
    this.raf = requestAnimationFrame(bild);
  }
}
customElements.define('fokus-timer', FokusTimer);
