// Follow one word from its fixed starting point to a prediction in context.
(function () {
  const K = Kit, { all, each, range, num, pct, softmax } = K
  const ok = (s, key, right) => s[key] === undefined ? '' : s[key] === right ? 'Right. ' : 'Not quite. '
  const show = { o: 1 }, hide = { o: 0 }, blue = { tc: 'blue' }
  const fade = ids => each(ids, { o: 0, $at: [0, .4] })
  const reveal = ids => each(ids, { o: 1, $at: [.5, 1] })
  const label = (text, x, y, size, extra) => ({ kind: 'text', text, x, y, size, tc: 'ink', o: 0, ...extra })
  const line = (x, y, dx, dy, extra) => ({ kind: 'line', x, y, dx, dy, layer: 'back', o: 0, ...extra })
  const chosen = (text, why) => ({ text, why, origin: 'chosen' })
  const calc = (text, why) => ({ text, why, origin: 'computed' })
  const pair = v => '[' + v.map(n => num(n, 2, true)).join(', ') + ']'
  const dot = ([x, y], [a, b]) => x * a + y * b
  const product = (v, w) => v.map((x, i) => x + ' × ' + w[i]).join(' + ')
  const words = ['the', 'cat', 'ran', 'because', 'it', 'saw', 'dogs']
  const V = [[0, 1], [3, 1], [0, 4], [1, 2], [1, 0], [1, 4], [4, 1]]
  const embedding = v => chosen(pair(v), 'We picked these coordinates to draw a map. A real model learns them from text.')
  const ids = prefix => words.map((_, i) => prefix + i)
  const W = ids('word'), P = ids('pair'), D = ids('dot'), L = ids('name')
  const X = [157, 251, 345, 473, 584, 675, 783]
  const point = ([x, y], left = 162) => ({ x: left + x * 66, y: 450 - y * 66 })
  const name = (v, left) => {
    const { x, y } = point(v, left)
    return v === V[0] ? { x: x + 31, y: y - 15 } : { x, y: y - 28 }
  }
  const circle = (v, fill) => ({ kind: 'shape', shape: 'circle', ...point(v), fill, r: 9, o: 0 })
  const map = { across: label('first number →', 613, 510, 18, { tc: 'muted' }),
    up: label('second number ↑', 468, 150, 18, { tc: 'muted', anchor: 'start' }) }
  for (const n of range(5)) {
    const { x, y } = point([n, n], 342)
    const tick = chosen(num(n), 'We use one square per unit on both axes so distances are easy to compare.')
    map['x' + n] = line(x, 450, 0, -277, { color: n ? 'line' : 'muted' })
    map['y' + n] = line(342, y, 277, 0, { color: n ? 'line' : 'muted' })
    map['h' + n] = label('', x, 477, 17, tick)
    if (n) map['v' + n] = label('', 310, y, 17, tick)
  }
  const focus = (...active) => all(each(D, i => ({ fill: active.includes(i) ? 'blue' : 'ink', o: active.includes(i) ? 1 : .28 })),
    ...[L, W, P].map(group => each(group, i => ({ tc: active.includes(i) ? 'blue' : 'muted' }))))

  Guide.lesson({
    id: 'att-map', chain: 'attention', title: 'Can numbers show what a word is like?', term: 'Embeddings', gives: 'word points',
    handoff: 'We’ll compare two points using their numbers.',
    notes: ['Here each word is one token. A tokenizer can also split words into smaller pieces. A list of numbers is a <b>vector</b>. The vector a model looks up for a token is its <b>embedding</b>.',
      'We chose two numbers so we could draw the points. Real models learn hundreds or thousands of numbers per token. Words used in similar ways often end up close together.'],
    film(s) {
      return K.film().add(each(W, i => label(words[i], X[i], 220, 32, { o: 1, weight: 680 })))
        .add(each(P, i => label('', X[i], 103, 24, embedding(V[i])))).add(map)
        .add(each(D, i => ({ ...circle(V[i], i === 1 ? 'blue' : 'ink'), x: X[i], y: 130 })))
        .add(each(L, i => label(words[i], X[i], 103, 21, { weight: 650 })))
        .add(each(ids('switch'), i => label('', X[i], 290, 31, chosen(num(+(i === 1)), 'We give each word its own switch and turn on only the one for “cat”.'))))
        .say('Who ran? The cat. How much of that meaning can we put into numbers?', { dur: 4 })
        .beat('The one-hot switches from “banana” tell us which word we picked.', all(each(ids('switch'), show), { word1: blue }), { dur: 4 })
        .beat('But “dogs” and “ran” both have their switches off. Which is more like “cat”?', each(['word2', 'word6'], blue), { dur: 4.5 })
        .beat('Let’s give each word a pair of numbers. We’ll choose them by hand to draw a map.',
          all(fade(ids('switch')), each(W, { y: 53, tc: 'ink' }), reveal(P)), { dur: 5, move: 1.6 })
        .beat('Start at zero. The first number for “cat” tells us how far to go right.',
          all(each(Object.keys(map), show), { word1: blue, pair1: blue, dot1: { ...point([0, 0], 342), o: 1, $at: [.1, 1] } }), { dur: 3.8 })
        .beat(undefined, { dot1: point([V[1][0], 0], 342) }, { lead: 0, move: 1.2, dur: 1.6 })
        .beat('The second tells us how far to go up. Now “cat” has a place on the map.',
          { dot1: point(V[1], 342), name1: { ...name(V[1], 342), ...blue, o: 1, $at: [.5, 1] } }, { dur: 4.4 })
        .ask('Which pair will land closer to “cat”?', 'near', [[6, 'dogs'], [2, 'ran']])
        .beat(ok(s, 'near', 6) + '“dogs” lands just one square away. We chose nearby places for the two animals.',
          all(...[6, 2].map(i => ({ [D[i]]: { ...point(V[i], 342), o: 1 }, [L[i]]: { ...name(V[i], 342), o: 1, $at: [.65, 1] } }))), { dur: 5, move: 1.6 })
        .beat('A pair like this is a vector. Real models learn much longer vectors from the way words are used.',
          all(each(D, i => ({ ...point(V[i], 342), o: 1 })), each(L, i => ({ ...name(V[i], 342), o: 1, $at: [.6, 1] }))), { dur: 5.3, move: 1.7 })
        .done()
    }
  })

  const compare = (i, y) => ({
    ['title' + i]: label('cat   ·   ' + words[i], 677, y, 26, { weight: 680 }),
    ['math' + i]: label('', 677, y + 51, 28, calc(product(V[1], V[i]), 'Multiply the first numbers together and then the second numbers.')),
    ['total' + i]: label('', 677, y + 104, 35, { ...blue, ...calc('= ' + num(dot(V[1], V[i])), 'Add the two products for this pair of words.') })
  })
  const rays = [1, 6, 2].map(i => 'ray' + i)
  Guide.lesson({
    id: 'att-dot', chain: 'attention', title: 'How can we score a match?', term: 'Dot product', gives: 'match score',
    handoff: 'The same calculation will let “it” compare words.',
    notes: ['Multiply matching entries and add the products. The result is a single number called the <b>dot product</b>.',
      'It rewards vectors that point in similar directions. Length matters too. The highest score needn’t belong to the closest point.'],
    film(s) {
      const first = product(V[1], V[6]).split(' + ')[0]
      return K.film().add(K.endOf('att-map')).add(compare(6, 178)).add(compare(2, 365))
        .add(each(rays, i => {
          const { x, y } = point(V[[1, 6, 2][i]])
          return line(162, 450, x - 162, y - 450, { color: 'blue', sw: 3, k: 0 })
        }))
        .beat('We can see the animals sit together. How could a computer compare them without a picture?',
          all(each(Object.keys(map), (_, id) => ({ x: map[id].x - 180 })), each(D, i => point(V[i])), each(L, i => name(V[i]))), { dur: 5, move: 1.5 })
        .beat('Look from zero towards each animal. Both points lie mostly to the right.',
          all(focus(1, 6), { name4: hide }, each(['ray1', 'ray6'], { o: 1, k: 1 }), { title6: show }), { dur: 4.4 })
        .beat('Multiply their first numbers together.', { math6: { o: 1, text: first } }, { dur: 3.4 })
        .beat('Then multiply their second numbers together and add the two products.',
          { math6: { text: product(V[1], V[6]) }, total6: { o: 1, $at: [.6, 1] } }, { dur: 5, move: 1.5 })
        .beat('Now compare “cat” with “ran”. One points mostly right, the other straight up.',
          all(focus(1, 2), { ray6: hide, ray2: { k: 1, o: 1 }, title2: show, total6: { tc: 'muted' } }), { dur: 4.8 })
        .ask('Will this score be higher or lower?', 'score', [['up', 'Higher'], ['down', 'Lower']])
        .beat(ok(s, 'score', 'down') + 'Lower. The first product is zero, so only the second one contributes.',
          { math2: show, total2: { o: 1, $at: [.6, 1] } }, { dur: 5, move: 1.6 })
        .say(`This score is a dot product. Length counts too: “saw” scores ${dot(V[1], V[5])} with “cat”, beating closer “because” at ${dot(V[1], V[3])}.`, { dur: 5.6 })
        .done()
    }
  })

  const earlier = words.slice(0, 4)
  const scores = V.slice(0, 4).map(v => dot(V[4], v)), weights = softmax(scores)
  const mix = (vectors, shares) => range(2, j => vectors.reduce((sum, v, i) => sum + v[j] * shares[i], 0))
  const mixed = mix(V.slice(0, 4), weights)
  const look = { kind: 'arrow', x: X[4], y: 83, dx: X[1] - X[4], dy: 0, color: 'blue', bend: -.25, k: 0 }
  Guide.lesson({
    id: 'att-it', chain: 'attention', title: 'Who does “it” stand for?', term: 'Context', gives: 'it in context',
    handoff: '“it” needs information from the earlier words.',
    notes: ['The words around a token are its <b>context</b>. A fixed embedding for “it” has to serve every sentence.',
      'A model predicting the next word can only use the text so far. We’ll stop reading at “it”.'],
    film(s) {
      const animal = (text, v, why = '') => ({ word1: { text }, dot1: point(v), name1: { text, ...name(v), why, origin: why ? 'chosen' : '' } })
      return K.film().add(K.endOf('att-dot'))
        .add({ name4: label(words[4], 0, 0, 21, { ...name(V[4]), weight: 650 }), look, question: label('it = ?', 680, 277, 42, blue), start: label('', 680, 363, 30, embedding(V[4])), hint: label('starting pair for “it”', 680, 319, 19, { tc: 'muted' }) })
        .beat('Now take “it”. The map gives us one point. Can that point tell us who saw the dogs?',
          all(focus(4), { name4: show }, fade(['title6', 'math6', 'total6', 'title2', 'math2', 'total2', ...rays, ...P]), reveal(['question', 'start', 'hint'])), { dur: 5 })
        .beat('Read the sentence. We know “it” refers to the cat.', all(focus(1, 4), { look: { k: 1 }, question: { text: 'it = cat' } }), { dur: 4 })
        .beat('Change just one word. Now a fox ran because it saw dogs.',
          all(animal('fox', [4, 2], 'We picked a spot for “fox”. A real model learns it.'), { question: { text: 'it = fox' } }), { dur: 4.6, move: 1.4 })
        .ask('Did the starting point for “it” move?', 'moved', [[true, 'Yes'], [false, 'No']])
        .beat(ok(s, 'moved', false) + '“it” didn’t move. The model looked up exactly the same numbers.',
          { dot4: { r: 14 }, start: blue, look: { k: 0 } }, { dur: 5 })
        .beat('Put the cat back. The meaning changes again, but the numbers still don’t.',
          all(animal('cat', V[1]), { question: { text: 'it = cat' }, dot4: { r: 9 } }), { dur: 4.4 })
        .beat('Stop at “it”, as if we had to guess the next word. We can only look back.',
          all(fade(['word5', 'word6', 'dot5', 'dot6', 'name5', 'name6', 'question', 'start', 'hint']), reveal(P.slice(0, 5)),
            each([...W.slice(0, 4), ...L.slice(0, 4)], { tc: 'ink' }), each(D.slice(0, 4), { o: 1, fill: 'ink' })), { dur: 5 })
        .say('Could the earlier words lend “it” some of their numbers?', { dur: 3.6 })
        .done()
    }
  })

  const rows = prefix => earlier.map((_, i) => prefix + i)
  const row = i => 213 + 58 * i
  const trail = { dx: point(mixed).x - point(V[4]).x, dy: point(mixed).y - point(V[4]).y }
  Guide.lesson({
    id: 'att-mix', chain: 'attention', title: 'How much should each word contribute?', term: 'Self-attention', gives: 'a new “it”',
    handoff: 'We’ll separate the jobs that each vector did.',
    notes: ['<b>Self-attention</b> lets words in the same text exchange information. A weight tells us how much to mix in, not how likely a word is to be the answer.',
      'We chose pairs that move “it” near “cat”. This alone can’t prove a model understands pronouns. We use the same pairs to score and mix earlier words. Typical transformers for next-word prediction also include the current word and scale scores before softmax. They also add the mix to the original vector instead of replacing it.'],
    film(s) {
      const work = rows('work'), shares = rows('share')
      const score = i => calc(product(V[4], V[i]) + ' = ' + num(scores[i]), 'Multiply matching numbers for “it” and “' + earlier[i] + '”, then add.')
      return K.film().add(K.endOf('att-it'))
        .add(each(rows('source'), i => label(earlier[i], 543, row(i), 23, { anchor: 'end' })))
        .add(each(work, i => label('', 696, row(i), 24, score(i))))
        .add(each(shares, i => label('', 626, row(i), 24, calc(pct(weights[i], 0), 'Softmax divides e raised to this score by the sum for all four scores.'))))
        .add(each(rows('bar'), i => line(682, row(i), weights[i] * 176, 0, { k: 0, sw: 12, color: i === 1 ? 'blue' : 'muted' })))
        .add({ parts: label('contribution', 750, 153, 20, { tc: 'muted' }), heading: label('match with “it”', 696, 153, 20, { tc: 'muted' }),
          result: label('', 662, 468, 29, { ...blue, ...calc('it  ≈  ' + pair(mixed), 'Add each column using the full shares, then round the result.') }),
          trace: line(point(V[4]).x, point(V[4]).y, 0, 0, { color: 'blue', dash: '6 5', sw: 2.5 }),
          old: { ...circle(V[4], 'paper'), stroke: 'blue', layer: 'back' } })
        .beat('We could average all the words. But should “the” count as much as “cat”?', each(rows('source'), show), { dur: 4.6 })
        .beat('Score each word against “it”. Start with the dot product for “the”.', { heading: show, work0: show }, { dur: 4.4 })
        .beat('Use the same calculation for every other word before “it”.',
          each(work.slice(1), i => ({ o: 1, $at: [i * .24, .52 + i * .24] })), { dur: 4.5, move: 1.8 })
        .ask('Which word will get the biggest share?', 'best', earlier.map(w => [w, w]))
        .beat(ok(s, 'best', 'cat') + '“cat” scores highest. Keep just the scores.', all(each(work, i => ({ x: 626, text: num(scores[i]) })),
          each(['source1', 'work1', 'word1', 'pair1', 'name1'], blue), { dot1: { fill: 'blue' }, heading: { x: 626, text: 'score' } }), { dur: 4 })
        .beat('In “banana”, softmax gave us chances. Here it gives us weights, each word’s share of the mix.',
          all(fade(work), reveal(shares), each(rows('bar'), { o: 1, k: 1, $at: [.35, 1] }), { share1: blue, heading: { text: 'share' } }), { dur: 5, move: 1.6 })
        .beat('Multiply each pair by its share. For “cat”, keep about ' + pct(weights[1], 0) + ' of both numbers.',
          all(fade(rows('bar')), each(work, i => ({ o: 1, x: 758, ...embedding(V[i]), text: '×  ' + pair(V[i]), $at: [.45, 1] }))), { dur: 5 })
        .beat('These are the pieces each word contributes. We round them for display.',
          all(each(work, i => ({ ...calc(pair(V[i].map(x => x * weights[i])), 'Multiply both numbers by the full share for “' + earlier[i] + '”.'), x: 750 })),
            { parts: show }), { dur: 4.6 })
        .beat('Add the first numbers together. Then add the second numbers. That gives “it” a new pair.', { result: show }, { dur: 5 })
        .beat('Watch “it” move. “cat” supplied most of the mix, so the new point lands close to “cat”.',
          { trace: { ...trail, o: 1 }, old: show, dot4: point(mixed), name4: { x: point(mixed).x - 19, y: point(mixed).y - 22 },
            pair4: { ...calc('≈ ' + pair(mixed), 'Here the total of the four contributions replaces the starting pair. Real models add it to the starting pair.'), size: 20 } }, { dur: 5.6, move: 2.6 })
        .say('This way of choosing how much to take from each word is called attention.', { dur: 4 })
        .done()
    }
  })

  // Each row of each table makes one output number.
  const tables = [[[1, 1], [0, 0]], [[1, 0], [0, 0]], [[1, 0], [0, 2]]]
  const transform = (i, v) => tables[i].map(r => dot(r, v))
  const roles = ['query', 'key', 'value'], jobs = ['look for', 'offer a match', 'pass on']
  const outputs = roles.map(r => r + 'Out'), rules = roles.map(r => r + 'Rule')
  const transformRow = i => 192 + i * 120
  const output = (i, v) => calc(pair(transform(i, v)), 'Take the dot product of each table row with ' + pair(v) + '.')
  Guide.lesson({
    id: 'att-qkv', chain: 'attention', title: 'Does one pair have to do every job?', term: 'Queries, keys and values', gives: 'three jobs',
    handoff: 'These three jobs fit inside one step of a larger model.',
    notes: ['A <b>query</b> describes what a token looks for. A <b>key</b> describes what it can match. Take a query’s dot product with each available key. Softmax turns these scores into weights. The <b>values</b> are what gets mixed.',
      'All tokens use the same three tables within one attention head. We chose the entries here. In a real model, training changes them to improve next-token predictions. Practitioners call these tables weight matrices.'],
    film(s) {
      const prev = K.endOf('att-mix')
      const tablesIn = i => all(each([roles[i], rules[i], outputs[i]], show), each(['cell' + i + 'a', 'cell' + i + 'b'], show), { ['fork' + i]: { k: 1, o: 1 } })
      return K.film().add(prev)
        .add(each(roles, i => label(jobs[i], 422, transformRow(i) - 55, 20, { tc: 'muted' })))
        .add(each(rules, i => label(['add, then write zero', 'keep only the first', 'double the second'][i], 666, transformRow(i) - 37, 19, { tc: 'muted' })))
        .add(each(outputs, i => label('', 666, transformRow(i) + 10, 32, { ...blue, ...output(i, V[1]) })))
        .add(each(roles.map((_, i) => 'fork' + i), i => ({ kind: 'arrow', x: 247, y: 312, dx: 105, dy: transformRow(i) - 312, k: 0, color: 'muted', o: 0 })))
        .add(each(range(6, n => 'cell' + Math.floor(n / 2) + (n % 2 ? 'b' : 'a')), n => {
          const i = Math.floor(n / 2)
          return { kind: 'cell', x: 422, y: transformRow(i) + (n % 2 ? 19 : -19), w: 96, h: 38, size: 23, o: 0,
            ...chosen(pair(tables[i][n % 2]), 'We chose this row to show one simple rule. Training can change every entry.') }
        }))
        .add({ input: label('cat', 188, 262, 28, blue) })
        .beat('“cat” used the same numbers to make a match and to pass information on. What if those jobs need different numbers?',
          all(fade(Object.keys(prev).filter(id => !W.includes(id) && id !== 'pair1')), { pair1: { x: 188, y: 312, size: 32, $at: [.3, 1] }, input: { o: 1, $at: [.6, 1] }, word4: { tc: 'ink' } }), { dur: 5.6, move: 1.6 })
        .beat('Try a table. Take the dot product of each row with the pair for “cat”. Each row gives one number.',
          tablesIn(0), { dur: 5.5 })
        .say('We chose these rows to add the two numbers and then give zero. This pair says what “cat” looks for.', { dur: 5.4 })
        .beat('For what “cat” offers as a match, use a second table. This one ignores the second number.', tablesIn(1), { dur: 5 })
        .beat('A third table decides what to pass on. Here it doubles the second number.', tablesIn(2), { dur: 4.5 })
        .ask('Which pair goes into the weighted mix?', 'job', jobs.map((job, i) => [i, job]))
        .beat(ok(s, 'job', 2) + 'We mix what the words pass on. Those pairs are called values.', { value: { text: 'value', ...blue }, valueOut: { size: 38 } }, { dur: 4.6 })
        .beat('What we look for is the query. What we match it against is the key.',
          { query: { text: 'query', ...blue }, key: { text: 'key', ...blue }, valueOut: { size: 32 } }, { dur: 4.8 })
        .beat('Start again from the original pair for “it”. Apply the same tables. Real models learn these tables during training.',
          all(each(outputs, i => output(i, V[4])), { input: { text: 'it' }, pair1: embedding(V[4]), word1: { tc: 'ink' }, word4: blue }), { dur: 5.6 })
        .done()
    }
  })

  // Two passes with tied weights. Only the first position has no earlier word.
  function block(inputs) {
    const attention = inputs.map((v, i) => {
      const sources = inputs.slice(0, i || 1)
      const matches = sources.map(w => dot(transform(0, v), transform(1, w)))
      return mix(sources.map(w => transform(2, w)), softmax(matches))
    })
    return [attention, attention.map(([x, y]) => [Math.max(0, x - y / 4), Math.max(0, y / 2)])]
  }
  const prefix = V.slice(0, 5), first = block(prefix), second = block(first[1])
  const stages = [prefix, ...first, ...second]
  const last = second[1][4], logits = [last[0], last[1], last[1] - last[0]]
  const candidates = ['saw', 'ran', 'the'], chances = softmax(logits)
  const columns = [303, 410, 517, 633, 774], depths = [119, 196, 270, 363, 437]
  const steps = ['start', 'mix words', 'small network', 'mix words', 'small network']
  const stepIds = steps.map((_, i) => 'step' + i)
  const position = i => ({ x: columns[i], y: 53 })
  Guide.lesson({
    id: 'att-block', chain: 'attention', title: 'What comes after “it”?', term: 'Transformer block', gives: 'next word',
    handoff: 'The next-word chances feed the same learning loop as in “banana”.',
    notes: ['A <b>transformer block</b> mixes information across positions with attention, then applies the same small network separately at each position. We reuse one set of tables and one network twice. Our network subtracts a quarter of the second number from the first, halves the second and sets negative results to zero. Real blocks use two learned tables with a wider layer between them; only that middle layer is clipped.',
      'We chose the model’s parameters. It uses one attention head, unscaled scores and no position encoding, residual connections or normalization. Only the first word looks at itself. Typical transformer language models let every word see itself, use multiple heads, encode position, add updates to the input and normalize vectors. They usually learn separate tables and networks per block and score the full vocabulary. In our toy any word in the last slot ends up with the same final pair; the clues come from the earlier words.'],
    film(s) {
      const prev = K.endOf('att-qkv')
      const rowIds = j => columns.map((_, i) => 'stage' + j + i)
      const layer = j => all({ [stepIds[j]]: show }, each(rowIds(j), i => ({ y: depths[j], o: 1, $at: [i * .06, .76 + i * .06] })))
      const work = ['first', 'second', 'second − first']
      const guesses = prefix => candidates.map((_, i) => prefix + i)
      const cx = i => 349 + i * 194
      const f = K.film().add(prev)
        .add(each(stepIds, i => label(steps[i], 230, depths[i], 20, { anchor: 'end', tc: 'muted' })))
        .add(each(guesses('next'), i => label(candidates[i], cx(i), 240, 32)))
        .add(each(guesses('rule'), i => label(work[i], cx(i), 299, 19, { tc: 'muted' })))
        .add(each(guesses('logit'), i => label('', cx(i), 355, 29, calc(num(logits[i]), 'Our chosen scoring rule uses ' + work[i] + ' from the last pair for “it”, before rounding.'))))
        .add(each(guesses('chance'), i => label('', cx(i), 432, 35, calc(pct(chances[i]), 'Softmax uses all three unrounded scores.'))))
        .add({ word5: label(words[5], cx(0), 240, 32, { weight: 680, ...blue }), scoreLabel: label('score', 208, 355, 21), chanceLabel: label('chance', 208, 432, 21) })
      stages.forEach((stage, j) => f.add(each(rowIds(j), i => {
        const why = (j % 2 ? 'Mix values using the softmax of the query–key scores. Only the first word uses itself.'
          : 'Subtract a quarter of the second number from the first, halve the second and replace negatives with zero.') + ' Rounded for display.'
        return label('', columns[i], j ? depths[j - 1] + 30 : depths[0], i === 4 ? 25 : 24,
          { tc: i === 4 ? 'blue' : 'ink', ...(j ? calc(pair(stage[i]), why) : embedding(stage[i])) })
      })))
      return f.beat('Let’s run a tiny model. Start with one pair per word. Watch the column for “it”.',
        all(fade(Object.keys(prev).filter(id => !W.includes(id))), each(W.slice(0, 5), position), reveal([...rowIds(0), 'step0'])), { dur: 4.5, move: 1.5 })
        .beat('Match queries to earlier keys and mix values. Our toy skips each word itself, except “the”. Real models don’t.', layer(1), { dur: 5.2, move: 1.7 })
        .beat('Now a small neural network changes each pair separately. It uses the same rule for every word.', layer(2), { dur: 5, move: 1.7 })
        .say('That’s the core of a transformer block. Real blocks add each result to the old pair, so “cat” isn’t lost.', { dur: 5 })
        .beat('Feed those new pairs into another block. First mix information across words again.', layer(3), { dur: 4.5, move: 1.7 })
        .beat('Then change each pair separately again. Large models stack many blocks like this.', layer(4), { dur: 4.6, move: 1.7 })
        .beat('The last pair for “it” now carries clues from the earlier words. Use it to guess what comes next.',
          all(fade([...stepIds, ...stages.flatMap((_, j) => rowIds(j)).slice(0, -1)]), each(W.slice(0, 5), i => ({ x: X[i] })),
            { stage44: { x: 584, y: 133, size: 33, $at: [.25, 1] } }), { dur: 5, move: 1.6 })
        .beat('We’ll allow just three next words and choose a simple rule to score each. Real models learn the scoring table.',
          all(each([...guesses('next'), ...guesses('rule')], show), reveal(['scoreLabel', ...guesses('logit')])), { dur: 5.8, move: 1.6 })
        .ask('After softmax, which word will be most likely?', 'next', candidates.map(w => [w, w]))
        .beat(ok(s, 'next', 'saw') + '“saw” has the highest score. Softmax gives it the biggest chance, just as in “banana”.',
          all(each(['chanceLabel', ...guesses('chance')], show), each(['next0', 'chance0'], blue)), { dur: 5 })
        .beat('Take the top guess (models often sample instead). It matches our sentence because we picked the numbers.',
          { word5: { x: X[5], y: 53, o: 1 }, stage44: hide }, { dur: 5.2, move: 1.6 })
        .done()
    }
  })

  Guide.chain({
    id: 'attention', track: 'llm', short: 'Attention', title: 'What does “it” mean?',
    blurb: 'Put words on a map and watch “it” move towards the cat as it borrows information from the sentence.',
    steps: ['att-map', 'att-dot', 'att-it', 'att-mix', 'att-qkv', 'att-block']
  })
})()
