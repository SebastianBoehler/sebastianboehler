// Follow the very same tickets and counts as the tiny language model.
(function () {
  const K = Kit, { banana: B, all, each, num, pct, softmax } = K
  const { merged, vocab, counts } = B
  const P = merged.map((_, i) => 'P' + i), H = ['h0', 'h1', 'h2']
  const X = [235, 445, 655, 813]
  const label = (text, x, y, size = 25, extra = {}) => ({ kind: 'text', text, x, y, size, o: 0, ...extra })
  const arrow = (x, y, dx, dy = 0) => ({ kind: 'arrow', x, y, dx, dy, color: 'blue', k: 0 })
  const chosen = (text, why) => ({ text, origin: 'chosen', why })
  const computed = (text, why) => ({ text, origin: 'computed', why })
  const show = { o: 1 }, hide = { o: 0 }, draw = { k: 1 }
  const ok = (s, key, right) => s[key] === undefined ? '' : s[key] === right ? 'Right. ' : 'Not quite. '
  const focus = j => each(P, i => ({ fill: i === j ? 'blue' : 'sky', tc: i === j ? 'paper' : 'ink' }))
  const row = counts[vocab.indexOf('an')], total = row.reduce((a, b) => a + b)
  const half = pct(row[vocab.indexOf('an')] / total)

  Guide.lesson({
    id: 'rnn-tie', chain: 'rnn', title: 'What comes after the second “an”?', term: 'Context', gives: 'a tie',
    handoff: 'Keep both places where the table ties.',
    notes: ['Our <a href="#/banana/count">counting table</a> uses only the current piece. The earlier pieces are its missing <b>context</b>.',
      'We count neighbours inside one word. Knowing the position settles this example. A different word can have a different piece in that position. Counting pairs of earlier pieces would also break this tie, but such tables grow fast as context gets longer.'],
    film(s) {
      const table = K.endOf('count')
      const next = i => ({ ...arrow(table[P[i]].x + 5, 120, table[P[i + 1]].x - table[P[i]].x - 10), bend: .45 })
      const rest = Object.keys(table).filter(id => (table[id].o ?? 1) > 0 && !P.includes(id) && !['G10', 'G11', 'G12', 'Gct', 'Grt', 'Gc0', 'Gc1', 'Gc2', 'V1'].includes(id))
      return K.film().add(table).add({ first: next(1), second: next(2) })
        .say('Back to “banana”. The table counts which piece comes next. Read across a row to see the counts.', { dur: 5 })
        .beat('Find the row for “an”. Both copies of “an” send us to this same row.',
          all(each(rest, { o: .22 }), each(['G11', 'G12'], { fill: 'sky' })), { dur: 4.5 })
        .beat('After the first “an” comes another “an”.', all(focus(1), { first: draw, G11: { tc: 'blue' } }), { dur: 4 })
        .beat('After the second “an” comes “a”.', all(focus(2), { second: draw, G12: { tc: 'blue' } }), { dur: 4 })
        .ask('Using just this row, which piece gets the higher chance?', 'tie', [['an', 'an'], ['a', 'a'], ['tie', 'They tie']])
        .beat(ok(s, 'tie', 'tie') + 'Divide by the row total. “an” and “a” each get ' + half + '.',
          all(each(rest, hide), each(row.map((_, i) => 'G1' + i), i =>
            computed(pct(row[i] / total), row[i] + ' out of ' + total + ' neighbours of “an” were “' + vocab[i] + '”.'))), { dur: 5 })
        .beat('Go back to the first “an”. The chances stay the same, even though the next piece changes.',
          all(focus(1), { second: hide }), { dur: 5 })
        .beat('We can tell the two places apart by reading from the start. Could the model keep a trace of what it read?',
          all(focus(-1), { first: hide, P3: { o: .35 } }), { dur: 5.2 })
        .done()
    }
  })

  // One-hot input selects a column of the input weights. Only b and an are read.
  const input = { b: -1, an: .25 }, carry = .5, bias = 0, start = 0
  const update = (piece, old, offset) => Math.tanh(input[piece] + carry * old + offset)
  function trace(offset) {
    let old = start
    return merged.slice(0, -1).map(piece => (old = update(piece, old, offset)))
  }
  // fmt for chosen settings (0.5 stays 0.5); val keeps three decimals for computed values (−0.130).
  const h = trace(bias), fmt = v => num(v, 3, true), val = v => num(v, 3)
  const settings = chosen(`b → ${fmt(input.b)} | an → ${fmt(input.an)} | old × ${fmt(carry)} | bias ${fmt(bias)}`,
    'We picked weights and a bias to separate the two places. Training could choose others.')
  const rule = 'new = tanh(piece weight + old × carry weight + bias)'
  const work = i => {
    const old = i ? h[i - 1] : start
    return computed(`tanh(${fmt(input[merged[i]])} + (${old === start ? fmt(old) : val(old)}) × ${fmt(carry)} + ${fmt(bias)}) ≈ ${val(h[i])}`,
      'Use the previous memory at full precision, then round the displayed numbers.')
  }
  Guide.lesson({
    id: 'rnn-state', chain: 'rnn', title: 'Can one number keep a clue?', term: 'Hidden state', gives: 'memory',
    handoff: 'Follow the memory from ticket to ticket.',
    notes: ['This running memory is the <b>hidden state</b>. We use one number. Real RNNs carry hundreds; each new entry mixes the piece with every old entry.',
      'The <a href="#/banana/address">one-hot switches</a> pick the current piece’s weight. We chose the weights by hand. We stop before reading the final “a” because it has no next piece here. Only the display rounds.'],
    film(s) {
      const prev = K.endOf('rnn-tie')
      const read = i => all(focus(i), { calc: { ...work(i), o: 1 }, ['h' + i]: { o: 1, $at: [.55, 1] } })
      return K.film().add(prev)
        .add(each(H, i => label('', X[i], 201, 34, { kind: 'cell', w: 142, h: 68, fill: 'soft',
          ...computed(val(h[i]), work(i).text) })))
        .add({ memory: label('memory', 480, 201, 26, chosen('start at ' + fmt(start), 'We start with no signal. A learned starting value is also possible.')),
          weights: label('', 480, 310, 26, settings), rule: label(rule, 480, 382, 24),
          calc: label('', 480, 463, 30, { tc: 'blue' }) })
        .beat('Let’s carry one number along the word. Start it at zero.',
          all(each(Object.keys(prev).filter(id => !P.includes(id)), { o: 0, $at: [0, .4] }),
            each(P, i => ({ x: X[i] })), { memory: { o: 1, $at: [.45, 1] } }), { dur: 4.3 })
        .beat('Each piece picks a weight. We also pick a weight for the old memory and an extra amount called a bias.',
          { weights: show }, { dur: 5.5 })
        .beat('Add the three parts. A function called tanh squeezes the sum between minus one and one.', { rule: show }, { dur: 5 })
        .beat('Read “b”. Its negative weight gives us a negative memory.', all(read(0), { memory: hide }), { dur: 4.6 })
        .beat('Read “an”. Add its weight to half the old memory. The result is still negative.', read(1), { dur: 5 })
        .ask('The next “an” has the same weight. What changed?', 'old', [['old', 'The old memory'], ['bias', 'The bias']])
        .beat(ok(s, 'old', 'old') + 'The old memory is closer to zero. This time the sum turns positive.', read(2), { dur: 5 })
        .beat('The same piece now leaves two different memories. We call this running number the hidden state.',
          all(focus(-1), each(['h1', 'h2'], { fill: 'sky', tc: 'blue' })), { dur: 5 })
        .done()
    }
  })

  const cells = ['cell0', 'cell1', 'cell2'], feeds = ['feed0', 'feed1', 'feed2'], links = ['link1', 'link2']
  const outputs = ['out0', 'out1', 'out2']
  const repeat = i => ({ [cells[i]]: show, [feeds[i]]: draw, [outputs[i]]: { k: 1, $at: [.4, .8] }, ['h' + i]: { o: 1, $at: [.6, 1] },
    ...(i ? { ['link' + i]: draw } : {}) })
  Guide.lesson({
    id: 'rnn-unroll', chain: 'rnn', title: 'Do we need a new network for each ticket?', term: 'Recurrent neural network', gives: 'shared rule',
    handoff: 'Use each memory to guess the next piece.',
    notes: ['A <b>recurrent neural network</b> (RNN) feeds its state into the next step. Drawing each use separately is called <b>unrolling</b>.',
      'These are snapshots of one unit. All steps share the same weight table, carry weight and bias. Different tickets can select different entries. Sharing lets one small set of weights read a sequence of any length.'],
    film(s) {
      return K.film().add(K.endOf('rnn-state'))
        .add(each(cells, i => label('add, then tanh', X[i], 219, 21, { kind: 'cell', w: 172, h: 56 })))
        .add(each(outputs, i => arrow(X[i], 255, 0, 45)))
        .add(each(feeds, i => arrow(X[i], 113, 0, 68))).add(each(links, i => arrow(X[i] + 81, 326, 50, -73)))
        .beat('Let’s spread the calculation out. Each ticket gets a place for its turn.',
          all(each(['calc', 'rule'], hide), { weights: { y: 460 } }, each(H, { y: 343, o: .18, fill: 'soft', tc: 'ink' })), { dur: 4.8 })
        .beat('The network reads “b” with an empty memory and writes its first result.', all(repeat(0), focus(0)), { dur: 4.5 })
        .beat('Pass that result to the next turn. The network now reads “an”.', all(repeat(1), focus(1)), { dur: 4.8 })
        .ask('At the next “an”, which memory goes in?', 'which', [['first', 'After b'], ['recent', 'After b · an']])
        .beat(ok(s, 'which', 'recent') + 'The most recent one. It already carries a trace of “b”.', all(repeat(2), focus(2)), { dur: 4.5 })
        .beat('We drew the network three times. It uses the very same weights and bias at every turn.',
          all(focus(-1), { weights: { tc: 'blue' } }, each(cells, { fill: 'sky' })), { dur: 5 })
        .say('Feeding the result back in makes this a recurrent neural network. The drawing shows it unrolled in time.', { dur: 5.4 })
        .say('Now we have different memories after the two copies of “an”. Can we turn them into different guesses?', { dur: 5 })
        .done()
    }
  })

  const scale = 6, base = -2
  const scores = v => [base, -scale * v, scale * v]
  const chances = v => softmax(scores(v))
  const names = ['name0', 'name1', 'name2'], points = ['pt0', 'pt1', 'pt2'], probs = ['p0', 'p1', 'p2']
  const col = i => 365 + i * 165
  const scoreRow = i => all(focus(i), each(H, j => ({ fill: i === j ? 'sky' : 'paper', tc: i === j ? 'blue' : 'muted' })),
    each(points, j => ({ o: 1, ...computed(val(scores(h[i])[j]), 'Use the score rule above with memory ' + val(h[i]) + ' before rounding.') })))
  const chanceRow = i => each(probs, j => ({ o: 1, fill: j === B.pairs[i][1] ? 'sky' : 'paper',
    ...computed(pct(chances(h[i])[j]), 'Raise e to this score and divide by the sum of all three such amounts.') }))
  Guide.lesson({
    id: 'rnn-guess', chain: 'rnn', title: 'Can the same ticket lead to two guesses?', term: 'Output layer', gives: 'next chances',
    handoff: 'Take the chance the network gave the final “a”.',
    notes: ['The <b>output layer</b> turns memory into one score per possible next piece. We chose opposite weights for “an” and “a” and a constant low score for “b”. Training could learn these settings.',
      'We use all three pieces in <a href="#/banana/softmax">softmax</a>. The highest chance wins here. Getting this one word right says nothing about new words.'],
    film(s) {
      return K.film().add(K.endOf('rnn-unroll'))
        .add(each(names, i => label(vocab[i], col(i), 311, 28, { weight: 700 })))
        .add(each(points, i => label('', col(i), 370, 28)))
        .add(each(probs, i => label('', col(i), 453, 29, { kind: 'cell', w: 142, h: 64 })))
        .add({ score: label('score', 200, 370, 22), chance: label('chance', 200, 453, 22),
          recipe: label('', 480, 247, 25, chosen(`b → ${fmt(base)} | an → ${fmt(-scale)} × memory | a → ${scale} × memory`,
            'We chose these rules so the sign of the memory favours different pieces. They could be learned.')) })
        .beat('Keep the memories. We need a score for every possible next piece.',
          all(each([...cells, ...links, ...feeds, ...outputs, 'weights'], { o: 0, $at: [0, .35] }),
            each(H, { y: 163, $at: [.25, 1] }), each(names, { o: 1, $at: [.7, 1] })), { dur: 4.6 })
        .beat('Choose these rules by hand. A negative memory helps “an”. A positive one helps “a”.', { recipe: show }, { dur: 5 })
        .beat('Try the first “an”. Multiplying two negatives gives “an” a positive score.',
          all(scoreRow(1), { score: show }), { dur: 4.6 })
        .beat('Use softmax again to turn scores into chances. Another “an” leads with ' + pct(chances(h[1])[1]) + '.',
          all(chanceRow(1), { chance: show }), { dur: 5 })
        .beat('Move to the second “an”. The memory changed sign. Apply the same rules.',
          all(scoreRow(2), each([...probs, 'chance'], hide)), { dur: 4.5 })
        .ask('Which piece will get the highest chance now?', 'winner', vocab.map(v => [v, v]))
        .beat(ok(s, 'winner', 'a') + '“a” gets ' + pct(chances(h[2])[2]) + '. That matches the last ticket.',
          all(chanceRow(2), { chance: show, P3: show }), { dur: 4.6 })
        .say('The counting table tied. Here, the earlier tickets changed the guess through the memory.', { dur: 4.8 })
        .done()
    }
  })

  // Differentiate only the last log loss. Accumulate each use of the shared bias.
  const penalty = v => -Math.log(chances(v)[2])
  const p = chances(h[2]), finalSlope = scale * (p[2] - 1 - p[1])
  const squashSlope = v => 1 - v * v
  const shares = []
  let slope = finalSlope
  for (let i = h.length - 1; i >= 0; i--) {
    shares[i] = slope * squashSlope(h[i])
    slope = shares[i] * carry
  }
  const sum = shares.reduce((a, b) => a + b), rate = .01, learned = bias - rate * sum
  const updated = trace(learned), newLoss = penalty(updated[2])
  // The shared bias also moves the earlier guesses. Sum the log loss of every guess, before and after.
  const guessLoss = (v, i) => -Math.log(chances(v)[B.pairs[i][1]])
  const wholeLoss = states => states.reduce((a, v, i) => a + guessLoss(v, i), 0)
  const firstBefore = chances(h[1])[1], firstAfter = chances(updated[1])[1]
  const oldWhole = wholeLoss(h), newWhole = wholeLoss(updated)
  const parts = ['part0', 'part1', 'part2'], back = ['back1', 'back2']
  Guide.lesson({
    id: 'rnn-back', chain: 'rnn', title: 'Can the last guess teach the first step?', term: 'Backpropagation through time', gives: 'slopes',
    handoff: 'Follow a slope over a longer stretch.',
    notes: ['<b>Backpropagation through time</b> works backwards through the unrolled steps. We isolate the last log loss and adjust only the shared bias. Real training sums the losses at every step and updates all weights together.',
      `For this loss the final memory slope is ${scale} × (chance of “a” − 1 − chance of “an”). Each tanh multiplies the slope by 1 − memory². Each link back multiplies it by ${fmt(carry)}. We add the bias contributions before taking one step.`],
    film(s) {
      return K.film().add(K.endOf('rnn-guess'))
        .add(each(parts, i => label('', X[i], 325, 30, { tc: 'blue', ...computed(val(shares[i]),
          'Multiply the incoming slope by the slope of tanh here, using the unrounded memory.') })))
        .add(each(back, i => arrow(X[i + 1] - 58, 325, -94)))
        .add({ loss: label('', 480, 465, 29, computed(`penalty = −ln(${pct(p[2])}) ≈ ${val(penalty(h[2]))}`, 'Use the full chance of the true next piece, “a”.')),
          heading: label('How much does each use of the bias contribute?', 480, 248, 23),
          local: label('', 480, 406, 24, computed(`last memory slope ≈ ${val(finalSlope)}`,
            `For these scores, multiply (chance of “a” − 1 − chance of “an”) by ${scale}.`)),
          rate: label('', 480, 399, 23, chosen('step size ' + fmt(rate), 'We chose a small step. A larger one would move the bias further.')),
          total: label('', 480, 406, 26, computed(`bias slope ≈ ${val(sum)}`, 'Add the three contributions before rounding.')),
          step: label('', 293, 472, 25, { origin: 'learned', text: `new bias ≈ ${val(learned)}`,
            why: 'Subtract the step size times the slope from the original bias of zero.' }),
          result: label('', 616, 472, 25, computed(`last penalty ${val(penalty(h[2]))} → ${val(newLoss)}`,
            'Run the word again with the updated bias and compare the last log losses.')),
          first: label('', 480, 246, 24, computed(`“an” after the first “an”: ${pct(firstBefore)} → ${pct(firstAfter)}`,
            'Apply the same score rules and softmax to the first “an” memory, before and after the bias step.')),
          whole: label('', 480, 287, 24, computed(`all three penalties ${val(oldWhole)} → ${val(newWhole)}`,
            'Add minus the log chance of the true next piece after “b”, “an” and “an”, before and after the step.')) })
        .beat('Train on just the last guess. The penalty is minus the natural log of the chance we gave “a”.',
          all(each([...names, ...points, ...probs, 'chance', 'score', 'recipe'], { o: 0, $at: [0, .4] }),
            focus(-1), { loss: { o: 1, $at: [.4, 1] } }), { dur: 5.2 })
        .beat('How fast would this penalty change if we raised the bias? That’s the slope we need.', { heading: show }, { dur: 4.8 })
        .beat('First find how fast the penalty changes with the last memory, using the chances for “a” and “an”.',
          { local: show }, { dur: 5 })
        .beat('Multiply by the slope of tanh to see how much the last use of the bias contributes.',
          { part2: show, local: computed(`${val(finalSlope)} × ${val(squashSlope(h[2]))} ≈ ${val(shares[2])}`,
            'The slope of tanh is one minus the squared memory. We use unrounded values.') }, { dur: 4.6 })
        .beat('That memory depended on the one before. Multiply back through the link and the earlier tanh.',
          { local: hide, back2: draw, part1: { o: 1, $at: [.55, 1] } }, { dur: 5 })
        .ask('Does the bias used at “b” also affect this last guess?', 'early', [[true, 'Yes'], [false, 'No']])
        .beat(ok(s, 'early', true) + 'Yes. Follow the memory back one more step to “b”.',
          { back1: draw, part0: { o: 1, $at: [.55, 1] } }, { dur: 4.5 })
        .beat('All three turns used the same bias. Add their shares to get its slope.', { total: show }, { dur: 4.6 })
        .beat('The slope is negative, so raising the bias lowers the penalty. We change only the bias, by a step of ' + fmt(rate) + '.',
          all(each(['loss', 'heading', ...back, ...parts], hide), each(['step', 'result', 'rate'], { o: 1, $at: [.55, 1] }),
            { total: { y: 337, text: `original bias slope ≈ ${val(sum)}` } },
            each(H, i => ({ ...computed(val(updated[i]), 'Run the same memory update with the new bias.'), $at: [i * .23, .5 + i * .23] }))), { dur: 5.5 })
        .beat('The last penalty fell. But the bias is shared, so the first guess moved too: “an” drops from ' +
          pct(firstBefore) + ' to ' + pct(firstAfter) + '.', all(focus(1), { first: show }), { dur: 5.2 })
        .beat('Add the penalties from all three guesses. The total ' + (newWhole > oldWhole ? 'rose' : 'fell') +
          ', so this step ' + (newWhole > oldWhole ? 'made the word worse overall.' : 'helped the word overall.'),
          all(focus(-1), { whole: show }), { dur: 5 })
        .say('Real training adds every step’s penalty first. Tracing slopes back through the steps is backpropagation through time.', { dur: 5.4 })
        .done()
    }
  })

  // Sensitivity of the later memory to the memory just after b.
  const distances = [0, 1, 2, 4, 8], factors = [], product = [1]
  let memory = h[0]
  for (let i = 0; i < distances.at(-1); i++) {
    memory = update('an', memory, bias)
    factors.push(carry * squashSlope(memory))
    product.push(product[i] * factors[i])
  }
  const bars = distances.map(n => 'bar' + n), values = distances.map(n => 'value' + n)
  const reveal = n => ({ ['bar' + n]: { k: 1, o: 1 }, ['value' + n]: { o: 1, $at: [.45, 1] } })
  Guide.lesson({
    id: 'rnn-fade', chain: 'rnn', title: 'How far can a clue travel?', term: 'Vanishing gradient', gives: 'fading clue',
    handoff: 'Attention offers a shorter path to earlier pieces.',
    notes: ['We restore the original bias and extend the example with more “an” tickets. Each link multiplies the memory slope by the carry weight times (1 − new memory²). Here the product shrinks. A carry weight above 1 can make slopes grow instead: an exploding gradient.',
      'A <b>vanishing gradient</b> makes distant connections hard to learn. LSTMs and GRUs use gates and a mostly additive memory update, so slopes shrink far less per step. A transformer with <a href="#/attention/att-mix">full causal attention</a> can look directly at every earlier piece in its context.'],
    film(s) {
      const prev = K.endOf('rnn-back')
      const y = i => 221 + i * 58
      const extra = K.range(6, i => 'extra' + i)
      const position = (i, n) => ({ x: 480 + 78 * (i - n / 2), s: .48 })
      const tickets = n => each([...P.slice(0, 3), ...extra].slice(0, n + 1), i => ({ ...position(i, n), o: 1 }))
      return K.film().add(prev)
        .add(each(extra, i => ({ ...prev.P2, ...position(3 + i, i < 2 ? 4 : 8), o: 0 })))
        .add(each(bars, i => ({ kind: 'line', x: 319, y: y(i), dx: product[distances[i]] * 375, sw: 22, color: 'blue', k: 0, o: 0 })))
        .add(each(values, i => label('', 778, y(i), 25, computed(pct(product[distances[i]], 2),
          i ? 'Multiply the memory slopes across these links, using unrounded values.' : 'The starting memory changes one for one with itself.'))))
        .add(each(distances.map(n => 'n' + n), i => label('', 212, y(i), 21, chosen(distances[i] + (i === 1 ? ' step' : ' steps'),
          'We chose these distances after “b” to compare short and long paths.'))))
        .add({ title: label('Influence of the memory after “b”', 480, 147, 26),
          factor: label('', 480, 505, 23, computed('first link × ' + val(factors[0]), 'Multiply the carry weight by one minus the new memory squared.')) })
        .beat('Return to the original bias. Imagine a longer string, “b” followed by more and more copies of “an”.',
          all(each(Object.keys(prev).filter(id => !P.includes(id)), hide), { P3: hide },
            tickets(2)), { dur: 5 })
        .beat('Change the memory after “b” by a tiny amount. At the start we see the whole change.',
          all(reveal(0), { title: show, n0: show }), { dur: 4.8 })
        .beat('The next step halves the change before tanh squeezes it a little more.',
          all(reveal(1), { n1: show, factor: show }), { dur: 4.7 })
        .ask('After another multiplier just under half, roughly how much of the original change remains?', 'share',
          [['quarter', 'A quarter'], ['half', 'Half'], ['all', 'All of it']])
        .beat(ok(s, 'share', 'quarter') + 'Multiply the two slopes. Less than a quarter gets through.',
          all(reveal(2), { n2: show, factor: computed(`${val(factors[0])} × ${val(factors[1])} ≈ ${pct(product[2], 2)}`,
            'Multiply both link slopes at full precision.') }), { dur: 4.8 })
        .beat('Keep reading “an”. Each step here passes on less than half of the change.',
          all(reveal(4), tickets(4), { n4: show, factor: hide }), { dur: 4.5 })
        .beat('After eight steps only about ' + pct(product[8], 2) + ' gets through. The bar almost disappears.',
          all(reveal(8), tickets(8), each(extra.slice(2), i => ({ o: 1, $at: [i * .17, .45 + i * .17] })), { n8: show }), { dur: 5 })
        .say('The same multipliers act on a slope travelling backwards. A late mistake barely reaches the clue from “b”.', { dur: 5.4 })
        .say('That’s a vanishing gradient. What if the model could look straight back at an earlier ticket?', { dur: 5 })
        .done()
    }
  })

  Guide.chain({
    id: 'rnn', track: 'nn', short: 'Memory', title: 'How does a network remember?',
    blurb: 'Read “banana” one piece at a time. Carry a number along to break a tie, then watch a distant clue fade.',
    steps: ['rnn-tie', 'rnn-state', 'rnn-unroll', 'rnn-guess', 'rnn-back', 'rnn-fade']
  })
})()
