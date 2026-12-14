// Chain: "Can a picture be squeezed into two numbers?" Autoencoders and VAEs.
// Five tiny pictures of a bar. A linear autoencoder (weighted sums only) is trained
// right here, by plain gradient descent from fixed random draws, so every code,
// output pixel and penalty on screen is computed, not typed.
(function () {
  const K = Kit, { all, each, range, num } = K
  const ok = (s, key, right) => s[key] === undefined ? '' : (s[key] === right ? 'Right. ' : 'Not quite. ')

  // ---------- data (given) ----------
  // A full-height bar centred at column p. A bar between two columns shares its ink.
  const POS = [1, 1.5, 2, 2.5, 3]
  const picture = p => range(25, i => Math.max(0, 1 - Math.abs(i % 5 - p)))
  const DATA = POS.map(picture)
  const MID = 2 // the middle-bar picture we follow through films 2 and 3

  // ---------- fixed "random" draws ----------
  // mulberry32: a tiny seeded generator, so the film always plays the same.
  const seeded = a => () => {
    a |= 0; a = a + 0x6D2B79F5 | 0
    let t = Math.imul(a ^ a >>> 15, 1 | a)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
  const RANDOM_WHY = 'Drawn at random once (between −0.3 and 0.3, rounded to 0.1); fixed so the film always plays the same.'
  const draw = seeded(128)
  const tenth = () => Math.round((draw() * 2 - 1) * 3) / 10 + 0   // + 0 turns −0 into 0

  // ---------- the model: code = We·x ; output = Wd·code + bd ----------
  const We0 = [0, 1].map(() => range(25, tenth))           // encoder: two grids of 25 weights
  const Wd0 = range(25, () => [tenth(), tenth()])           // decoder: two weights per output pixel
  const bd0 = range(25, () => 0)                            // decoder starting amounts
  const encode = (m, x) => m.We.map(w => w.reduce((s, v, i) => s + v * x[i], 0))
  const decode = (m, z) => m.Wd.map((w, i) => w[0] * z[0] + w[1] * z[1] + m.bd[i])
  const penalty = m => DATA.reduce((s, x) => {
    const y = decode(m, encode(m, x))
    return s + y.reduce((a, v, i) => a + (v - x[i]) ** 2, 0) / 25
  }, 0) / DATA.length
  // Full-batch gradient descent on the mean squared error, both halves at once.
  const RATE = 1, PASSES = 200
  const SNAP = [0, 1, 2, 5, 10, 20, 40, 70, 100, 150, 200]
  const snaps = {}
  ;(function train() {
    let m = { We: We0.map(r => r.slice()), Wd: Wd0.map(r => r.slice()), bd: bd0.slice() }
    for (let t = 0; t <= PASSES; t++) {
      if (SNAP.includes(t)) snaps[t] = { We: m.We.map(r => r.slice()), Wd: m.Wd.map(r => r.slice()), bd: m.bd.slice() }
      if (t === PASSES) break
      const gWe = m.We.map(r => r.map(() => 0)), gWd = m.Wd.map(r => r.map(() => 0)), gb = m.bd.map(() => 0)
      for (const x of DATA) {
        const z = encode(m, x), y = decode(m, z)
        const e = y.map((v, i) => 2 * (v - x[i]) / 25 / DATA.length)
        e.forEach((d, i) => { gWd[i][0] += d * z[0]; gWd[i][1] += d * z[1]; gb[i] += d })
        const gz = [0, 1].map(k => e.reduce((s, d, i) => s + d * m.Wd[i][k], 0))
        gz.forEach((g, k) => x.forEach((v, i) => { gWe[k][i] += g * v }))
      }
      m = { We: m.We.map((r, k) => r.map((v, i) => v - RATE * gWe[k][i])),
        Wd: m.Wd.map((r, i) => r.map((v, k) => v - RATE * gWd[i][k])),
        bd: m.bd.map((v, i) => v - RATE * gb[i]) }
    }
  })()
  const START = snaps[0], DONE = snaps[PASSES]
  const CODES = DATA.map(x => encode(DONE, x))
  const out = z => decode(DONE, z)

  // ---------- look ----------
  // Grey pixels: blend the page's paper and ink tokens, so the stage stays one palette.
  let PAL
  const rgb = h => { const n = h.replace('#', ''); const f = n.length === 3 ? n.split('').map(c => c + c).join('') : n; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)) }
  const pal = () => PAL || (PAL = ['paper', 'ink'].map(n => rgb(getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim() || (n === 'ink' ? '#132b51' : '#fffefa'))))
  const shade = v => {
    const p = Math.min(1, Math.max(0, v)), [a, b] = pal()
    return '#' + a.map((c, i) => Math.round(c + (b[i] - c) * p).toString(16).padStart(2, '0')).join('')
  }
  const fmt = v => num(Math.round(v * 100) / 100, 2, true)
  const textOn = v => v > .45 ? 'paper' : Math.abs(v) < .005 ? 'muted' : 'ink'
  const at = (i, cx, cy, d) => ({ x: cx + (i % 5 - 2) * d, y: cy + (Math.floor(i / 5) - 2) * d })
  const ids = p => range(25, i => p + i)
  // A picture of 25 cells. values: 25 numbers. o.text: false | 'given' | 'computed'
  const cells = (prefix, values, cx, cy, d, o = {}) => Object.fromEntries(range(25, i => [prefix + i, {
    kind: 'cell', ...at(i, cx, cy, d), w: d - 2, h: d - 2, rx: 0, sw: 1, stroke: 'line', fill: shade(values[i]), size: o.size ?? 17, weight: 560,
    text: '', layer: 'back', ...(o.text ? pix(values[i], o.text, o.why) : {}), ...(o.extra ? o.extra(i) : {}) }]))
  const pix = (v, origin, why) => ({ text: fmt(v), tc: textOn(v), origin,
    why: why || (origin === 'given' ? (v === 1 ? 'Given: this square is fully inked.' : v === 0 ? 'Given: this square is empty.' : 'Given: this square holds half the ink.') : 'Computed.') })
  const recolour = (prefix, values, o = {}) => Object.fromEntries(range(25, i => [prefix + i, {
    fill: shade(values[i]), ...(o.text ? pix(values[i], o.text, o.why) : {}), ...(o.extra ? o.extra(i) : {}) }]))
  const place = (prefix, cx, cy, d, extra = {}) => Object.fromEntries(range(25, i => [prefix + i, { ...at(i, cx, cy, d), w: d - 2, h: d - 2, ...extra }]))
  const text = (t, x, y, o = {}) => ({ kind: 'text', text: t, x, y, size: 20, weight: 560, ...o })
  const muted = (t, x, y, o = {}) => text(t, x, y, { size: 18, weight: 540, tc: 'muted', ...o })

  // Thumbnails of the five pictures, used as the data set in every film.
  const T = k => 't' + k + '_'
  const ROW = { y: 40, d: 8 }
  const rowX = k => 480 + (k - 2) * 120
  const thumbs = (cx, cy, d, o) => Object.assign({}, ...range(5, k => cells(T(k), DATA[k], cx(k), cy(k), d, { extra: () => ({ w: d - .5, h: d - .5, sw: .6, layer: 'front', ...o }) })))
  const thumbsAt = (cx, cy, d, extra = {}) => Object.assign({}, ...range(5, k => place(T(k), cx(k), cy(k), d, { w: d - .5, h: d - .5, ...(typeof extra === 'function' ? extra(k) : extra) })))
  const dimOthers = keep => all(...range(5, k => each(ids(T(k)), { o: k === keep ? 1 : .35 })))

  // ---------- AE1 · how many numbers ----------
  const BIG = { x: 250, y: 300, d: 50 }
  const DEMO = 1 // bar at 1.5
  const big = (values, o = {}) => cells('b', values, BIG.x, BIG.y, BIG.d, { text: 'given', size: 20, ...o })
  const counter = (n, why) => ({ text: String(n), origin: 'computed', why })

  Guide.lesson({
    id: 'ae-pixels', chain: 'autoencoder', title: 'How many numbers does a picture need?', term: 'Dimensionality reduction', gives: '25 → 2',
    handoff: 'The five pictures carry over.',
    notes: ['Describing data with fewer numbers than it arrived in is <b>dimensionality reduction</b>. Fewer numbers can lose detail. Here, the repeated rows, empty edges and fixed ink total let us keep it all.',
      'Why two and not one? The bar’s position is a single number. But with one number, a weighted sum plus an offset can only trace a straight line, and the three solid bars don’t lie on one line.',
      'Five random pictures would follow no such rules, so weighted sums of two numbers could not rebuild them. Real photos are in between: far from random, but their rules are much harder to spot by eye.'],
    film(s) {
      const firstRow = [1, 2, 3], rest = range(25).filter(i => i >= 5)
      return K.film()
        .add(thumbs(k => 480 + (k - 2) * 168, () => 250, 28, {}))
        .add(cells('b', DATA[DEMO], 480 - 168, 250, 28, { extra: () => ({ o: 0, w: 27.5, h: 27.5 }) }))
        .add({ cnt: text('25', 650, 250, { size: 72, weight: 700, tc: 'blue', o: 0, ...counter(25, 'Computed: 5 rows × 5 squares.') }),
          cntl: muted('numbers per picture', 650, 310, { o: 0 }),
          rule: text('left + middle + right = 1', 650, 400, { size: 26, weight: 620, o: 0, origin: 'computed', why: 'Computed: we added the three middle numbers in each of the five pictures. Every sum is exactly 1.' }) })
        .say('We were given five tiny pictures. In each one, a bar of ink stands somewhere near the middle.', { dur: 4.6 })
        .beat('To a computer, each is 25 numbers, one per square: 1 is full ink, 0 is empty, 0.5 is half.',
          all(thumbsAt(rowX, () => ROW.y, ROW.d), big(DATA[DEMO], { extra: () => ({ o: 1 }) }), place('b', BIG.x, BIG.y, BIG.d), { cnt: { o: 1 }, cntl: { o: 1 } }), { dur: 5.6, move: 1.6 })
        .ask('Do these five pictures really need all 25 numbers each?', 'need', [['all', 'Yes, all 25'], ['fewer', 'No, fewer would do']])
        .beat((s.need === 'all' ? 'Look closer. ' : ok(s, 'need', 'fewer')) + 'In all five, every row is a copy of the top row. Keep one row: 5 numbers.',
          all(each(rest.map(i => 'b' + i), { o: .22 }), { cnt: counter(5, 'Computed: one row of 5 squares; the other rows repeat it.') }), { dur: 5.2 })
        .beat('The two outer columns are empty in all five pictures. Drop them: 3 numbers left.',
          all({ b0: { o: .22 }, b4: { o: .22 } }, { cnt: counter(3, 'Computed: 5 squares minus the 2 that are always empty.') }), { dur: 4.8 })
        .beat('Add up the three middle numbers. In every picture they make exactly 1: the bar’s ink is only shared out.',
          all({ rule: { o: 1 } }, each(firstRow.map(i => 'b' + i), { stroke: 'blue', sw: 3 }), { b3: { text: '?', tc: 'blue', fill: shade(0), origin: 'computed', why: 'Use the row total of 1 and subtract the two visible amounts.' } }), { dur: 5.4 })
        .ask('The left one is 0.5 and the middle one is 0.5. What must the right one be?', 'third', [[0, '0'], [0.5, '0.5'], [1, '1']])
        .beat(ok(s, 'third', 0) + '0.5 + 0.5 + 0 = 1. Know two, and the third follows: 2 numbers describe each picture.',
          all({ b3: { ...pix(0, 'given'), stroke: 'line', sw: 1, o: .22 } }, { cnt: counter(2, 'Computed: 3 minus 1, because the three always add up to 1.') }), { dur: 5.4 })
        .say('The bar’s position alone would also do. But a machine that only multiplies and adds needs two. Can it find them?', { dur: 5 })
        .done()
    }
  })

  // ---------- AE2 · encoder ----------
  const PIC = { x: 190, y: 290, d: 34 }
  const GRID = { x: 465, y: [175, 410], d: 42 }
  const CODE = { x: 722, y: [175, 410] }
  const COL2 = [2, 7, 12, 17, 22]
  const weightCell = v => ({ text: num(v, 1), tc: v === 0 ? 'muted' : 'ink', fill: v > 0 ? 'soft' : 'paper', origin: 'chosen', why: RANDOM_WHY })
  const grid = (k, o = {}) => Object.fromEntries(range(25, i => ['w' + k + '_' + i, {
    kind: 'cell', ...at(i, GRID.x, GRID.y[k], GRID.d), w: GRID.d - 2, h: GRID.d - 2, rx: 0, sw: 1, stroke: 'line', size: 17, weight: 560, layer: 'back', ...weightCell(START.We[k][i]), ...o }]))
  const z0 = encode(START, DATA[MID])
  const sumText = k => COL2.map((i, j) => {
    const v = START.We[k][i]
    return j === 0 ? num(v, 1) : (v < 0 ? ' − ' : ' + ') + num(Math.abs(v), 1)
  }).join('') + ' = ' + num(z0[k], 1, true)
  const codeCell = (k, x, y, o = {}) => ({ kind: 'cell', x, y, w: 96, h: 62, size: 28, weight: 680, fill: 'paper', stroke: 'blue', sw: 2, text: num(z0[k], 2, true), tc: 'blue',
    origin: 'computed', why: 'Computed: each pixel times the weight in the same square, all added up.', ...o })

  Guide.lesson({
    id: 'ae-encode', chain: 'autoencoder', title: 'How do 25 numbers become 2?', term: 'Encoder and code', gives: 'a 2-number code',
    handoff: 'The picture and its two-number code carry over.',
    notes: ['The half that squeezes is the <b>encoder</b>. Its output, the short list of numbers, is the <b>code</b>. Because the code is much smaller than the input, it is also called the <b>bottleneck</b>.',
      'Our encoder is only weighted sums, to keep every step visible. Many image encoders use several layers with nonlinear steps (activations) between them and produce much longer codes.'],
    film(s) {
      return K.film()
        .add(K.endOf('ae-pixels'))
        .add(grid(0, { o: 0 })).add(grid(1, { o: 0 }))
        .add({ a0: { kind: 'arrow', x: 285, y: 266, dx: 66, dy: -82, k: 0, color: 'muted', sw: 2 },
          a1: { kind: 'arrow', x: 285, y: 314, dx: 66, dy: 84, k: 0, color: 'muted', sw: 2 },
          c0: codeCell(0, CODE.x, CODE.y[0], { o: 0 }), c1: codeCell(1, CODE.x, CODE.y[1], { o: 0 }),
          cl0: muted('first number', CODE.x, CODE.y[0] - 50, { o: 0 }), cl1: muted('second number', CODE.x, CODE.y[1] - 50, { o: 0 }),
          e0: text(sumText(0), CODE.x, CODE.y[0] + 58, { size: 18, o: 0, origin: 'computed', why: 'Computed: the five inked pixels are 1, so each adds its weight. Empty pixels add 0.' }),
          e1: text(sumText(1), CODE.x, CODE.y[1] + 58, { size: 18, o: 0, origin: 'computed', why: 'Computed: the five inked pixels are 1, so each adds its weight. Empty pixels add 0.' }),
          enc: text('encoder', GRID.x, (GRID.y[0] + GRID.y[1]) / 2, { size: 22, weight: 660, tc: 'blue', o: 0 }) })
        .beat('A machine can’t stare. It can multiply and add. Hand it all 25 numbers of the middle-bar picture.',
          all({ cnt: { o: 0 }, cntl: { o: 0 }, rule: { o: 0 } }, dimOthers(MID),
            big(DATA[MID], { size: 17, extra: () => ({ o: 1, stroke: 'line', sw: 1 }) }), place('b', PIC.x, PIC.y, PIC.d)), { dur: 5.4, move: 1.5 })
        .beat('Beside it, a grid of 25 weights. We start them at small random numbers.',
          all(each(ids('w0_'), i => ({ o: 1, $at: [i * .02, i * .02 + .5] })), { a0: { k: 1 } }), { dur: 4.6, move: 1.4 })
        .beat('Multiply each pixel by the weight in the same square, then add it all up. Empty squares add nothing.',
          all(each(COL2.map(i => 'w0_' + i), { stroke: 'blue', sw: 3 }), each(COL2.map(i => 'b' + i), { stroke: 'blue', sw: 3 }), { e0: { o: 1 }, c0: { o: 1, $at: [.5, 1] }, cl0: { o: 1 } }), { dur: 5.8 })
        .ask('One grid of weights gives one number. How do we get a second number?', 'second', [['grid', 'A second grid of weights'], ['same', 'The same grid again']])
        .beat(ok(s, 'second', 'grid') + `A second grid, with its own random weights, gives a second number: ${num(z0[1], 2, true)}.`,
          all(each(COL2.map(i => 'w0_' + i), { stroke: 'line', sw: 1 }), each(ids('w1_'), i => ({ o: 1, $at: [i * .015, i * .015 + .4] })),
            each(COL2.map(i => 'w1_' + i), { stroke: 'blue', sw: 3 }), { a1: { k: 1 }, e1: { o: 1, $at: [.5, 1] }, c1: { o: 1, $at: [.5, 1] }, cl1: { o: 1 } }), { dur: 5.4, move: 1.4 })
        .beat('25 numbers in, 2 numbers out. This half is called the encoder, and its 2 numbers are the picture’s code.',
          all(each([...COL2.map(i => 'w1_' + i), ...COL2.map(i => 'b' + i)], { stroke: 'line', sw: 1 }), { enc: { o: 1 } }), { dur: 5.2 })
        .say('Even with random weights, each of the five pictures gets its own code. Can we turn a code back into its picture?', { dur: 4.8 })
        .done()
    }
  })

  // ---------- AE3 · decoder, penalty, training ----------
  const OUT = { x: 765, y: 290, d: 34 }
  const CC = { x: 480, y: [250, 330] }
  const PX = 2 // top-middle square, used for the worked example
  const outCells = (m, x, extra) => recolour('o', decode(m, encode(m, x)), { extra })
  const yStart = decode(START, z0)
  const worked = START.Wd[PX]
  const sq = (yStart[PX] - DATA[MID][PX]) ** 2
  const paren = v => v < 0 ? `(${num(v, 2, true)})` : num(v, 2, true)
  const codeAt = (n, x) => {
    const z = encode(snaps[n], x)
    return Object.fromEntries([0, 1].map(k => ['c' + k, { text: fmt(z[k]), origin: 'computed',
      why: n ? `Computed: the encoder’s weighted sum, with its weights after ${n} pass${n > 1 ? 'es' : ''} of training.` : 'Computed: each pixel times its random starting weight, all added up.' }]))
  }
  const penText = n => {
    const v = penalty(snaps[n])
    return { text: v < .0005 ? '< 0.001' : num(v, 3), origin: 'computed',
      why: `Computed: the squared misses, averaged over all 25 squares of all five pictures${n ? `, after ${n} pass${n > 1 ? 'es' : ''}` : ''}. Approximately: ${v.toExponential(1)}.` }
  }
  const passText = n => ({ text: `pass ${n} of ${PASSES}`, origin: 'chosen', why: `Chosen: we run ${PASSES} passes; by then the penalty has stopped visibly changing.` })
  const pass = n => all(outCells(snaps[n], DATA[MID]), codeAt(n, DATA[MID]), { pen: penText(n), pc: passText(n) })
  const show = (k, n = PASSES) => all(recolour('b', DATA[k], { text: 'given' }), outCells(snaps[n], DATA[k]), codeAt(n, DATA[k]))

  Guide.lesson({
    id: 'ae-decode', chain: 'autoencoder', title: 'Can two numbers rebuild the picture?', term: 'Decoder, reconstruction loss and the autoencoder', gives: 'a trained autoencoder',
    handoff: 'The trained encoder and its codes carry over.',
    notes: ['The half that rebuilds is the <b>decoder</b>. The penalty, the average squared difference between input and output, is the <b>reconstruction loss</b> (mean squared error). An encoder and decoder trained together to copy their input through a small code form an <b>autoencoder</b>.',
      'We train both halves with plain gradient descent on all five pictures at once: step size 1, 200 passes, starting from the random weights you saw. Many image autoencoders train on large collections, a small batch at a time. With squared error and learned starting amounts (offsets), our decoder nearly fits the flat slice of the data that principal component analysis (PCA) finds.'],
    film(s) {
      const f = K.film()
        .add(K.endOf('ae-encode'))
        .add(cells('o', yStart, OUT.x, OUT.y, OUT.d, { extra: () => ({ o: 0 }) }))
        .add({ ae: { kind: 'arrow', x: 292, y: 290, dx: 120, dy: 0, k: 0, color: 'muted', sw: 2.5 },
          ad: { kind: 'arrow', x: 548, y: 290, dx: 120, dy: 0, k: 0, color: 'muted', sw: 2.5 },
          dec: text('decoder', 608, 258, { size: 22, weight: 660, tc: 'blue', o: 0 }),
          wk: text(`${paren(worked[0])} × ${paren(z0[0])} + ${paren(worked[1])} × ${paren(z0[1])} + 0 = ${num(yStart[PX], 2, true)}`, 480, 140, { size: 22, weight: 600, o: 0,
            origin: 'computed', why: `Computed: this square’s two decoder weights (random draws: ${num(worked[0], 1)} and ${num(worked[1], 1)}) times the code, plus its starting amount 0.` }),
          sqt: text(`(${num(yStart[PX], 2, true)} − 1)² = ${num(sq, 4, true)}`, 480, 140, { size: 22, weight: 600, o: 0,
            origin: 'computed', why: 'Computed: output minus input for this square, multiplied by itself.' }),
          penl: muted('penalty', 480, 430, { o: 0 }),
          pen: text('', 480, 470, { size: 36, weight: 700, tc: 'blue', o: 0, ...penText(0) }),
          pc: muted('', 480, 512, { size: 17, o: 0, ...passText(0) }) })
        .beat('Fold the encoder away: picture in, two numbers out.',
          all(each([...ids('w0_'), ...ids('w1_'), 'a0', 'a1', 'e0', 'e1', 'cl0', 'cl1'], { o: 0 }),
            { c0: { x: CC.x, y: CC.y[0] }, c1: { x: CC.x, y: CC.y[1] }, ae: { k: 1 }, enc: { x: 352, y: 258 } }), { dur: 4.4, move: 1.4 })
        .beat('Now the way back. Each output square is a weighted sum of the two numbers, plus a starting amount.',
          all(each(ids('o'), i => ({ o: 1, $at: [.3 + i * .015, .6 + i * .015] })), { ad: { k: 1 }, dec: { o: 1 } }), { dur: 5.4, move: 1.4 })
        .beat('Top-middle square: its two decoder weights, random to start, times the code. The starting amount is 0.',
          all({ wk: { o: 1 } }, { ['o' + PX]: { stroke: 'blue', sw: 3 }, ['b' + PX]: { stroke: 'blue', sw: 3 } }), { dur: 5.6 })
        .beat('The input had 1 there. How far off? Output minus input, squared, so misses up and down both count.',
          { wk: { o: 0 }, sqt: { o: 1, $at: [.3, 1] } }, { dur: 5.4 })
        .beat('Average the squared misses over all 25 squares of all five pictures. That one number is the penalty.',
          all({ sqt: { o: 0 }, penl: { o: 1 }, pen: { o: 1 } }, { ['o' + PX]: { stroke: 'line', sw: 1 }, ['b' + PX]: { stroke: 'line', sw: 1 } }), { dur: 5 })
        .ask('We want both halves to learn together. Which weights do we train?', 'which', [['enc', 'Only the encoder’s'], ['dec', 'Only the decoder’s'], ['both', 'Both']])
        .beat((s.which === undefined ? '' : s.which === 'both' ? 'Right. ' : 'One half alone would also help. ') + 'Every weight in both halves, and each starting amount, steps downhill along its slope.',
          all(pass(1), { pc: { o: 1 } }), { dur: 5.4 })
      // The passes run on without captions, so the output visibly settles.
      ;[2, 5, 10, 20, 40, 70, 100, 150].forEach(n => f.beat(undefined, pass(n), { dur: .75, lead: 0, move: .55 }))
      return f
        .beat(`After ${PASSES} passes, every square matches to two decimal places. We used the full code and rounded only for display.`, pass(PASSES), { dur: 5.4 })
        .beat('Try the left and right bars too. Both look just like their inputs.', all(show(0), dimOthers(0)), { dur: 4.4 })
        .beat(undefined, all(show(4), dimOthers(4)), { dur: 1.5, lead: .1, move: .7 })
        .beat(undefined, all(show(MID), dimOthers(MID)), { dur: 1.5, lead: .1, move: .7 })
        .say('Squeeze through a narrow middle, rebuild, and learn by copying: that’s an autoencoder.', { dur: 4.2 })
        .done()
    }
  })

  // ---------- AE4 · the code map ----------
  const MAP = { cx: 360, cy: 330, s: 95, left: 132, right: 588, top: 115, bottom: 505 }
  const mx = z => MAP.cx + z[0] * MAP.s, my = z => MAP.cy - z[1] * MAP.s
  const OFF = [[-50, 0], [-50, 0], [0, -48], [50, 0], [50, 0]]
  const TH = 11
  const toMap = k => place(T(k), mx(CODES[k]) + OFF[k][0], my(CODES[k]) + OFF[k][1], TH, { w: TH - .5, h: TH - .5, o: 1 })
  const codePair = z => `(${fmt(z[0])}, ${fmt(z[1])})`
  const dot = (k, o = {}) => ({ kind: 'shape', shape: 'circle', r: 7, x: mx(CODES[k]), y: my(CODES[k]), fill: 'ink', o: 0, ...o })
  const readout = k => Object.fromEntries([0, 1].map(j => ['c' + j, { text: fmt(CODES[k][j]), origin: 'computed', why: 'Computed from the picture using the encoder’s learned weights.' }]))
  const mapEnd = () => all(...range(5, toMap), Object.fromEntries(range(5, k => ['d' + k, { o: 1 }])))

  Guide.lesson({
    id: 'ae-map', chain: 'autoencoder', title: 'Where does each picture land?', term: 'Latent space (the code map)', gives: 'a map of codes',
    handoff: 'The map and its five points carry over.',
    notes: ['The space of all possible codes is called the <b>latent space</b>. “Latent” means hidden: nobody labels these numbers, the network invents them. Distances on it have no fixed scale: stretch one axis, shrink the matching decoder weights, and every rebuilt picture stays the same.',
      'Our two numbers aren’t “left ink” and “middle ink” from the first film. At (near) zero penalty, a weighted-sum autoencoder can only find a tilted, stretched (maybe flipped) version of such a description, so the map has the same bent shape. Real codes usually have many more than two numbers, so to draw such a map people squeeze them further, for example with t-SNE or UMAP.'],
    film(s) {
      return K.film()
        .add(K.endOf('ae-decode'))
        .add({ ax: { kind: 'line', x: MAP.left, y: MAP.bottom, dx: MAP.right - MAP.left, dy: 0, color: 'ink', sw: 1.5, o: 0 },
          ay: { kind: 'line', x: MAP.left, y: MAP.top, dx: 0, dy: MAP.bottom - MAP.top, color: 'ink', sw: 1.5, o: 0 },
          axl: muted('first number', MAP.right, MAP.bottom + 22, { anchor: 'end', size: 17, o: 0 }),
          ayl: muted('second number', MAP.left + 8, MAP.top - 12, { anchor: 'start', size: 17, o: 0 }) })
        .add(Object.fromEntries(range(5, k => ['d' + k, dot(k)])))
        .add(Object.fromEntries(range(4, k => ['l' + k, { kind: 'line', x: mx(CODES[k]), y: my(CODES[k]), dx: mx(CODES[k + 1]) - mx(CODES[k]), dy: my(CODES[k + 1]) - my(CODES[k]), color: 'muted', sw: 1.5, k: 0, o: 0, layer: 'back' }])))
        .beat('Each picture has a code: two numbers. Use them as a position on a map: first number across, second number up.',
          all(each([...ids('b'), ...ids('o'), 'ae', 'ad', 'enc', 'dec', 'penl', 'pen', 'pc'], { o: 0 }),
            { c0: { x: 760, y: 250 }, c1: { x: 760, y: 330 }, cl0: { o: 1, x: 700, y: 250, anchor: 'end' }, cl1: { o: 1, x: 700, y: 330, anchor: 'end' } },
            { ax: { o: 1 }, ay: { o: 1 }, axl: { o: 1 }, ayl: { o: 1 } }), { dur: 5.4, move: 1.5 })
        .beat(`The middle-bar picture has the code ${codePair(CODES[MID])}. Put it there.`,
          all(toMap(MID), { ['d' + MID]: { o: 1, $at: [.6, 1] } }), { dur: 4.6, move: 1.4 })
        .beat(`The left-bar picture has the code ${codePair(CODES[0])}. Put it there too.`,
          all(toMap(0), { d0: { o: 1, $at: [.6, 1] } }, readout(0)), { dur: 4.6, move: 1.4 })
        .ask('The half-left picture averages the left and middle bars. Where do its weighted sums put it?', 'half',
          [['mid', 'At the middle bar’s code'], ['half', 'Halfway between their codes'], ['any', 'At a random point']])
        .beat(ok(s, 'half', 'half') + 'Each weighted sum averages the two endpoint sums, so the code lands exactly halfway between them.',
          all(toMap(1), { d1: { o: 1, $at: [.6, 1] } }, readout(1)), { dur: 5.4, move: 1.4 })
        .beat('Place the other two and join all five in bar order. They trace a bent path.',
          all(mapEnd(), each(['c0', 'c1', 'cl0', 'cl1'], { o: 0 }), each(range(4, k => 'l' + k), (i) => ({ o: 1, k: 1, $at: [.4 + i * .12, .7 + i * .12] }))), { dur: 5.6, move: 1.6 })
        .say('We joined the dots in bar order. The encoder saw pixels, but no labels telling it the bar’s position.', { dur: 5 })
        .say('So the codes form a map of the pictures. What is at the empty spots between the points?', { dur: 4.4 })
        .done()
    }
  })

  // ---------- AE5 · walking the map ----------
  const DEC = { x: 728, y: 300, d: 48 }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const decodedAt = z => {
    const v = out(z)
    return recolour('q', v, { text: 'computed', why: 'Computed: the decoder’s weighted sums of this point’s two numbers, plus the learned starting amounts.' })
  }
  // A walk to z, in three steps under one caption: the numbers fade out, the dot
  // travels while the shading follows it, then the numbers for z fade back in.
  // (Shading blends linearly, like this decoder, so it stays true on the way;
  // the numbers would be stale, so they are hidden while the dot moves.)
  const walkTo = (f, cap, z, extra = {}, { dur = 5.4, move = 1.6 } = {}) => f
    .beat(cap, each(ids('q'), { text: '', why: '' }), { dur: .8, lead: .35, move: .35 })
    .beat(undefined, all({ walker: { x: mx(z), y: my(z) } }, recolour('q', out(z)), extra), { dur: move + .1, lead: 0, move })
    .beat(undefined, decodedAt(z), { dur: Math.max(1.2, dur - .9 - move), lead: 0, move: .5 })
  const HALF = mix(CODES[0], CODES[1], .5), ACROSS = mix(CODES[0], CODES[4], .5)

  Guide.lesson({
    id: 'ae-walk', chain: 'autoencoder', title: 'What lies between two points on the map?', term: 'Interpolation in latent space', gives: 'in-between pictures',
    handoff: 'The map and the decoder carry over.',
    notes: ['Decoding points along a line between two codes is called <b>interpolation</b> in latent space. Interpolation can give believable pictures, but nearby codes alone don’t guarantee it.',
      'Our decoder only does weighted sums, so a straight walk always blends the two end pictures. A deep decoder can bend, so its in-betweens can look more natural, but nothing guarantees that every point between codes decodes to a believable picture.'],
    film(s) {
      let f = K.film()
        .add(K.endOf('ae-map'))
        .add(cells('q', out(CODES[0]), DEC.x, DEC.y, DEC.d, { text: 'computed', why: 'Computed: the decoder’s weighted sums of this point’s two numbers, plus the learned starting amounts.', extra: () => ({ o: 0 }) }))
        .add({ ql: muted('decoder output', DEC.x, DEC.y - 150, { o: 0 }),
          walker: { kind: 'shape', shape: 'circle', r: 10, x: mx(CODES[0]), y: my(CODES[0]), fill: 'blue', o: 0 },
          gap: { kind: 'line', x: mx(CODES[0]), y: my(CODES[0]), dx: mx(CODES[4]) - mx(CODES[0]), dy: my(CODES[4]) - my(CODES[0]), color: 'blue', sw: 2, dash: '7 7', k: 0, o: 0, layer: 'back' } })
        .beat('Any point on the map can go into the decoder. Start at the left bar’s code: out comes the left bar.',
          all(each(ids('q'), i => ({ o: 1, $at: [.3 + i * .015, .6 + i * .015] })), { ql: { o: 1 }, walker: { o: 1 } }), { dur: 5.4, move: 1.4 })
      f = walkTo(f, 'Walk halfway to its neighbour. The decoder draws a bar between the two: a picture it was never shown.', HALF, {}, { dur: 5.6, move: 1.6 })
      f = walkTo(f, 'Keep walking along the path. The bar slides smoothly towards the middle.', CODES[MID], {}, { dur: 5, move: 2 })
      f = walkTo(f, 'Now jump back to the left bar and aim straight at the right bar, across the gap.', CODES[0], { gap: { o: 1, k: 1, $at: [.4, 1] } }, { dur: 5.2, move: 1.6 })
        .ask('Halfway along this straight line, what will the decoder draw?', 'mid',
          [['bar', 'A bar in the middle'], ['two', 'Two faint bars'], ['blank', 'An empty picture']])
      f = walkTo(f, ok(s, 'mid', 'two') + 'Two faint bars, half of each end. The straight line never passes the middle bar.', ACROSS, {}, { dur: 5.6, move: 1.8 })
      return f
        .say('Here the shortcut blends two bars. Following the bent path instead takes us through the middle bar.', { dur: 5 })
        .done()
    }
  })

  // ---------- AE6 · VAE ----------
  // Two random points on the map, drawn once with a fixed seed.
  const pick = seeded(7)
  const RND = [0, 1].map(() => [-2.2 + 4.4 * pick(), -1.7 + 3.8 * pick()])
  const POINT_WHY = 'Chosen: drawn uniformly at random once from a rectangle (−2.2 to 2.2 across, −1.7 to 2.1 up), fixed so the film always plays the same. The decoder uses the full values; we show them rounded.'
  const bad = v => v < -.005 || v > 1.005
  const flag = z => { const v = out(z); return Object.fromEntries(range(25, i => ['q' + i, bad(v[i]) ? { stroke: 'blue', sw: 3 } : { stroke: 'line', sw: 1 }])) }
  const describe = z => {
    const v = out(z), low = v.some(x => x < -.005), high = v.some(x => x > 1.005)
    if (low && high) return 'ink below 0 and above 1. Shading stops at those limits, but the numbers show how far past them it goes'
    if (low) return 'ink below 0. No picture has less than no ink'
    if (high) return 'ink above 1. No square can hold more than full ink'
    const lit = [1, 2, 3].filter(c => v[c] > .05).length
    return lit === 3 ? 'ink smeared over three columns. None of our bars looks like that' : 'two separate faint bars, unlike any picture we gave it'
  }
  const SHRINK = .42
  const cloud = (k, o = {}) => ({ kind: 'shape', shape: 'circle', r: 30, x: mx(CODES[k]), y: my(CODES[k]), fill: 'soft', layer: 'back', o: 0, ...o })

  Guide.lesson({
    id: 'ae-vae', chain: 'autoencoder', title: 'Can a random point become a new picture?', term: 'Variational autoencoder (VAE)', gives: 'new pictures',
    notes: ['A <b>variational autoencoder</b> (VAE) has its encoder predict a centre and a spread for each code number: a cloud of likely codes, not one point. Samples can fall outside the circles drawn here. Training decodes a sampled code and adds a penalty, the <b>KL divergence</b>, that pulls each cloud towards a standard bell curve (centre 0, spread 1); it penalises clouds that are much too narrow or too broad. To generate, draw a code from that bell curve and decode it.',
      'The clouds in this film are a sketch, not computed: we trained only the plain autoencoder, without clouds or the KL penalty, so we show no pictures a VAE would generate. Many image VAEs use deep networks, and their samples can look blurry. Stable Diffusion runs its diffusion process inside the compressed code of a trained autoencoder, and that autoencoder’s decoder turns the final code into the image.'],
    film(s) {
      return K.film()
        .add(K.endOf('ae-walk'))
        .add(Object.fromEntries(RND.map((z, j) => ['r' + j, { kind: 'shape', shape: 'circle', r: 9, x: mx(z), y: my(z), fill: 'paper', stroke: 'blue', sw: 3, o: 0 }])))
        .add(Object.fromEntries(range(5, k => ['cloud' + k, cloud(k)])))
        .add({ sk: muted('sketch, not computed', MAP.right, MAP.top - 12, { anchor: 'end', size: 17, o: 0 }),
          rz: muted('', DEC.x, DEC.y + 150, { size: 18, o: 0, text: codePair(RND[0]), origin: 'chosen', why: POINT_WHY }),
          mid: { kind: 'shape', shape: 'circle', r: 10, x: MAP.cx - 17, y: MAP.cy + 8, fill: 'blue', o: 0 } })
        .beat('To make a new picture, pick a random point on the map and decode it.',
          all({ walker: { o: 0 }, gap: { o: 0 }, r0: { o: 1 }, rz: { o: 1 } }, decodedAt(RND[0])), { dur: 5, move: 1.4 })
        .beat(`It decodes to ${describe(RND[0])}.`, flag(RND[0]), { dur: 5.4 })
        .beat(`A second random point gives ${describe(RND[1])}.`,
          all({ r1: { o: 1 }, r0: { o: .4 }, rz: { text: codePair(RND[1]) } }, decodedAt(RND[1]), flag(RND[1])), { dur: 5.6 })
        .say('Our codes sit on a thin bent line, with empty space all around. The decoder was never trained on that space.', { dur: 5.2 })
        .beat('The encoder can give each picture a cloud of likely codes. We sample one and try to rebuild the picture.',
          all(each([...ids('q'), 'ql', 'rz', 'r0', 'r1'], { o: 0 }), each(range(5, k => 'cloud' + k), { o: .9 }), { sk: { o: 1 } }), { dur: 5.8, move: 1.4 })
        .beat('A penalty called KL divergence nudges each cloud towards the same bell curve, centred at zero with spread 1.',
          all(...range(5, k => ({
            ['cloud' + k]: { x: MAP.cx + (mx(CODES[k]) - MAP.cx) * SHRINK, y: MAP.cy + (my(CODES[k]) - MAP.cy) * SHRINK, r: 62 },
            ['d' + k]: { x: MAP.cx + (mx(CODES[k]) - MAP.cx) * SHRINK, y: MAP.cy + (my(CODES[k]) - MAP.cy) * SHRINK }
          })), each([...range(4, k => 'l' + k), ...range(5, k => T(k)).flatMap(p => ids(p))], { o: 0 })), { dur: 5.8, move: 2 })
        .ask('What is the goal of training on samples from these clouds?', 'vae',
          [['centre', 'Decode only the exact centre of each cloud'], ['near', 'Decode nearby samples into similar pictures']])
        .beat(ok(s, 'vae', 'near') + 'The decoder practises rebuilding each picture from many possible codes. Some samples can still look wrong.', {}, { dur: 5.4 })
        .beat('To generate with a variational autoencoder (VAE), draw a code from the shared bell curve and decode it.', { mid: { o: 1 } }, { dur: 5 })
        .say('We trained only the plain autoencoder. These clouds illustrate how VAE training would differ.', { dur: 5 })
        .say('Stable Diffusion works in such a compressed code: it generates the code, and an autoencoder’s decoder draws the image.', { dur: 5.2 })
        .done()
    }
  })

  Guide.chain({
    id: 'autoencoder', track: 'gen', short: 'Autoencoders', title: 'Can a picture be squeezed into two numbers?',
    blurb: 'Squeeze tiny pictures into two numbers, rebuild them, walk the map of codes, and see why a VAE adds clouds.',
    steps: ['ae-pixels', 'ae-encode', 'ae-decode', 'ae-map', 'ae-walk', 'ae-vae']
  })
})()
