// One pair of drawings, from individual pixels to a network that can find a moving stroke.
(function () {
  const K = Kit, { all, each, range, num, pct, softmax } = K
  const ok = (s, key, right) => s[key] === undefined ? '' : s[key] === right ? 'Right. ' : 'Not quite. '
  const bits = rows => [...rows.join('')].map(Number)
  const one = bits(['01000', '11000', '01000', '01000', '01000'])
  const seven = bits(['00111', '00001', '00010', '00100', '00100'])
  const shifted = one.map((v, i) => i % 5 ? one[i - 1] : 0)
  const dot = (x, w) => x.reduce((sum, v, i) => sum + v * w[i], 0)
  const given = (text, why) => ({ text, origin: 'given', why })
  const chosen = (text, why) => ({ text, origin: 'chosen', why })
  const calc = (text, why) => ({ text, origin: 'computed', why })
  const label = (text, x, y, size = 25, props) => ({ kind: 'text', text, x, y, size, o: 0, tc: 'ink', ...props })
  const show = { o: 1 }, hide = { o: 0 }, blue = { fill: 'blue', tc: 'paper' }
  const pos = (i, x, y, d, cols = 5, rows = 5) => ({
    x: x + (i % cols - (cols - 1) / 2) * d, y: y + (Math.floor(i / cols) - (rows - 1) / 2) * d, w: d - 2, h: d - 2
  })
  const ids = (key, n = one.length) => range(n, i => key + i)
  const A = ids('a'), B = ids('b'), both = [...A, ...B], left = 292, right = 668
  const wave = i => ({ $at: [i * .024, i * .024 + .42] })
  const ink = v => ({ fill: v ? 'ink' : 'paper', tc: v ? 'paper' : 'muted' })
  const pixel = v => ({ ...ink(v), ...given(String(v), v ? 'This square has ink.' : 'This square is empty.') })
  const drawing = (cells, x, data) => each(cells, i => ({
    kind: 'cell', layer: one[i] ? 'front' : 'back', ...pos(i, x, 248, 58), w: 58, h: 58, rx: 0, size: 26, text: '', stroke: 'paper', sw: 0, ...ink(data[i])
  }))
  const tag = text => given(text, 'The person who drew the picture supplied its name.')
  const gridName = d => chosen('Weights for ' + d, `Our name for this grid. It holds the weights that score the answer “${d}”.`)
  const answer = d => chosen('Digit ' + d, 'One of the two answers the model can give, not the name of this drawing.')

  Guide.lesson({
    id: 'dig-pixels', chain: 'digits', title: 'What does a picture look like to a computer?', term: 'Pixels', gives: '25 pixels',
    handoff: 'Keep both grids. We’ll use one to score the other.',
    notes: ['A <b>pixel</b> is one spot in a picture. Here it holds a single number. A colour picture can have a red, green and blue value at each spot.',
      'Real digit images store shades (often 0–255) and more squares: MNIST digits are 28 × 28 = 784 pixels.'],
    film(s) {
      const reveal = (i, v) => ({ ...pixel(v), ...wave(i) })
      return K.film().add(drawing(A, left, one)).add(drawing(B, right, seven))
        .add({ L: label('', left, 57, 25, tag('Digit 1')), R: label('', right, 57, 25, tag('Digit 7')),
          work: label('', 480, 466, 30, { ...calc(`5 × 5 = ${one.length} pixels per picture`, 'Multiply the rows by the squares in each row.'), tc: 'blue' }) })
        .say('You can read both drawings at a glance. How could a computer tell them apart with arithmetic?', { dur: 5 })
        .beat('Someone gave us the right answers. We’ll keep them separate from the drawings.', { L: show, R: show }, { dur: 4.5 })
        .beat('Look closer. Each drawing has five rows of five tiny squares.', each(both, i => ({ sw: 1.5, stroke: 'line', w: 56, h: 56, ...wave(i % 25) })), { dur: 4, move: 1.6 })
        .beat('These pictures use one number per square. Write 1 wherever there’s ink.', each(A, i => one[i] ? reveal(i, 1) : {}), { dur: 4.3, move: 1.5 })
        .ask('What should go in the empty squares?', 'empty', [[0, '0'], [1, '1 as well']])
        .beat(ok(s, 'empty', 0) + 'Use 0 for empty. If every square said 1, we’d lose the drawing.', each(A, i => one[i] ? {} : reveal(i, 0)), { dur: 4.8 })
        .beat('Use the same rule for the 7. The positions of the ones trace its shape.', each(B, i => reveal(i, seven[i])), { dur: 4.5, move: 1.7 })
        .beat('Each square is a pixel. Now we have numbers we can multiply. What should we multiply them by?', { work: show }, { dur: 5 })
        .done()
    }
  })

  Guide.lesson({
    id: 'dig-template', chain: 'digits', title: 'How much does this look like a 7?', term: 'Template matching and the dot product', gives: 'a score',
    handoff: 'We chose the weights. Could the computer learn them?',
    notes: ['A <b>template</b> gives each position a weight. Multiply each pixel by its weight and add the products. That sum is a <b>dot product</b>.',
      'We picked these weights by hand. This template rewards ink in the right places. It ignores extra ink elsewhere, so a completely filled picture would tie with the 7.'],
    film(s) {
      const score = data => calc('Score for 7  =  ' + dot(data, seven), 'Add all the pixel × weight products.')
      const match = data => each(B, i => ({ ...(data[i] * seven[i] ? blue : { fill: seven[i] ? 'sky' : 'paper', tc: seven[i] ? 'ink' : 'muted' }), ...wave(i) }))
      const pair = i => all(each([A[i], B[i]], blue), { work: { o: 1, ...calc(`${one[i]} × ${seven[i]} = ${one[i] * seven[i]}`, 'Multiply the two marked squares.') } })
      return K.film().add(K.endOf('dig-pixels'))
        .beat('Let’s give a point for ink wherever a 7 needs it. Turn the drawing on the right into a scoring rule.',
          all({ work: hide, R: gridName(7) }, each(B, i => ({ ...chosen(String(seven[i]), 'We chose 1 on the stroke and 0 elsewhere. A negative weight could penalise stray ink.'), fill: seven[i] ? 'sky' : 'paper', tc: seven[i] ? 'ink' : 'muted', ...wave(i) }))), { dur: 5.4, move: 1.5 })
        .beat('These numbers are weights. Multiply the pixel by its weight at the same spot. Ink times zero adds nothing.', pair(1), { dur: 5.4 })
        .beat('One square over, the weight is ready to give a point. But there’s no ink.', all(match(one), { a1: ink(one[1]) }, pair(2)), { dur: 4.8 })
        .beat('Do that everywhere and add the products. None of the ink on this 1 hits a scoring square.',
          all(match(one), { a2: ink(one[2]), work: score(one) }), { dur: 5 })
        .beat('Keep the weights fixed. Put the picture of the 7 on the left.', all(each(A, i => ({ ...pixel(seven[i]), ...wave(i) })), { L: tag('Digit 7'), work: hide }), { dur: 4.4 })
        .ask('How many points will this drawing earn?', 'hits', [0, dot(seven, seven), one.length].map(v => [v, String(v)]))
        .beat(ok(s, 'hits', dot(seven, seven)) + `Its ${dot(seven, seven)} ink squares each meet a weight of 1: ${dot(seven, seven)} points. That it matches the digit’s name is a coincidence.`,
          all(match(seven), { work: { ...score(seven), o: 1, $at: [.65, 1] } }), { dur: 5, move: 1.9 })
        .say('This grid works like a template. But we drew it ourselves. Can we start with a blank grid instead?', { dur: 5 })
        .done()
    }
  })

  // One update per drawing, with a unit step. Keep unrounded weights between passes.
  const blank = [one, seven].map(x => x.map(() => 0))
  const scores = (weights, x) => weights.map(w => dot(x, w))
  function step(weights, x, answer) {
    const chance = softmax(scores(weights, x))
    return weights.map((w, j) => w.map((v, i) => v + (Number(j === answer) - chance[j]) * x[i]))
  }
  const first = step(blank, one, 0)
  const pass = weights => step(step(weights, one, 0), seven, 1)
  const history = [blank]
  for (let n = 1; n <= 8; n++) history.push(pass(history[n - 1]))
  const trained = history.at(-1)
  const grids = weights => all(...weights.map((row, j) => each(j ? B : A, i => {
    const v = row[i]
    const zero = weights === blank ? 'We start at zero for a tie. Small random weights are another option.'
      : weights === first ? 'Started at 0. No ink has touched this square yet, so training hasn’t changed it.'
      : 'Started at 0. No ink ever touched this square, so training never changed it.'
    return { ...(v > 0 ? blue : { fill: v < 0 ? 'soft' : 'paper', tc: 'muted' }), size: v ? 18 : 23, ...wave(i),
      text: num(v, 2, true), origin: v ? 'learned' : 'chosen', why: v ? 'Each example adds (target − chance) × pixel to this weight.' : zero }
  })))
  const example = ids('sample')
  const zeroScores = each(['scoreL', 'scoreR'], i => ({ o: 1,
    ...calc('Score  ' + num(scores(blank, one)[i]), 'Multiply the ink values by these weights and add.') }))
  Guide.lesson({
    id: 'dig-learn', chain: 'digits', title: 'Can the computer draw its own templates?', term: 'Learning a linear classifier', gives: 'two templates',
    handoff: 'Keep both learned templates and move the ink.',
    notes: ['A <b>linear classifier</b> gives each answer a score. Softmax turns those scores into chances. Log loss penalises a low chance for the correct answer.',
      'We update both grids after each picture, with a step size of 1 and no extra constant in either score. A smaller step would change less at once. We round only for display. Two drawings can’t tell us how well this works on new handwriting.'],
    film(s) {
      const p = softmax(scores(blank, one))[0], loss = -Math.log(p)
      const update = j => calc(`(${j} − ${num(p, 1)}) × 1 = ${num(j - p, 1)}`, 'Target minus chance, times an ink pixel.')
      const sample = x => each(example, i => ({ ...ink(x[i]), o: x[i], ...pos(i, x === one ? 500 : 465, 245, 15) }))
      const progress = n => ({ ...calc(`Pass ${n}   ·   penalty on the 1 ≈ ${num(-Math.log(softmax(scores(history[n], one))[0]), 5)}`, 'After this many passes, take minus the log of the chance for the correct digit.'), o: 1, y: 460 })
      return K.film().add(K.endOf('dig-template'))
        .add(each(example, i => ({ kind: 'cell', ...pos(i, 480, 225, 15), sw: 0, rx: 0, o: 0 })))
        .add({ scoreL: label('', left, 430, 26), scoreR: label('', right, 430, 26),
          changeL: label('', left, 485, 24), changeR: label('', right, 485, 24), rule: label('Add (target − chance) × pixel', 480, 430, 26) })
        .beat('Give each answer its own grid of weights. Start both at zero so neither has a head start.',
          all(grids(blank), { L: gridName(1), work: { y: 493, size: 24, o: 0 } }), { dur: 5, move: 1.8 })
        .beat('Show the model the 1. Each grid multiplies and adds as before. Both scores are zero.',
          all(sample(one), zeroScores), { dur: 4.6 })
        .beat('A tie gives each answer half the chance. Softmax turns scores into chances that add up to 100%.',
          each(['changeL', 'changeR'], { o: 1, ...calc('Chance  ' + pct(p), 'Softmax splits the chance equally between equal scores.') }), { dur: 5.4 })
        .beat('The true digit got only half. Take minus the log of its chance: that’s the penalty, called log loss.',
          all(each(['scoreL', 'scoreR'], hide), each(['changeL', 'changeR'], { y: 430 }), { work: { ...calc(`Penalty  =  −ln(${num(p, 1)})  ≈  ${num(loss)}`, 'Negate the natural log of the chance given to the correct answer.'), o: 1 } }), { dur: 5.4 })
        .beat('The targets are 1 for the true digit and 0 for the other. Here’s what to add to each weight to lower the penalty.',
          { work: hide, rule: show, changeL: { ...update(1), y: 490 }, changeR: { ...update(0), y: 490 } }, { dur: 5 })
        .ask('The examples below the grids use ink. What change does an empty pixel make?', 'empty', [[0, 'None'], [1, 'The same as ink']])
        .beat(ok(s, 'empty', 0) + 'Zero times anything is zero. Only the ink changes weights. Blue squares now help the 1.',
          grids(first), { dur: 5, move: 1.9 })
        .beat('Now show the 7. Its ink raises weights on the right and lowers them on the left.',
          all(sample(seven), grids(history[1]), each(['changeL', 'changeR', 'rule'], hide), { work: { ...progress(1), $at: [.65, 1] } }), { dur: 5, move: 2 })
        .beat('Repeat with both drawings. Even when the rounded weights look the same, the penalty keeps shrinking here.',
          all(grids(history[4]), each(example, hide), { work: progress(4) }), { dur: 3.8, move: 1.5 })
        .beat(undefined, all(grids(trained), { work: progress(8) }), { dur: 2.4, lead: 0, move: 1.6 })
        .say('Dark blue adds points. Pale blue takes them away. These shapes stand out because the drawings share no ink.', { dur: 5 })
        .done()
    }
  })

  // Slide the ink itself. The vacated squares are filled from behind it.
  const moved = B.slice()
  for (let i = one.length - 1; i >= 0; i--) {
    if (one[i]) [moved[i], moved[i + 1]] = [moved[i + 1], moved[i]]
  }
  const slide = cells => each(cells, i => pos(i, right, 248, 58))
  const verdict = x => {
    const values = scores(trained, x), k = Number(values[1] > values[0])
    return calc(`Guess  ${[1, 7][k]}   ·   ${pct(softmax(values)[k])}`, 'Apply softmax to the two scores and pick the higher chance.')
  }
  Guide.lesson({
    id: 'dig-shift', chain: 'digits', title: 'What if the ink moves one square?', term: 'Sensitivity to position', gives: 'a shifted 1',
    handoff: 'Keep the shifted 1. We’ll move the weights this time.',
    notes: ['The learned template ties each weight to a fixed address. Moving a picture without changing its shape is called a <b>translation</b>. Here even a tiny translation flips the answer. The model learned from one example per digit, both always in the same place.'],
    film(s) {
      const result = x => {
        const values = scores(trained, x)
        return calc(`Score for 1 ≈ ${num(values[0])} · Score for 7 ≈ ${num(values[1])}`, 'Add the weights under the ink in each grid, before rounding.')
      }
      const focus = x => each(A, i => ({ o: x[i] ? 1 : .24 }))
      return K.film().add(K.endOf('dig-learn')).add({ guess: label('', 480, 493, 29, { tc: 'blue' }) })
        .beat('Keep the weights for 1 in view. Bring back the drawing on the right. We’ll still score both answers.',
          all(each(B, i => ({ ...pixel(one[i]), size: 26, ...wave(i) })), { R: given('Digit 1', 'The original drawing’s label; we only moved its ink.'), work: { o: 0, y: 430 } }), { dur: 5.3, move: 1.6 })
        .beat('Only weights under ink count. Every mark on this drawing lands on a positive weight for 1.',
          all(focus(one), { work: { ...result(one), o: 1 } }), { dur: 5 })
        .beat('The score for 1 wins easily. The model recognises the drawing it learned from.', { guess: { ...verdict(one), o: 1 } }, { dur: 4.4 })
        .beat('Slide the ink one square to the right. Leave the weights exactly where they are.',
          all(slide(moved), each(A, show), { work: hide, guess: hide }), { dur: 4.8, move: 1.6 })
        .ask('What happens to the score for 1?', 'move', [['same', 'It stays the same'], ['down', 'It falls']])
        .beat(ok(s, 'move', 'down') + 'It falls. The upright stroke missed the blue column. Only the hook still earns points; three marks cost points.',
          all(focus(shifted), { work: { ...result(shifted), o: 1 } }), { dur: 5.2 })
        .beat('The model now picks 7. Yet the 1 still has the same upright stroke, just one square over.',
          { guess: { ...verdict(shifted), o: 1 } }, { dur: 5 })
        .say('Could we teach the model to look for that stroke in more than one place?', { dur: 4 })
        .done()
    }
  })

  // Each map cell uses only windows that fit. The second layer adds neighbouring responses.
  const vertical = ids('v', 15), horizontal = ids('h', 15)
  const scan = (x, down, deeper = false) => {
    const stride = down ? 5 : 1, cols = down ? 5 : 3
    const windows = range(15, i => {
      const start = Math.floor(i / cols) * 5 + i % cols
      return range(3, j => x[start + j * stride])
    })
    const map = windows.map(row => dot(row, [1, 1, 1]))
    const hits = map.map(v => Math.max(0, v - 2))
    const values = deeper ? range(10, i => {
      const k = down ? i : i + Math.floor(i / 2)
      return hits[k] + hits[k + stride]
    }) : map
    return { windows, values, best: Math.max(...values) }
  }
  const response = (map, i) => ({
    ...calc(String(map.values[i]), 'Add the three ink values in this window.'),
    ...(map.values[i] === 3 ? blue : { fill: map.values[i] ? 'soft' : 'paper', tc: 'muted' })
  })
  const maximum = map => calc('Best  ' + map.best, 'Keep the largest number in this map.')
  const frame = (col, row) => ({ x: right + (col - 2) * 58, y: 248 + (row - 1) * 58 })
  const filter = [A[6], A[11], A[16]]
  Guide.lesson({
    id: 'dig-scan', chain: 'digits', title: 'Can we find a stroke anywhere?', term: 'Convolution and max pooling', gives: 'best match',
    handoff: 'One map can find a vertical stroke. Next we’ll look across as well.',
    notes: ['A <b>filter</b> is a small template. Sliding the same weights across the picture makes a map of scores. This is what neural networks call <b>convolution</b>. Strictly it’s cross-correlation: the filter isn’t flipped.',
      'We count only windows that fit inside the image. The order we visit windows doesn’t matter; each one is computed on its own. Keeping just the highest score is <b>global max pooling</b>. Here the stroke stays inside the frame. Cropping a stroke could change the best score.'],
    film(s) {
      const map = scan(shifted, true), original = scan(one, true)
      const place = i => ({ ...response(map, i), o: 1 })
      const sum = i => calc(map.windows[i].join(' + ') + ' = ' + map.values[i], 'Each weight is 1, so each ink pixel adds a point.')
      const sweep = (row, end, order) => all({ window: frame(end, row), work: { o: 0, $at: [0, .28] } },
        ...order.map((col, i) => ({ [vertical[row * 5 + col]]: { ...place(row * 5 + col), $at: [.35 + i * .15, .55 + i * .15] } })))
      return K.film().add(K.endOf('dig-shift'))
        .add(each(vertical, i => ({ kind: 'cell', ...pos(i, left, 248, 58, 5, 3), size: 25, o: 0 })))
        .add({ window: { kind: 'shape', ...frame(0, 0), w: 58, h: 174, fill: 'none', sw: 5, stroke: 'blue', o: 0 },
          best: label('', left, 388, 29, { tc: 'blue' }) })
        .beat('Try a much smaller template. Choose three weights of 1 in a column so each ink spot earns a point.',
          all(each(A, hide), each(filter, i => ({ ...chosen('1', 'Equal weights count ink. Other weights could emphasise the middle.'), o: 1, x: left, y: 190 + i * 58, size: 26, ...blue })),
            { L: { text: 'Upright stroke', why: '' }, work: { o: 0, y: 466 }, guess: hide }), { dur: 5.2 })
        .beat('Start at the top left. Count the ink under the three weights. Write the answer at the top left of a new grid.',
          all(each(filter, i => ({ x: frame(0, 0).x, y: frame(0, 0).y + (i - 1) * 58, o: 0, $at: [0, .6] })),
            { window: { o: 1, $at: [.35, .65] }, L: { text: 'Stroke scores' }, v0: { ...place(0), $at: [.65, 1] }, work: { ...sum(0), o: 1 } }), { dur: 5.4, move: 2 })
        .beat('Slide right one square. Now the window catches the little hook on the 1.',
          { window: frame(1, 0), v1: { ...place(1), $at: [.6, 1] }, work: sum(1) }, { dur: 4.4 })
        .ask('What will the next window score?', 'sum', [1, 2, 3].map(v => [v, String(v)]))
        .beat(ok(s, 'sum', map.values[2]) + 'The whole window is full. That’s the strongest match we can get.',
          { window: frame(2, 0), v2: { ...place(2), $at: [.6, 1] }, work: sum(2) }, { dur: 4.5 })
        .beat('Finish the row, then work back across the next one. Use the same weights every time.', sweep(0, 4, [3, 4]), { dur: 3.3, move: 1.5 })
        .beat(undefined, { window: frame(4, 1), v9: place(9) }, { dur: .8, lead: 0, move: .7 })
        .beat(undefined, sweep(1, 0, [3, 2, 1, 0]), { dur: 2.8, lead: 0, move: 2.6 })
        .beat('The window fits in three rows of positions. Finish the last row to map every possible match.',
          { window: frame(0, 2), v10: place(10) }, { dur: 2, move: .9 })
        .beat(undefined, sweep(2, 4, [1, 2, 3, 4]), { dur: 3.4, lead: 0, move: 2.6 })
        .beat('If we only care whether the stroke is there, keep the biggest score.', { window: hide, work: hide, best: { ...maximum(map), o: 1 } }, { dur: 4.4 })
        .beat('Move the ink back. The matches move with it, but the best score stays the same.',
          all(slide(B), each(vertical, i => response(original, i)), { best: maximum(original) }), { dur: 5, move: 1.5 })
        .done()
    }
  })

  // Keep complete strokes, then count pairs of neighbouring hits along each direction.
  const maps = (x, deep) => [scan(x, true, deep), scan(x, false, deep)]
  const mapCells = [vertical, horizontal], y = [147, 387]
  const tiles = (x, deep = false) => all(...maps(x, deep).map((map, j) => each(mapCells[j], i => {
    const v = map.values[i], width = deep ? 2 : 3
    if (v === undefined) return hide
    return { ...pos(i, 478, y[j], 43, j ? width : 5, j ? 5 : width), size: 20, o: 1,
      ...(deep ? { ...calc(String(v), 'Sum two neighbouring marks along the stroke.'), ...(v ? blue : { fill: 'paper', tc: 'muted' }) } : response(map, i)) }
  })))
  const readout = x => {
    const features = maps(x, true).map(m => m.best), weights = [[1, 0], [0, 1]]
    const values = scores(weights, features), chances = softmax(values)
    return all(each(['best', 'across'], i => maximum({ best: features[i] })),
      each(['voteV', 'voteH'], i => calc(`${weights[i][0]} × ${features[0]} + ${weights[i][1]} × ${features[1]} = ${values[i]}`, 'Multiply each best count by its chosen weight and add.')),
      each(['probV', 'probH'], i => calc(pct(chances[i]), 'Softmax turns these two scores into chances.')))
  }
  Guide.lesson({
    id: 'dig-network', chain: 'digits', title: 'How do strokes become a guess?', term: 'Convolutional neural network (CNN)', gives: 'a guess',
    handoff: 'The classifier now reads stroke counts instead of individual pixels.',
    notes: ['Our tiny <b>convolutional neural network</b> uses two directions. After the first filters we subtract 2 (a bias), then ReLU turns negative results into 0. On these binary pictures that leaves 1 only for a full stroke. The next filters add adjacent marks along each direction. We only use windows that fit.',
      'We chose the filters, the bias of −2 and the final weights to make the arithmetic visible. In practice, CNNs learn all of them from many examples. Later filters can also combine different maps. These chances describe this model, not measured accuracy.',
      'Real CNNs are only roughly shift-tolerant. Strided steps and edges mean a small shift can still change the answer.'],
    film(s) {
      const firstMaps = tiles(one)
      const route = x => each(B, i => ({ ...pos(i, x, 365, 46), size: 22 }))
      const hits = all(...maps(one).map((map, j) => each(mapCells[j], i => ({
        fill: map.values[i] === 3 ? 'blue' : 'paper', ...calc(String(Math.max(0, map.values[i] - 2)), 'Subtract our chosen bias of 2, then replace negative answers with 0 (ReLU).'), ...wave(i)
      }))))
      const classify = x => {
        const last = readout(x)
        return all(each(B, i => ({ ...pixel(x[i]), ...wave(i) })), tiles(x, true), each(Object.keys(last), (_, id) => ({ ...last[id], $at: [.6, 1] })))
      }
      return K.film().add(K.endOf('dig-scan'))
        .add(each(horizontal, (_, id) => ({ kind: 'cell', ...firstMaps[id], o: 0 })))
        .add({ H: label('Across', 478, 254, 21), across: label('', 724, 340, 23, { tc: 'blue' }),
          voteV: label('', 724, 154, 23), voteH: label('', 724, 394, 23),
          probV: label('', 724, 205, 30, { tc: 'blue' }), probH: label('', 724, 445, 30, { tc: 'blue' }),
          nameV: label('', 724, 50, 23, answer(1)), nameH: label('', 724, 290, 23, answer(7)) })
        .beat('An upright stroke is only one clue. Look for a bar going across too, like the top of a 7. Keep the map.',
          all(route(right), each(vertical, i => ({ ...pos(i, left, 130, 43, 5, 3), size: 20 })),
            { R: hide, L: { y: 36, text: 'Upright', size: 21 }, best: hide }), { dur: 2, move: 1.4 })
        .beat(undefined, all(route(230), each(vertical, (_, id) => firstMaps[id]), { L: { x: 478, y: 46 } }), { dur: 2.8, lead: 0, move: 1.8 })
        .beat('Turn a copy of the filter sideways. Its map counts the ink in each set of three squares side by side.',
          all(each(B, i => pos(i, 230, 268, 46)), each(horizontal, i => ({ o: 1, ...wave(i) })),
            { H: show, R: { x: 230, y: 112, text: 'Drawing', why: '', o: 1, $at: [.7, 1] } }), { dur: 4.7, move: 1.6 })
        .beat('Keep only full strokes. Mark each 3 with a 1 and everything else with a 0.', hits, { dur: 4.5 })
        .beat('Slide a second filter over each map. Add pairs of marks, down the top map and across the bottom one.',
          tiles(one, true), { dur: 5.4, move: 1.5 })
        .beat('Keep the best count from each map. These two clues, called features, replace the original pixels for scoring.',
          all(readout(one), each(['best', 'across'], i => ({ x: 724, y: y[i] - 47, size: 23, o: 1 }))), { dur: 5.2 })
        .beat('Use the same multiply-and-add rule. We choose weights so upright counts score for 1 and across counts for 7.',
          each(['nameV', 'nameH', 'voteV', 'voteH'], show), { dur: 5.4 })
        .ask('Which digit will softmax favour?', 'guess', [[1, 'Digit 1'], [7, 'Digit 7']])
        .beat(ok(s, 'guess', 1) + 'The upright count wins. Softmax gives the higher score the larger share.',
          each(['probV', 'probH'], show), { dur: 4 })
        .beat('Try the 7. Its top bar makes a full match across. No column has three ink squares in a row.',
          classify(seven), { dur: 5.2, move: 2 })
        .beat('Now try the shifted 1 that fooled the first model. Its upright matches moved, but their best count still wins.',
          classify(shifted), { dur: 5.4, move: 2 })
        .say('That’s a convolutional neural network. We chose the filters here. Real networks learn them from many examples.', { dur: 5.2 })
        .done()
    }
  })

  Guide.chain({
    id: 'digits', track: 'nn', short: 'Reading digits', title: 'Is it a 1 or a 7?',
    blurb: 'Turn ink into numbers, learn two templates and see why moving a single stroke changes the guess.',
    steps: ['dig-pixels', 'dig-template', 'dig-learn', 'dig-shift', 'dig-scan', 'dig-network']
  })
})()
