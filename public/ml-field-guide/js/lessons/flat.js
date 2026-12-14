// Chain — "What is this flat worth?" Linear regression on four made-up flats.
// Every film opens on the previous film's last frame (Kit.endOf). Every number
// is computed below from the four sales, and carries where it came from.
(function () {
  const K = Kit
  const { all, each, range, num } = K
  const ok = (s, key, right) => s[key] === undefined ? '' : (s[key] === right ? 'Right. ' : 'Not quite. ')
  const show = { o: 1 }, hide = { o: 0 }

  // ---------- the data: made up, small round numbers ----------
  // Size counts in 10 m², price in €100k, so 2 means 20 m² and 3 means €300k.
  const SIZE = [2, 5, 6, 9]
  const PRICE = [3, 5.5, 5.5, 8]
  const NEW = { size: 7, price: 6.4 }          // the flat we want to value; film 6 gives it a chosen sale price
  const FL = range(4)
  const mean = a => a.reduce((t, v) => t + v, 0) / a.length
  const guessOf = (w, b, s) => w * s + b
  const missOf = (w, b) => SIZE.map((s, i) => PRICE[i] - guessOf(w, b, s))
  const err = (w, b) => mean(missOf(w, b).map(m => m * m))
  const slopeW = (w, b) => -2 * mean(missOf(w, b).map((m, i) => m * SIZE[i]))
  const slopeB = (w, b) => -2 * mean(missOf(w, b))

  // Starting knobs, step size, and the training run (plain gradient descent).
  const W0 = 1, B0 = 0, RATE = .02, PASSES = 1500
  const hist = (() => {
    let w = W0, b = B0
    const h = [[w, b]]
    for (let t = 0; t < PASSES; t++) {
      const gw = slopeW(w, b), gb = slopeB(w, b)
      w -= RATE * gw; b -= RATE * gb
      h.push([w, b])
    }
    return h
  })()
  // Largest step size that doesn't blow up: 2 ÷ the steepest curvature of the error.
  const rateMax = (() => {
    const mx = mean(SIZE), mx2 = mean(SIZE.map(s => s * s))
    const tr = 2 * (mx2 + 1), det = 4 * (mx2 - mx * mx)
    return 2 / ((tr + Math.sqrt(tr * tr - 4 * det)) / 2)
  })()
  // The four-knob curve (a cubic) that passes through all four dots.
  const curve = t => SIZE.reduce((acc, xi, i) => acc + PRICE[i] * SIZE.reduce((p, xj, j) => j === i ? p : p * (t - xj) / (xi - xj), 1), 0)

  // ---------- formatting ----------
  const f3 = v => num(v, 3, true)
  const f4 = v => num(v, 4, true)
  const signed = v => (v > 1e-9 ? '+' : '') + num(v, 2, true)
  const euro = v => '€' + Math.round(v * 100) + 'k'
  const slopeText = (v, d = 2) => 'slope ' + (Math.abs(v) < 1e-12 ? '0' : Math.abs(v) < .005 ? '≈ 0' : num(v, d, true))

  // ---------- stage geometry ----------
  const U = 36, OX = 140, OY = 470                 // chart: 0..10 on both axes, 36 units per step
  const X = s => OX + s * U, Y = p => OY - p * U
  const PX = 550                                   // left edge of the right-hand panel
  const COL = [584, 658, 732, 806], CW = 68, CH = 44
  const ROW = i => 158 + i * 50, HEAD = 112, NEWY = 380, SUMY = 358
  const BCOL = [400, 560], BROW = i => 170 + i * 55, BNEW = 410, BHEAD = 118
  const FX = { p: 270, w: 314, x: 404, b: 494, y: 46, slope: 94 }

  const text = (t, x, y, size, o = {}) => ({ kind: 'text', text: t, x, y, size, ...o })
  const cell = (t, x, y, o = {}) => ({ kind: 'cell', text: t, x, y, w: CW, h: CH, size: 24, weight: 600, fill: 'paper', layer: 'back', ...o })
  const lineAt = (w, b) => ({ x: X(0), y: Y(b), dx: 10 * U, dy: -10 * w * U })
  const ringAt = (s, p) => ({ x: X(s), y: Y(p) })
  const seg = (w, b, i) => { const g = guessOf(w, b, SIZE[i]); return { x: X(SIZE[i]), y: Y(g), dy: Y(PRICE[i]) - Y(g) } }

  const S_ = FL.map(i => 's' + i), P_ = FL.map(i => 'p' + i), G_ = FL.map(i => 'g' + i)
  const M_ = FL.map(i => 'm' + i), Q_ = FL.map(i => 'q' + i), XS_ = FL.map(i => 'x' + i)
  const D_ = FL.map(i => 'd' + i), R_ = FL.map(i => 'r' + i), E_ = FL.map(i => 'e' + i)

  const sizeWhy = i => ({ origin: 'given', why: `Given: the size of a flat that sold, ${SIZE[i] * 10} m² (made-up example data).` })
  const priceWhy = i => ({ origin: 'given', why: `Given: what this flat sold for, €${PRICE[i] * 100}k (made-up example data).` })
  const tickWhy = { origin: 'chosen', why: 'Chosen: a mark every 2 steps, so the chart is easy to read.' }

  // Everything the model line touches, for knobs (w, b).
  const lineState = (w, b) => all(
    { L: lineAt(w, b) },
    each(R_, i => ringAt(SIZE[i], guessOf(w, b, SIZE[i]))),
    each(E_, i => seg(w, b, i)))

  // ---------- 1 · data ----------
  Guide.lesson({
    id: 'flat-data', chain: 'flat', title: 'What did similar flats sell for?', term: 'Features and labels (training data)', gives: '4 dots',
    handoff: 'The four dots and the empty spot at 70 m² carry over.',
    notes: ['What we know about each example (here the size) is a <b>feature</b>. What we want to predict (the price) is the <b>label</b>. When we know both size and price, the example is <b>labeled</b>. The examples we fit the model on are the <b>training data</b>. Predicting a number like a price is called <b>regression</b>.',
      'The four flats are made up, with round numbers so every step fits on screen. Real price models use many features (location, floor, year built…) and thousands of sales.'],
    film(s) {
      return K.film()
        .add({ Hs: text('size', BCOL[0], BHEAD, 22, { weight: 650 }), Hp: text('price', BCOL[1], BHEAD, 22, { weight: 650 }) })
        .add(each(S_, i => ({ kind: 'cell', text: `${SIZE[i] * 10} m²`, x: BCOL[0], y: BROW(i), w: 150, h: 50, size: 28, weight: 600, fill: 'paper', layer: 'back', o: 0, ...sizeWhy(i) })))
        .add(each(P_, i => ({ kind: 'cell', text: `€${PRICE[i] * 100}k`, x: BCOL[1], y: BROW(i), w: 150, h: 50, size: 28, weight: 600, fill: 'paper', layer: 'back', o: 0, ...priceWhy(i) })))
        .add({ ns: { kind: 'cell', text: '70 m²', x: BCOL[0], y: 230, w: 150, h: 50, size: 28, weight: 600, fill: 'paper', layer: 'back', origin: 'given', why: 'Given: the size of the flat you want to sell.' },
          np: { kind: 'cell', text: '?', x: BCOL[1], y: 230, w: 150, h: 50, size: 28, weight: 700, fill: 'paper', tc: 'blue', layer: 'back' } })
        .add({ UN: text('size in 10 m² · price in €100k', 480, 480, 19, { tc: 'muted', weight: 520, o: 0, origin: 'chosen', why: 'Chosen units, so the arithmetic stays small: 2 means 20 m², 3 means €300k.' }) })
        .add({ ax: { kind: 'line', x: OX, y: OY, dx: 370, dy: 0, color: 'ink', sw: 1.5, layer: 'back', o: 0 },
          ay: { kind: 'line', x: OX, y: OY, dx: 0, dy: -370, color: 'ink', sw: 1.5, layer: 'back', o: 0 },
          XT: text('size (10 m²)', X(5), OY + 44, 18, { tc: 'muted', weight: 540, o: 0, origin: 'chosen', why: 'Chosen unit: one step along this axis is 10 m².' }),
          YT: text('price (€100k)', OX - 42, Y(5), 18, { tc: 'muted', weight: 540, r: -90, o: 0, origin: 'chosen', why: 'Chosen unit: one step up this axis is €100k.' }) })
        .add(Object.fromEntries([2, 4, 6, 8].flatMap(v => [
          ['xt' + v, text(String(v), X(v), OY + 20, 17, { tc: 'muted', weight: 520, o: 0, ...tickWhy })],
          ['yt' + v, text(String(v), OX - 10, Y(v), 17, { tc: 'muted', weight: 520, anchor: 'end', o: 0, ...tickWhy })]])))
        .add(each(D_, i => ({ kind: 'shape', shape: 'circle', r: 8, fill: 'ink', x: (COL[0] + COL[1]) / 2, y: ROW(i), o: 0 })))
        .add({ nv: { kind: 'line', x: X(NEW.size), y: OY, dx: 0, dy: -10 * U, color: 'blue', sw: 2, dash: '6 7', k: 0, o: 0, layer: 'back' } })
        .say('You want to sell a 70 m² flat. What is it worth?', { dur: 3.8 })
        .beat('Four similar flats nearby sold recently. For each, we know its size and the price it sold for.',
          all(each([...S_, ...P_], i => ({ o: 1, $at: [.3 + (i % 4) * .12, .65 + (i % 4) * .12] })), { ns: { y: BNEW }, np: { y: BNEW } }), { dur: 5.2, move: 1.6 })
        .beat('To keep the numbers small, we count size in tens of m² and price in €100k.',
          all(each(S_, i => ({ text: num(SIZE[i]), origin: 'given', why: `Given: ${SIZE[i] * 10} m², written as ${SIZE[i]} because we count size in 10 m².` })),
            each(P_, i => ({ text: num(PRICE[i], 2, true), origin: 'given', why: `Given: €${PRICE[i] * 100}k, written as ${num(PRICE[i], 2, true)} because we count price in €100k.` })),
            { ns: { text: '7', why: 'Given: 70 m², written as 7.' }, UN: show }), { dur: 5.2 })
        .beat('Now draw a chart: size along the bottom, price up the side.',
          all(each([...S_, 'ns'], i => ({ x: COL[0], y: i < 4 ? ROW(i) : NEWY, w: CW, h: CH, size: 24, $at: [0, .55] })),
            each([...P_, 'np'], i => ({ x: COL[1], y: i < 4 ? ROW(i) : NEWY, w: CW, h: CH, size: 24, $at: [0, .55] })),
            { Hs: { x: COL[0], y: HEAD, size: 19, $at: [0, .55] }, Hp: { x: COL[1], y: HEAD, size: 19, $at: [0, .55] }, UN: { x: 695, y: 78, size: 17, $at: [0, .55] } },
            each(['ax', 'ay', 'XT', 'YT', 'xt2', 'xt4', 'xt6', 'xt8', 'yt2', 'yt4', 'yt6', 'yt8'], { o: 1, $at: [.45, 1] })), { dur: 5.2, move: 1.8 })
        .beat('Each flat becomes a dot: across to its size, then up to its price.',
          each(D_, i => ({ x: X(SIZE[i]), y: Y(PRICE[i]), o: 1, $at: [i * .2, i * .2 + .4] })), { dur: 5.2, move: 2 })
        .ask('How closely do the four dots follow a straight line?', 'straight', [['yes', 'Exactly'], ['almost', 'Almost'], ['no', 'Not at all']])
        .beat(ok(s, 'straight', 'almost') + 'Almost. Prices rise with size, but unevenly: the 50 m² and 60 m² flats sold for the same price.', {}, { dur: 5.6 })
        .beat('The 70 m² flat has a size but no price yet. Its dot must sit somewhere on this dashed line.',
          { nv: { o: 1, k: 1 }, ns: { fill: 'soft' }, np: { fill: 'soft' } }, { dur: 5 })
        .say('We want a rule that turns a size into a price. The four sold flats are what it will learn from.', { dur: 4.8 })
        .done()
    }
  })

  // ---------- 2 · line ----------
  const knobWhy = { w: 'Chosen as a starting point: €100k more for every 10 m². Any value would do; training will change it.',
    b: 'Chosen as a starting point. Any value would do; training will change it.' }
  Guide.lesson({
    id: 'flat-line', chain: 'flat', title: 'Can a straight line guess a price?', term: 'Linear model (weight and bias)', gives: 'w 1 · b 0',
    handoff: 'The line, its knobs w = 1 and b = 0, and its four guesses carry over.',
    notes: ['A rule of the form price = w × size + b is a <b>linear model</b>. w is called a <b>weight</b> and b a <b>bias</b> (or intercept). Together they are the model’s <b>parameters</b>.',
      'No flat has size 0, so b is not a real price; it just slides the line up or down. With more features, each gets its own weight: price = w₁ × size + w₂ × rooms + … + b.'],
    film(s) {
      return K.film()
        .add(K.endOf('flat-data'))
        .add({ L: { kind: 'line', ...lineAt(W0, B0), color: 'blue', sw: 3, k: 0, o: 0, layer: 'back' } })
        .add({ Fp: text('price =', FX.p, FX.y, 26, { anchor: 'end', weight: 600, o: 0 }),
          Fw: { kind: 'cell', text: num(W0), x: FX.w, y: FX.y, w: 76, h: 46, size: 26, weight: 680, fill: 'soft', o: 0, origin: 'chosen', why: knobWhy.w },
          Fx: text('× size +', FX.x, FX.y, 26, { weight: 600, o: 0 }),
          Fb: { kind: 'cell', text: num(B0), x: FX.b, y: FX.y, w: 76, h: 46, size: 26, weight: 680, fill: 'soft', o: 0, origin: 'chosen', why: knobWhy.b } })
        .add({ Hg: text('guess', COL[2], HEAD, 19, { weight: 650, o: 0 }) })
        .add(each(G_, i => cell(num(guessOf(W0, B0, SIZE[i])), COL[2], ROW(i), { o: 0, origin: 'computed', why: `Computed: ${num(W0)} × ${SIZE[i]} + ${num(B0)}.` })))
        .add({ ng: cell(num(guessOf(W0, B0, NEW.size)), COL[2], NEWY, { o: 0, fill: 'soft', origin: 'computed', why: `Computed: ${num(W0)} × 7 + ${num(B0)}.` }) })
        .add(each(R_, i => ({ kind: 'shape', shape: 'circle', r: 7, fill: 'paper', stroke: 'blue', sw: 2.5, ...ringAt(SIZE[i], guessOf(W0, B0, SIZE[i])), o: 0 })))
        .add({ ngr: { kind: 'shape', shape: 'circle', r: 7, fill: 'paper', stroke: 'blue', sw: 2.5, ...ringAt(NEW.size, guessOf(W0, B0, NEW.size)), o: 0 } })
        .beat('A simple rule where a bigger flat costs more: a straight line. Here is one we picked.', { L: { k: 1, o: 1 } }, { dur: 4.6, move: 1.4 })
        .beat('A line like this is written price = w × size + b. Ours has w = 1 and b = 0.',
          each(['Fp', 'Fw', 'Fx', 'Fb'], (i) => ({ o: 1, $at: [i * .15, .4 + i * .15] })), { dur: 5 })
        .beat('w sets the tilt: how much the price rises for each extra 10 m². Try w = 0.5.',
          { Fw: { text: '0.5', why: 'Chosen, only to show what w does.' }, L: lineAt(.5, B0) }, { dur: 4.8 })
        .beat('b slides the whole line up or down: it’s where the line crosses size 0. Try b = 2.',
          { Fb: { text: '2', why: 'Chosen, only to show what b does.' }, L: lineAt(.5, 2) }, { dur: 4.8 })
        .beat('Back to our start: w = 1 and b = 0. Like the knobs in the language model, training will tune them.',
          { Fw: { text: num(W0), why: knobWhy.w }, Fb: { text: num(B0), why: knobWhy.b }, L: lineAt(W0, B0) }, { dur: 5 })
        .beat('The line gives a guess for each flat. The 20 m² flat: 1 × 2 + 0 = 2.',
          all({ Hg: show }, each(G_, i => ({ o: 1, $at: [i * .15, .4 + i * .15] })), each(R_, i => ({ o: 1, $at: [i * .15, .4 + i * .15] }))), { dur: 5.2, move: 1.6 })
        .ask('What does this line guess for the 70 m² flat?', 'g7', [[6, '6, so €600k'], [7, '7, so €700k'], [8, '8, so €800k']])
        .beat(ok(s, 'g7', 7) + '1 × 7 + 0 = 7, so €700k: where the dashed line meets the line.', { ng: show, ngr: show }, { dur: 4.8 })
        .say('Some guesses land above the real price, some below. To improve the knobs, we first need to measure how wrong they are.', { dur: 5.4 })
        .done()
    }
  })

  // ---------- 3 · error ----------
  const m0 = missOf(W0, B0), sq0 = m0.map(m => m * m), err0 = err(W0, B0)
  const sumSq = sq0.reduce((a, b) => a + b, 0)
  const joinSum = a => a.map((v, i) => i === 0 ? num(v, 2, true) : (v < 0 ? ' − ' + num(-v, 2, true) : ' + ' + num(v, 2, true))).join('')
  Guide.lesson({
    id: 'flat-error', chain: 'flat', title: 'How wrong is the line?', term: 'Mean squared error', gives: 'error 0.625',
    handoff: 'The misses and the error of 0.625 carry over.',
    notes: ['The average of the squared misses is the <b>mean squared error</b> (MSE). Whatever number training tries to shrink is called the <b>loss</b>; here, the loss is the MSE.',
      'Dropping the sign (the absolute miss) also stops misses cancelling; its average is the mean absolute error. Squares are the classic choice: they count big misses extra and give simple slopes. The unit is odd (squared €100k); the square root of the MSE is back in €100k.'],
    film(s) {
      return K.film()
        .add(K.endOf('flat-line'))
        .add(each(E_, i => ({ kind: 'line', ...seg(W0, B0, i), dx: 0, color: 'blue', sw: 3, k: 0, o: 0, layer: 'back' })))
        .add({ Hm: text('miss', COL[3], HEAD, 19, { weight: 650, o: 0 }) })
        .add(each(M_, i => cell(signed(m0[i]), COL[3], ROW(i), { o: 0, origin: 'computed', why: `Computed: real price ${num(PRICE[i], 2, true)} − guess ${num(guessOf(W0, B0, SIZE[i]))}.` })))
        .add({ Sl: text('sum', COL[0], SUMY, 19, { tc: 'muted', weight: 540, o: 0 }),
          Sm: text(num(mean(m0) * 4, 2, true), COL[3], SUMY, 24, { weight: 680, tc: 'blue', o: 0, origin: 'computed', why: `Computed: ${joinSum(m0)}.` }) })
        .add({ Hq: text('miss²', COL[2], HEAD, 19, { weight: 650, o: 0 }) })
        .add(each(Q_, i => cell(num(sq0[i], 2, true), COL[2], ROW(i), { o: 0, origin: 'computed', why: `Computed: ${signed(m0[i])} × ${signed(m0[i])}.` })))
        .add({ Sq: text(num(sumSq, 2, true), COL[2], SUMY, 24, { weight: 680, o: 0, origin: 'computed', why: `Computed: ${joinSum(sq0)}.` }) })
        .add({ EL: text('error', PX, 404, 20, { tc: 'muted', weight: 560, anchor: 'start', o: 0 }),
          EV: text(f4(err0), PX, 442, 34, { weight: 700, tc: 'blue', anchor: 'start', o: 0, origin: 'computed', why: `Computed: the average squared miss, ${num(sumSq, 2, true)} ÷ 4.` }),
          EC: text(`= ${num(sumSq, 2, true)} ÷ 4 flats`, PX + 112, 442, 20, { tc: 'muted', weight: 540, anchor: 'start', o: 0, origin: 'computed', why: 'Computed: the sum of the squared misses, divided by the number of flats.' }) })
        .beat('Set the 70 m² flat aside for now. For the four sold flats, mark each miss: the gap from guess to real price.',
          all(each(['ns', 'np', 'ng', 'ngr', 'nv'], { o: 0, $at: [0, .4] }), each(E_, i => ({ k: 1, o: 1, $at: [.4 + i * .1, .7 + i * .1] }))), { dur: 5.4, move: 1.6 })
        .beat('Miss = real price − guess. It’s positive when a flat sold above the line, negative when below.',
          all({ Hm: show }, each(M_, i => ({ o: 1, $at: [i * .15, .4 + i * .15] }))), { dur: 5.4 })
        .ask('For one score, add up the four misses. What do you get?', 'sum', [[0, '0'], [1, '1'], [3, '3']], { Sl: show })
        .beat(ok(s, 'sum', 0) + `${joinSum(m0)} = 0. By this score the line is perfect, yet it misses every flat.`, { Sm: show }, { dur: 5.2 })
        .beat('Misses above and below cancel. Fix: square each miss. A square is never negative: (−1)² = 1.',
          all(each([...P_, ...G_, 'Hp', 'Hg'], { o: 0, $at: [0, .35] }),
            each([...M_, 'Hm', 'Sm'], i => ({ x: COL[1], $at: [.25, .65] })),
            each([...Q_, 'Hq'], i => ({ o: 1, $at: [.6 + (i % 5) * .08, .8 + (i % 5) * .05] }))), { dur: 5.6, move: 1.8 })
        .say('Squaring also makes big misses count extra: a miss of 1 costs 1, but a miss of 0.5 costs only 0.25.', { dur: 5 })
        .beat(`Add the squares: ${joinSum(sq0)} = ${num(sumSq, 2, true)}.`, { Sq: show }, { dur: 3.8 })
        .beat(`Divide by the 4 flats: the average squared miss is ${f4(err0)}. One number for how wrong the line is.`,
          each(['EL', 'EV', 'EC'], i => ({ o: 1, $at: [i * .2, .5 + i * .2] })), { dur: 5.2 })
        .ask('What error would a line get if it went through every dot?', 'zero', [[0, '0'], [err0, f4(err0)], [1, '1']])
        .beat(ok(s, 'zero', 0) + '0: no misses, nothing to square. Lower error, better line. Next: which way to turn the knobs?', {}, { dur: 5 })
        .done()
    }
  })

  // ---------- 4 · slope ----------
  const NUDGE = .001
  const err1w = err(W0 + NUDGE, B0)
  const estW = (err1w - err0) / NUDGE
  const mx0 = m0.map((m, i) => m * SIZE[i]), sumMx = mx0.reduce((a, b) => a + b, 0)
  const sw0 = slopeW(W0, B0), sb0 = slopeB(W0, B0)
  const sumM0 = m0.reduce((a, b) => a + b, 0)
  const XSX = COL[2] + 24                         // a little right, so its wide header clears “miss”
  Guide.lesson({
    id: 'flat-slope', chain: 'flat', title: 'Which way should each knob turn?', term: 'Gradient (slopes)', gives: 'slopes 3.75, 0',
    handoff: 'The slopes 3.75 for w and 0 for b carry over.',
    notes: ['How fast the error changes when one knob turns, with the others held still, is that knob’s slope (its <b>partial derivative</b>). All the slopes together are the <b>gradient</b>.',
      'The exact formulas come from calculus: raising w by a tiny amount changes each guess by size × that amount, and raising b changes every guess by that amount. Neural networks usually compute these slopes in one backward pass, without nudging each weight separately.'],
    film(s) {
      return K.film()
        .add(K.endOf('flat-error'))
        .add({ T1: text(`test: w = ${num(W0 + NUDGE, 3)} → error ${f4(err1w)}`, PX, 484, 20, { weight: 600, anchor: 'start', o: 0, origin: 'computed', why: `We chose a ${NUDGE} increase from ${num(W0)}. At w = ${num(W0 + NUDGE, 3)} and b = ${num(B0)}, the computed error rounds to ${f4(err1w)}.` }),
          T2: text(`(${f4(err1w)} − ${f4(err0)}) ÷ ${NUDGE} ≈ ${num(estW, 1)}`, PX, 514, 20, { weight: 600, anchor: 'start', o: 0, origin: 'computed', why: 'Computed: change in error ÷ change in w.' }) })
        .add({ Hx: text('miss × size', XSX, HEAD, 19, { weight: 650, o: 0 }) })
        .add(each(XS_, i => cell(num(mx0[i], 2, true), XSX, ROW(i), { o: 0, origin: 'computed', why: `Computed: ${signed(m0[i])} × ${SIZE[i]}.` })))
        .add({ Sx: text(num(sumMx, 2, true), XSX, SUMY, 24, { weight: 680, o: 0, origin: 'computed', why: `Computed: ${joinSum(mx0)}.` }) })
        .add({ Sw: text(slopeText(sw0), FX.w, FX.slope, 22, { weight: 650, tc: 'blue', o: 0, origin: 'computed', why: `Computed: −2 × (${num(sumMx, 2, true)}) ÷ 4.` }),
          Sb: text(slopeText(sb0), FX.b, FX.slope, 22, { weight: 650, tc: 'blue', o: 0, origin: 'computed', why: `Computed: −2 × (${num(sumM0, 2, true)}) ÷ 4.` }) })
        .beat('Two knobs to turn. Test w first: hold b still, raise w a tiny bit to 1.001, and work out the error again.', { T1: show }, { dur: 5.6 })
        .ask(`The error rose from ${f4(err0)} to ${f4(err1w)}. Which way should w turn?`, 'dir', [['up', 'Up'], ['down', 'Down']])
        .beat(ok(s, 'dir', 'down') + 'Down. Raising w made the error worse, so lowering w should help.', {}, { dur: 4.2 })
        .beat(`How steep? The error rose ${f4(err1w - err0)} for a step of ${NUDGE}: a slope of about ${num(estW, 1)}.`, { T2: show }, { dur: 5.2 })
        .beat('Each guess rises by size × the change in w. To start the slope calculation, multiply each original miss by size.',
          all(each([...Q_, 'Hq', 'Sq'], { o: 0, $at: [0, .4] }), each([...XS_, 'Hx'], i => ({ o: 1, $at: [.4 + (i % 5) * .1, .7 + (i % 5) * .06] }))), { dur: 5.6, move: 1.6 })
        .beat(`Add them up: ${joinSum(mx0)} = ${num(sumMx, 2, true)}.`, { Sx: show }, { dur: 4 })
        .beat(`Slope of w = −2 × that sum ÷ 4 flats = ${num(sw0, 2, true)}. The test said about ${num(estW, 1)}: close.`,
          { T1: { o: 0, $at: [0, .4] }, T2: { text: `exact: −2 × (${num(sumMx, 2, true)}) ÷ 4 = ${num(sw0, 2, true)}`, why: 'Computed: −2 × the sum of (miss × size) ÷ 4.', $at: [0, .6] }, Sw: { o: 1, $at: [.5, 1] } }, { dur: 5.6 })
        .beat('Now b. Raising b lifts every guess by the same amount, so its slope is −2 × (sum of misses) ÷ 4.',
          all({ T2: { o: 0 } }, each(M_, { fill: 'soft' })), { dur: 5.4 })
        .ask('What is the slope for b?', 'b', [['pos', 'Positive'], ['zero', 'Zero'], ['neg', 'Negative']])
        .beat(ok(s, 'b', 'zero') + 'Zero. The misses sum to zero, so the slope is zero. Even a tiny lift still raises the error a little.',
          { T2: { o: 1, text: `b: −2 × ${num(sumM0, 2, true)} ÷ 4 = ${num(sb0, 2, true)}`, why: 'Computed: −2 × the sum of the misses ÷ 4.' }, Sb: show }, { dur: 5.4 })
        .say('The sum of misses made a bad error score, but it is exactly what b’s slope is built from. Next: turn the knobs.', { dur: 5 })
        .done()
    }
  })

  // ---------- 5 · fit ----------
  const SHOW = [0, 1, 2, 3, 5, 8, 13, 20, 30, 50, 80, 120, 200, 300, 500, 800, 1100, 1500]
  const TR = SHOW.map(n => 't' + n)
  const MC = { x: PX, y: 322, w: 280, h: 160, top: .7 }
  const px = n => MC.x + n / PASSES * MC.w, ey = e => MC.y - e / MC.top * MC.h
  const [w1, b1] = hist[1], [wN, bN] = hist[PASSES]
  const err1 = err(w1, b1), errN = err(wN, bN)
  // Passes 1 and 2 show their exact values; later passes are rounded on screen (the caption says so).
  const EXACT = 2, dOf = n => n <= EXACT ? 4 : 3
  const knobs = n => {
    const [w, b] = hist[n]
    const why = `Learned: after ${n} pass${n > 1 ? 'es' : ''} of stepping against the slope, starting from w = ${W0}, b = ${B0}.` +
      (n > EXACT ? ' Rounded on screen; training keeps the full value.' : '')
    const knob = v => { const t = num(v, dOf(n), true); return { text: t, size: t.length > 5 ? 21 : 26, origin: 'learned', why } }   // 4 decimals need a smaller font to fit the cell
    return { Fw: knob(w), Fb: knob(b) }
  }
  const slopes = n => {
    const [w, b] = hist[n]
    return { Sw: { text: slopeText(slopeW(w, b), n <= EXACT ? 4 : 2), why: 'Computed: −2 × average of (miss × size) for the current line.' },
      Sb: { text: slopeText(slopeB(w, b), n <= EXACT ? 4 : 2), why: 'Computed: −2 × average miss for the current line.' } }
  }
  const pass = (n, extra = {}) => all(lineState(...hist[n]), knobs(n), slopes(n),
    { EV: { text: f4(err(...hist[n])), why: `Computed: the average squared miss of the line after pass ${n}.` },
      PC: { text: `pass ${n} of ${PASSES}` }, ['t' + n]: show }, extra)
  const predR = Number(f3(wN)) * NEW.size + Number(f3(bN))
  Guide.lesson({
    id: 'flat-fit', chain: 'flat', title: 'What happens if we keep stepping?', term: 'Gradient descent (training loop)', gives: 'w 0.7 · b 1.65',
    handoff: 'The trained line, w = 0.7 and b = 1.65, carries over.',
    notes: ['Guess, measure the error, find the slopes, step against them, repeat: that’s <b>gradient descent</b>. One pass over all the training examples is an <b>epoch</b>. The step size is the <b>learning rate</b>, chosen by us.',
      `For a straight line with squared error there is also a direct formula (least squares) that gives the best knobs in one go: here w = 0.7 and b = 1.65 exactly. Our trained values round to those numbers. Gradient descent matters because it still works for models with no such formula, like neural networks. Here b creeps up slowly because w and b pull on each other; real pipelines often rescale the features first, which speeds this up.`],
    film(s) {
      const tidy = [...S_, ...M_, ...XS_, 'Hs', 'Hm', 'Hx', 'Sl', 'Sm', 'Sx', 'UN', 'T2', 'EC']
      const f = K.film()
        .add(K.endOf('flat-slope'))
        .add({ RL: text('step size', PX, 384, 20, { tc: 'muted', weight: 560, anchor: 'start', o: 0 }),
          RV: text(num(RATE), PX + 96, 384, 24, { weight: 680, anchor: 'start', o: 0, origin: 'chosen',
            why: `Chosen: we chose ${num(RATE)}. For this line and these units, rates above about ${num(rateMax, 4)} eventually make training diverge.` }),
          PC: text(`pass 0 of ${PASSES}`, PX, 420, 22, { weight: 640, tc: 'blue', anchor: 'start', o: 0, origin: 'counted', why: `Counted: we count completed passes. We chose to stop at ${PASSES.toLocaleString('en-GB')}.` }),
          C1: text(`w: ${num(W0)} − ${num(RATE)} × ${num(sw0, 2, true)} = ${f3(w1)}`, PX, 472, 20, { weight: 600, anchor: 'start', o: 0, origin: 'computed', why: 'Computed: old w − step size × slope of w.' }),
          C2: text(`b: ${num(B0)} − ${num(RATE)} × ${num(sb0, 2, true)} = ${f3(b1)}`, PX, 502, 20, { weight: 600, anchor: 'start', o: 0, origin: 'computed', why: 'Computed: old b − step size × slope of b.' }),
          mx: { kind: 'line', x: MC.x, y: MC.y, dx: MC.w, dy: 0, color: 'ink', sw: 1.5, o: 0 },
          my: { kind: 'line', x: MC.x, y: MC.y, dx: 0, dy: -MC.h, color: 'ink', sw: 1.5, o: 0 },
          ma: text('0', MC.x, MC.y + 18, 17, { tc: 'muted', weight: 520, o: 0, origin: 'chosen', why: 'Chosen: the chart starts at pass 0.' }),
          mb: text(String(PASSES), MC.x + MC.w, MC.y + 18, 17, { tc: 'muted', weight: 520, anchor: 'end', o: 0, origin: 'chosen', why: 'Chosen: how many passes we run.' }),
          mp: text('pass', MC.x + MC.w / 2, MC.y + 18, 17, { tc: 'muted', weight: 520, o: 0 }) })
        .add(Object.fromEntries(SHOW.map(n => ['t' + n, { kind: 'shape', shape: 'circle', r: 4.5, fill: 'blue', x: px(n), y: ey(err(...hist[n])), o: 0 }])))
        .beat(`Now step each knob against its slope, as in the language model. We choose the step size: ${num(RATE)}.`,
          all(each(tidy, { o: 0, $at: [0, .4] }), each(M_, { fill: 'paper' }), { EL: { y: 132, $at: [.3, .8] }, EV: { x: PX + 62, y: 132, size: 28, $at: [.3, .8] } },
            each(['mx', 'my', 'ma', 'mb', 'mp', 't0', 'RL', 'RV'], { o: 1, $at: [.6, 1] })), { dur: 5.4, move: 1.8 })
        .beat(`New knob = old knob − step size × slope. w drops to ${f3(w1)}. b’s slope is 0, so b stays at ${f3(b1)}.`,
          { C1: show, C2: show }, { dur: 5.4 })
        .beat(`Pass 1 done: the line tilts a little, and the error falls from ${f4(err0)} to ${f4(err1)}.`,
          all(pass(1), { Sw: { o: 0 }, Sb: { o: 0 }, PC: { o: 1 } }), { dur: 5.2, move: 1.2 })
        .ask('Every guess just dropped. On the next pass, which way will b move?', 'bdir', [['up', 'Up'], ['down', 'Down'], ['stay', 'It stays at 0']])
        .beat(ok(s, 'bdir', 'up') + `Up. The misses sum to ${num(missOf(w1, b1).reduce((a, b) => a + b, 0), 4, true)}, so b’s slope is ${num(slopeB(w1, b1), 4, true)}. Subtracting a negative number raises b.`,
          { Sb: { o: 1 } }, { dur: 5.4 })
        .beat('Pass 2: both knobs step again. We round the numbers on screen, but training uses the full values.',
          all(pass(2), { Sw: { o: 1 }, C1: hide, C2: hide }), { dur: 4.6, move: .9 })
      // The passes run on without new captions, so the line visibly settles.
      SHOW.slice(3).forEach(n => f.beat(undefined, pass(n), { dur: .72, lead: 0, move: .55 }))
      return f
        .beat(`Pass ${PASSES}: w = ${f3(wN)}, b = ${f3(bN)}. The error fell from ${f4(err0)} to ${f4(errN)}.`, {}, { dur: 5.2 })
        .say('Both slopes are near zero. To three decimal places, our settings match the best line for these four sales.', { dur: 5.4 })
        .ask('What does this line say the 70 m² flat is worth?', 'val', [[600, '€600k'], [655, '€655k'], [700, '€700k']])
        .beat(ok(s, 'val', 655) + `${f3(wN)} × 7 + ${f3(bN)} = ${num(predR, 2, true)}: about ${euro(predR)}.`,
          { nv: { kind: 'line', x: X(NEW.size), y: OY, dx: 0, dy: -10 * U, color: 'blue', sw: 2, dash: '6 7', k: 1, o: 1, layer: 'back' },
            ngr: { kind: 'shape', shape: 'circle', r: 7, fill: 'paper', stroke: 'blue', sw: 2.5, ...ringAt(NEW.size, guessOf(wN, bN, NEW.size)), o: 1 } }, { dur: 5 })
        .done()
    }
  })

  // ---------- 6 · test ----------
  const lineNew = guessOf(wN, bN, NEW.size), curveNew = curve(NEW.size)
  const sqLine = (NEW.price - lineNew) ** 2, sqCurve = (NEW.price - curveNew) ** 2
  const GC = [620, 740], GR = [228, 272], GH = 184
  const NG = [340, 374, 418]                       // rows for the 70 m² flat's two guesses and its sale price
  Guide.lesson({
    id: 'flat-test', chain: 'flat', title: 'Does it work on a flat it has never seen?', term: 'Overfitting (train/test split)', gives: 'test €15k off',
    notes: ['<b>Overfitting</b>: a model fits its training data, noise included, so closely that it does worse on new data. Keeping some examples out of training as a <b>test set</b> (a <b>train/test split</b>) is how we catch it. To choose between models, compare them on separate <b>validation</b> data. Keep the test data for the final score. To stay small, this film uses one held-back flat for both jobs.',
      'The curve is price = k₀ + k₁ × size + k₂ × size² + k₃ × size³: four knobs, so it can pass through any four flats with different sizes. We solved for the curve directly. Gradient descent could also fit it, with a much smaller step size here. More knobs aren’t always worse; with many more flats a curve might win. Only a test on unseen data can tell, and one test flat is far too few to be sure.'],
    film(s) {
      const leave = ['mx', 'my', 'ma', 'mb', 'mp', 'RL', 'RV', 'PC', 'Sw', 'Sb', ...TR, ...R_, ...E_]
      return K.film()
        .add(K.endOf('flat-fit'))
        .add({ CV: { kind: 'plot', x: X(1.5), y: Y(10), w: 8 * U, h: 10 * U, domain: [1.5, 9.5], range: [0, 10], f: curve, color: 'blue', sw: 3, k: 0, o: 0, layer: 'back' },
          rc: { kind: 'shape', shape: 'circle', r: 7, fill: 'paper', stroke: 'blue', sw: 2.5, ...ringAt(NEW.size, curveNew), o: 0 },
          nd: { kind: 'shape', shape: 'circle', r: 8, fill: 'ink', ...ringAt(NEW.size, NEW.price), o: 0 } })
        .add({ Gc1: text('4 sold flats', GC[0], GH, 19, { weight: 650, anchor: 'start', o: 0, origin: 'counted', why: 'Counted: the four sales used to fit both models.' }),
          Gc2: text('70 m² flat', GC[1], GH, 19, { weight: 650, anchor: 'start', o: 0, origin: 'given', why: 'Given: the size of the flat neither model saw while its knobs were set.' }),
          Gr1: text('line', PX, GR[0], 20, { weight: 600, anchor: 'start', o: 0 }),
          Gr2: text('curve', PX, GR[1], 20, { weight: 600, anchor: 'start', o: 0, tc: 'blue' }),
          g21: text('0', GC[0], GR[1], 24, { weight: 680, anchor: 'start', tc: 'blue', o: 0, origin: 'computed', why: 'Computed: the curve passes through every dot, so every miss is 0.' }),
          g12: text(f4(sqLine), GC[1], GR[0], 24, { weight: 680, anchor: 'start', o: 0, origin: 'computed', why: `Computed: (${num(NEW.price, 2, true)} − ${num(lineNew, 2, true)})², the line’s squared miss on this flat.` }),
          g22: text(num(sqCurve, 2, true), GC[1], GR[1], 24, { weight: 680, anchor: 'start', tc: 'blue', o: 0, origin: 'computed', why: `Computed: (${num(NEW.price, 2, true)} − ${num(curveNew, 2, true)})², the curve’s squared miss on this flat.` }) })
        .add({ NL: text(`line’s guess: ${euro(lineNew)}`, PX, NG[0], 21, { weight: 600, anchor: 'start', o: 0, origin: 'computed', why: `Computed: ${f3(wN)} × 7 + ${f3(bN)} = ${num(lineNew, 2, true)}, about ${euro(lineNew)}.` }),
          NC: text(`curve’s guess: ${euro(curveNew)}`, PX, NG[1], 21, { weight: 600, anchor: 'start', tc: 'blue', o: 0, origin: 'computed', why: `Computed: the curve’s height at size 7, ${num(curveNew, 2, true)}, about ${euro(curveNew)}.` }),
          NS: text(`sold for: ${euro(NEW.price)}`, PX, NG[2], 21, { weight: 680, anchor: 'start', o: 0, origin: 'chosen', why: `Chosen: we picked ${euro(NEW.price)} as this flat’s sale price for the example, like the four made-up sales.` }) })
        .beat('The line still misses each sold flat a little. Could a bendier rule hit all four exactly?',
          each(leave, { o: 0 }), { dur: 5, move: 1.2 })
        .beat('Keep the line. Add a curve with four knobs, one each for the intercept, size, size² and size³.',
          { CV: { o: 1, k: 1, $at: [.2, 1] }, L: { color: 'ink', $at: [0, .3] }, ngr: { stroke: 'ink', $at: [0, .3] }, Fp: { text: 'line’s guess =' } }, { dur: 5.4, move: 1.8 })
        .beat(`We set its knobs so it passes through every dot. Its error on the four sold flats is 0; the line’s is ${f4(errN)}.`,
          all(each(['Gc1', 'Gr1', 'Gr2'], { o: 1, $at: [0, .5] }), { EL: { y: 140 }, EV: { x: GC[0], y: GR[0], size: 24, tc: 'ink' }, g21: { o: 1, $at: [.5, 1] } }), { dur: 5.6 })
        .beat(`Each model guesses a price for the 70 m² flat: the line ${euro(lineNew)}, the curve ${euro(curveNew)}.`,
          all({ rc: show }, each(['NL', 'NC'], i => ({ o: 1, $at: [i * .2, .5 + i * .2] }))), { dur: 5.2 })
        .beat(`Now it sells. For this example, we chose its sale price: ${euro(NEW.price)}.`,
          { nd: show, NS: show }, { dur: 4.6 })
        .ask(`Which guess is closer to ${euro(NEW.price)}: the line’s ${euro(lineNew)} or the curve’s ${euro(curveNew)}?`, 'who', [['line', 'The line’s'], ['curve', 'The curve’s']])
        .beat(ok(s, 'who', 'line') + `The line missed by about ${euro(lineNew - NEW.price)}. The curve missed by about ${euro(NEW.price - curveNew)}.`, {}, { dur: 5 })
        .beat(`Squared misses on this new flat: line ${f4(sqLine)}, curve ${num(sqCurve, 2, true)}. The line wins by far.`,
          each(['Gc2', 'g12', 'g22'], i => ({ o: 1, $at: [i * .2, .5 + i * .2] })), { dur: 5.2 })
        .say('The curve may have overfit. Fitting quirks in the training sales can hurt predictions on new flats.', { dur: 5.4 })
        .beat('Fit on the training set. Save the test set for a final check after choosing the model.',
          { Gc1: { text: 'training', why: 'The flats the knobs were set on.' }, Gc2: { text: 'test', why: 'Held back: never used to set the knobs.' } }, { dur: 5.4 })
        .say('One sale can’t settle it. Test on many unseen flats like the ones you want to price.', { dur: 5 })
        .done()
    }
  })

  Guide.chain({
    id: 'flat', track: 'classic', short: 'Linear regression', title: 'What is this flat worth?',
    blurb: 'Fit a straight line to four sales: measure its error, find the slopes, step, and test it on a flat it has never seen.',
    steps: ['flat-data', 'flat-line', 'flat-error', 'flat-slope', 'flat-fit', 'flat-test']
  })
})()
