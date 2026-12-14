// Chain — "Why does a network need layers?" One neuron, the straight cut it makes,
// XOR, a hidden layer, why the bend matters, and how a middle weight gets its slope.
// One diagram persists across all six films. Every number is computed here.
(function () {
  const K = Kit
  const { all, each, range, num } = K
  const ok = (s, key, right) => s[key] === undefined ? '' : (s[key] === right ? 'Right. ' : 'Not quite. ')

  // ---------- the switch world ----------
  const CASES = [[0, 0], [0, 1], [1, 0], [1, 1]]            // table order: (A, B)
  const GOALS = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], XOR: [0, 1, 1, 0] }
  const step = z => z > 0 ? 1 : 0
  const sig = z => 1 / (1 + Math.exp(-z))
  const ACT = { step, none: z => z, sig }
  const AND = { w: [1, 1], b: -1.5 }, OR = { w: [1, 1], b: -.5 }, OUT = { w: [1, -1], b: -.5 }
  const zOf = (n, x) => n.w[0] * x[0] + n.w[1] * x[1] + n.b
  const net = (c, act, h1 = OR) => {
    const z1 = zOf(h1, c), z2 = zOf(AND, c), y1 = ACT[act](z1), y2 = ACT[act](z2)
    const zo = zOf(OUT, [y1, y2])
    return { z1, z2, y1, y2, zo, yo: ACT[act](zo) }
  }
  const right = n => CASES.filter((c, i) => step(zOf(n, c)) === GOALS.XOR[i]).length

  // ---------- writing numbers ----------
  const fmt = (v, d = 2) => num(v, d, true)
  const exactAt = (v, d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-9
  const par = (v, d) => v < 0 ? `(${fmt(v, d)})` : fmt(v, d)
  // "1 × 1 + 0 × 1 − 1.5 = −0.5", with ≈ whenever a shown number was rounded.
  // d: digits for the inputs; dz: digits for the result.
  function eq(n, x, d = 2, dz = 2) {
    const z = zOf(n, x), rounded = !x.every(v => exactAt(v, d)) || !exactAt(z, dz)
    const bias = n.b ? (n.b < 0 ? ' − ' : ' + ') + fmt(Math.abs(n.b)) : ''
    return `${fmt(x[0], d)} × ${par(n.w[0])} + ${fmt(x[1], d)} × ${par(n.w[1])}${bias} ${rounded ? '≈' : '='} ${fmt(z, dz)}`
  }
  // The sigmoid of a sum, worked to five places so the shown three-place value can be checked.
  const sigWhy = (z, y) => `Computed: sigmoid(${fmt(z, 5)}) = 1 ÷ (1 + e^${par(-z, 5)}) ≈ ${fmt(y, 5)}, shown as ${fmt(y, 3)}.`
  const T = (text, x, y, size, o = {}) => ({ kind: 'text', text, x, y, size, weight: 600, ...o })
  const given = why => ({ origin: 'given', why })
  const computed = why => ({ origin: 'computed', why })
  const chosen = why => ({ origin: 'chosen', why })

  // ---------- geometry ----------
  // An arrow from p to q that stops r0 short of p and r1 short of q.
  const link = (p, q, r0, r1) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d
    return { x: p[0] + ux * r0, y: p[1] + uy * r0, dx: dx - ux * (r0 + r1), dy: dy - uy * (r0 + r1) }
  }
  // A point t of the way from p to q, pushed off sideways (positive = left of travel).
  const along = (p, q, t, off) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy)
    return { x: p[0] + dx * t + dy / d * off, y: p[1] + dy * t - dx / d * off }
  }
  // Layout 1: one neuron. Layout 2: a hidden layer.
  const P1 = { A: [178, 190], B: [178, 350], N: [350, 270], L: [525, 270] }
  const P2 = { A: [150, 150], B: [150, 360], N: [300, 150], M: [300, 360], L: [378, 150], h2: [378, 360], O: [520, 255], Y: [600, 255] }
  // The 2×2 picture of the four settings: A across, B up.
  const PIC1 = { x: 660, y: 370, s: 150, cw: 54, ch: 48, lo: -.32, hi: 1.32, tick: 26 }
  const PIC2 = { x: 712, y: 330, s: 130, cw: 50, ch: 44, lo: -.2, hi: 1.2, tick: 56 }
  const px = (P, a) => P.x + P.s * a, py = (P, b) => P.y - P.s * b
  // Where a neuron's sum is exactly 0, clipped to the picture.
  function cutLine(P, n, lo = P.lo, hi = P.hi) {
    const [w1, w2] = n.w, b = n.b, pts = []
    if (w2) for (const a of [lo, hi]) { const v = -(w1 * a + b) / w2; if (v >= lo - 1e-9 && v <= hi + 1e-9) pts.push([a, v]) }
    if (w1) for (const v of [lo, hi]) { const a = -(w2 * v + b) / w1; if (a >= lo - 1e-9 && a <= hi + 1e-9) pts.push([a, v]) }
    const u = pts.filter((p, i) => pts.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6) === i).sort((p, q) => p[0] - q[0] || q[1] - p[1])
    const [p, q] = [u[0], u[u.length - 1]]
    return { x: px(P, p[0]), y: py(P, p[1]), dx: px(P, q[0]) - px(P, p[0]), dy: py(P, q[1]) - py(P, p[1]) }
  }
  // A "light on" tag on the lit side of the cut, close to the line and clear of the corners.
  function onSide(P, n) {
    const [w1, w2] = n.w, len = Math.hypot(w1, w2)
    let best = null
    for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) {
      const a = -.25 + 1.5 * i / 40, b = -.25 + 1.5 * j / 40
      const dist = (w1 * a + w2 * b + n.b) / len * P.s          // px from the line, + = lit side
      const reach = Math.abs(w1) / len * 38 + Math.abs(w2) / len * 11   // half the tag, measured across the line
      if (dist - reach < 8 || dist - reach > 22) continue
      const x = px(P, a), y = py(P, b)
      const clear = CASES.every(([ca, cb]) => Math.abs(x - px(P, ca)) > P.cw / 2 + 42 || Math.abs(y - py(P, cb)) > P.ch / 2 + 14)
      if (!clear) continue
      const d = Math.hypot(x - px(P, .5), y - py(P, .5))
      if (!best || d < best.d) best = { x, y, d }
    }
    return best ? { x: best.x, y: best.y } : { x: px(P, .5), y: py(P, .5) }
  }

  // ---------- pieces of the diagram ----------
  const input = v => ({ text: String(v), fill: 'paper', ...given('The switch setting we are tracing: 0 = off, 1 = on.') })
  const lightCell = (on, why) => ({ text: String(on), fill: on ? 'sky' : 'paper', tc: 'ink', ...computed(why) })
  const weightText = (v, why) => ({ text: '× ' + fmt(v), ...chosen(why) })
  const biasText = (v, why) => ({ text: 'bias ' + fmt(v), ...chosen(why) })

  // The table of four settings (films 1–2).
  const TB = K.grid('T', { x: 728, y: 300, rows: ['', '', '', ''], cols: ['A', 'B', 'goal', 'sum', 'light'], cw: 54, ch: 48, size: 24, labelSize: 20 })
  const GOAL = range(4, r => TB.cell(r, 2))
  const tableIn = () => Object.fromEntries(CASES.flatMap((c, r) => [0, 1].map(k => [TB.cell(r, k),
    { text: String(c[k]), ...given('One of the four ways to set two on/off switches.') }])))
  const GOAL_WHY = { AND: 'AND: on only when both switches are on.', OR: 'OR: on when at least one switch is on.', XOR: 'XOR: on when exactly one switch is on.' }
  const goalCells = name => Object.fromEntries(GOAL.map((id, r) => [id, { text: String(GOALS[name][r]), fill: GOALS[name][r] ? 'sky' : 'paper', ...given('What we want. ' + GOAL_WHY[name]) }]))
  const sumCells = n => Object.fromEntries(CASES.map((c, r) => [TB.cell(r, 3), { text: fmt(zOf(n, c)), ...computed(`Computed: ${eq(n, c)}.`) }]))
  const lightCells = (n, cut = 0) => Object.fromEntries(CASES.map((c, r) => {
    const z = zOf(n, c), on = step(z - cut)
    return [TB.cell(r, 4), { ...lightCell(on, `Computed: the sum ${fmt(z)} is ${on ? 'above' : 'not above'} ${cut}.`) }]
  }))
  const rowMark = r => Object.fromEntries(range(4, k => [[TB.cell(k, 0), { fill: k === r ? 'soft' : 'paper' }], [TB.cell(k, 1), { fill: k === r ? 'soft' : 'paper' }]]).flat())

  // One neuron traced on one setting.
  function trace1(n, c, cut = 0) {
    const z = zOf(n, c), on = step(z - cut)
    return {
      A: input(c[0]), B: input(c[1]),
      Nz: { text: fmt(z), ...computed(`Computed: ${eq(n, c)}.`) },
      L: lightCell(on, `Computed: the sum ${fmt(z)} is ${on ? 'above' : 'not above'} ${cut}.`),
      F: { text: eq(n, c), ...computed('Computed: each switch times its weight, added up, plus the bias.') }
    }
  }
  const noLight = t => { const { L, ...rest } = t; return rest }
  const W_AND = 'Chosen by hand: equal weights, so both switches count the same.'
  const BIAS_AND = 'Chosen by hand: a cutoff of 1.5, halfway between the sums 1 and 2, so the bias is −1.5.'
  const BIAS_OR = 'Chosen by hand: a cutoff of 0.5, halfway between the sums 0 and 1, so the bias is −0.5.'
  const neuronShows = (n, why) => ({ wA: weightText(n.w[0], why), wB: weightText(n.w[1], why), bias: biasText(n.b, why) })

  // The picture: the goal cells become its corners.
  const corner = (P, r) => ({ x: px(P, CASES[r][0]), y: py(P, CASES[r][1]), w: P.cw, h: P.ch })
  const tickWhy = given('0 = off, 1 = on.')
  const picFrame = (P, o) => ({
    ta0: { x: px(P, 0), y: P.y + P.ch / 2 + P.tick, o }, ta1: { x: px(P, 1), y: P.y + P.ch / 2 + P.tick, o },
    tb0: { x: px(P, 0) - P.cw / 2 - 22, y: py(P, 0), o }, tb1: { x: px(P, 0) - P.cw / 2 - 22, y: py(P, 1), o },
    axA: { x: px(P, .5), y: P.y + P.ch / 2 + P.tick, o }, axB: { x: px(P, 0) - P.cw / 2 - 22, y: py(P, .5), o }
  })
  const picObjs = () => ({
    ...Object.fromEntries(['ta0', 'ta1', 'tb0', 'tb1'].map(id => [id, T(id.slice(-1), 0, 0, 20, { weight: 560, tc: 'muted', ...tickWhy })])),
    axA: T('A', 0, 0, 22, { weight: 700 }), axB: T('B', 0, 0, 22, { weight: 700 }),
    cut: { kind: 'line', ...cutLine(PIC1, OR), color: 'blue', sw: 3, k: 0, o: 0 },
    cutOn: T('light on', 0, 0, 18, { weight: 600, tc: 'blue', o: 0 }),
    score: T('', px(PIC1, .5), 474, 22, { weight: 640, o: 0 })
  })
  const cutTo = (P, n) => ({ cut: { ...cutLine(P, n), k: 1, o: 1 }, cutOn: { ...onSide(P, n), o: 1 } })
  const scoreText = n => ({ text: `right: ${right(n)} of 4`, ...computed('Counted: corners where this neuron’s light matches the goal.') })

  // ---------- H1 · neuron ----------
  Guide.lesson({
    id: 'hid-neuron', chain: 'hidden', title: 'How can a few numbers decide AND?', term: 'Artificial neuron', gives: 'AND neuron',
    handoff: 'The AND neuron carries over.',
    notes: ['Multiply each input by a <b>weight</b>, add them up with a <b>bias</b>, and switch on if the result is above 0: that is a simple <b>artificial neuron</b>. With this hard on/off cut it is the classic <b>perceptron</b>.',
      'We chose these weights by hand. In a real network, training finds them.'],
    film(s) {
      const tag = s.cut === undefined ? '' : s.cut === 1 ? 'Right. ' : `Not quite: above ${s.cut} ${s.cut === 0 ? 'lights three' : 'lights none'}. `
      return K.film()
        .add({
          Al: T('A', 130, P1.A[1], 28, { weight: 700, anchor: 'end' }), Bl: T('B', 130, P1.B[1], 28, { weight: 700, anchor: 'end' }),
          A: { kind: 'cell', x: P1.A[0], y: P1.A[1], w: 60, h: 60, size: 30, weight: 680, ...input(1) },
          B: { kind: 'cell', x: P1.B[0], y: P1.B[1], w: 60, h: 60, size: 30, weight: 680, ...input(1) },
          aA: { kind: 'arrow', ...link(P1.A, P1.N, 40, 54), k: 0, color: 'ink', sw: 2.5 },
          aB: { kind: 'arrow', ...link(P1.B, P1.N, 40, 54), k: 0, color: 'ink', sw: 2.5 },
          wA: T('', 0, 0, 22, { ...along(P1.A, P1.N, .5, 24), weight: 660, tc: 'blue', o: 0 }),
          wB: T('', 0, 0, 22, { ...along(P1.B, P1.N, .5, -24), weight: 660, tc: 'blue', o: 0 }),
          N: { kind: 'shape', shape: 'circle', r: 46, x: P1.N[0], y: P1.N[1], fill: 'paper', stroke: 'ink', sw: 2, o: 0 },
          Nz: T('', P1.N[0], P1.N[1], 28, { weight: 700, o: 0 }),
          bias: T('', P1.N[0], P1.N[1] + 72, 20, { weight: 640, tc: 'blue', o: 0 }),
          aO: { kind: 'arrow', ...link(P1.N, P1.L, 50, 38), k: 0, color: 'ink', sw: 2.5 },
          L: { kind: 'cell', x: P1.L[0], y: P1.L[1], w: 60, h: 60, size: 30, weight: 700, text: '', fill: 'paper' },
          Ll: T('light', P1.L[0], P1.L[1] - 50, 18, { weight: 540, tc: 'muted' }),
          Lr: T('on if sum > 0', P1.L[0], P1.L[1] + 52, 18, { weight: 540, tc: 'muted', o: 0, ...chosen('Chosen: the cut sits at 0. The bias shifts the sum instead.') }),
          F: T('', 330, 462, 24, { o: 0 })
        })
        .add(Object.fromEntries(Object.entries(TB.objs).map(([id, p]) => [id, { ...p, o: 0 }])))
        .add(Object.fromEntries(Object.entries({ ...tableIn(), ...goalCells('AND') }).map(([id, p]) => [id, { ...TB.objs[id], ...p, o: 0 }])))
        .say('Two switches, A and B, each off (0) or on (1). We want a light that comes on only when both are on.', { dur: 5 })
        .beat('Two switches can be set four ways. The light should come on for just one of them.',
          all(each([...TB.col(0), ...TB.col(1), ...TB.col(2), 'Tc0', 'Tc1', 'Tc2'], { o: 1 }), rowMark(3)), { dur: 4.6 })
        .beat('Simplest idea: multiply each switch by a number, a weight, and add. We choose 1 for both weights.',
          all({ aA: { k: 1 }, aB: { k: 1 }, N: { o: 1 } }, each(['wA', 'wB'], { o: 1, ...weightText(1, W_AND) })), { dur: 5 })
        .beat('For A = 1 and B = 1: 1 × 1 + 1 × 1 = 2.', all(noLight(trace1({ w: [1, 1], b: 0 }, [1, 1])), { Nz: { o: 1 }, F: { o: 1 } }), { dur: 4 })
        .beat('The same for all four settings: the sums are 0, 1, 1 and 2.',
          all(sumCells({ w: [1, 1], b: 0 }), each([...TB.col(3), 'Tc3'], (i) => ({ o: 1, $at: [i * .12, .5 + i * .1] }))), { dur: 4.4 })
        .ask('Only the sum of 2 should light up. Turn the light on when the sum is above…', 'cut', [[0, '0'], [1, '1'], [2, '2']])
        .beat(tag + 'Above 1. The sums 0 and 1 stay off; only 2 lights up.',
          all(lightCells({ w: [1, 1], b: 0 }, 1), each([...TB.col(4), 'Tc4'], { o: 1 }), { aO: { k: 1 } },
            { L: lightCell(1, 'Computed: the sum 2 is above 1.') }), { dur: 4.8 })
        .beat('Tidier: put the cutoff at 1.5, halfway between 1 and 2. Subtract 1.5 from the sum and test whether it’s above 0.',
          all(sumCells(AND), lightCells(AND), trace1(AND, [1, 1]), { bias: { o: 1, ...biasText(-1.5, BIAS_AND) } }), { dur: 5.4 })
        .beat('That −1.5 is the bias. Our neurons all use one rule: the light is on if the sum, bias included, is above 0.',
          { Lr: { o: 1 } }, { dur: 4.6 })
        .beat('Check A = 0, B = 1: 0 × 1 + 1 × 1 − 1.5 = −0.5. Below 0, so the light stays off.',
          all(trace1(AND, [0, 1]), rowMark(1)), { dur: 5 })
        .say(`Weights, a bias, and a cut at 0: that is one artificial neuron. This one computes AND.`, { dur: 4.4 })
        .done()
    }
  })

  // ---------- H2 · one straight cut ----------
  const W_OR = 'Chosen by hand: the same weights as for AND.'
  Guide.lesson({
    id: 'hid-cut', chain: 'hidden', title: 'What does one neuron draw?', term: 'Decision boundary', gives: 'one straight cut',
    handoff: 'The picture of four corners carries over.',
    notes: ['The line where a neuron’s sum is exactly 0 is its <b>decision boundary</b>. For a neuron like ours, with a hard cut and at least one weight that isn’t 0, two inputs give a straight line; with more inputs it is a flat cut through more dimensions (a hyperplane).',
      'The weights set the line’s direction and which side is “on”. The bias shifts it.'],
    film(s) {
      const P = PIC1
      return K.film()
        .add(K.endOf('hid-neuron'))
        .add(picObjs())
        .add(Object.fromEntries(Object.entries(picFrame(P, 0)).map(([id, p]) => [id, { ...picObjs()[id], ...p }])))
        .beat('New goal: the light comes on if at least one switch is on. That is called OR.', goalCells('OR'), { dur: 4.6 })
        .ask('Keep both weights at 1. Which bias makes it OR?', 'bias', [[-1.5, '−1.5, as before'], [-.5, '−0.5'], [.5, '+0.5']])
        .beat(ok(s, 'bias', -.5) + 'Bias −0.5. The sums become −0.5, 0.5, 0.5 and 1.5.',
          all(sumCells(OR), lightCells(OR), trace1(OR, [0, 1]), { bias: biasText(-.5, BIAS_OR) }), { dur: 5 })
        .say('Three sums are now above 0, and the lights match the goal. Same neuron, new bias: it computes OR.', { dur: 4.8 })
        .beat('Now draw the four settings as a picture: A across, B up. Each corner shows its goal.',
          all(each([...TB.col(0), ...TB.col(1), ...TB.col(3), ...TB.col(4), 'Tc0', 'Tc1', 'Tc2', 'Tc3', 'Tc4'], { o: 0, $at: [0, .4] }),
            Object.fromEntries(GOAL.map((id, r) => [id, { ...corner(P, r), $at: [.2, 1] }])), picFrame(P, 1), { F: { o: 0 } }), { dur: 5.2, move: 1.6 })
        .beat('Where is the sum exactly 0? Along a straight line: 1 × A + 1 × B − 0.5 = 0.', { cut: { k: 1, o: 1 } }, { dur: 4.8 })
        .beat('On one side the sum is above 0 and the light is on. Here that side holds exactly the three lit corners.',
          { cutOn: { ...onSide(P, OR), o: 1 } }, { dur: 5 })
        .beat('Set the bias back to −1.5 and the line slides: only one corner is past it. That is the AND neuron.',
          all(cutTo(P, AND), trace1(AND, [0, 1]), { bias: biasText(-1.5, 'Chosen by hand: the AND neuron from the last film.') }, { F: { o: 0 } }), { dur: 5.4 })
        .beat('Back to −0.5. Unless both weights are 0, our neuron makes one straight cut. Weights tilt it; the bias slides it.',
          all(cutTo(P, OR), trace1(OR, [0, 1]), { bias: biasText(-.5, BIAS_OR) }, { F: { o: 0 } }), { dur: 5.6 })
        .done()
    }
  })

  // ---------- H3 · XOR ----------
  const tries = [{ w: [1, -1], b: -.5 }, { w: [-1, 1], b: -.5 }, { w: [-1, -1], b: 1.5 }, { w: [2, 1], b: -1.5 }]
  const W_TRY = 'Chosen by us: one more attempt to find a line that works.'
  const tryOut = n => all(cutTo(PIC1, n), trace1(n, [0, 1]), { F: { o: 0 } }, neuronShows(n, W_TRY), { score: scoreText(n) })
  Guide.lesson({
    id: 'hid-xor', chain: 'hidden', title: 'Can one neuron do “either, but not both”?', term: 'XOR (not linearly separable)', gives: 'no line works',
    handoff: 'XOR still needs a solution.',
    notes: ['“On when exactly one input is on” is <b>XOR</b> (exclusive or). No single straight line separates its on-corners from its off-corners: XOR is not <b>linearly separable</b>, so one neuron with a hard cut can’t compute it.',
      'The reason is the shared middle: both diagonal pairs have the same midpoint, and everything between two points on one side of a straight line is on that side too.'],
    film(s) {
      const f = K.film()
        .add({ score: picObjs().score, F: T('', 330, 462, 24, { o: 0 }) })
        .add(K.endOf('hid-cut'))
        .add({ dg1: { kind: 'line', x: px(PIC1, 0), y: py(PIC1, 0), dx: PIC1.s, dy: -PIC1.s, color: 'muted', sw: 2, dash: '7 7', k: 0, o: 0, layer: 'back' },
          dg2: { kind: 'line', x: px(PIC1, 0), y: py(PIC1, 1), dx: PIC1.s, dy: PIC1.s, color: 'muted', sw: 2, dash: '7 7', k: 0, o: 0, layer: 'back' },
          mid: { kind: 'shape', shape: 'circle', r: 8, x: px(PIC1, .5), y: py(PIC1, .5), fill: 'blue', o: 0 } })
        .beat('New goal: on when exactly one switch is on, but not both. This is called XOR, “exclusive or”.', goalCells('XOR'), { dur: 5 })
        .beat('The OR line still has three corners on its lit side. But (1, 1) should now be off.', { score: { o: 1, ...scoreText(OR) } }, { dur: 4.6 })
        .beat('Slide to the AND bias: (1, 1) is still wrong, and now (0, 1) and (1, 0) are wrong too. Only (0, 0) is right.',
          all(cutTo(PIC1, AND), trace1(AND, [0, 1]), { F: { o: 0 } }, { bias: biasText(-1.5, 'Chosen by hand: the AND neuron.'), score: scoreText(AND) }), { dur: 4.8 })
        .ask('Can any straight line put the two lit corners on one side and the two dark ones on the other?', 'line',
          [['yes', 'Yes, with the right weights'], ['no', 'No']])
        .beat(ok(s, 'line', 'no') + 'Let’s search. Tilt the line, flip it, slide it…', tryOut(tries[0]), { dur: 4 })
      tries.slice(1).forEach(n => f.beat(undefined, tryOut(n), { dur: 1.6, lead: .1, move: .9 }))
      return f
        .beat('Never better than 3 of 4. The lit corners sit on one diagonal, the dark ones on the other.',
          all({ cut: { o: 0 }, cutOn: { o: 0 }, score: { o: 0 } }, { dg1: { k: 1, o: 1 }, dg2: { k: 1, o: 1 } }), { dur: 5 })
        .beat('Both diagonals share one middle point. A straight cut would need that point on both sides at once.', { mid: { o: 1 } }, { dur: 5.4 })
        .say('So one neuron with a hard cut can’t compute XOR from A and B. One straight cut isn’t enough.', { dur: 4.2 })
        .done()
    }
  })

  // ---------- H4 · hidden layer ----------
  const v2 = c => net(c, 'step')
  const lightWhy = (name, z) => `Computed: ${name}’s sum ${fmt(z)} is ${step(z) ? 'above' : 'not above'} 0.`
  function trace2(c, act = 'step') {
    const v = net(c, act), d = act === 'sig' ? 3 : 2
    const outLight = (y, z, name) => act === 'step' ? lightCell(y, lightWhy(name, z))
      : act === 'none' ? { text: fmt(y), fill: 'paper', ...computed(`Computed: no bend, so ${name} passes its sum ${fmt(z)} straight on.`) }
        : { text: fmt(y, 3), fill: 'paper', ...computed(sigWhy(z, y)) }
    return {
      A: input(c[0]), B: input(c[1]),
      Nz: { text: fmt(v.z1), ...computed(`Computed: ${eq(OR, c)}.`) }, L: outLight(v.y1, v.z1, 'OR'),
      Mz: { text: fmt(v.z2), ...computed(`Computed: ${eq(AND, c)}.`) }, h2: outLight(v.y2, v.z2, 'AND'),
      Oz: { text: fmt(v.zo), ...computed(`Computed: ${eq(OUT, [v.y1, v.y2], d)}.`) }, Y: outLight(v.yo, v.zo, 'the output'),
      F: { text: eq(OUT, [v.y1, v.y2], d), ...computed('Computed: OR’s light × 1 + AND’s light × (−1), plus the bias −0.5.') }
    }
  }
  const qText = (r, act) => {
    const v = net(CASES[r], act)
    return act === 'step' ? { text: 'out ' + v.yo, o: 1, tc: v.yo === GOALS.XOR[r] ? 'blue' : 'ink', ...computed(`Computed: the network’s output for A = ${CASES[r][0]}, B = ${CASES[r][1]}.`) }
      : { text: 'out ' + fmt(v.yo), o: 1, tc: 'ink', ...computed(`Computed without bends: ${eq(OUT, [v.y1, v.y2])}.`) }
  }
  const W_H = 'Chosen by hand: the OR and AND neurons from earlier films.'
  const W_O = 'Chosen by hand: count OR, subtract AND.'
  // Weight tags for the hidden layer: on the straight arrows at the middle, on the crossing ones near their ends, outside.
  const hidTags = {
    wA: along(P2.A, P2.N, .5, 16), wB: along(P2.B, P2.N, .78, -18),
    wA2: along(P2.A, P2.M, .78, 18), wB2: along(P2.B, P2.M, .5, -16)
  }
  const blank = { text: '', fill: 'paper', origin: undefined, why: undefined }

  Guide.lesson({
    id: 'hid-layer', chain: 'hidden', title: 'What if neurons feed other neurons?', term: 'Hidden layer (multi-layer perceptron)', gives: 'XOR network',
    handoff: 'The three-neuron network carries over.',
    notes: ['Neurons whose lights feed other neurons, rather than being the final answer, form a <b>hidden layer</b>. In a <b>multilayer perceptron</b> (MLP), each neuron feeds every neuron in the next layer, with no loops. One hidden layer is enough to make it an MLP.',
      'Here the two hidden neurons each make one cut, and the output neuron combines them. We chose the weights by hand. Training usually adjusts them.'],
    film(s) {
      const P = PIC2
      const traced = (c, r) => all(trace2(c), { [`q${r}`]: qText(r, 'step') })
      return K.film()
        .add({ F: T('', 330, 500, 24, { o: 0 }), cut: { ...picObjs().cut } })
        .add(K.endOf('hid-xor'))
        .add({
          n1: T('OR', P2.N[0], 70, 22, { weight: 700, o: 0 }), n2: T('AND', P2.M[0], 438, 22, { weight: 700, o: 0 }),
          M: { kind: 'shape', shape: 'circle', r: 36, x: P2.M[0], y: P2.M[1], fill: 'paper', stroke: 'ink', sw: 2, o: 0 },
          Mz: T('', P2.M[0], P2.M[1], 24, { weight: 700, o: 0 }),
          aA2: { kind: 'arrow', ...link(P2.A, P2.M, 38, 42), k: 0, color: 'ink', sw: 2.5 },
          aB2: { kind: 'arrow', ...link(P2.B, P2.M, 34, 42), k: 0, color: 'ink', sw: 2.5 },
          wA2: T('', 0, 0, 18, { ...hidTags.wA2, weight: 660, tc: 'blue', o: 0 }),
          wB2: T('', 0, 0, 18, { ...hidTags.wB2, weight: 660, tc: 'blue', o: 0 }),
          bias2: T('', P2.M[0], 414, 18, { weight: 640, tc: 'blue', o: 0 }),
          h2: { kind: 'cell', x: P2.h2[0], y: P2.h2[1], w: 64, h: 50, size: 24, weight: 700, text: '', fill: 'paper', o: 0 },
          O: { kind: 'shape', shape: 'circle', r: 38, x: P2.O[0], y: P2.O[1], fill: 'paper', stroke: 'ink', sw: 2, o: 0 },
          Oz: T('', P2.O[0], P2.O[1], 24, { weight: 700, o: 0 }),
          aH1: { kind: 'arrow', ...link(P2.L, P2.O, 36, 44), k: 0, color: 'ink', sw: 2.5 },
          aH2: { kind: 'arrow', ...link(P2.h2, P2.O, 36, 44), k: 0, color: 'ink', sw: 2.5 },
          v1: T('', 0, 0, 18, { ...along(P2.L, P2.O, .55, 16), weight: 660, tc: 'blue', o: 0 }),
          v2: T('', 0, 0, 18, { ...along(P2.h2, P2.O, .55, 16), weight: 660, tc: 'blue', o: 0 }),
          biasO: T('', P2.O[0] + 8, P2.O[1] + 58, 18, { weight: 640, tc: 'blue', o: 0 }),
          Y: { kind: 'cell', x: P2.Y[0], y: P2.Y[1], w: 64, h: 54, size: 26, weight: 700, text: '', fill: 'paper', o: 0 },
          Yl: T('output', P2.Y[0] + 6, P2.Y[1] - 46, 18, { weight: 540, tc: 'muted', o: 0 }),
          cut2: { kind: 'line', ...cutLine(P, AND), color: 'blue', sw: 3, k: 0, o: 0 },
          ...Object.fromEntries(range(4, r => [`q${r}`, T('', px(P, CASES[r][0]), py(P, CASES[r][1]) + (CASES[r][1] ? -36 : 36), 18, { weight: 640, o: 0 })]))
        })
        .beat('One straight cut isn’t enough. Idea: two neurons, each making its own cut, and a third that reads their lights.',
          all(
            { Al: { x: 112, y: P2.A[1] }, Bl: { x: 112, y: P2.B[1] }, A: { x: P2.A[0], y: P2.A[1], w: 56, h: 56, ...blank }, B: { x: P2.B[0], y: P2.B[1], w: 56, h: 56, ...blank } },
            { aA: link(P2.A, P2.N, 34, 42), aB: link(P2.B, P2.N, 38, 42), wA: { ...hidTags.wA, size: 18 }, wB: { ...hidTags.wB, size: 18 } },
            { N: { x: P2.N[0], y: P2.N[1], r: 36 }, Nz: { x: P2.N[0], y: P2.N[1], size: 24, text: '', origin: undefined, why: undefined }, bias: { x: P2.N[0], y: 94, size: 18 } },
            { aO: { o: 0 }, Ll: { o: 0 }, Lr: { o: 0 }, L: { x: P2.L[0], y: P2.L[1], w: 64, h: 50, size: 24, ...blank }, F: { y: 500 } },
            Object.fromEntries(GOAL.map((id, r) => [id, corner(P, r)])), picFrame(P, 1),
            { dg1: { o: 0 }, dg2: { o: 0 }, mid: { o: 0 }, cut: { o: 0, ...cutLine(P, OR), k: 0 }, cutOn: { o: 0 } }), { dur: 5.6, move: 1.6 })
        .beat('The first is our OR neuron: weights 1 and 1, bias −0.5. Its cut leaves (0, 0) on the dark side.',
          all(neuronShows(OR, W_H), { n1: { o: 1 }, cut: { k: 1, o: 1 } }), { dur: 5 })
        .beat('Add a second neuron: AND, the same weights with bias −1.5. Its cut leaves only (1, 1) on the lit side.',
          all({ M: { o: 1 }, Mz: { o: 1 }, aA2: { k: 1 }, aB2: { k: 1 }, h2: { o: 1 }, n2: { o: 1 }, cut2: { k: 1, o: 1 } },
            { wA2: { o: 1, ...weightText(1, W_H) }, wB2: { o: 1, ...weightText(1, W_H) }, bias2: { o: 1, ...biasText(-1.5, W_H) } }), { dur: 5.4 })
        .beat('A third neuron reads both lights: OR’s with weight 1, AND’s with weight −1, plus a bias of −0.5.',
          all({ O: { o: 1 }, Oz: { o: 1 }, aH1: { k: 1 }, aH2: { k: 1 }, Y: { o: 1 }, Yl: { o: 1 } },
            { v1: { o: 1, ...weightText(1, W_O) }, v2: { o: 1, ...weightText(-1, W_O) }, biasO: { o: 1, ...biasText(-.5, W_O) } }), { dur: 5.2 })
        .ask('What does it output for A = 1, B = 1?', 'out11', [[0, '0, off'], [1, '1, on']])
        .beat(ok(s, 'out11', 0) + 'Off. Both hidden lights are on, and AND’s −1 cancels OR’s +1: 1 − 1 − 0.5 = −0.5.',
          all(traced([1, 1], 3), { F: { o: 1 } }), { dur: 5.6, move: 1.4 })
        .beat('A = 0, B = 1: only OR lights up. 1 − 0 − 0.5 = 0.5, so the output is on.', traced([0, 1], 1), { dur: 4.8, move: 1.4 })
        .beat('A = 1, B = 0: the same. On.', traced([1, 0], 2), { dur: 3.2, move: 1.2 })
        .beat('Both off: neither hidden light is on, the output sum is −0.5, off. All four match XOR.', traced([0, 0], 0), { dur: 5, move: 1.4 })
        .say('In the picture, the lit corners are exactly the ones between the two cuts. Two cuts, combined, make a band.', { dur: 5.2 })
        .say('The OR and AND neurons are a hidden layer: their lights are neither the input nor the answer.', { dur: 4.6 })
        .done()
    }
  })

  // ---------- H5 · the bend ----------
  const PL = { y: 464, h: 54, w: 130 }
  const zeroY = (y, h, r) => y + h - (0 - r[0]) / (r[1] - r[0]) * h
  const plotAt = (x, f, d, r, o = {}) => ({ kind: 'plot', x, y: PL.y, w: PL.w, h: PL.h, domain: d, range: r, f, color: 'blue', sw: 3, k: 1, ...o })
  const relu = z => Math.max(0, z)
  const ALG1 = '1 × (A + B − 0.5) − 1 × (A + B − 1.5) − 0.5'
  const coefA = OUT.w[0] * OR.w[0] + OUT.w[1] * AND.w[0], coefB = OUT.w[0] * OR.w[1] + OUT.w[1] * AND.w[1]
  const coef0 = OUT.w[0] * OR.b + OUT.w[1] * AND.b + OUT.b
  const ALG2 = `= ${fmt(coefA)} × A + ${fmt(coefB)} × B + ${fmt(coef0)}`

  Guide.lesson({
    id: 'hid-bend', chain: 'hidden', title: 'Why do hidden layers need a bend?', term: 'Activation function', gives: 'the bend',
    handoff: 'The network and its bends carry over.',
    notes: ['The step after the sum, here the cut at 0, is the neuron’s <b>activation function</b>. Without bends, any stack of layers works out to one weighted sum plus a bias. Cut that at 0 and you get at most one straight cut. An output neuron may pass its sum straight through; the hidden layers are the ones that need a bend.',
      'Real networks often use <b>ReLU</b>, which keeps positive sums and gives 0 otherwise. It has a corner at 0. The S-shaped <b>sigmoid</b> is smooth. A ReLU network needs different weights for XOR than ours.'],
    film(s) {
      return K.film()
        .add(K.endOf('hid-layer'))
        .add({
          pStep: plotAt(560, step, [-2, 2], [-.25, 1.25], { k: 0, o: 0 }),
          pStepAx: { kind: 'line', x: 560, y: zeroY(PL.y, PL.h, [-.25, 1.25]), dx: PL.w, dy: 0, color: 'line', sw: 1.5, o: 0 },
          pStepL: T('cut at 0', 625, 446, 18, { weight: 560, tc: 'muted', o: 0, ...chosen('Above 0 gives 1; 0 or below gives 0.') }),
          pRelu: plotAt(730, relu, [-2, 2], [-.3, 2.1], { k: 0, o: 0 }),
          pReluAx: { kind: 'line', x: 730, y: zeroY(PL.y, PL.h, [-.3, 2.1]), dx: PL.w, dy: 0, color: 'line', sw: 1.5, o: 0 },
          pReluL: T('ReLU', 795, 446, 18, { weight: 560, tc: 'muted', o: 0, ...chosen('ReLU keeps a positive sum as it is and turns a negative sum into 0.') }),
          al1: T(ALG1, 350, 478, 22, { o: 0, ...computed('The output sum, with each hidden sum passed straight through.') }),
          al2: T(ALG2, 350, 516, 24, { weight: 680, tc: 'blue', o: 0, ...computed(`Computed: A’s: 1 − 1 = ${fmt(coefA)}. B’s: 1 − 1 = ${fmt(coefB)}. The rest: −0.5 + 1.5 − 0.5 = ${fmt(coef0)}.`) })
        })
        .beat('Our neurons do two things: a weighted sum, then a bend. Our bend is the cut: 1 above 0, and 0 otherwise.',
          { F: { o: 0 }, pStep: { o: 1, k: 1 }, pStepAx: { o: 1 }, pStepL: { o: 1 } }, { dur: 5.6 })
        .beat('Remove the bend: each neuron passes its sum straight on. Trace A = 1, B = 1 again.',
          all(trace2([1, 1], 'none'), { pStep: { o: 0 }, pStepAx: { o: 0 }, pStepL: { o: 0 } }, each(['q0', 'q1', 'q2', 'q3'], { o: 0 }), { cut: { o: .25 }, cut2: { o: .25 } }), { dur: 5, move: 1.4 })
        .ask('Without bends, what will the output be for the four settings?', 'flat',
          [['xor', 'Still 0, 1, 1, 0'], ['diff', 'Four different numbers'], ['same', 'The same number every time']])
        .beat(ok(s, 'flat', 'same') + '0.5 every time. The output no longer depends on the switches at all.',
          Object.fromEntries(range(4, r => [`q${r}`, qText(r, 'none')])), { dur: 5 })
        .beat('Why? Write out the output sum with each hidden sum passed straight through.', { al1: { o: 1 } }, { dur: 4.6 })
        .beat('Multiply out. The A’s cancel, the B’s cancel, and 0.5 is left.', { al2: { o: 1 } }, { dur: 4.6 })
        .say('These weights happen to cancel the inputs. In general, layers without bends reduce to one weighted sum plus a bias.', { dur: 5.2 })
        .beat('Put the bends back and XOR works again. The bend is what lets a second layer do something new.',
          all(trace2([1, 1], 'step'), { al1: { o: 0 }, al2: { o: 0 }, cut: { o: 1 }, cut2: { o: 1 }, pStep: { o: 1 }, pStepAx: { o: 1 }, pStepL: { o: 1 } },
            Object.fromEntries(range(4, r => [`q${r}`, qText(r, 'step')]))), { dur: 5.4, move: 1.4 })
        .beat('The cut at 0 isn’t the only bend. A common one in real networks, ReLU, turns negative sums into 0 and keeps the rest.',
          { pRelu: { o: 1, k: 1 }, pReluAx: { o: 1 }, pReluL: { o: 1 } }, { dur: 5.6 })
        .done()
    }
  })

  // ---------- H6 · backpropagation ----------
  const C6 = [1, 0], GOAL6 = 1
  const H1n = { w: [1.1, 1], b: -.5 }
  const base = net(C6, 'sig'), nudged = net(C6, 'sig', H1n)
  const pen = v => -Math.log(v.yo)
  const r3 = v => +v.toFixed(3)
  const dOut = r3(base.yo) - GOAL6, dS = r3(base.y1) * (1 - r3(base.y1))
  const chainVal = r3(dOut) * 1 * r3(dS) * C6[0]
  const nudgeVal = (r3(pen(nudged)) - r3(pen(base))) / .1
  const SX = 680, SY = 140
  function trace6(v, h1 = OR) {
    const why = sigWhy
    return {
      A: input(C6[0]), B: input(C6[1]),
      Nz: { text: fmt(v.z1), ...computed(`Computed: ${eq(h1, C6)}.`) }, L: { text: fmt(v.y1, 3), fill: 'paper', ...computed(why(v.z1, v.y1)) },
      Mz: { text: fmt(v.z2), ...computed(`Computed: ${eq(AND, C6)}.`) }, h2: { text: fmt(v.y2, 3), fill: 'paper', ...computed(why(v.z2, v.y2)) },
      Oz: { text: fmt(v.zo), ...computed(`Computed: ${eq(OUT, [v.y1, v.y2], 5, 5)}, shown as ${fmt(v.zo)}.`) },
      Y: { text: fmt(v.yo, 3), fill: 'paper', ...computed(why(v.zo, v.yo) + ' Read it as the chance that the light should be on.') },
      P: { text: fmt(pen(v), 3), ...computed(`Computed: −ln(${fmt(v.yo, 5)}) ≈ ${fmt(pen(v), 3)}. The goal is 1, so the penalty uses the model’s chance of “on”.`) }
    }
  }

  Guide.lesson({
    id: 'hid-backprop', chain: 'hidden', title: 'How does a weight in the middle learn?', term: 'Backpropagation', gives: 'slope −0.132',
    notes: ['A change to an early weight reaches the penalty through the links in between. Multiply the slopes along each path, and add where paths meet: that is the <b>chain rule</b>. Applying it backwards from the penalty, reusing each link’s slope for every weight behind it, is <b>backpropagation</b>. It computes the slopes; it doesn’t change any weight.',
      'We traced one setting and one weight. Training often averages slopes over a batch of examples. An optimizer, such as gradient descent from the language-model chain, then uses them to update the trainable weights. Networks trained this way use the sigmoid, ReLU or similar bends, because the hard cut has slope 0 everywhere except at the jump.',
      'With sigmoids, the two hidden neurons keep their weights but no longer compute exactly OR and AND. The names just say where they came from.'],
    film(s) {
      return K.film()
        .add(K.endOf('hid-bend'))
        .add({
          pSig: { kind: 'plot', x: SX, y: SY, w: 160, h: 70, domain: [-4, 4], range: [-.1, 1.1], f: sig, color: 'blue', sw: 3, k: 0, o: 0 },
          pSigAx: { kind: 'line', x: SX, y: zeroY(SY, 70, [-.1, 1.1]), dx: 160, dy: 0, color: 'line', sw: 1.5, o: 0 },
          pSigL: T('next: the sigmoid', SX + 80, SY - 22, 18, { weight: 560, tc: 'muted', o: 0 }),
          Pl: T('penalty', 760, 296, 18, { weight: 540, tc: 'muted', o: 0 }),
          P: T('', 760, 336, 40, { weight: 700, tc: 'blue', o: 0 }),
          Pw: T('was ' + fmt(pen(base), 3), 760, 378, 20, { weight: 520, tc: 'muted', o: 0, ...computed('The penalty before the nudge.') }),
          Gl: T('goal 1', P2.Y[0], P2.Y[1] + 48, 18, { weight: 560, tc: 'muted', o: 0, ...given('For A = 1, B = 0, XOR wants the light on.') }),
          nud: T(`nudge test: (${fmt(pen(nudged), 3)} − ${fmt(pen(base), 3)}) ÷ 0.1 ≈ ${fmt(nudgeVal)}`, 400, 478, 22, { o: 0,
            ...computed('Computed: change in penalty ÷ change in the weight (0.1).') }),
          chn: T('', 400, 516, 24, { weight: 680, tc: 'blue', o: 0 })
        })
        .beat('Gradient descent needs slopes, as in the language model. The hard cut is flat except at its jump, so next we try a sigmoid.',
          all(each(['pStep', 'pStepAx', 'pStepL', 'pRelu', 'pReluAx', 'pReluL', ...GOAL, 'ta0', 'ta1', 'tb0', 'tb1', 'axA', 'axB', 'cut', 'cut2', 'q0', 'q1', 'q2', 'q3', 'score', 'F'], { o: 0, $at: [0, .5] }),
            { pSig: { o: 1, k: 1, $at: [.4, 1] }, pSigAx: { o: 1, $at: [.4, 1] }, pSigL: { o: 1, $at: [.4, 1] } }), { dur: 5.6, move: 1.6 })
        .beat(`Swap in the sigmoid. Trace A = 1, B = 0: lights glow part-way. OR ${fmt(base.y1, 3)}, AND ${fmt(base.y2, 3)}, output ${fmt(base.yo, 3)}.`,
          all(trace6(base), { P: { o: 0 }, pSigL: { text: 'sigmoid: sum → light' } }), { dur: 5.6, move: 1.4 })
        .beat(`At (1, 0) the output is ${fmt(base.yo, 3)}. With a 0.5 cutoff it predicts off, but XOR wants on: goal 1.`,
          { Gl: { o: 1 } }, { dur: 5 })
        .beat(`The penalty, as in the language model, is −ln(the model’s chance of on) ≈ ${fmt(pen(base), 3)}.`,
          { Pl: { o: 1 }, P: { o: 1 } }, { dur: 4.8 })
        .beat('Take one weight: A into OR, now 1. Its effect reaches the penalty only through OR and the output.',
          { aA: { color: 'blue', sw: 4 }, wA: { s: 1.25 } }, { dur: 5 })
        .beat('Nudge it to 1.1 and work everything out again.',
          all(trace6(nudged, H1n), { wA: weightText(1.1, 'Chosen: a small test nudge.'), Pw: { o: 1 } }), { dur: 4.6, move: 1.2 })
        .ask('The penalty fell. To lower it, should this weight go up or down?', 'dir', [['up', 'Up'], ['down', 'Down']])
        .beat(ok(s, 'dir', 'up') + `Up. The nudge test gives a slope of about ${fmt(nudgeVal)}: negative, so raising the weight helps.`, { nud: { o: 1 } }, { dur: 5 })
        .beat(`Undo the nudge and walk back. For a sigmoid with this penalty, the slope by the output sum is chance − 1 ≈ ${fmt(dOut, 3)}.`,
          all(trace6(base), { wA: weightText(1, W_H), Pw: { o: 0 } }, { aH1: { color: 'blue', sw: 4 }, N: { stroke: 'blue' }, O: { stroke: 'blue' } },
            { chn: { o: 1, text: fmt(dOut, 3), ...computed(`Computed: ${fmt(base.yo, 5)} − 1 ≈ ${fmt(base.yo - 1, 5)}, shown as ${fmt(dOut, 3)}. With a sigmoid and this penalty, the slope by the output sum is chance − goal.`) } }), { dur: 5.8 })
        .beat(`One factor per link: × 1 for OR’s weight into the output, × ${fmt(dS, 3)} for the sigmoid’s slope, × 1 because A is 1.`,
          { chn: { text: `${fmt(dOut, 3)} × 1 × ${fmt(dS, 3)} × 1`, ...computed(`The sigmoid’s slope at OR is light × (1 − light) = ${fmt(base.y1, 3)} × ${fmt(1 - r3(base.y1), 3)} ≈ ${fmt(dS, 3)}.`) } }, { dur: 6 })
        .beat(`Multiply: ${fmt(chainVal, 3)}. The nudge test roughly agrees, but this needed no second run.`,
          { chn: { text: `${fmt(dOut, 3)} × 1 × ${fmt(dS, 3)} × 1 ≈ ${fmt(chainVal, 3)}`, ...computed(`Computed: the product of the slopes along the path, ${num(chainVal, 6)}, shown as ${fmt(chainVal, 3)}.`) } }, { dur: 5 })
        .say('Backpropagation applies the chain rule backwards. Multiply slopes along each path and add where paths meet.', { dur: 5.6 })
        .done()
    }
  })

  Guide.chain({
    id: 'hidden', track: 'nn', short: 'Neurons and layers', title: 'Why does a network need layers?',
    blurb: 'Combine straight cuts to solve XOR. Then work backwards to see how one weight affects the penalty.',
    steps: ['hid-neuron', 'hid-cut', 'hid-xor', 'hid-layer', 'hid-bend', 'hid-backprop']
  })
})()
