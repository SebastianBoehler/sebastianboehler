// engine.js — one live SVG stage, driven by a timeline.
//
// A lesson's film is a pure function of the lesson's state:
//   film(state) -> { objs: {id: props}, beats: [beat, ...] }
// Every frame is recomputed from scratch: start from objs, apply each finished
// beat fully, apply the current beat partially. That makes seeking exact, lets
// the learner change state at a "try it" pause and resume, and lets the MP4
// exporter ask for any frame.
//
// beat = {
//   cap:  'caption shown for this beat',
//   dur:  seconds (default 3.2),
//   lead: seconds the caption settles before anything moves (default .5),
//   move: seconds the motion takes (default 1),
//   do:   { id: {prop: value, ..., $at: [from, to]} }   // $at staggers within the motion
//   ask:  { q, key, choices: [[value, label], ...] }    // the player stops here
// }
// An object may carry knob: { key, min, max, step, px } — the learner can drag that
// number sideways to change state[key]; the film is recomputed from the new state
// (same beat timing), so everything that depends on it updates. Play restores the
// lesson's own numbers. (Set knob in a beat's do{} to switch it on from that beat.)
(function () {
  const NS = 'http://www.w3.org/2000/svg'
  const W = 960, H = 540
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, p) => a + (b - a) * p

  // Colours come from CSS tokens so the stage and the page stay one system.
  const palette = {}
  function readPalette() {
    const css = getComputedStyle(document.documentElement)
    for (const k of ['ink', 'blue', 'sky', 'muted', 'line', 'bg', 'paper', 'soft'])
      palette[k] = css.getPropertyValue('--' + k).trim() || '#000'
  }
  const hex = c => {
    const v = palette[c] || c
    if (typeof v !== 'string' || v[0] !== '#') return null
    const n = v.length === 4 ? v.slice(1).split('').map(x => x + x).join('') : v.slice(1, 7)
    return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16))
  }
  const colour = c => palette[c] || c
  const mixColour = (a, b, p) => {
    const x = hex(a), y = hex(b)
    if (!x || !y) return p < .5 ? colour(a) : colour(b)
    return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], p))).join(',') + ')'
  }
  const COLOUR = new Set(['fill', 'color', 'stroke', 'tc'])
  const DEFAULT = { o: 1, s: 1, r: 0, x: 0, y: 0, torn: 0, k: 1 }

  // Blend one object's props toward a target. Numbers tween, colours blend,
  // strings cross-fade (the renderer reads _fade to dip the old text out).
  function blend(from, to, p) {
    const out = { ...from }
    for (const k in to) {
      if (k === '$at') continue
      const b = to[k]
      const a = from[k] === undefined && typeof b === 'number' && k in DEFAULT ? DEFAULT[k] : from[k]
      if (p <= 0) { if (a !== undefined) out[k] = a; continue }
      if (typeof b === 'number' && typeof a === 'number') out[k] = lerp(a, b, p)
      else if (COLOUR.has(k) && a !== undefined && a !== b) out[k] = p >= 1 ? b : { mix: [a, b, p] }
      else if (k === 'text' && a !== undefined && a !== b && p > 0 && p < 1) {
        out.text = p < .5 ? a : b
        out._fade = Math.abs(2 * p - 1)
      } else out[k] = p >= .5 || a === undefined ? b : a
    }
    return out
  }

  // ---------- narration ----------
  // voice.lines maps an on-screen caption (or question) to what the narrator says;
  // voice.clips maps a clip key to its length in seconds (js/narration/clips.js,
  // written by tools/narrate.py). A captioned beat lasts at least as long as its clip.
  const voice = { lines: {}, clips: {}, dir: 'audio/' }
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': 'minus ' }
  const speakable = s => s
    .replace(/[“”"]/g, '').replace(/’/g, "'")
    .replace(/([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, m => ' to the power of ' + [...m].map(c => SUP[c]).join(''))
    .replace(/−/g, 'minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/≈/g, ' about ')
    .replace(/ = /g, ' equals ').replace(/→/g, ', ').replace(/[|·]/g, ', ')
    .replace(/⅓/g, 'one third').replace(/⅔/g, 'two thirds').replace(/½/g, 'one half')
    .replace(/\s+/g, ' ').trim()
  const spoken = text => voice.lines[text] ?? speakable(text)
  // FNV-1a over the spoken text: a clip is regenerated whenever its words change.
  const voiceKey = text => {
    let h = 0x811c9dc5
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
    return 'v' + h.toString(36)
  }
  const clipFor = text => {
    if (!text) return null
    const key = voiceKey(spoken(text)), d = voice.clips[key]
    return d ? { key, d } : null
  }
  const VOICE_PAD = .5

  function timing(film) {
    let t = 0, shown = ''
    film.beats.forEach(b => {
      b.dur = b.dur ?? 3.2
      if (b.cap !== undefined && b.cap !== shown) {
        b.voice = clipFor(b.cap)
        if (b.voice) b.dur = Math.max(b.dur, b.voice.d + VOICE_PAD)
        shown = b.cap
      }
      if (b.ask) b.askVoice = clipFor(b.ask.q)
      b.lead = b.lead ?? .5
      b.move = b.move ?? Math.min(1, Math.max(.2, b.dur - b.lead - .4))
      b.start = t
      t += b.dur
      b.end = t
    })
    film.total = t
    return film
  }

  function stateAt(film, t) {
    const S = {}
    for (const id in film.objs) S[id] = { o: 1, ...film.objs[id] }
    let cap = '', ask = null, index = 0
    for (let i = 0; i < film.beats.length; i++) {
      const b = film.beats[i]
      if (t < b.start || (i > 0 && t <= b.start)) break  // at a boundary, the earlier beat owns the frame (keeps a question from showing its answer)
      index = i
      if (b.cap !== undefined) cap = b.cap
      const raw = t >= b.end ? 1 : (t - b.start - b.lead) / b.move
      const p = reduced.matches ? (raw > 0 ? 1 : 0) : clamp(raw)
      for (const id in b.do || {}) {
        const change = b.do[id]
        const [f0, f1] = change.$at || [0, 1]
        const local = clamp((p - f0) / Math.max(.001, f1 - f0))
        const q = reduced.matches ? (local > 0 ? 1 : 0) : ease(local)
        if (!S[id]) S[id] = { ...change, o: 0 }
        S[id] = blend(S[id], change, q)
      }
      if (b.ask && t >= b.end - 1e-6) ask = b
    }
    return { S, cap, ask, index }
  }

  // ---------- renderers ----------
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag)
    for (const k in attrs) n.setAttribute(k, attrs[k])
    if (parent) parent.appendChild(n)
    return n
  }
  const paint = v => v && typeof v === 'object' && v.mix ? mixColour(...v.mix) : colour(v)

  function textNode(g, p, cls = 'label') {
    let t = g.querySelector('text.' + cls)
    if (!t) t = el('text', { class: cls, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g)
    if (t.textContent !== String(p.text ?? '')) t.textContent = p.text ?? ''
    t.setAttribute('font-size', p.size ?? 30)
    t.setAttribute('font-weight', p.weight ?? 560)
    t.style.fill = paint(p.tc ?? p.color ?? 'ink')
    t.style.opacity = p._fade ?? 1
    if (p.anchor) t.setAttribute('text-anchor', p.anchor)
    return t
  }

  const kinds = {
    text(g, p) { textNode(g, p) },

    // A paper ticket. torn = 0..1 shows the perforation on each cut edge.
    ticket(g, p) {
      const size = p.size ?? 64
      const w = p.w ?? Math.max(size * .9, String(p.text).length * size * .62 + size * .5)
      const h = p.h ?? size * 1.35
      let r = g.querySelector('rect')
      if (!r) {
        r = el('rect', {}, g)
        el('g', { class: 'perf' }, g)
      }
      Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h }).forEach(([k, v]) => r.setAttribute(k, v))
      r.style.fill = paint(p.fill ?? 'sky')
      const perf = g.querySelector('.perf')
      const sides = [p.cutL ? -w / 2 : null, p.cutR ? w / 2 : null].filter(v => v !== null)
      perf.innerHTML = ''
      perf.style.opacity = p.torn ?? 0
      sides.forEach(x => {
        el('circle', { cx: x, cy: -h / 2, r: 7, class: 'notch' }, perf)
        el('circle', { cx: x, cy: h / 2, r: 7, class: 'notch' }, perf)
        el('path', { d: `M${x} ${-h / 2 + 10}V${h / 2 - 10}`, class: 'dash' }, perf)
      })
      textNode(g, { ...p, size, weight: p.weight ?? 760 })
    },

    // A box holding a value: table cells, slots, pixels.
    cell(g, p) {
      const w = p.w ?? 70, h = p.h ?? 70
      let r = g.querySelector('rect')
      if (!r) r = el('rect', {}, g)
      Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h, rx: p.rx ?? 3 }).forEach(([k, v]) => r.setAttribute(k, v))
      r.style.fill = paint(p.fill ?? 'paper')
      r.style.stroke = paint(p.stroke ?? 'line')
      r.style.strokeWidth = p.sw ?? 1.5
      textNode(g, { ...p, size: p.size ?? 28 })
    },

    // Arrow from (x, y) by (dx, dy). k = 0..1 draws it on.
    arrow(g, p) {
      let path = g.querySelector('path.shaft'), head = g.querySelector('path.head')
      if (!path) {
        path = el('path', { class: 'shaft', fill: 'none' }, g)
        head = el('path', { class: 'head' }, g)
      }
      const k = p.k ?? 1, dx = (p.dx ?? 100) * k, dy = (p.dy ?? 0) * k
      const bend = p.bend ?? 0
      const mx = dx / 2 - dy * bend, my = dy / 2 + dx * bend
      path.setAttribute('d', `M0 0Q${mx} ${my} ${dx} ${dy}`)
      path.style.stroke = paint(p.color ?? 'ink')
      path.style.strokeWidth = p.sw ?? 3
      const ang = Math.atan2(dy - my, dx - mx) * 180 / Math.PI
      head.setAttribute('d', 'M0 0L-13 -7L-13 7Z')
      head.setAttribute('transform', `translate(${dx} ${dy}) rotate(${ang})`)
      head.style.fill = paint(p.color ?? 'ink')
      head.style.opacity = k > .15 && Math.hypot(dx, dy) > 14 ? 1 : 0
      if (p.text !== undefined) {
        const t = textNode(g, { ...p, size: p.size ?? 26, tc: p.tc ?? p.color ?? 'ink' })
        t.setAttribute('x', mx + (p.tx ?? 0))
        t.setAttribute('y', my + (p.ty ?? -22))
      }
    },

    line(g, p) {
      let l = g.querySelector('line')
      if (!l) l = el('line', {}, g)
      l.setAttribute('x2', (p.dx ?? 0) * (p.k ?? 1))
      l.setAttribute('y2', (p.dy ?? 0) * (p.k ?? 1))
      l.style.stroke = paint(p.color ?? 'line')
      l.style.strokeWidth = p.sw ?? 1.5
      l.style.strokeDasharray = p.dash ?? ''
    },

    // Ball, paddle and other plain shapes.
    shape(g, p) {
      let s = g.querySelector('.s')
      const tag = p.shape === 'circle' ? 'circle' : 'rect'
      if (!s || s.tagName !== tag) { g.innerHTML = ''; s = el(tag, { class: 's' }, g) }
      if (tag === 'circle') s.setAttribute('r', p.r ?? 12)
      else Object.entries({ x: -(p.w ?? 80) / 2, y: -(p.h ?? 14) / 2, width: p.w ?? 80, height: p.h ?? 14, rx: p.rx ?? 2 })
        .forEach(([k, v]) => s.setAttribute(k, v))
      s.style.fill = paint(p.fill ?? 'ink')
      s.style.stroke = p.stroke ? paint(p.stroke) : 'none'
      s.style.strokeWidth = p.sw ?? 2
    },

    // A curve y = f(x) drawn into a box; used for the loss landscape.
    plot(g, p) {
      let path = g.querySelector('path.curve')
      if (!path) path = el('path', { class: 'curve', fill: 'none' }, g)
      const [x0, x1] = p.domain, [y0, y1] = p.range
      const pts = Array.from({ length: 81 }, (_, i) => {
        const x = x0 + (x1 - x0) * i / 80
        return [i / 80 * p.w, p.h - (p.f(x) - y0) / (y1 - y0) * p.h]
      })
      const n = Math.max(2, Math.round(pts.length * (p.k ?? 1)))
      path.setAttribute('d', 'M' + pts.slice(0, n).map(q => q.join(' ')).join('L'))
      path.style.stroke = paint(p.color ?? 'ink')
      path.style.strokeWidth = p.sw ?? 3
    }
  }

  function draw(svg, S, cache) {
    for (const id in S) {
      const p = S[id]
      let g = cache.get(id)
      if (!g) {
        g = el('g', { 'data-id': id })
        svg.querySelector(p.layer === 'back' ? '.back' : '.front').appendChild(g)
        cache.set(id, g)
      }
      const o = clamp(p.o ?? 1)
      g.style.display = o <= .001 ? 'none' : ''
      if (o <= .001) continue
      g.setAttribute('transform', `translate(${p.x ?? 0} ${p.y ?? 0}) rotate(${p.r ?? 0}) scale(${p.s ?? 1})`)
      g.style.opacity = o
      if (p.why) {
        g.dataset.why = p.why
        g.dataset.origin = p.origin || ''
        g.classList.add('origin')
      } else g.classList.remove('origin')
      if (p.knob) { g.dataset.knob = JSON.stringify(p.knob); g.classList.add('knob') }
      else if (g.dataset.knob) { delete g.dataset.knob; g.classList.remove('knob'); g.querySelector('.knobbox')?.remove() }
      if (p.knob) knobBox(g, p)
      kinds[p.kind || 'text'](g, p)
      if (p.why && p.kind !== 'arrow' && !p.knob) underline(g, p)
    }
    for (const [id, g] of cache) if (!S[id]) { g.remove(); cache.delete(id) }
  }
  // Numbers with an origin get a dotted underline: tap to see where they came from.
  function underline(g, p) {
    let u = g.querySelector('line.mark')
    if (!u) u = el('line', { class: 'mark' }, g)
    const t = g.querySelector('text.label')
    const w = Math.max(18, (String(p.text ?? '').length) * (p.size ?? 28) * .5)
    const y = p.kind === 'cell' ? (p.h ?? 70) / 2 - 9 : (p.size ?? 30) * .62
    u.setAttribute('x1', -w / 2); u.setAttribute('x2', w / 2)
    u.setAttribute('y1', y); u.setAttribute('y2', y)
    if (t && t.getAttribute('text-anchor') === 'start') { u.setAttribute('x1', 0); u.setAttribute('x2', w) }
  }

  // A draggable number: a soft pill with a small arrow on each side.
  function knobBox(g, p) {
    let b = g.querySelector('.knobbox')
    if (!b) {
      b = el('g', { class: 'knobbox' })
      g.insertBefore(b, g.firstChild)
      el('rect', {}, b); el('path', { class: 'l' }, b); el('path', { class: 'r' }, b)
    }
    g.querySelector('line.mark')?.remove()
    const size = p.size ?? 30
    const tw = String(p.text ?? '').length * size * .56
    // The pill leaves room for an arrow inside each end.
    const w = p.kind === 'cell' ? (p.w ?? 100) - 6 : tw + size * 1.6
    const h = p.kind === 'cell' ? (p.h ?? 70) - 6 : size * 1.3
    const x0 = p.anchor === 'start' ? -size * .8 : -w / 2
    const r = b.querySelector('rect')
    Object.entries({ x: x0, y: -h / 2, width: w, height: h, rx: Math.min(h / 2, 12) }).forEach(([k, v]) => r.setAttribute(k, v))
    const a = Math.min(7, h * .16), inset = Math.max(9, size * .3)
    b.querySelector('.l').setAttribute('d', `M${x0 + inset + a * .7} ${-a}L${x0 + inset} 0L${x0 + inset + a * .7} ${a}`)
    b.querySelector('.r').setAttribute('d', `M${x0 + w - inset - a * .7} ${-a}L${x0 + w - inset} 0L${x0 + w - inset - a * .7} ${a}`)
  }

  // ---------- player ----------
  const ORIGIN = { counted: 'Counted', chosen: 'Chosen', computed: 'Computed', learned: 'Learned', given: 'Given' }
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')

  class Player {
    constructor(root, lesson, opts = {}) {
      readPalette()
      this.root = root
      this.lesson = lesson
      this.opts = opts
      this.state = { ...(lesson.state || {}), ...(opts.state || {}) }
      this.answered = new Set()
      this.t = 0
      this.playing = false
      this.cache = new Map()
      root.classList.add('player')
      root.innerHTML = `
        <div class="stage"><svg viewBox="0 0 ${W} ${H}" role="img"><g class="back"></g><g class="front"></g></svg></div>
        <div class="controls">
          <button class="play" aria-label="Play">${icon.play}</button>
          <button class="prevb" aria-label="Previous step">${icon.prev}</button>
          <button class="nextb" aria-label="Next step">${icon.next}</button>
          <div class="scrub"><input type="range" min="0" step="0.01" aria-label="Film position"><div class="ticks"></div></div>
          <span class="time"></span>
          <button class="mute" aria-label="Mute narration" aria-pressed="false">${icon.sound}</button>
          <button class="full" aria-label="Full screen">${icon.full}</button>
        </div>
        <div class="captionbar"><p class="cap" aria-live="polite"></p><div class="ask"></div><p class="why" hidden></p></div>`
      this.svg = root.querySelector('svg')
      this.capEl = root.querySelector('.cap')
      this.askEl = root.querySelector('.ask')
      this.whyEl = root.querySelector('.why')
      this.range = root.querySelector('input[type=range]')
      this.playBtn = root.querySelector('.play')
      this.svg.setAttribute('aria-label', lesson.title)
      this.audio = new Audio()
      this.audio.preload = 'auto'
      this.audio.addEventListener('error', () => {
        if (this.clip && this.audio.error) this.voiceFailed()
      })
      this.muted = localStorage.getItem('guide-muted') === '1'
      this.bind()
      this.build()
      this.seek(opts.at === 'end' ? this.film.total : 0)
    }
    build(keep) {
      const f = this.lesson.film(this.state)
      // Tinkering keeps every beat's length, so the playhead stays on the same moment.
      if (keep && keep.beats.length === f.beats.length) f.beats.forEach((b, i) => { b.dur = keep.beats[i].dur })
      this.film = timing(f)
      this.range.max = this.film.total
      const ticks = this.root.querySelector('.ticks')
      this.root.querySelector('.mute').hidden = this.opts.export || !this.film.beats.some(b => b.voice)
      ticks.innerHTML = this.film.beats.filter(b => b.cap !== undefined || b.ask).map(b =>
        `<i class="${b.ask ? 'q' : ''}" style="left:${100 * b.end / this.film.total}%"></i>`).join('')
    }
    bind() {
      this.playBtn.onclick = () => this.playing ? this.pause() : this.play()
      this.root.querySelector('.prevb').onclick = () => this.step(-1)
      this.root.querySelector('.nextb').onclick = () => this.step(1)
      const mute = this.root.querySelector('.mute')
      const showMute = () => {
        mute.innerHTML = this.muted ? icon.muted : icon.sound
        mute.setAttribute('aria-pressed', this.muted)
        mute.setAttribute('aria-label', this.muted ? 'Turn narration on' : 'Mute narration')
      }
      showMute()
      mute.onclick = () => {
        this.muted = !this.muted
        localStorage.setItem('guide-muted', this.muted ? '1' : '0')
        showMute()
        this.hush()
        if (this.playing) this.startVoice()
      }
      const full = this.root.querySelector('.full')
      if (!this.root.requestFullscreen) full.hidden = true
      full.onclick = () => document.fullscreenElement ? document.exitFullscreen()
        : this.root.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {})
      // Phones: crop the empty margins so text stays readable.
      this.fit = () => this.svg.setAttribute('viewBox', this.root.clientWidth < 600 && !document.fullscreenElement ? '90 0 780 540' : `0 0 ${W} ${H}`)
      this.fit()
      this.ro = new ResizeObserver(this.fit)
      this.ro.observe(this.root)
      this.range.oninput = () => { this.pause(); this.seek(+this.range.value) }
      this.svg.addEventListener('pointerdown', e => {
        const g = e.target.closest('[data-knob]')
        if (!g) return
        e.preventDefault()
        const k = JSON.parse(g.dataset.knob)
        this.pause()
        this.svg.setPointerCapture(e.pointerId)
        const scale = W / this.svg.getBoundingClientRect().width
        const from = this.state[k.key] ?? k.min, x0 = e.clientX
        const dp = String(k.step).split('.')[1]?.length || 0
        this.drag = { moved: false }
        const move = ev => {
          const steps = Math.round((ev.clientX - x0) * scale / (k.px ?? 24))
          if (steps) this.drag.moved = true
          const v = +clamp(from + steps * k.step, k.min, k.max).toFixed(dp)
          if (v === this.state[k.key]) return
          this.state[k.key] = v
          this.tinkered = true
          this.build(this.film)
          this.seek(this.t)
        }
        const up = () => {
          this.dragEnded = performance.now()  // the click that follows a drag is not a play/pause click
          this.svg.removeEventListener('pointermove', move)
          this.svg.removeEventListener('pointerup', up)
          this.svg.removeEventListener('pointercancel', up)
          if (!this.drag.moved) this.showWhy('', k.hint || 'Drag this number left or right to change it. Everything that depends on it updates.')
        }
        this.svg.addEventListener('pointermove', move)
        this.svg.addEventListener('pointerup', up)
        this.svg.addEventListener('pointercancel', up)
      })
      this.svg.addEventListener('click', e => {
        if (e.target.closest('[data-knob]') || performance.now() - (this.dragEnded ?? -1e9) < 250) return
        const g = e.target.closest('[data-why]')
        if (!g) return this.playing ? this.pause() : this.play()
        this.pause()
        this.showWhy(g.dataset.origin, g.dataset.why)
      })
      this.askEl.addEventListener('click', e => {
        const b = e.target.closest('button[data-v]')
        if (!b) return
        const beat = this.current.ask
        this.state[beat.ask.key] = JSON.parse(b.dataset.v)
        this.answered.add(beat.ask.key)
        const at = beat.end
        this.build()
        this.seek(at + .001)
        this.play()
      })
      this.keys = e => {
        if (!this.root.isConnected) return removeEventListener('keydown', this.keys)
        if (e.target.closest('input,textarea') && e.target !== this.range) return
        if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); this.playing ? this.pause() : this.play() }
        if (e.key === 'ArrowRight' && e.target !== this.range) this.step(1)
        if (e.key === 'ArrowLeft' && e.target !== this.range) this.step(-1)
      }
      addEventListener('keydown', this.keys)
    }
    showWhy(origin, why) {
      this.whyEl.hidden = false
      this.whyEl.innerHTML = (ORIGIN[origin] ? `<b>${ORIGIN[origin]}.</b> ` : '') + why
    }
    step(dir) {
      this.pause()
      const ends = [0, ...this.film.beats.map(b => b.end)]
      const t = this.t
      const target = dir > 0 ? ends.find(e => e > t + .05) : [...ends].reverse().find(e => e < t - .05)
      this.seek(target ?? (dir > 0 ? this.film.total : 0))
    }
    seek(t) {
      this.hush()
      this.frame(t)
      if (this.playing) this.startVoice()
    }
    frame(t) {
      this.t = clamp(t, 0, this.film.total)
      const now = stateAt(this.film, this.t)
      this.current = now
      draw(this.svg, now.S, this.cache)
      this.range.value = this.t
      this.root.querySelector('.time').textContent = fmt(this.t) + ' / ' + fmt(this.film.total)
      const beat = this.film.beats[now.index]
      if (this.opts.export && beat?.ask && this.t <= beat.end + .02) now.cap = beat.ask.q
      if (this.tinkered) now.cap = 'You changed a number, and everything that depends on it updated. Press play to go on with the film’s own numbers.'
      this.root.classList.toggle('tinkered', !!this.tinkered)
      if (this.capEl.textContent !== now.cap) {
        this.capEl.textContent = now.cap
        this.whyEl.hidden = true
      }
      const ask = now.ask && !this.opts.export && Math.abs(this.t - now.ask.end) < .02 ? now.ask : null
      this.askEl.innerHTML = ask ? `<p class="q">${ask.ask.q}</p><div class="choices">${ask.ask.choices.map(([v, label]) =>
        `<button data-v='${JSON.stringify(v)}' aria-pressed="${this.answered.has(ask.ask.key) && this.state[ask.ask.key] === v}">${label}</button>`).join('')}</div>` : ''
      this.root.classList.toggle('asking', !!ask)
      this.root.classList.toggle('ended', this.t >= this.film.total - .001)
      if (this.opts.onFrame) this.opts.onFrame(this)
    }
    hush() {
      this.request = this.clip = this.queued = null
      this.audio.pause()
    }
    say(clip, offset = 0) {
      const a = this.audio
      if (this.clip !== clip) {
        this.clip = clip
        if (this.queued !== clip || a.error || offset > 0) {
          a.src = voice.dir + clip.key + '.mp3' + (offset > 0 ? '#t=' + offset : '')
        }
        this.queued = null
      } else if (a.ended) return
      const request = this.request = a.play()
      request.catch(() => {
        if (this.request !== request) return  // superseded by a pause, seek or another lesson
        this.voiceFailed()
      })
    }
    voiceFailed() {
      const question = this.current.ask?.askVoice === this.clip
      this.pause()
      this.hush()
      this.whyEl.hidden = false
      this.whyEl.textContent = question
        ? 'The question audio could not play. You can still choose an answer.'
        : 'Narration could not play. Press play to retry or mute to continue.'
    }
    startVoice() {
      if (this.muted || this.opts.export) return
      const beat = this.film.beats[this.current.index]
      const off = this.t - beat.start
      if (beat.voice && (this.clip === beat.voice || off < beat.voice.d)) {
        this.say(beat.voice, off > .05 ? off : 0)
      }
    }
    // Speech owns the clock, including while the browser is waiting for data.
    // Only the quiet part of a beat advances on animation time.
    advance(elapsed) {
      const beat = this.film.beats[this.current.index]
      if (this.clip) {
        if (!this.audio.ended) {
          return Math.max(this.t, beat.start + Math.min(this.audio.currentTime, this.clip.d))
        }
        this.clip = null
        // Use the gap after a sentence to load the next one on the same element.
        const next = this.film.beats[this.current.index + 1]
        this.queued = next?.voice || next?.askVoice
        if (this.queued) this.audio.src = voice.dir + this.queued.key + '.mp3'
        return beat.start + beat.voice.d
      }
      // Exact boundaries belong to the previous frame. Enter one beat at a
      // time, even after a suspended tab, and always start new speech at zero.
      const next = this.t + elapsed
      return next > beat.end ? beat.end + .001 : next
    }
    play() {
      if (this.playing) return
      if (this.clip && this.clip !== this.film.beats[this.current.index].voice) this.hush()
      if (this.tinkered) {
        this.tinkered = false
        this.state = { ...(this.lesson.state || {}), ...(this.opts.state || {}), ...Object.fromEntries([...this.answered].map(k => [k, this.state[k]])) }
        this.build()
        this.seek(this.t)
      }
      if (this.t >= this.film.total - .001) this.seek(0)
      this.playing = true
      this.startVoice()
      this.playBtn.innerHTML = icon.pause
      this.playBtn.setAttribute('aria-label', 'Pause')
      this.whyEl.hidden = true
      let last = performance.now()
      const tick = now => {
        if (!this.playing) return
        const next = this.advance(Math.max(0, now - last) / 1000)
        last = now
        // Stop exactly at a question the learner hasn't answered yet.
        const beat = this.film.beats[this.current.index]
        if (beat.ask && this.t < beat.end && next >= beat.end && !this.answered.has(beat.ask.key)) {
          this.frame(beat.end); this.pause()
          if (beat.askVoice && !this.muted) this.say(beat.askVoice)
          return
        }
        if (next >= this.film.total) { this.frame(this.film.total); this.pause(); this.opts.onEnd?.(this); return }
        if (next !== this.t) this.frame(next)
        if (next > beat.end) this.startVoice()
        this.raf = requestAnimationFrame(tick)
      }
      this.raf = requestAnimationFrame(tick)
    }
    pause() {
      this.playing = false
      cancelAnimationFrame(this.raf)
      this.playBtn.innerHTML = icon.play
      this.playBtn.setAttribute('aria-label', 'Play')
      this.request = null
      this.audio.pause()
    }
    destroy() { this.pause(); this.hush(); this.audio.removeAttribute('src'); this.ro?.disconnect(); removeEventListener('keydown', this.keys) }
    // The last frame, for thumbnails and hand-offs.
    endState() { return stateAt(this.film, this.film.total).S }
  }

  const icon = {
    play: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 5h2.5v14H5zM19 5v14L9 12z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M16.5 5H19v14h-2.5zM5 5v14l10-7z" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke-linecap="round"/></svg>',
    muted: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
  }

  // A still frame, for chain thumbnails.
  function still(svgHost, lesson, state, t = Infinity) {
    readPalette()
    const film = timing(lesson.film({ ...(lesson.state || {}), ...(state || {}) }))
    svgHost.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><g class="back"></g><g class="front"></g></svg>`
    draw(svgHost.querySelector('svg'), stateAt(film, Math.min(t, film.total)).S, new Map())
  }

  window.Engine = { Player, still, stateAt, timing, W, H, voice, spoken, voiceKey }
})()
