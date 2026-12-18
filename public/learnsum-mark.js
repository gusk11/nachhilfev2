;(() => {
  const base = {
    x: 1.2,
    y: 0.8,
    r: 3.55,
    open: 1,
    curve: 0,
    tilt: 0,
    brow: 0,
    angle: 0,
    lift: 0,
    stars: 0,
    glow: 0,
    blush: 0,
  }
  const pose = (both = {}, left = {}, right = {}) => [
    { ...base, ...both, ...left },
    { ...base, ...both, ...right },
  ]
  const rest = pose()
  const shut = pose({ open: 0, curve: 1 })
  const happy = pose({ open: 0, curve: -3.1, blush: 1, brow: 0.75, lift: 0.8 })
  const wide = pose({ x: 0, y: 0, open: 1.12, r: 2.55, brow: 1, lift: 1.35 })
  const side = pose({ x: -2, y: 0, brow: 0.6 }, { lift: 0.8 }, { open: 0.8 })
  const down = pose({ x: 0, y: 2.6, open: 0.92 })
  const proud = pose({
    x: 0.5,
    y: -0.6,
    r: 3.95,
    open: 0.85,
    curve: -1.6,
    brow: 0.86,
    lift: 1,
    blush: 0.75,
  })
  const puzzled = pose(
    { x: -0.7, y: -0.5, brow: 1, angle: 1.5 },
    { lift: 1, r: 3.2 },
    { open: 0.68, tilt: 1.2 },
  )
  const sleepy = pose({
    x: 0.1,
    y: 1.4,
    open: 0.48,
    curve: 0.55,
    brow: 0.45,
    angle: 0.6,
  })
  // Zeit in Millisekunden. Jeder Zustand enthält getrennte Werte für beide Augen.
  const clips = {
    curious: [
      'Neugierig',
      'Beim Entdecken',
      [
        [0, rest],
        [260, side],
        [620, side],
        [
          820,
          pose(
            { x: 2, y: -1, brow: 1 },
            { open: 0.78, tilt: -0.8 },
            { lift: 1.35, open: 1.06 },
          ),
        ],
        [1570, null],
        [1890, rest],
      ],
      3,
    ],
    wink: [
      'Zwinkern',
      'Kleine Bestätigung',
      [
        [0, rest],
        [220, pose({ x: 0, brow: 0.7 })],
        [
          380,
          pose(
            { blush: 0.76 },
            { x: 1.6, r: 3.75, brow: 1, lift: 1 },
            { open: 0, curve: -2.7, brow: 0.65 },
          ),
        ],
        [850, null],
        [1100, rest],
      ],
      2,
    ],
    joy: [
      'Freude',
      'Aufgabe gelöst',
      [
        [0, rest],
        [200, proud],
        [450, happy],
        [1170, null],
        [1470, proud],
        [1780, rest],
      ],
      2,
    ],
    surprise: [
      'Überrascht',
      'Ein unerwarteter Moment',
      [
        [0, rest],
        [120, shut],
        [340, wide],
        [930, null],
        [1120, shut],
        [1280, wide],
        [1700, rest],
      ],
      2,
    ],
    focus: [
      'Konzentriert',
      'Beim Lesen',
      [
        [0, rest],
        [
          300,
          pose({
            x: -1.8,
            y: 0.65,
            open: 0.73,
            tilt: -1.4,
            brow: 1,
            angle: -1.6,
          }),
        ],
        [
          1040,
          pose({
            x: 1.8,
            y: 0.65,
            open: 0.73,
            tilt: -1.4,
            brow: 1,
            angle: -1.6,
          }),
        ],
        [1200, down],
        [1620, rest],
      ],
      2,
    ],
    think: [
      'Nachdenklich',
      'Beim Rechnen',
      [
        [0, rest],
        [200, shut],
        [
          430,
          pose({ x: -1.3, y: -2.6, brow: 0.9 }, { lift: 1 }, { angle: -1.1 }),
        ],
        [1000, null],
        [
          1240,
          pose({ x: 1.45, y: -2.5, brow: 0.85 }, { angle: -1 }, { lift: 1 }),
        ],
        [1860, null],
        [2180, rest],
      ],
      2,
    ],
    idea: [
      'Aha!',
      'Beim Verstehen',
      [
        [0, rest],
        [340, puzzled],
        [630, null],
        [760, shut],
        [
          980,
          pose({ x: 0.15, y: -0.4, open: 1.06, brow: 1, lift: 1.3, glow: 1 }),
        ],
        [1550, null],
        [1880, rest],
      ],
      4,
    ],
    proud: [
      'Stolz',
      'Ein Etappenziel erreicht',
      [
        [0, rest],
        [310, proud],
        [800, null],
        [
          1040,
          pose({ open: 0, curve: -1.4, brow: 0.9, lift: 1.1, blush: 0.9 }),
        ],
        [1320, null],
        [1600, proud],
        [1920, rest],
      ],
      1,
    ],
    unsure: [
      'Unsicher',
      'Noch ein Versuch',
      [
        [0, rest],
        [210, side],
        [510, puzzled],
        [1130, null],
        [1450, rest],
      ],
      2,
    ],
    privacy: [
      'Ich schaue weg',
      'Bei der PIN-Eingabe',
      [
        [0, rest],
        [230, down],
        [540, pose({ open: 0, curve: 2.15, brow: 0.6, angle: 0.65 })],
        [1630, null],
        [1900, rest],
      ],
      2,
    ],
    tired: [
      'Müde',
      'Zeit für eine Pause',
      [
        [0, rest],
        [620, sleepy],
        [1040, shut],
        [1350, null],
        [1710, sleepy],
        [2080, rest],
      ],
      1,
    ],
    celebrate: [
      'Begeistert',
      'Ein besonderer Erfolg',
      [
        [0, rest],
        [220, wide],
        [
          500,
          pose({
            x: 0,
            y: 0,
            stars: 1,
            open: 1.06,
            brow: 1,
            lift: 1.2,
            blush: 0.8,
          }),
        ],
        [1320, null],
        [1570, happy],
        [1890, null],
        [2160, rest],
      ],
      2,
    ],
  }
  for (const [, , frames] of Object.values(clips))
    frames.forEach((f, i) => {
      if (!f[1]) f[1] = frames[i - 1][1]
    })
  const mix = (from, to, t) =>
    from.map((eye, i) =>
      Object.fromEntries(
        Object.keys(base).map((k) => [k, eye[k] + (to[i][k] - eye[k]) * t]),
      ),
    )
  const ink = '#161719'
  const markup = `<style>:host{display:inline-block;width:96px;aspect-ratio:52/54;vertical-align:middle;flex:none;overflow:hidden}svg{display:block;width:100%;height:100%}</style>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 54" aria-hidden="true">
<path fill="#4f95aa" d="M5 5Q24 6 44 4L46 17H43Q41 10 34 10H16L30 26 13 43H36Q43 43 46 34H49L46 49H4V46L22 28 5 8Z"/>
<g class="rays" stroke="#de9426" stroke-width="1.25" stroke-linecap="round"><path d="M11 13l-3 -1.6M11 17l-3.5 .8M44 11l2.5 -2M45 15h3.5M44 19l2.5 2"/></g>
${[0, 1]
  .map(
    (
      i,
    ) => `<g class="eye" transform="translate(${i ? 33.5 : 22} ${i ? 15.5 : 16})">
<defs><clipPath id="crop${i}"><path/></clipPath></defs>
<ellipse cx="${i ? 4.8 : -4.8}" cy="7.5" rx="2.85" ry="1.22" fill="#ef9983"/>
<path class="white" fill="white"/>
<g clip-path="url(#crop${i})"><g class="iris"><circle r="3.6" fill="${i ? '#71462b' : '#11354b'}"/><circle cx="-1" cy="-1.8" r=".95" fill="white"/></g>
<path class="star" d="M0 -5.2 L1.6 -1.8 5 -1.4 2.4 1.1 3.1 4.7 0 3 -3.1 4.7 -2.4 1.1 -5 -1.4 -1.6 -1.8Z" fill="#ffbf3d" stroke="#9e570e" stroke-width=".58" stroke-linejoin="round"/></g>
<path class="outline" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round" fill="none"/>
<path class="brow" stroke="${ink}" fill="none" stroke-width="1.35" stroke-linecap="round"/>
</g>`,
  )
  .join('')}</svg>`
  class LearnSomeMark extends HTMLElement {
    static get motions() {
      return Object.entries(clips).map(([id, [name, use, frames]]) => ({
        id,
        name,
        use,
        duration: frames.at(-1)[0],
      }))
    }
    constructor() {
      super()
      const root = this.attachShadow({ mode: 'open' })
      root.innerHTML = markup
      this.rays = root.querySelector('.rays')
      this.eyes = [...root.querySelectorAll('.eye')].map((g) => {
        const get = (s) => g.querySelector(s)
        return {
          outline: get('.outline'),
          iris: get('.iris'),
          clip: get('clipPath path'),
          white: get('.white'),
          blush: get('ellipse'),
          brow: get('.brow'),
          star: get('.star'),
        }
      })
      this.motion = matchMedia('(prefers-reduced-motion: reduce)')
      this.paint(rest)
    }
    disconnectedCallback() {
      this.stop()
    }
    stop() {
      cancelAnimationFrame(this.frame)
    }
    reset() {
      this.stop()
      this.paint(rest)
    }
    paint(state) {
      this.state = state
      this.rays.style.opacity = state[0].glow
      state.forEach(
        (
          { x, y, r, open, curve, tilt, brow, angle, lift, stars, blush },
          i,
        ) => {
          const el = this.eyes[i],
            sign = i ? 1 : -1
          const w = 5.1 + Math.min(1, open),
            h = open * 7.5,
            t = tilt * sign
          // Two cubic arcs per lid keep the eye round, even at small sizes.
          const arc = (height) =>
            `C${-w} ${t + height * 0.552 + curve * 0.55} ${-w * 0.552} ${height + curve + t * 0.5} 0 ${height + curve} S${w} ${-t + height * 0.552 + curve * 0.55} ${w} ${-t}`
          const d = `M${-w} ${t}${arc(-h)} M${-w} ${t}${arc(h)}`
          const shape = `M${-w} ${t}${arc(-h)} C${w} ${-t + h * 0.552 + curve * 0.55} ${w * 0.552} ${h + curve - t * 0.5} 0 ${h + curve} S${-w} ${t + h * 0.552 + curve * 0.55} ${-w} ${t}Z`
          for (const node of [el.white, el.clip]) node.setAttribute('d', shape)
          el.outline.setAttribute('d', d)
          el.iris.setAttribute(
            'transform',
            `translate(${x - sign * 0.28} ${y}) scale(${r / 3.6})`,
          )
          el.iris.style.opacity = 1 - stars
          el.star.style.opacity = stars
          el.blush.style.opacity = blush
          const a = angle * sign,
            top = -9.2 - lift - Math.max(0, open - 1) * 7
          el.brow.setAttribute(
            'd',
            `M-3.7 ${top + a} Q0 ${top - 2} 3.7 ${top - a}`,
          )
          el.brow.style.opacity = brow
        },
      )
    }
    pose(id) {
      this.stop()
      const [, , frames, index] = clips[id]
      this.paint(frames[index][1])
    }
    seek(id, t) {
      const frames = clips[id][2],
        i = frames.findIndex((f) => f[0] >= t)
      if (i < 1) return this.paint(i < 0 ? rest : frames[0][1])
      const [a, start] = frames[i - 1],
        [b, end] = frames[i],
        u = (t - a) / (b - a)
      this.paint(mix(start, end, u * u * (3 - 2 * u)))
    }
    play(id, { hold = false, speed = 1 } = {}) {
      this.stop()
      const [, , frames, index] = clips[id]
      if (this.motion.matches) {
        this.pose(id)
        return
      }
      const duration = frames[hold ? index : frames.length - 1][0],
        origin = performance.now(),
        prev = this.state
      const tick = (now) => {
        const t = Math.max(
          0,
          (now - origin) * Math.min(3, Math.max(0.25, speed)),
        )
        if (t >= duration) {
          this.paint(hold ? frames[index][1] : rest)
          return
        }
        this.seek(id, t)
        if (t < 160) this.paint(mix(prev, this.state, t / 160))
        this.frame = requestAnimationFrame(tick)
      }
      this.frame = requestAnimationFrame(tick)
    }
    look(x, y) {
      this.stop()
      if (this.motion.matches) return
      this.paint(
        pose({
          x: Math.min(1, Math.max(-1, x)) * 2,
          y: Math.min(1, Math.max(-1, y)) * 2.7,
        }),
      )
    }
  }
  if (!customElements.get('learnsome-mark'))
    customElements.define('learnsome-mark', LearnSomeMark)
})()
