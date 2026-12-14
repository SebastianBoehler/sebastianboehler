// Chain A — "What comes after b?" A tiny language model, built from the word banana.
// Every film starts on the previous film's last frame. Every number is computed
// from Kit.banana, and carries where it came from (origin + why).
(function () {
  const K = Kit, B = K.banana, L = K.LINE
  const { all, each, range, pct, num, softmax } = K
  const V = B.vocab

  // Prefix for an answered prediction. Unanswered (scrubbed past) stays neutral.
  const ok = (s, key, right) => s[key] === undefined ? '' : (s[key] === right ? 'Right. ' : 'Not quite. ')

  // ---------- the word line ----------
  const tilt = [-3, 2, -2, 3]
  const piece = (i, o = {}) => ({ kind: 'ticket', text: B.merged[i], x: K.pieceX[i], y: L.y, size: L.size, w: K.pieceW[i], h: L.h, torn: 1, cutL: i > 0, cutR: i < 3, r: tilt[i], ...o })
  const P = range(4, i => 'P' + i)
  const atTop = i => ({ x: K.topX(K.pieceX[i]), y: K.TOP.y, s: K.TOP.s })
  const atMid = i => ({ x: 480 + (K.pieceX[i] - 480) * .8, y: 130, s: .8 })
  const piecesAt = place => Object.fromEntries(P.map((id, i) => [id, piece(i, place ? place(i) : {})]))
  // "What came next" arrows under the parked word line.
  const nextArrow = (i, o = {}) => {
    const x0 = K.topX(K.pieceX[i]), x1 = K.topX(K.pieceX[i + 1])
    return { kind: 'arrow', x: x0 + 8, y: K.TOP.y + 44, dx: x1 - x0 - 16, dy: 0, bend: .28, k: 0, color: 'blue', sw: 2.5, ...o }
  }

  // ---------- A1 · split ----------
  const joinedX = K.rowX(B.letters.map(() => L.w1), 480, 0)
  const letter = (i, o = {}) => ({ kind: 'ticket', text: B.letters[i], x: joinedX[i], y: L.y, size: L.size, w: L.w1, h: L.h, torn: 0, cutL: i > 0, cutR: i < 5, r: 0, fill: 'sky', tc: 'ink', ...o })
  const LT = range(6, i => 'L' + i)
  const letterTorn = i => ({ x: K.letterX[i], r: K.TILT[i], torn: 1 })
  const letterArrow = i => ({ kind: 'arrow', x: K.letterX[i] + 6, y: L.y + L.h / 2 + 22, dx: K.letterX[i + 1] - K.letterX[i] - 12, dy: 0, bend: .3, k: 0, color: 'blue', sw: 2.5 })

  Guide.lesson({
    id: 'split', chain: 'banana', title: 'Where do we cut “banana”?', term: 'Tokenization', gives: 'b a n a n a',
    handoff: 'The six letter tokens carry over.',
    notes: ['A <b>token</b> is one piece of text the model reads and predicts. Splitting text into tokens is <b>tokenization</b>.',
      'Some models do read single letters. Most large language models read tokens that can be a letter, part of a word or a whole word. The next film builds such pieces.'],
    film(s) {
      return K.film()
        .add(Object.fromEntries(LT.map((id, i) => [id, letter(i)])))
        .add(Object.fromEntries(range(5, i => ['A' + i, letterArrow(i)])))
        .add({ n: { kind: 'text', text: '5 guesses', x: 480, y: 400, size: 30, weight: 640, tc: 'blue', o: 0, origin: 'counted', why: 'Counted: six letters, and every one except the last has a letter after it.' } })
        .say('Language models like the ones behind chat assistants learn by guessing what comes next in a piece of text.', { dur: 4.6 })
        .say('If the whole word is one piece, there is nothing inside it left to guess.', { dur: 3.6 })
        .beat('So we cut it into pieces. The simplest cut: one piece per letter.', each(LT, i => letterTorn(i)), { dur: 4, move: 1.3 })
        .beat('Each piece is called a token. Now there is something to guess: after b comes a.',
          { A0: { k: 1 }, L1: { fill: 'blue', tc: 'paper' } }, { dur: 4.4 })
        .ask('How many guesses like this does “banana” give us?', 'n', [[4, '4'], [5, '5'], [6, '6']])
        .beat(ok(s, 'n', 5) + 'Five. Every letter except the last has a next letter to guess.',
          all(each(['A1', 'A2', 'A3', 'A4'], i => ({ k: 1, $at: [i * .2, i * .2 + .4] })), { L1: { fill: 'sky', tc: 'ink' }, n: { o: 1 } }), { dur: 4.6, move: 1.6 })
        .say('Letters work. But they are tiny, so a sentence turns into a long chain of guesses.', { dur: 4 })
        .beat('Could some pieces be bigger and still repeat? That’s the next film.',
          all(each(range(5, i => 'A' + i), { o: 0 }), { n: { o: 0 } }), { dur: 3.4 })
        .done()
    }
  })

  // ---------- A2 · merge ----------
  const pairMid = i => (K.letterX[i] + K.letterX[i + 1]) / 2
  const N = range(5, i => 'N' + i)
  const pairCell = i => ({ kind: 'cell', text: B.neighbours[i], x: pairMid(i), y: 335, w: 74, h: 52, size: 26, weight: 640, o: 0 })
  const countX = [330, 480, 630]
  const countText = (p, i) => ({ kind: 'text', text: `${p} × ${B.pairCount(p)}`, x: countX[i], y: 440, size: 30, weight: 640, o: 0,
    origin: 'counted', why: `Counted: “${p}” appears ${B.pairCount(p) === 1 ? 'once' : 'twice'} among the five neighbouring pairs.` })

  Guide.lesson({
    id: 'merge', chain: 'banana', title: 'Which letters belong together?', term: 'Byte-pair encoding', gives: 'b | an | an | a',
    handoff: 'The four tokens carry over.',
    notes: ['Gluing the most frequent neighbouring pair, then counting again, is <b>byte-pair encoding</b> (BPE). Building a real tokenizer repeats it tens of thousands of times over lots of text and saves each glue step as a rule. New text is cut with the same rules.',
      'A real BPE vocabulary also keeps the units it started from (often all 256 bytes), so it can still spell any new text. We keep only the pieces our word ended up using, so ours can’t spell every word.'],
    film(s) {
      return K.film()
        .add(Object.fromEntries(LT.map((id, i) => [id, letter(i, letterTorn(i))])))
        .add(Object.fromEntries(N.map((id, i) => [id, pairCell(i)])))
        .add({ Cba: countText('ba', 0), Can: countText('an', 1), Cna: countText('na', 2) })
        .add(Object.fromEntries(P.map((id, i) => [id, piece(i, { o: 0 })])))
        .say('Letters are tiny pieces. Bigger pieces would mean fewer guesses.', { dur: 3.6 })
        .say('Idea: find two neighbours that often appear together, and glue them into one piece.', { dur: 4.2 })
        .beat('List every pair of neighbours, sliding along one letter at a time.',
          each(N, i => ({ o: 1, $at: [i * .17, i * .17 + .3] })), { dur: 5, move: 2.2 })
        .ask('Which pair appears most often?', 'most', [['ba', 'ba'], ['an', 'an'], ['na', 'na'], ['tie', 'an and na tie']])
        .beat((s.most === undefined ? '' : s.most === 'tie' ? 'Right. ' : s.most === 'ba' ? 'Count again. ' : 'That’s one of them. ') + '“an” appears twice, and so does “na”. “ba” appears once.',
          { Cba: { o: 1 }, Can: { o: 1 }, Cna: { o: 1 }, N1: { fill: 'sky' }, N3: { fill: 'sky' }, N2: { fill: 'soft' }, N4: { fill: 'soft' } }, { dur: 4.8 })
        .beat('We glue one kind of pair at a time. Our rule for a tie: take the one that appears first. “an” starts at letter 2.',
          { N2: { o: .3 }, N4: { o: .3 }, Cna: { tc: 'muted' }, Can: { tc: 'blue' } }, { dur: 5.4 })
        .beat('Glue every “an”. Six pieces become four.',
          all(
            { L0: { x: K.pieceX[0], r: tilt[0], o: 0 }, L5: { x: K.pieceX[3], r: tilt[3], o: 0 } },
            { L1: { x: K.pieceX[1] - 28, r: tilt[1], o: 0 }, L2: { x: K.pieceX[1] + 28, r: tilt[1], o: 0 } },
            { L3: { x: K.pieceX[2] - 28, r: tilt[2], o: 0 }, L4: { x: K.pieceX[2] + 28, r: tilt[2], o: 0 } },
            each(P, { o: 1 }), each(N, { o: 0 }), { Cba: { o: 0 }, Can: { o: 0 }, Cna: { o: 0 } }), { dur: 4, move: 1.4 })
        .say('Building a real tokenizer repeats this thousands of times on lots of text. Each glue step is saved as a rule for new text.', { dur: 5.4 })
        .say('Our word is now four tokens: b | an | an | a. That makes three guesses instead of five.', { dur: 4.4 })
        .done()
    }
  })

  // ---------- A3 · address (one-hot) ----------
  const shelfX = [330, 480, 630]
  const shelf = (i, o = {}) => ({ kind: 'ticket', text: V[i], x: shelfX[i], y: 300, size: 52, w: V[i].length > 1 ? 90 : 56, h: 70, torn: 0, ...o })
  const VS = range(3, i => 'V' + i)
  const fromPiece = [0, 1, 3]
  const sw = (i, on, o = {}) => ({ kind: 'cell', x: shelfX[i], y: 410, w: 84, h: 64, text: on ? '1' : '0', size: 32, weight: 640, fill: on ? 'sky' : 'paper',
    origin: 'chosen', why: 'Chosen: one switch per piece on the list. On = 1, off = 0.', ...o })
  const SW = range(3, i => 'S' + i)
  const switches = which => Object.fromEntries(SW.map((id, i) => [id, { text: i === which ? '1' : '0', fill: i === which ? 'sky' : 'paper' }]))

  Guide.lesson({
    id: 'address', chain: 'banana', title: 'How does a model point at “b”?', term: 'One-hot encoding', gives: 'b → 1 0 0',
    handoff: 'The list and the switches carry over.',
    notes: ['A row with exactly one 1 and the rest 0 is a <b>one-hot vector</b>. It says which piece, and nothing else.',
      'Real vocabularies have tens or hundreds of thousands of tokens, so this row would be almost all zeros. Code skips building it and uses the token’s number to fetch its row of a table directly. That shortcut is called an <b>embedding lookup</b>.'],
    film(s) {
      return K.film()
        .add(piecesAt())
        .add(Object.fromEntries(VS.map((id, i) => [id, shelf(i, { x: K.pieceX[fromPiece[i]], y: L.y, o: 0 })])))
        .add(Object.fromEntries(range(3, i => ['I' + i, { kind: 'text', text: String(i + 1), x: shelfX[i], y: 410, size: 40, weight: 660, o: 0,
          origin: 'chosen', why: 'Chosen: the order on the list. Any fixed order would do.' }])))
        .add({ F: { kind: 'text', text: '(1 + 3) ÷ 2 = 2  →  “an”', x: 480, y: 495, size: 30, weight: 640, tc: 'blue', o: 0,
          origin: 'computed', why: 'Computed from the numbers we picked: b is 1, a is 3.' } })
        .add(Object.fromEntries(SW.map((id, i) => [id, sw(i, i === 0, { o: 0 })])))
        .add({ SL: { kind: 'text', text: 'b', x: 250, y: 410, size: 34, weight: 720, o: 0, anchor: 'end' } })
        .say('A model works by doing arithmetic. “b” is not a number, so first we need numbers that say which piece is which.', { dur: 5 })
        .beat('List each different piece once, in the order it first appears. The second “an” is already on the list.',
          all(each(P, i => atMid(i)), { P2: { ...atMid(2), o: .4 } }, each(VS, i => ({ x: shelfX[i], y: 300, o: 1, $at: [.25 + i * .15, .65 + i * .15] }))), { dur: 5.4, move: 1.8 })
        .beat('Simplest idea: number them. b is 1, an is 2, a is 3.', all({ P2: { o: 1 } }, each(['I0', 'I1', 'I2'], { o: 1 })), { dur: 3.8 })
        .ask('The average of b and a is 2, which is “an”. Does that tell us anything about these pieces?', 'avg', [['yes', 'Yes: an sits between them'], ['no', 'No: we picked the order']], { F: { o: 1 } })
        .beat(ok(s, 'avg', 'no') + 'No. Number them b = 1, a = 2, an = 3 instead, and the same average is 1.5: no piece at all.',
          { F: { text: '(1 + 2) ÷ 2 = 1.5  →  no piece', why: 'Computed from a different order we could have picked: b is 1, a is 2.' } }, { dur: 5.4 })
        .beat('Numbers work fine as names. Doing maths with them invents relationships that aren’t there.', { F: { o: 0 } }, { dur: 4.2 })
        .beat('Better: give every piece its own switch. For b, b’s switch is on and the others are off.',
          all(each(['I0', 'I1', 'I2'], { o: 0 }), each(SW, i => ({ o: 1, $at: [.2 + i * .12, .6 + i * .12] })), { SL: { o: 1 } }), { dur: 5 })
        .ask('What are the switches for “an”?', 'sw', [['100', '1 0 0'], ['010', '0 1 0'], ['001', '0 0 1']])
        .beat(ok(s, 'sw', '010') + 'It’s 0 1 0. Only the switch under “an” is on.', all(switches(1), { SL: { text: 'an' } }), { dur: 4 })
        .say('No piece is bigger than another, and any two pieces differ in exactly two switches. No made-up order.', { dur: 5 })
        .beat('Back to b: 1 0 0. Next: what usually comes after b?', all(switches(0), { SL: { text: 'b' } }), { dur: 3.6 })
        .done()
    }
  })

  // ---------- A4 · count ----------
  const G = K.grid('G', { x: 520, y: 350, rows: V, cols: V, cw: 84, ch: 60, size: 28, rowTitle: 'now', colTitle: 'next' })
  const labelX = r => 384 - (V[r].length > 1 ? 34 : 20)
  const swCol = r => ({ x: 296, y: G.cy(r), w: 52, h: 52, size: 26 })
  const rowLabel = r => ({ x: labelX(r), y: G.cy(r), s: .75 })
  const countCell = (r, c) => {
    const n = B.counts[r][c]
    return n ? { text: '1', tc: 'ink', origin: 'counted', why: `Counted: ${V[r]} is followed by ${V[c]} once in b | an | an | a.` }
      : { text: '0', tc: 'muted', origin: 'counted', why: `Counted: ${V[r]} is never followed by ${V[c]} in our word.` }
  }
  const counted = () => Object.fromEntries(G.cells.map(id => [id, countCell(+id[1], +id[2])]))
  const rowTotal = r => B.counts[r].reduce((a, b) => a + b, 0)
  const rowChances = r => Object.fromEntries(G.row(r).map((id, c) => [id, rowTotal(r)
    ? { text: pct(B.counts[r][c] / rowTotal(r), 0), tc: 'ink', origin: 'computed', why: `Computed: ${B.counts[r][c]} tally ÷ ${rowTotal(r)} in row ${V[r]}.` }
    : { text: '?', tc: 'muted', origin: 'computed', why: '0 ÷ 0: nothing ever came after a, so there is nothing to divide.' }]))
  const focusRow = r => all(
    ...range(3, k => each(G.row(k), { o: k === r ? 1 : .3, fill: k === r ? 'soft' : 'paper' })),
    each(VS, (i) => ({ o: i === r ? 1 : .35 })))
  const countObjs = (o = {}) => Object.fromEntries(Object.entries(G.objs).filter(([id]) => !/^Gr\d$/.test(id)).map(([id, p]) => [id, { ...p, ...o }]))

  Guide.lesson({
    id: 'count', chain: 'banana', title: 'What usually comes after “b”?', term: 'Counting pairs (a bigram table)', gives: 'tallies',
    handoff: 'The table of tallies carries over.',
    notes: ['A table of “what follows what” counts is called a <b>bigram</b> table: bi = two pieces at a time.',
      'Reading a row of a table with a one-hot row is the same as just picking that row. Big models pick a row too, and then do much more with it.'],
    film(s) {
      return K.film()
        .add(piecesAt(atMid))
        .add(Object.fromEntries(VS.map((id, i) => [id, shelf(i)])))
        .add(Object.fromEntries(SW.map((id, i) => [id, sw(i, i === 0)])))
        .add({ SL: { kind: 'text', text: 'b', x: 250, y: 410, size: 34, weight: 720, anchor: 'end' } })
        .add(countObjs({ o: 0 }))
        .add(Object.fromEntries(range(3, i => ['W' + i, nextArrow(i)])))
        .beat('To guess what comes after b, look at what actually came after each piece. The list becomes the rows of a table.',
          all(each(P, i => atTop(i)), each(VS, i => rowLabel(i)), each(SW, i => ({ ...swCol(i), o: 0 })), { SL: { o: 0 } }), { dur: 5.2, move: 1.4 })
        .beat('Columns: the piece that comes next. Each cell will count how often that happened.', each(G.everything.filter(id => !/^Gr\d$/.test(id)), { o: 1 }), { dur: 4.4 })
        .beat('Walk along the word. b is followed by an: one tally in row b, column an.',
          { W0: { k: 1 }, G01: { ...countCell(0, 1), fill: 'sky' } }, { dur: 4.6 })
        .beat('Then an is followed by an: one tally in row an, column an.', { W1: { k: 1 }, G11: { ...countCell(1, 1), fill: 'sky' }, G01: { fill: 'paper' } }, { dur: 4.2 })
        .beat('That an is followed by a: one tally in row an, column a.', { W2: { k: 1 }, G12: { ...countCell(1, 2), fill: 'sky' }, G11: { fill: 'paper' } }, { dur: 4 })
        .beat('The last a has nothing after it. Three pairs, three tallies. Every other cell is 0.',
          all(counted(), { G12: { ...countCell(1, 2), fill: 'paper' } }, each(['W0', 'W1', 'W2'], { o: 0 })), { dur: 4.6 })
        .beat('b’s switches, 1 0 0, sit beside the rows. Multiply each row by its switch and add: 1 × row b + 0 × the others.',
          all(each(SW, i => ({ o: 1, $at: [0, .4] })), focusRow(0)), { dur: 5 })
        .say('What’s left is just row b: 0 1 0. Here, that’s all one-hot does: it picks a row.', { dur: 4.4 })
        .beat('Turn tallies into chances: divide by the row total. Row b has 1 tally, all for an: 100%.', rowChances(0), { dur: 5 })
        .ask('What comes after “an”?', 'after', [['an', 'Always an'], ['a', 'Always a'], ['half', 'Half an, half a']])
        .beat(ok(s, 'after', 'half') + 'Row an has two tallies, one for an and one for a. So 50% each.',
          all(Object.fromEntries(G.row(0).map(id => [id, countCell(+id[1], +id[2])])), switches(1), focusRow(1), rowChances(1)), { dur: 4.8 })
        .beat('And after a? Nothing: it’s the last piece, and we added no end marker. 0 ÷ 0 has no answer.',
          all(Object.fromEntries(G.row(1).map(id => [id, countCell(+id[1], +id[2])])), switches(2), focusRow(2), rowChances(2)), { dur: 4.6 })
        .beat('Counting gives chances wherever we have tallies. Next: a model that learns its numbers instead of counting them.',
          all(counted(), ...range(3, k => each(G.row(k), { o: 1, fill: 'paper' })), each(VS, { o: 1 }), each(SW, { o: 0 })), { dur: 5 })
        .done()
    }
  })

  // ---------- A5 · scores ----------
  const G2 = K.grid('X', { x: 290, y: 330, rows: V, cols: V, cw: 70, ch: 52 })
  const H = K.grid('H', { x: 690, y: 330, rows: V, cols: V, cw: 70, ch: 52, size: 24, rowTitle: 'now', colTitle: 'next' })
  const moveCountsLeft = () => all(
    Object.fromEntries(G.cells.map(id => [id, { x: G2.cx(+id[2]), y: G2.cy(+id[1]), w: 70, h: 52, size: 24 }])),
    Object.fromEntries(range(3, c => ['Gc' + c, { x: G2.cx(c), y: G2.cy(0) - 26 - 22, size: 22 }])),
    { Grt: { x: G2.cx(0) - 35 - 54, y: G2.cy(0) - 26 - 22 }, Gct: { x: G2.cx(1), y: G2.cy(0) - 26 - 50 } },
    each(VS, i => ({ x: G2.cx(0) - 35 - 12 - (V[i].length > 1 ? 30 : 18), y: G2.cy(i), s: .62 })))
  const zeroWhy = { origin: 'chosen', why: 'Chosen by us: equal scores mean no favourite. Any equal value would behave the same.' }
  const knobs0 = () => Object.fromEntries(H.cells.map(id => [id, { text: '0', ...zeroWhy }]))
  const title = (text, x, o = {}) => ({ kind: 'text', text, x, y: 178, size: 20, weight: 660, ...o })

  Guide.lesson({
    id: 'scores', chain: 'banana', title: 'What does a learning model start with?', term: 'Weights (parameters)', gives: 'knobs 0 0 0',
    handoff: 'Row b of the knobs carries over.',
    notes: ['The numbers training adjusts are the model’s <b>parameters</b>, often called <b>weights</b>.',
      'Neural networks often start many weights at small random values, so different parts can learn different things. In our one-table model each knob already has its own job, so 0 works fine.'],
    film(s) {
      const answer = s.init === 'counts' ? 'Copying the counts would skip the learning we want to watch. '
        : s.init === 'random' ? 'Big models often start with small random numbers. Here, simpler: ' : s.init === 'equal' ? 'Right. ' : ''
      return K.film()
        .add(piecesAt(atTop))
        .add(Object.fromEntries(VS.map((id, i) => [id, shelf(i, rowLabel(i))])))
        .add(countObjs())
        .add(Object.fromEntries(G.cells.map(id => [id, { ...G.objs[id], ...countCell(+id[1], +id[2]) }])))
        .add(Object.fromEntries(Object.entries(H.objs).map(([id, p]) => [id, { ...p, o: 0 }])))
        .add({ TA: title('What we counted', 290, { o: 0 }), TB: title('Knobs the model can turn', 690, { o: 0 }) })
        .beat('Counting pairs works, even on huge texts. Longer stretches rarely repeat, so counts run out. Models learn numbers instead.',
          all(moveCountsLeft(), { TA: { o: 1 } }), { dur: 5.4, move: 1.4 })
        .beat('Make a second table with the same rows and columns. Each cell is a score: a knob that training can turn.',
          all(each(H.everything, { o: 1 }), { TB: { o: 1 } }), { dur: 5 })
        .ask('We want to watch it learn from nothing. What should the knobs start at?', 'init',
          [['counts', 'Copy the counts'], ['equal', 'All the same'], ['random', 'Random']])
        .beat(answer + 'We choose 0 for every knob. Equal scores mean no favourite.', knobs0(), { dur: 5 })
        .beat('Keep the tallies on the left to compare with later. The knobs on the right are where the model starts.',
          all(each(G.row(0), { fill: 'soft' }), each(H.row(0), { fill: 'soft' })), { dur: 5 })
        .say('Row b of the knobs: 0, 0, 0. How do knobs become chances? Next film.', { dur: 3.8 })
        .done()
    }
  })

  // ---------- A6 · softmax ----------
  const RX = [360, 480, 600]
  const RY = { score: 240, amount: 330, chance: 420 }
  const rowName = (text, y, o = {}) => ({ kind: 'text', text, x: 286, y, size: 20, weight: 560, tc: 'muted', anchor: 'end', ...o })
  const e = Math.exp
  // The test scores are knobs: the learner can drag each one from −3 to 3 (state t0..t2).
  const SUPS = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³' }
  const sup = n => [...String(n)].map(c => SUPS[c]).join('')
  const scoreKnob = c => ({ key: 't' + c, min: -3, max: 3, step: 1, px: 28, hint: 'Drag a score left or right. The amounts and chances below follow it.' })
  const expWhy = n => n === 2 ? 'Computed: 2.718 × 2.718 ≈ 7.39.' : n === -1 ? 'Computed: 1 ÷ 2.718 ≈ 0.37.' : n === 0 ? 'Computed: e⁰ = 1, like any nonzero number to the power 0.'
    : n > 0 ? `Computed: 2.718 multiplied by itself ${n === 1 ? 'once' : n + ' times'} ≈ ${num(e(n))}.` : `Computed: 1 ÷ e${sup(-n)} ≈ ${num(e(n))}.`
  const scoreRow = () => Object.fromEntries(range(3, c => [H.cell(0, c), { x: RX[c], y: RY.score, w: 100, h: 70, size: 32, fill: 'paper' }]))
  const amountObj = (c, o = {}) => ({ kind: 'text', text: '', x: RX[c], y: RY.amount, size: 26, weight: 600, o: 0, origin: 'computed', why: 'Computed: each score divided by the row total.', ...o })
  const chanceObj = (c, o = {}) => ({ kind: 'cell', text: '', x: RX[c], y: RY.chance, w: 100, h: 60, size: 28, weight: 640, fill: 'paper', o: 0, ...o })
  const third = { text: '33.3%', origin: 'computed', why: 'Computed: 1 ÷ (1 + 1 + 1) = ⅓, shown rounded.' }

  Guide.lesson({
    id: 'softmax', chain: 'banana', title: 'How do scores become chances?', term: 'Softmax', gives: '⅓ each',
    state: { t0: -1, t1: 0, t2: 2 },
    handoff: 'The three chances carry over.',
    notes: ['“Make every score positive with e, then divide by the total” is called <b>softmax</b>. Bigger score, bigger chance, and the chances always add up to 100%.',
      'Why e, and not some other way to make numbers positive? Partly convention. It also makes the next films’ arithmetic come out very simple.'],
    film(s) {
      const test = [s.t0, s.t1, s.t2], rawTotal = test[0] + test[1] + test[2]
      const testAmounts = test.map(e), testTotal = testAmounts.reduce((a, b) => a + b)
      return K.film()
        .add(piecesAt(atTop))
        .add(Object.fromEntries(VS.map((id, i) => [id, shelf(i, { ...rowLabel(i), x: G2.cx(0) - 35 - 12 - (V[i].length > 1 ? 30 : 18), y: G2.cy(i), s: .62 })])))
        .add(Object.fromEntries(Object.entries(G.objs).filter(([id]) => !/^Gr\d$/.test(id)).map(([id, p]) => [id, { ...p }])))
        .add(Object.fromEntries(G.cells.map(id => [id, { ...G.objs[id], ...countCell(+id[1], +id[2]), x: G2.cx(+id[2]), y: G2.cy(+id[1]), w: 70, h: 52, size: 24, fill: +id[1] === 0 ? 'soft' : 'paper' }])))
        .add(Object.fromEntries(range(3, c => ['Gc' + c, { ...G.objs['Gc' + c], x: G2.cx(c), y: G2.cy(0) - 48, size: 22 }])))
        .add({ Grt: { ...G.objs.Grt, x: G2.cx(0) - 89, y: G2.cy(0) - 48 }, Gct: { ...G.objs.Gct, x: G2.cx(1), y: G2.cy(0) - 76 } })
        .add(Object.fromEntries(Object.entries(H.objs).map(([id, p]) => [id, { ...p }])))
        .add(Object.fromEntries(H.cells.map(id => [id, { ...H.objs[id], text: '0', ...zeroWhy, fill: +id[1] === 0 ? 'soft' : 'paper' }])))
        .add({ TA: title('What we counted', 290), TB: title('Knobs the model can turn', 690) })
        .add({ Ns: rowName('score', RY.score, { o: 0 }), Na: rowName('amount', RY.amount, { o: 0 }), Nc: rowName('chance', RY.chance, { o: 0 }),
          hint: { kind: 'text', text: 'after b, the next piece is…', x: 480, y: 146, size: 18, weight: 500, tc: 'muted', o: 0 } })
        .add(Object.fromEntries(range(3, c => ['D' + c, amountObj(c, { tc: 'blue' })])))
        .add(Object.fromEntries(range(3, c => ['E' + c, amountObj(c)])))
        .add(Object.fromEntries(range(3, c => ['C' + c, chanceObj(c)])))
        .beat('Take the knobs for what comes after b: 0, 0, 0. We need chances that add up to 100%.',
          all(each([...G.everything, ...VS, 'TA', 'TB'], { o: 0 }), each([...H.labels, ...H.row(1), ...H.row(2)], { o: 0 }),
            scoreRow(), Object.fromEntries(range(3, c => [H.cell(0, c), { x: RX[c], y: RY.score, w: 100, h: 70, size: 32, fill: 'paper', o: 1 }])),
            Object.fromEntries(range(3, c => ['Hc' + c, { o: 1, x: RX[c], y: 178, size: 28 }])), { Ns: { o: 1 }, hint: { o: 1 } }), { dur: 5, move: 1.4 })
        .beat('For counts we divided by the row total. Try that here: 0 ÷ 0.', each(['D0', 'D1', 'D2'], { o: 1, text: '0 ÷ 0' }), { dur: 4.4 })
        .say('Dividing by zero has no answer. We met that in the empty row for a. Here even row b has a total of 0.', { dur: 5 })
        .beat('Scores can also be negative. Try −1, 0 and 2. Their total is 1.',
          all(Object.fromEntries(range(3, c => [H.cell(0, c), { text: num(test[c]), origin: 'chosen', why: 'Chosen by us, only to test the rule.', knob: scoreKnob(c) }])),
            Object.fromEntries(range(3, c => ['D' + c, { text: num(test[c]) + ' ÷ ' + num(rawTotal) }]))), { dur: 4.6 })
        .beat('That gives −100%, 0% and 200%.', Object.fromEntries(range(3, c => ['D' + c, { text: rawTotal ? pct(test[c] / rawTotal, 0).replace('-', '−') : 'no answer' }])), { dur: 3.6 })
        .ask('Can a chance be −100% or 200%?', 'neg', [['yes', 'Yes'], ['no', 'No']])
        .beat(ok(s, 'neg', 'no') + 'A chance has to be between 0% and 100%. So first, make every score a positive amount.', each(['D0', 'D1', 'D2'], { o: 0 }), { dur: 5 })
        .beat('Use e to the power of the score (e ≈ 2.718). Every result is positive, and a bigger score stays bigger.',
          all(Object.fromEntries(range(3, c => ['E' + c, { o: 1, text: `e${sup(test[c])} ${test[c] ? '≈' : '='} ${num(testAmounts[c])}`, origin: 'computed',
            why: expWhy(test[c]) }])), { Na: { o: 1 } }), { dur: 5.6 })
        .beat(`Now divide each amount by their total, ${num(testTotal)}. The chances add up to 100%.`,
          all(Object.fromEntries(range(3, c => ['C' + c, { o: 1, text: pct(testAmounts[c] / testTotal), origin: 'computed', why: `Computed: ${num(testAmounts[c])} ÷ ${num(testTotal)}.` }])), { Nc: { o: 1 } }), { dur: 5 })
        .beat('Back to our real knobs: 0, 0, 0. e⁰ = 1 for each, total 3, so each chance is 1 ÷ 3.',
          all(Object.fromEntries(range(3, c => [H.cell(0, c), { text: '0', ...zeroWhy, knob: false }])),
            Object.fromEntries(range(3, c => ['E' + c, { text: 'e⁰ = 1', why: 'Computed: e⁰ = 1, like any nonzero number to the power 0.' }])),
            Object.fromEntries(range(3, c => ['C' + c, third]))), { dur: 5.4 })
        .say('Equal knobs, equal chances: exactly ⅓ each, shown as 33.3%. That’s the model’s first guess for what comes after b.', { dur: 5 })
        .done()
    }
  })

  // ---------- A7 · loss ----------
  const tableRows = [.9, 1 / 3, .01, .0001]
  const TX = [300, 500, 720], TY = r => 368 + r * 44
  const tcell = (text, c, r, o = {}) => ({ kind: 'text', text, x: TX[c], y: TY(r), size: 24, weight: 600, o: 0, origin: r === 1 ? 'computed' : 'chosen', why: r === 1 ? 'Computed: our model’s guess for an, 1 ÷ 3.' : 'Chosen: an example guess to compare.', ...o })
  const tpct = p => p === 1 / 3 ? '33.3%' : pct(p, 2).replace(/\.?0+%$/, '%')
  // Everything visible at the end of A6, rebuilt so A7 starts on that frame.
  const softmaxEnd = () => ({
    ...piecesAt(atTop),
    ...Object.fromEntries(range(3, c => [H.cell(0, c), { kind: 'cell', x: RX[c], y: RY.score, w: 100, h: 70, size: 32, text: '0', fill: 'paper', ...zeroWhy }])),
    ...Object.fromEntries(range(3, c => ['Hc' + c, { kind: 'text', text: V[c], x: RX[c], y: 178, size: 28, weight: 680 }])),
    Ns: rowName('score', RY.score), Na: rowName('amount', RY.amount), Nc: rowName('chance', RY.chance),
    hint: { kind: 'text', text: 'after b, the next piece is…', x: 480, y: 146, size: 18, weight: 500, tc: 'muted' },
    ...Object.fromEntries(range(3, c => ['E' + c, amountObj(c, { o: 1, text: 'e⁰ = 1', origin: 'computed', why: 'Computed: e⁰ = 1, like any nonzero number to the power 0.' })])),
    ...Object.fromEntries(range(3, c => ['C' + c, chanceObj(c, { o: 1, ...third })]))
  })
  const truth = 1 // "an"

  Guide.lesson({
    id: 'loss', chain: 'banana', title: 'How wrong was the guess?', term: 'Log loss (cross-entropy)', gives: 'penalty 1.10',
    handoff: 'The penalty of 1.10 carries over.',
    notes: ['A number that says how bad a prediction was is a <b>loss</b>. Taking −ln of the chance given to the truth is <b>log loss</b>, also called <b>cross-entropy</b>. Making the truth as likely as possible this way is called <b>maximum likelihood</b>.',
      'ln is the natural logarithm, the ln key on a calculator. −ln(0.333) ≈ 1.10.'],
    film(s) {
      return K.film()
        .add(softmaxEnd())
        .add({ W0: nextArrow(0) })
        .add({ th0: tcell('chance it gave the truth', 0, -1, { size: 17, weight: 520, tc: 'muted' }), th1: tcell('1 − chance', 1, -1, { size: 17, weight: 520, tc: 'muted', why: 'A first, simple idea for a penalty: the chance it did not give the truth.' }),
          th2: tcell('−ln(chance)', 2, -1, { size: 17, weight: 520, tc: 'muted' }) })
        .add(Object.fromEntries(tableRows.flatMap((p, r) => [
          ['t' + r + '0', tcell(tpct(p), 0, r)],
          ['t' + r + '1', tcell(num(1 - p, 4, true), 1, r, { origin: 'computed', why: p === 1 / 3 ? 'Computed: 1 − ⅓ = ⅔.' : `Computed: 1 − ${num(p, 4, true)}.` })],
          ['t' + r + '2', tcell(num(-Math.log(p), 2), 2, r, { tc: 'blue', origin: 'computed', why: p === 1 / 3 ? 'Computed: −ln(⅓).' : `Computed: −ln(${num(p, 4, true)}).` })]])))
        .add({ PNl: { kind: 'text', text: 'penalty', x: 480, y: 330, size: 20, weight: 560, tc: 'muted', o: 0 },
          PN: { kind: 'text', text: num(-Math.log(1 / 3)), x: 480, y: 388, size: 60, weight: 700, tc: 'blue', o: 0, origin: 'computed', why: 'Computed: −ln(⅓) ≈ 1.10.' } })
        .beat('The text tells us what really came after b: an.', { W0: { k: 1 }, Hc1: { tc: 'blue' }, C1: { fill: 'sky' } }, { dur: 4 })
        .beat('The model gave an a 33.3% chance. We want one number that says how bad that guess was.',
          all(each([...H.row(0), 'E0', 'E1', 'E2', 'Ns', 'Na'], { o: 0 }), each(['C0', 'C1', 'C2'], { y: RY.score }), { C0: { o: .35, y: RY.score }, C2: { o: .35, y: RY.score }, Nc: { y: RY.score } }), { dur: 5, move: 1.2 })
        .beat('Simplest idea: 100% minus the chance. Here’s that for a few guesses.',
          all(each(['th0', 'th1'], { o: 1 }), each(range(4, r => 't' + r + '0'), { o: 1 }), each(range(4, r => 't' + r + '1'), (i) => ({ o: 1, $at: [.3 + i * .12, .6 + i * .12] }))), { dur: 4.6 })
        .say('1% and 0.01% get almost the same penalty: 0.99 and 0.9999. Yet the second gave the truth a hundred times less chance.', { dur: 6 })
        .beat('Log loss fixes that. Penalty = −ln(chance). The less chance the truth got, the more it costs, without limit.',
          all({ th2: { o: 1 } }, each(range(4, r => 't' + r + '2'), (i) => ({ o: 1, $at: [i * .15, .4 + i * .15] }))), { dur: 5.6 })
        .ask('What penalty does a 100% guess on the right answer get?', 'perfect', [['0', '0'], ['1', '1'], ['100', '100']])
        .beat(ok(s, 'perfect', '0') + '−ln(1) = 0. Being sure of the truth costs nothing.', {}, { dur: 3.8 })
        .beat('Our guess gave an 33.3%, so the penalty is 1.10. Training will try to shrink this number.',
          all(each(['th0', 'th1', 'th2', ...range(4, r => 't' + r + '0'), ...range(4, r => 't' + r + '1'), ...range(4, r => 't' + r + '2')], { o: 0 }), { PNl: { o: 1 }, PN: { o: 1 } }), { dur: 5 })
        .done()
    }
  })

  // ---------- A8 · slope ----------
  const chanceOf = w => softmax([0, w, 0])
  const pen = w => -Math.log(chanceOf(w)[truth])
  const SY = { score: 234, chance: 314, penL: 372, pen: 416 }
  const lossEnd = () => ({
    ...piecesAt(atTop), W0: nextArrow(0, { k: 1 }),
    ...Object.fromEntries(range(3, c => [H.cell(0, c), { kind: 'cell', x: RX[c], y: RY.score, w: 100, h: 70, size: 32, text: '0', ...zeroWhy, o: 0 }])),
    ...Object.fromEntries(range(3, c => ['Hc' + c, { kind: 'text', text: V[c], x: RX[c], y: 178, size: 28, weight: 680, tc: c === truth ? 'blue' : 'ink' }])),
    hint: { kind: 'text', text: 'after b, the next piece is…', x: 480, y: 146, size: 18, weight: 500, tc: 'muted' },
    Ns: rowName('score', RY.score, { o: 0 }), Nc: rowName('chance', RY.score),
    ...Object.fromEntries(range(3, c => ['C' + c, chanceObj(c, { o: c === truth ? 1 : .35, y: RY.score, fill: c === truth ? 'sky' : 'paper', ...third })])),
    PNl: { kind: 'text', text: 'penalty', x: 480, y: 330, size: 20, weight: 560, tc: 'muted' },
    PN: { kind: 'text', text: num(pen(0)), x: 480, y: 388, size: 60, weight: 700, tc: 'blue', origin: 'computed', why: 'Computed: −ln(⅓) ≈ 1.10.' }
  })
  const chancesFor = w => Object.fromEntries(range(3, c => ['C' + c, { text: pct(chanceOf(w)[c]), origin: 'computed',
    why: w === 0 ? 'Computed: 1 ÷ (1 + 1 + 1).' : `Computed: e^${num(w)} ÷ (e^${num(w)} + 1 + 1) for an; 1 ÷ that total for the others.` }]))
  const nudge = (pen(.1) - pen(0)) / .1

  Guide.lesson({
    id: 'slope', chain: 'banana', title: 'Which way should we turn the knob?', term: 'Gradient (slope)', gives: 'slope −⅔',
    handoff: 'The slope of −⅔ carries over.',
    notes: ['How fast the loss changes when you turn one knob a tiny bit is that knob’s slope. All the slopes together are the <b>gradient</b>. Negative means turning it up lowers the loss.',
      'For the right answer’s score the slope is its chance minus 1. For each other score it is just its chance: here +⅓ for b and for a. The knobs feed straight into the loss, so each slope is one short calculation. In a real network, millions of knobs sit behind many layers. <b>Backpropagation</b> is the bookkeeping that finds every slope at once, working backwards through each calculation.'],
    film(s) {
      return K.film()
        .add(lossEnd())
        .add({ Pw: { kind: 'text', text: 'was ' + num(pen(0)), x: 610, y: SY.pen, size: 22, weight: 520, tc: 'muted', anchor: 'start', o: 0, origin: 'computed', why: 'Computed before the test: −ln(⅓) ≈ 1.10.' },
          SL1: { kind: 'text', text: `(${num(pen(.1), 3)} − ${num(pen(0), 3)}) ÷ 0.1 ≈ ${num(nudge)}`, x: 480, y: 470, size: 24, weight: 600, o: 0,
            origin: 'computed', why: 'Computed from the test: change in penalty ÷ change in score.' },
          SL2: { kind: 'text', text: 'at 0, exactly: ⅓ − 1 = −⅔ ≈ −0.67', x: 480, y: 512, size: 26, weight: 680, tc: 'blue', o: 0,
            origin: 'computed', why: 'Computed: the chance an got, minus 1 because an is what really came next (its switch is on).' } })
        .beat('All three scores in row b affect the penalty. Test just one: b → an. It’s 0 now, and the penalty is 1.10.',
          all(Object.fromEntries(range(3, c => [H.cell(0, c), { o: 1, y: SY.score, fill: c === truth ? 'sky' : 'paper' }])), { Ns: { o: 1, y: SY.score } },
            each(['C0', 'C1', 'C2'], { y: SY.chance }), { C0: { o: 1, y: SY.chance }, C2: { o: 1, y: SY.chance }, C1: { fill: 'paper', y: SY.chance } }, { Nc: { y: SY.chance } },
            { PNl: { y: SY.penL }, PN: { y: SY.pen, size: 44 } }), { dur: 5, move: 1.2 })
        .beat('Test it: raise that score a little, to 0.1, and work everything out again.',
          all({ H01: { text: '0.1', origin: 'chosen', why: 'Chosen: a small test step.' } }, chancesFor(.1),
            { PN: { text: num(pen(.1)), why: `Computed: −ln(${num(chanceOf(.1)[truth], 3)}).` }, Pw: { o: 1 } }), { dur: 5 })
        .say(`The penalty fell from ${num(pen(0))} to ${num(pen(.1))}. Raising this knob helps.`, { dur: 3.8 })
        .beat(`How steep is it? The penalty fell ${num(pen(0) - pen(.1), 3)} over a step of 0.1: about ${num(nudge)} on average.`, { SL1: { o: 1 } }, { dur: 5.4 })
        .beat('Back at 0 there’s an exact shortcut: the chance the right answer got, minus 1. ⅓ − 1 = −⅔.',
          all({ SL2: { o: 1 }, H01: { text: '0', ...zeroWhy } }, chancesFor(0), { PN: { text: num(pen(0)), why: 'Computed: −ln(⅓) ≈ 1.10.' }, Pw: { o: 0 } }), { dur: 5.8 })
        .ask('The slope is negative. To lower the penalty, should the score go up or down?', 'dir', [['up', 'Up'], ['down', 'Down']])
        .beat(ok(s, 'dir', 'up') + 'Up. A negative slope means: as the score rises, the penalty falls.', {}, { dur: 4.2 })
        .beat('Now we know which way to turn the knob, and how steep the hill is right where we stand.',
          { SL1: { o: 0 } }, { dur: 4.6 })
        .done()
    }
  })

  // ---------- A9 · step ----------
  const PL = { x: 140, y: 168, w: 520, h: 300, d: [-1.5, 3], r: [0, 2.4] }
  const X = w => PL.x + (w - PL.d[0]) / (PL.d[1] - PL.d[0]) * PL.w
  const Y = v => PL.y + PL.h - (v - PL.r[0]) / (PL.r[1] - PL.r[0]) * PL.h
  const rate = .9, w1 = -rate * (chanceOf(0)[truth] - 1)
  const panel = (id, label, y, value, extra = {}) => ({
    [id + 'l']: { kind: 'text', text: label, x: 820, y: y - 30, size: 18, weight: 540, tc: 'muted', o: 0 },
    [id]: { kind: 'text', text: value, x: 820, y: y + 6, size: 38, weight: 700, o: 0, ...extra }
  })
  const slopeEnd = () => ({
    ...lossEnd(),
    ...Object.fromEntries(range(3, c => [H.cell(0, c), { kind: 'cell', x: RX[c], y: SY.score, w: 100, h: 70, size: 32, text: '0', ...zeroWhy, fill: c === truth ? 'sky' : 'paper' }])),
    Ns: rowName('score', SY.score), Nc: rowName('chance', SY.chance),
    ...Object.fromEntries(range(3, c => ['C' + c, chanceObj(c, { o: 1, y: SY.chance, ...third })])),
    PNl: { kind: 'text', text: 'penalty', x: 480, y: SY.penL, size: 20, weight: 560, tc: 'muted' },
    PN: { kind: 'text', text: num(pen(0)), x: 480, y: SY.pen, size: 44, weight: 700, tc: 'blue', origin: 'computed', why: 'Computed: −ln(⅓) ≈ 1.10.' },
    SL2: { kind: 'text', text: 'at 0, exactly: ⅓ − 1 = −⅔ ≈ −0.67', x: 480, y: 512, size: 26, weight: 680, tc: 'blue', origin: 'computed', why: 'Computed: the chance an got, minus 1 because an is what really came next.' }
  })
  const tangent = w => {
    const g = chanceOf(w)[truth] - 1, span = 1.1
    return { x: X(w - span), y: Y(pen(w) - g * span), dx: X(w + span) - X(w - span), dy: Y(pen(w) + g * span) - Y(pen(w) - g * span) }
  }

  Guide.lesson({
    id: 'step', chain: 'banana', title: 'How far should we turn it?', term: 'Gradient descent (learning rate)', gives: 'knob 0.6',
    handoff: 'Now repeat it for every knob.',
    notes: ['Moving each knob against its slope, by the learning rate times the slope, is <b>gradient descent</b>. The <b>learning rate</b> is a setting we choose before training.',
      'Our 0.9 keeps the arithmetic tidy. Large models often use much smaller rates, change them during training, and adapt each knob’s step.'],
    film(s) {
      return K.film()
        .add(slopeEnd())
        .add({ ax: { kind: 'line', x: PL.x, y: PL.y + PL.h, dx: PL.w, dy: 0, color: 'ink', sw: 1.5, o: 0 },
          ay: { kind: 'line', x: PL.x, y: PL.y, dx: 0, dy: PL.h, color: 'ink', sw: 1.5, o: 0 },
          axl: { kind: 'text', text: 'score for b → an', x: PL.x + PL.w, y: PL.y + PL.h + 30, size: 18, weight: 540, tc: 'muted', anchor: 'end', o: 0 },
          ayl: { kind: 'text', text: 'penalty', x: PL.x, y: PL.y - 18, size: 18, weight: 540, tc: 'muted', anchor: 'start', o: 0 },
          zero: { kind: 'text', text: '0', x: X(0), y: PL.y + PL.h + 22, size: 17, weight: 520, tc: 'muted', o: 0, origin: 'chosen', why: 'Where the knob starts.' },
          curve: { kind: 'plot', x: PL.x, y: PL.y, w: PL.w, h: PL.h, domain: PL.d, range: PL.r, f: pen, k: 0, o: 0 },
          tan: { kind: 'line', ...tangent(0), color: 'blue', sw: 3, dash: '10 7', o: 0 },
          ghost: { kind: 'shape', shape: 'circle', r: 9, x: X(0), y: Y(pen(0)), fill: 'paper', stroke: 'muted', o: 0 },
          dot: { kind: 'shape', shape: 'circle', r: 11, x: X(0), y: Y(pen(0)), fill: 'blue', o: 0 },
          Fm: { kind: 'text', text: '0 − 0.9 × (−⅔) = 0.6', x: 400, y: 136, size: 28, weight: 680, o: 0, origin: 'computed', why: 'Computed: old score − learning rate × slope.' } })
        .add(panel('vs', 'score', 210, '0', { ...zeroWhy }))
        .add(panel('vc', 'chance of an', 300, '33.3%', { origin: 'computed', why: 'Computed: 1 ÷ (1 + 1 + 1).' }))
        .add(panel('vp', 'penalty', 390, num(pen(0)), { tc: 'blue', origin: 'computed', why: 'Computed: −ln(⅓).' }))
        .add(panel('lr', 'learning rate', 480, '0.9', { size: 30, origin: 'chosen', why: 'Chosen by us. 0.9 keeps the arithmetic tidy. Nobody measured that it’s best.' }))
        .beat('Freeze the other two knobs at 0. Here’s the penalty for every setting of b → an. At 0 it’s 1.10.',
          all(each([...H.row(0), ...range(3, c => 'Hc' + c), 'Ns', 'Nc', 'C0', 'C1', 'C2', 'PNl', 'PN', 'SL2', 'hint', 'W0'], { o: 0 }),
            { ax: { o: 1 }, ay: { o: 1 }, axl: { o: 1 }, ayl: { o: 1 }, zero: { o: 1 }, curve: { o: 1, k: 1, $at: [.1, 1] }, dot: { o: 1, $at: [.8, 1] } },
            each(['vs', 'vsl', 'vc', 'vcl', 'vp', 'vpl'], { o: 1 })), { dur: 5.4, move: 2 })
        .beat('At 0 the slope is −⅔: the curve runs downhill to the right.', { tan: { o: 1 } }, { dur: 4 })
        .beat('We choose a learning rate: 0.9. It multiplies the slope to decide how far we move.', { lr: { o: 1 }, lrl: { o: 1 } }, { dur: 4.4 })
        .beat('New score = old score − learning rate × slope. 0 − 0.9 × (−⅔) = 0.6.', { Fm: { o: 1 } }, { dur: 5 })
        .ask('Take the step. What happens to the chance of an?', 'chance', [['up', 'It goes up'], ['down', 'It goes down'], ['same', 'It stays the same']])
        .beat(ok(s, 'chance', 'up') + `It rises from 33.3% to ${pct(chanceOf(w1)[truth])}. The penalty falls from ${num(pen(0))} to ${num(pen(w1))}.`,
          { ghost: { o: 1, $at: [0, .1] }, dot: { x: X(w1), y: Y(pen(w1)) }, tan: { o: 0 },
            vs: { text: num(w1, 1), origin: 'learned', why: 'Learned: one step of gradient descent, starting from 0.' },
            vc: { text: pct(chanceOf(w1)[truth]), why: `Computed: e^0.6 ÷ (e^0.6 + 1 + 1) ≈ ${num(chanceOf(w1)[truth], 4)}.` },
            vp: { text: num(pen(w1)), why: `Computed: −ln(${num(chanceOf(w1)[truth], 3)}).` } }, { dur: 5.4, move: 1.4 })
        .say('This curve keeps going down. On curves with a dip, too big a step can jump past the bottom. Too small, and training crawls.', { dur: 5.6 })
        .say('We changed one knob for one example. Training starts over and moves every knob using all the examples together.', { dur: 5 })
        .done()
    }
  })

  // ---------- A10 · train ----------
  const hist = B.train(50)
  const at = n => hist[n].map(softmax)
  const CC = K.grid('Q', { x: 290, y: 340, rows: V, cols: V, cw: 84, ch: 56, size: 22, rowTitle: 'now', colTitle: 'next' })
  const M = K.grid('M', { x: 700, y: 340, rows: V, cols: V, cw: 84, ch: 56, size: 22, rowTitle: 'now', colTitle: 'next' })
  const countChance = (r, c) => rowTotal(r) ? { text: pct(B.counts[r][c] / rowTotal(r), 0), origin: 'computed', why: `Computed from the tallies: ${B.counts[r][c]} ÷ ${rowTotal(r)}.` }
    : { text: '?', tc: 'muted', origin: 'computed', why: 'No tallies in this row: 0 ÷ 0.' }
  const modelAt = n => Object.fromEntries(M.cells.map(id => {
    const r = +id[1], c = +id[2]
    return [id, { text: pct(at(n)[r][c]), origin: 'computed', why: !n ? 'Computed: every knob starts at 0, so each chance is ⅓.' : r === 2 ? 'Computed: these knobs never moved from 0, so each chance is still ⅓.' : `Computed: softmax of the knobs learned after ${n} pass${n > 1 ? 'es' : ''}.` }]
  }))
  const passText = n => ({ text: `pass ${n} of 50`, origin: 'counted', why: 'Counted: passes finished so far. We chose to stop at 50.' })

  Guide.lesson({
    id: 'train', chain: 'banana', title: 'What happens if we keep going?', term: 'Training loop', gives: '≈ tally shares',
    notes: ['Guess, measure the loss, find the slopes, step, repeat: that’s the <b>training loop</b>. One run through all the examples is called an <b>epoch</b>.',
      'Our table only looks at the last piece. Real language models look up a row of learned numbers for each token too, then a neural network mixes in earlier tokens to compute the scores. They train on batches of examples with a fancier update rule. The loop of guess, loss, slopes, step stays the same.'],
    film(s) {
      const pass = n => all(modelAt(n), { pass: passText(n) })
      const end = at(50)
      const prev = K.endOf('step')
      const leaving = Object.keys(prev).filter(k => !P.includes(k))
      const f = K.film()
      f.add(prev)
        .add(Object.fromEntries(Object.entries(CC.objs).map(([id, p]) => [id, { ...p, o: 0 }])))
        .add(Object.fromEntries(CC.cells.map(id => [id, { ...CC.objs[id], ...countChance(+id[1], +id[2]), o: 0 }])))
        .add(Object.fromEntries(Object.entries(M.objs).map(([id, p]) => [id, { ...p, o: 0 }])))
        .add(Object.fromEntries(M.cells.map(id => [id, { ...M.objs[id], ...modelAt(0)[id], o: 0 }])))
        .add({ TA: title('Chances from tallies', 290, { o: 0 }), TB: title('What the model predicts', 700, { o: 0 }),
          pass: { kind: 'text', text: 'pass 0 of 50', x: 700, y: 470, size: 22, weight: 620, tc: 'blue', o: 0, origin: 'counted', why: 'Counted: no passes yet. We chose to stop at 50.' } })
        .beat('Start over: all nine knobs back at 0. This time every knob learns from all three pairs at once.',
          all(each(leaving, { o: 0 }), each([...CC.everything, ...M.everything, 'TA', 'TB', 'pass'], { o: 1 })), { dur: 5.6, move: 1.4 })
        .say('Left: chances from the tallies. Right: the model’s chances. Every knob is 0, so everything is 33.3%.', { dur: 5 })
        .say('Each pass: guess all three pairs, average their penalties, and step every knob against its slope with rate 0.9.', { dur: 5.4 })
        .beat('Pass 1. Row b leans toward an. Row an leans toward an and a equally.', pass(1), { dur: 4.4 })
      // The passes run on without new captions, so the numbers visibly settle.
      ;[2, 3, 4, 6, 8, 11, 15, 20, 26, 33, 41].forEach((n, i) => f.beat(i ? undefined : 'Keep repeating. Watch the chances settle.', pass(n), { dur: .75, lead: 0, move: .55 }))
      return f
        .beat(`Pass 50. After b: an at ${pct(end[0][1])}. After an: an and a at about ${pct(end[1][1], 0)} each.`,
          all(pass(50), each([...M.row(0), ...CC.row(0)], { fill: 'soft' })), { dur: 5.4 })
        .ask('Row a never had anything after it. What happened to its chances?', 'rowa',
          [['zero', 'Pushed it to 0%'], ['equal', 'Left it at 33.3%'], ['random', 'Scrambled it']],
          all(each([...M.row(0), ...CC.row(0)], { fill: 'paper' }), each([...M.row(2), ...CC.row(2)], { fill: 'soft' })))
        .beat(ok(s, 'rowa', 'equal') + 'Nothing ever came after a, so no penalty ever touched that row. It stays at 33.3% each.', {}, { dur: 5 })
        .beat('Nobody told the model to count. Shrinking the penalty brought its chances close to the shares in the tallies.',
          each([...M.row(2), ...CC.row(2)], { fill: 'paper' }), { dur: 5 })
        .say('Large language models train with the same loop: guess, penalty, slopes, step. They have billions of knobs and use far more context.', { dur: 5.6 })
        .done()
    }
  })

  Guide.chain({
    id: 'banana', track: 'llm', short: 'Tiny language model', title: 'What comes after “b”?',
    blurb: 'Cut a word into tokens, turn them into numbers, guess the next one, and learn from the mistake.',
    steps: ['split', 'merge', 'address', 'count', 'scores', 'softmax', 'loss', 'slope', 'step', 'train']
  })
})()
