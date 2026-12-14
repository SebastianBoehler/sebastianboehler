// Chain — "Is this message spam?" Naive Bayes, built from five marked messages.
// Every film starts on the previous film's last frame. Every number is computed
// here from the five messages, and carries where it came from (origin + why).
(function () {
  const K = Kit
  const { all, each, range, pct, num } = K
  const ok = (s, key, right) => s[key] === undefined ? '' : (s[key] === right ? 'Right. ' : 'Not quite. ')

  // ---------- the data (given) ----------
  const clean = w => w.toLowerCase().replace(/[^a-z]/g, '')
  const RAW = [['Win cash now!', 1], ['win big now', 1], ['Lunch now?', 0], ['lunch at noon?', 0], ['ok, noon', 0]]
  const MSG = RAW.map(([text, spam]) => ({ text, c: spam ? 0 : 1, raw: text.split(' '), toks: text.split(' ').map(clean) }))
  // Rows of the table: spam-only words, the shared word, then not-spam-only words.
  const VOC = ['win', 'cash', 'big', 'now', 'lunch', 'at', 'noon', 'ok']
  const seen = [...new Set(MSG.flatMap(m => m.toks))]
  if (seen.length !== VOC.length || !seen.every(w => VOC.includes(w))) console.error('spam: vocabulary mismatch')
  const NV = VOC.length
  const LABEL = ['spam', 'not spam']
  const countsAfter = n => VOC.map(w => [0, 1].map(c => MSG.slice(0, n).filter(m => m.c === c)
    .reduce((k, m) => k + m.toks.filter(t => t === w).length, 0)))
  const COUNT = countsAfter(MSG.length)
  const TOTAL = [0, 1].map(c => COUNT.reduce((a, r) => a + r[c], 0))
  const NMSG = [0, 1].map(c => MSG.filter(m => m.c === c).length)
  const PRIOR = c => NMSG[c] / MSG.length
  const rawP = (r, c) => COUNT[r][c] / TOTAL[c]
  const smP = (r, c) => (COUNT[r][c] + 1) / (TOTAL[c] + NV)
  const row = w => VOC.indexOf(w)
  const score = (words, c) => PRIOR(c) * words.reduce((p, w) => p * smP(row(w), c), 1)
  const spamShare = words => score(words, 0) / (score(words, 0) + score(words, 1))
  const P1 = p => pct(p, 1)
  // Three significant digits, as a percent: 0.00175 → 0.175%.
  const sig = p => { const v = 100 * p, d = Math.max(0, 2 - Math.floor(Math.log10(v))); return v.toFixed(d) + '%' }
  const sigNum = p => sig(p).slice(0, -1)
  // The share shown must follow from the rounded numbers on screen too.
  const shareCheck = words => {
    const a = +sigNum(score(words, 0)), b = +sigNum(score(words, 1))
    if (P1(a / (a + b)) !== P1(spamShare(words))) console.error('spam: rounded share disagrees for', words.join(' '))
  }

  // ---------- layout ----------
  const SZ = 32, TH = 46
  const tokW = w => Math.round(w.length * SZ * .55 + SZ * .75)
  const TILT = [-2, 1.5, -1.5, 2]
  // Centre x of each token in a message row, left-aligned at x0.
  const rowX = (words, x0, gap, s) => { let x = x0; return words.map(w => { const W = tokW(w) * s, c = x + W / 2; x += W + gap * s; return c }) }
  const L1 = { labelX: 362, x0: 384, ys: [120, 195, 270, 345, 420], s: 1 }
  const L2 = { labelX: 196, x0: 212, ys: [150, 215, 280, 345, 410], s: .72 }
  const tokAt = (m, j, L, torn) => ({ x: rowX(MSG[m].raw, L.x0, torn ? 14 : 0, L.s)[j], y: L.ys[m], s: L.s, ...(torn ? { r: TILT[j], torn: 1 } : { r: 0, torn: 0 }) })
  const tid = (m, j) => `t${m}_${j}`
  const cid = (m, j) => `c${m}_${j}`
  const TOK = MSG.flatMap((m, i) => m.raw.map((_, j) => tid(i, j)))
  const COPY = MSG.flatMap((m, i) => m.raw.map((_, j) => cid(i, j)))
  const LAB = MSG.map((_, i) => 'l' + i)
  const ticket = (text, n, o = {}) => ({ kind: 'ticket', text, size: SZ, w: tokW(text), h: TH, fill: 'soft', tc: 'ink', cutL: o.j > 0, cutR: o.j < n - 1, torn: 0, ...o })
  const tokObj = (m, j, place) => ticket(MSG[m].raw[j], MSG[m].raw.length, { j, ...place })
  const labObj = (m, L, o = {}) => ({ kind: 'text', text: LABEL[MSG[m].c], x: L.labelX, y: L.ys[m], s: L.s, size: 24, weight: 660, tc: MSG[m].c ? 'muted' : 'blue', anchor: 'end', ...o })
  const tokensTo = (L, torn) => Object.fromEntries(MSG.flatMap((m, i) => m.raw.map((_, j) => [tid(i, j), tokAt(i, j, L, torn)])))

  // The table on the right: one row per word, one column per label.
  const TB = { labelX: 596, cx: [672, 792], cw: 112, ch: 40, headY: 66, priorY: 112, rowY: r => 164 + r * 40, lineY: 474, totY: 500 }
  const gid = (r, c) => `g${r}${c}`
  const CELLS = VOC.flatMap((_, r) => [0, 1].map(c => gid(r, c)))
  const COLC = c => VOC.map((_, r) => gid(r, c))
  const VL = VOC.map((_, r) => 'v' + r)
  const tableObjs = () => ({
    ...Object.fromEntries(VOC.map((w, r) => ['v' + r, { kind: 'text', text: w, x: TB.labelX, y: TB.rowY(r), size: 24, weight: 640, anchor: 'end', o: 0 }])),
    hS: { kind: 'text', text: 'spam', x: TB.cx[0], y: TB.headY, size: 24, weight: 700, tc: 'blue', o: 0 },
    hN: { kind: 'text', text: 'not spam', x: TB.cx[1], y: TB.headY, size: 24, weight: 700, o: 0 },
    ...Object.fromEntries(CELLS.map(id => [id, { kind: 'cell', x: TB.cx[+id[2]], y: TB.rowY(+id[1]), w: TB.cw, h: TB.ch, size: 24, weight: 600, text: '', fill: 'paper', layer: 'back', o: 0 }])),
    Tl: { kind: 'text', text: 'all words', x: TB.labelX, y: TB.totY, size: 18, weight: 540, tc: 'muted', anchor: 'end', o: 0 },
    Tline: { kind: 'line', x: TB.cx[0] - TB.cw / 2, y: TB.lineY, dx: TB.cw * 2, dy: 0, color: 'ink', sw: 1.5, o: 0 },
    T0: { kind: 'text', text: '', x: TB.cx[0], y: TB.totY, size: 24, weight: 680, o: 0 },
    T1: { kind: 'text', text: '', x: TB.cx[1], y: TB.totY, size: 24, weight: 680, o: 0 }
  })
  const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'
  const countCell = (r, c, n = COUNT[r][c]) => ({ text: String(n), tc: n ? 'ink' : 'muted', origin: 'counted',
    why: n ? `Counted: “${VOC[r]}” appears ${times(n)} in the ${LABEL[c]} messages${n < COUNT[r][c] ? ' read so far' : ''}.` : `Counted: “${VOC[r]}” never appears in the ${LABEL[c]} messages.` })
  const totalText = c => ({ text: String(TOTAL[c]), origin: 'counted', why: `Counted: the ${LABEL[c]} messages hold ${TOTAL[c]} words in all.` })
  const rawCell = (r, c) => ({ text: P1(rawP(r, c)), tc: COUNT[r][c] ? 'ink' : 'muted', origin: 'computed', why: `Computed: ${COUNT[r][c]} ÷ ${TOTAL[c]}, the word’s count over the column total.` })
  const plusCell = (r, c) => ({ text: String(COUNT[r][c] + 1), tc: 'ink', origin: 'computed', why: `Computed: counted ${COUNT[r][c]}, plus 1 pretend sighting.` })
  const smTotal = c => ({ text: String(TOTAL[c] + NV), origin: 'computed', why: `Computed: ${TOTAL[c]} real words + ${NV} pretend ones (one per word on the list).` })
  const smCell = (r, c) => ({ text: P1(smP(r, c)), tc: 'ink', origin: 'computed', why: `Computed: (${COUNT[r][c]} + 1) ÷ (${TOTAL[c]} + ${NV}).` })
  const allCells = f => Object.fromEntries(CELLS.map(id => [id, f(+id[1], +id[2])]))

  // ---------- S1 · words ----------
  Guide.lesson({
    id: 'spam-words', chain: 'spam', title: 'What do the messages say?', term: 'Labelled examples and word tokens', gives: '5 messages',
    handoff: 'The five marked messages, cut into words, carry over.',
    notes: ['Examples that a person has already marked with the right answer are <b>labelled data</b>. Learning from them is called <b>supervised learning</b>; the marks are the <b>labels</b>.',
      'Classic spam filters often use whole words as tokens, not the word pieces of the language model. Here we split on spaces, lower-case each word and keep only a–z. Other filters may keep capitals, links or symbols.'],
    film(s) {
      const nowIds = MSG.flatMap((m, i) => m.toks.map((t, j) => t === 'now' ? tid(i, j) : null)).filter(Boolean)
      return K.film()
        .add(Object.fromEntries(MSG.flatMap((m, i) => m.raw.map((_, j) => [tid(i, j), tokObj(i, j, tokAt(i, j, L1, false))]))))
        .add(Object.fromEntries(MSG.map((_, i) => ['l' + i, labObj(i, L1, { o: 0 })])))
        .say('Five short example messages, like the ones on your phone.', { dur: 3.6 })
        .beat('Each one carries a label: spam or not spam. Usually a person marks them. These labelled examples are what we learn from.',
          each(LAB, i => ({ o: 1, $at: [i * .12, .5 + i * .12] })), { dur: 5.2, move: 1.4 })
        .say('Goal: a program that marks new messages by itself. It can’t understand words, but it can count them.', { dur: 4.8 })
        .beat('As in the language model, first cut the text into tokens. Here, one token per word.',
          tokensTo(L1, true), { dur: 4.4, move: 1.2 })
        .beat('“Win” and “win” should count as the same word, so make everything lower case and drop the punctuation.',
          Object.fromEntries(MSG.flatMap((m, i) => m.toks.map((t, j) => [tid(i, j), { text: t }]))), { dur: 5 })
        .ask('Which word shows up in both spam and not-spam messages?', 'both', [['win', 'win'], ['now', 'now'], ['lunch', 'lunch']])
        .beat(ok(s, 'both', 'now') + '“now” is on both sides. “win” shows up only in spam, “lunch” only in not spam.',
          each(nowIds, { fill: 'blue', tc: 'paper' }), { dur: 5 })
        .beat('Only “now” appears on both sides. Does it appear equally often on each? Next: count the words.',
          each(nowIds, { fill: 'soft', tc: 'ink' }), { dur: 4 })
        .done()
    }
  })

  // ---------- S2 · count ----------
  const flyTo = (m, from, to) => Object.fromEntries(MSG[m].toks.map((t, j) =>
    [cid(m, j), { x: TB.cx[MSG[m].c], y: TB.rowY(row(t)), s: .5, o: 0, r: 0, $at: [from + j * .08, to + j * .08] }]))
  const cellsAfter = (n, at, hideZero = true) => {
    const C = countsAfter(n)
    return Object.fromEntries(CELLS.filter(id => !hideZero || C[+id[1]][+id[2]]).map(id => [id, { ...countCell(+id[1], +id[2], C[+id[1]][+id[2]]), $at: at }]))
  }

  Guide.lesson({
    id: 'spam-count', chain: 'spam', title: 'Which words show up in spam?', term: 'Word counts per label (bag of words)', gives: 'word tallies',
    handoff: 'The table of word counts carries over.',
    notes: ['Counting words while ignoring their order is called a <b>bag of words</b>: shake the message up, and the counts stay the same.',
      'It’s the same kind of table as the counting table in the language model. There, rows were “the piece now” and columns “the piece next”. Here, rows are words and columns are labels.'],
    film(s) {
      return K.film()
        .add(K.endOf('spam-words'))
        .add(Object.fromEntries(MSG.flatMap((m, i) => m.raw.map((_, j) => [cid(i, j), { ...tokObj(i, j, tokAt(i, j, L1, true)), text: m.toks[j], o: 0 }]))))
        .add(tableObjs())
        .beat('To compare words, list each different word once. Eight different words in all.',
          all(tokensTo(L2, true), each(COPY, (i, id) => { const [m, j] = id.slice(1).split('_').map(Number); return { ...tokAt(m, j, L2, true), o: 1 } }),
            Object.fromEntries(MSG.map((_, i) => ['l' + i, { x: L2.labelX, y: L2.ys[i], s: L2.s }])),
            each(VL, i => ({ o: 1, $at: [.4 + i * .05, .65 + i * .05] }))), { dur: 5, move: 1.6 })
        .beat('Two columns, one per label. Each cell will count how often that word appears in that kind of message.',
          each(['hS', 'hN', ...CELLS], { o: 1 }), { dur: 5 })
        .beat('First spam message: win, cash, now. One tally each in the spam column.',
          all(flyTo(0, 0, .55), cellsAfter(1, [.6, .9])), { dur: 4.8, move: 1.6 })
        .beat('Second spam message: win, big, now. “win” and “now” go up to 2.',
          all(flyTo(1, 0, .55), cellsAfter(2, [.6, .9])), { dur: 4.8, move: 1.6 })
        .ask('Now the three not-spam messages. What will “now” get in the not-spam column?', 'now', [[0, '0'], [1, '1'], [2, '2']])
        .beat(ok(s, 'now', 1) + 'Just 1: only “Lunch now?” says it. Cells no word landed in stay at 0.',
          all(flyTo(2, 0, .3), flyTo(3, .25, .55), flyTo(4, .5, .8), cellsAfter(5, [.82, 1], false)), { dur: 5.6, move: 2.2 })
        .beat('Add up each column: the spam messages hold 6 words, the not-spam ones 7.',
          { Tl: { o: 1 }, Tline: { o: 1 }, T0: { o: 1, ...totalText(0) }, T1: { o: 1, ...totalText(1) } }, { dur: 4.6 })
        .say('“win” only in spam, “lunch” only in not spam, “now” on both sides. The table already leans.', { dur: 4.6 })
        .say('But 2 out of 6 words is not the same as 2 out of 60. Next: turn counts into chances.', { dur: 4.4 })
        .done()
    }
  })

  // ---------- S3 · chances and smoothing ----------
  const WCL = ['win', 'cash', 'lunch']
  const wcl = WCL.map(w => rawP(row(w), 0))

  Guide.lesson({
    id: 'spam-chance', chain: 'spam', title: 'How likely is each word in spam?', term: 'Word chances and add-one smoothing', gives: 'word chances',
    handoff: 'The smoothed chances carry over.',
    notes: ['Adding 1 to every count before dividing is <b>add-one</b> (or <b>Laplace</b>) <b>smoothing</b>. Since each column gets one pretend sighting per word on the list, its total grows by the number of different words: 6 + 8 = 14.',
      'Adding exactly 1 is a choice; amounts smaller than 1 are also used. Adding 1 only covers words on the list. A word that appears in no training message has no row, and filters usually skip it.'],
    film(s) {
      return K.film()
        .add(K.endOf('spam-count'))
        .add({ zl: { kind: 'text', text: '“win cash lunch” as spam:', x: 120, y: 458, size: 18, weight: 540, tc: 'muted', anchor: 'start', o: 0 },
          zf: { kind: 'text', text: `${wcl.map(P1).join(' × ')} = ${P1(wcl.reduce((a, b) => a * b, 1))}`, x: 120, y: 492, size: 24, weight: 640, anchor: 'start', o: 0,
            origin: 'computed', why: 'Computed: the three spam-column chances multiplied. Anything times 0 is 0.' } })
        .beat('Divide each count by its column’s total. In spam, 2 of the 6 words are “win”: 33.3%.',
          all(Object.fromEntries(COLC(0).map((id, r) => [id, { ...rawCell(r, 0), $at: [r * .05, .5 + r * .05] }])),
            Object.fromEntries(COLC(1).map((id, r) => [id, { ...rawCell(r, 1), $at: [.15 + r * .05, .65 + r * .05] }]))), { dur: 5.2, move: 1.6 })
        .beat('Read it like this: pick a random word from the spam messages, and there’s a 33.3% chance it’s “win”.',
          { [gid(0, 0)]: { fill: 'sky' } }, { dur: 5 })
        .ask('A new spam message says “lunch”. What chance does the spam column give that?', 'lunch',
          [['0', '0%'], ['14', '14.3%'], ['29', '28.6%']], { [gid(0, 0)]: { fill: 'paper' } })
        .beat(ok(s, 'lunch', '0') + '0%. From just two spam messages, the table concludes spam can never say “lunch”.',
          { [gid(row('lunch'), 0)]: { fill: 'sky' } }, { dur: 5 })
        .beat('Later, a message’s score multiplies its words’ chances. One 0, and the whole product is 0.',
          all(each(['zl', 'zf'], { o: 1 }), each(WCL.map(w => gid(row(w), 0)), { fill: 'sky' })), { dur: 5.2 })
        .say('Spam never had “lunch”, and not spam never had “win”. Both scores are 0, so there’s nothing to compare. Unseen isn’t impossible.', { dur: 6 })
        .beat('Fix: pretend every word turned up once more in each column. Add 1 to every count.',
          all(each(['zl', 'zf'], { o: 0 }), each(CELLS, { fill: 'paper' }), allCells(plusCell), { Tl: { text: 'real words only' } }), { dur: 5 })
        .ask('Spam had 6 words. One extra for each of the 8 words on the list: what is the new total?', 'total',
          [[7, '7'], [9, '9'], [14, '14']])
        .beat(ok(s, 'total', 14) + '6 + 8 = 14. Not spam: 7 + 8 = 15.', { T0: smTotal(0), T1: smTotal(1), Tl: { text: 'with added counts' } }, { dur: 4.4 })
        .beat('Divide again. Pick a random word from spam now, and the chance it’s “lunch” is 1 in 14: 7.1%.',
          all(allCells(smCell), { [gid(row('lunch'), 0)]: { fill: 'sky' } }), { dur: 5.2 })
        .say('Frequent words still get more. Every word on the list now has a small chance in both columns, instead of zero.',
          { dur: 4.6 })
        .done()
    }
  })

  // ---------- S4 · prior ----------
  const priorObjs = () => ({
    pl: { kind: 'text', text: 'any message', x: TB.labelX, y: TB.priorY, size: 18, weight: 540, tc: 'muted', anchor: 'end', o: 0 },
    ...Object.fromEntries([0, 1].map(c => ['p' + c, { kind: 'cell', x: TB.cx[c], y: TB.priorY, w: TB.cw, h: TB.ch, size: 24, weight: 680, fill: 'soft', layer: 'back', o: 0,
      text: pct(PRIOR(c), 0), origin: 'counted', why: `Counted: ${NMSG[c]} of the ${MSG.length} messages are marked ${LABEL[c]}.` }]))
  })
  const wordRows = [...VL, ...CELLS, 'Tl', 'Tline', 'T0', 'T1']
  const spamToks = MSG.flatMap((m, i) => m.c ? [] : m.raw.map((_, j) => tid(i, j)))

  Guide.lesson({
    id: 'spam-prior', chain: 'spam', title: 'How often is a message spam at all?', term: 'Prior', gives: '40% spam',
    handoff: 'The head start, 40% vs 60%, carries over.',
    notes: ['The chance of each label before looking at any word is the <b>prior</b>. Here it’s simply the share of each label among the marked messages.',
      'That works when the marked messages are a fair sample. If we collected extra spam on purpose, this estimate would run high. Then we could use a rate measured on typical mail instead.'],
    film(s) {
      return K.film()
        .add(K.endOf('spam-chance'))
        .add(priorObjs())
        .beat('One more ingredient. Before reading a single word, how likely is a message to be spam?',
          all(each(wordRows, { o: .25 }), { [gid(row('lunch'), 0)]: { fill: 'paper' } }), { dur: 4.8 })
        .ask('If we go by the share of spam in our five messages, what’s our estimate before reading a new one?', 'prior',
          [['50', '50%: spam or not'], ['40', '40%: 2 of the 5'], ['none', 'No way to tell']])
        .beat(ok(s, 'prior', '40') + '2 of the 5 messages are spam: 40%. The other 3 of 5 are not: 60%.',
          all(each(spamToks, { fill: 'sky' }), each(['pl', 'p0', 'p1'], { o: 1, $at: [.4, 1] })), { dur: 5.4 })
        .say('That’s each label’s head start, before any word is read.', { dur: 3.6 })
        .say('If 99 of every 100 messages were fine, it should take strong word evidence to call one spam. The head start does that.', { dur: 6 })
        .beat('Ours comes from just 5 messages. A real filter estimates it from much more mail like the mail it will see.',
          each(spamToks, { fill: 'soft' }), { dur: 4.8 })
        .beat('Two ingredients ready: a head start per label, a chance per word. Next: score a new message.',
          each(wordRows, { o: 1 }), { dur: 4.8 })
        .done()
    }
  })

  // ---------- S5 · score ----------
  const NEW = { raw: ['Big', 'cash', 'now!'] }
  NEW.toks = NEW.raw.map(clean)
  const NL = { x0: 130, y: 120 }
  const newAt = (j, torn) => ({ x: rowX(NEW.raw, NL.x0, torn ? 14 : 0, 1)[j], y: NL.y, s: 1, ...(torn ? { r: TILT[j], torn: 1 } : { r: 0, torn: 0 }) })
  const NT = NEW.raw.map((_, j) => 'n' + j)
  const factors = (words, c) => [pct(PRIOR(c), 0), ...words.map(w => P1(smP(row(w), c)))].join(' × ')
  shareCheck(NEW.toks)
  const FX = 120
  const fText = (text, y, o = {}) => ({ kind: 'text', text, x: FX, y, size: 22, weight: 620, anchor: 'start', o: 0, ...o })
  const sScore = (words, c) => ({ origin: 'computed', why: `Computed with unrounded chances: ${PRIOR(c) === .4 ? '2/5' : '3/5'} × ${words.map(w => `${COUNT[row(w)][c] + 1}/${TOTAL[c] + NV}`).join(' × ')}.` })
  const shareText = words => `${sigNum(score(words, 0))} ÷ (${sigNum(score(words, 0))} + ${sigNum(score(words, 1))})`

  Guide.lesson({
    id: 'spam-score', chain: 'spam', title: 'Is “Big cash now!” spam?', term: 'Naive Bayes', gives: '83.1% spam',
    handoff: '83.1% spam carries over.',
    notes: ['Head start × the chance of each word, per label, then each label’s share of the total: that’s a <b>Naive Bayes</b> classifier. Turning “how likely are these words in spam” into “how likely is spam, given these words” is <b>Bayes’ rule</b>.',
      '<b>Naive</b> because it treats the words as independent once the label is known, which real text isn’t. Real implementations also add logarithms instead of multiplying, because the products of hundreds of small chances get too small for a computer to store.'],
    film(s) {
      const W = NEW.toks
      return K.film()
        .add(K.endOf('spam-prior'))
        .add(Object.fromEntries(NT.map((id, j) => [id, ticket(NEW.raw[j], NEW.raw.length, { j, ...newAt(j, false), o: 0 })])))
        .add({ fSl: fText('spam', 222, { size: 20, tc: 'blue', weight: 680 }), fS: fText(pct(PRIOR(0), 0), 256, { origin: 'counted', why: 'The head start: 2 of 5 messages are spam.' }),
          rS: fText('≈ ' + sig(score(W, 0)), 290, sScore(W, 0)),
          fHl: fText('not spam', 342, { size: 20, tc: 'muted', weight: 680 }), fH: fText(pct(PRIOR(1), 0), 376, { origin: 'counted', why: 'The head start: 3 of 5 messages are not spam.' }),
          rH: fText('≈ ' + sig(score(W, 1)), 410, sScore(W, 1)),
          nx: fText(shareText(W) + ' =', 456, { size: 20, weight: 560, tc: 'muted', origin: 'computed', why: 'Computed: the spam score over both scores added.' }),
          nr: fText(P1(spamShare(W)) + ' spam', 496, { size: 34, weight: 720, tc: 'blue', origin: 'computed', why: 'Computed: the spam side’s share of the two scores.' }) })
        .beat('A new message arrives: “Big cash now!” Spam or not?',
          all(each([...TOK, ...LAB], { o: 0, $at: [0, .5] }), each(NT, { o: 1, $at: [.4, 1] })), { dur: 4.4, move: 1.4 })
        .beat('Split and clean it, as before: big, cash, now.',
          Object.fromEntries(NT.map((id, j) => [id, { ...newAt(j, true), text: NEW.toks[j] }])), { dur: 4 })
        .beat('Each label starts from its head start: 40% for spam, 60% for not spam.',
          all(each(['fSl', 'fS', 'fHl', 'fH'], { o: 1 }), { p0: { fill: 'sky' }, p1: { fill: 'sky' } }), { dur: 4.8 })
        .beat('Then multiply in the chance of each word from the spam column.',
          all({ fS: { text: factors(W, 0), origin: 'computed', why: 'The head start, then the spam-column chance of big, cash and now.' }, p0: { fill: 'soft' }, p1: { fill: 'soft' } },
            Object.fromEntries(W.map((w, j) => [gid(row(w), 0), { fill: 'sky', $at: [j * .2, .4 + j * .2] }]))), { dur: 5, move: 1.4 })
        .beat('Same for not spam, with that column’s chances.',
          all({ fH: { text: factors(W, 1), origin: 'computed', why: 'The head start, then the not-spam-column chance of big, cash and now.' } },
            each(W.map(w => gid(row(w), 0)), { fill: 'paper' }),
            Object.fromEntries(W.map((w, j) => [gid(row(w), 1), { fill: 'sky', $at: [j * .2, .4 + j * .2] }]))), { dur: 4.6, move: 1.4 })
        .ask('Would “now cash big” get a different score?', 'order', [['yes', 'Yes, different order'], ['no', 'No, the same']])
        .beat(ok(s, 'order', 'no') + 'The same. Each label uses one chance per word, wherever the word appears, so order can’t matter.',
          each(W.map(w => gid(row(w), 1)), { fill: 'paper' }), { dur: 5 })
        .say('Real words hang together, even within spam. Treating each word as a separate draw is the naive part. It still often works well.', { dur: 5.6 })
        .beat('Multiplying the exact fractions gives about 0.175% vs 0.0356%. Each word shrinks both. Only the comparison matters.',
          each(['rS', 'rH'], { o: 1 }), { dur: 5.6 })
        .beat(`Each label’s share of the total: spam gets ${P1(spamShare(W))}. Not spam gets the rest.`,
          each(['nx', 'nr'], { o: 1 }), { dur: 5 })
        .say('The model estimates 83.1% spam. It can be wrong: we never checked how often scores like this are right. Should we hide it?', { dur: 5.6 })
        .done()
    }
  })

  // ---------- S6 · decide ----------
  const FR = { raw: ['Big', 'win!', 'Lunch', 'now?'] }
  FR.toks = FR.raw.map(clean)
  shareCheck(FR.toks)
  const FT = FR.raw.map((_, j) => 'm' + j)
  const MB = { x0: 130, x1: 830 }
  const MX = p => MB.x0 + p * (MB.x1 - MB.x0)
  const ROW = { a: { tok: 276, bar: 318 }, b: { tok: 388, bar: 430 } }
  const frAt = (j, place) => {
    const torn = place !== 'top0'
    const y = place === 'row' ? ROW.b.tok : 84
    const sc = place === 'row' ? .6 : .9
    return { x: rowX(FR.raw, 130, torn ? 14 : 0, sc)[j], y, s: sc, ...(torn ? { r: TILT[j], torn: 1 } : { r: 0, torn: 0 }) }
  }
  const nAt = j => ({ x: rowX(NEW.raw, 130, 14, .6)[j], y: ROW.a.tok, s: .6 })
  const bcn = spamShare(NEW.toks), fr = spamShare(FR.toks)
  const tY = { from: ROW.a.bar - 26, to: ROW.b.bar + 26 }
  const thr = (p, o = {}) => ({
    th: { kind: 'line', x: MX(p), y: tY.from, dx: 0, dy: tY.to - tY.from, color: 'blue', sw: 2.5, dash: '8 6', ...o },
    thl: { kind: 'text', text: 'line: ' + pct(p, 0), x: MX(p), y: tY.to + 22, size: 20, weight: 660, tc: 'blue', ...o, origin: 'chosen', why: `Chosen by us: messages above ${pct(p, 0)} spam go to the spam folder.` },
    in: { kind: 'text', text: '← inbox', x: MX(p) - 14, y: tY.to + 50, size: 20, weight: 560, tc: 'muted', anchor: 'end', ...o },
    sf: { kind: 'text', text: 'spam folder →', x: MX(p) + 14, y: tY.to + 50, size: 20, weight: 560, tc: 'muted', anchor: 'start', ...o }
  })
  const bar = (y, o = {}) => ({ kind: 'line', x: MB.x0, y, dx: MB.x1 - MB.x0, dy: 0, color: 'line', sw: 3, ...o })
  const dot = (p, y, o = {}) => ({ kind: 'shape', shape: 'circle', r: 9, x: MX(p), y, fill: 'blue', ...o })
  const scaleWhy = { origin: 'chosen', why: 'The scale shows how likely the model thinks spam is, from 0% to 100%. The model can be wrong.' }
  const frLine = (c, y) => fText(`${LABEL[c]}: ${factors(FR.toks, c)} ≈ ${sig(score(FR.toks, c))}`, y, { x: 130, size: 20, weight: 600, tc: c ? 'ink' : 'blue', ...sScore(FR.toks, c) })

  Guide.lesson({
    id: 'spam-decide', chain: 'spam', title: 'When should we hide a message?', term: 'Decision threshold', gives: 'line at 80%',
    notes: ['The cut-off that turns a chance into a decision is the <b>decision threshold</b>. Hiding a good message is a <b>false positive</b>; letting spam through is a <b>false negative</b>. Raising the threshold usually means fewer false positives and more false negatives.',
      'Word-counting filters like this one were widely used against email spam. Modern filters combine many more signals, such as the sender and links, but the threshold trade-off stays.'],
    film(s) {
      return K.film()
        .add(K.endOf('spam-score'))
        .add({ barA: bar(ROW.a.bar, { o: 0 }), barB: bar(ROW.b.bar, { o: 0 }),
          s0: { kind: 'text', text: '0%', x: MB.x0, y: ROW.b.bar + 26, size: 18, weight: 540, tc: 'muted', o: 0, ...scaleWhy },
          s1: { kind: 'text', text: '100%', x: MB.x1, y: ROW.b.bar + 26, size: 18, weight: 540, tc: 'muted', o: 0, ...scaleWhy },
          dA: dot(bcn, ROW.a.bar, { o: 0 }), dB: dot(fr, ROW.b.bar, { o: 0 }),
          pA: { kind: 'text', text: P1(bcn), x: MX(bcn) + 18, y: ROW.a.bar - 24, size: 22, weight: 680, anchor: 'start', o: 0, origin: 'computed', why: 'Computed in the last film: the spam side’s share.' },
          pB: { kind: 'text', text: P1(fr), x: MX(fr) - 18, y: ROW.b.bar - 24, size: 22, weight: 680, anchor: 'end', o: 0, origin: 'computed', why: `Computed: ${shareText(FR.toks)}.` },
          f0: frLine(0, 140), f1: frLine(1, 176),
          fr: fText(`${shareText(FR.toks)} = ${P1(fr)} spam`, 214, { x: 130, size: 20, weight: 680, tc: 'blue', origin: 'computed', why: 'Computed: the spam score over both scores added.' }) })
        .add(thr(.5, { o: 0 }))
        .add(Object.fromEntries(FT.map((id, j) => [id, ticket(FR.raw[j], FR.raw.length, { j, ...frAt(j, 'top0'), o: 0 })])))
        .beat('Put the model’s 83.1% estimate on a scale from 0% to 100%. Is that enough to hide the message?',
          all(each([...VL, ...CELLS, 'Tl', 'Tline', 'T0', 'T1', 'hS', 'hN', 'pl', 'p0', 'p1', 'fSl', 'fS', 'rS', 'fHl', 'fH', 'rH', 'nx', 'nr'], { o: 0, $at: [0, .5] }),
            Object.fromEntries(NT.map((id, j) => [id, { ...nAt(j), $at: [.2, .8] }])),
            each(['barA', 's0', 's1'], { o: 1, $at: [.4, 1] }), { dA: { o: 1, $at: [.6, 1] }, pA: { o: 1, $at: [.6, 1] } }), { dur: 5.6, move: 1.8 })
        .beat('We need a line: above it, the spam folder. Start at 50%. Above that, our model thinks spam is the likelier label.',
          each(['th', 'thl', 'in', 'sf'], { o: 1 }), { dur: 5 })
        .beat('A friend writes: “Big win! Lunch now?”', each(FT, { o: 1 }), { dur: 3.6 })
        .ask('Where will the filter put it?', 'friend', [['inbox', 'Inbox'], ['spam', 'Spam folder']])
        .beat(ok(s, 'friend', 'spam') + `Same table, same recipe, exact fractions: ${P1(fr)} spam.`,
          all(Object.fromEntries(FT.map((id, j) => [id, { ...frAt(j, 'top'), text: FR.toks[j] }])), each(['f0', 'f1', 'fr'], { o: 1, $at: [.3, 1] })), { dur: 5.4 })
        .beat('That’s over the 50% line, so a friend’s message lands in the spam folder.',
          all(Object.fromEntries(FT.map((id, j) => [id, frAt(j, 'row')])), { barB: { o: 1 }, dB: { o: 1, $at: [.5, 1] }, pB: { o: 1, $at: [.5, 1] } }), { dur: 4.8, move: 1.4 })
        .say('“big” and “win” only ever came up in spam. The filter counts words. It has no idea what the friend meant.', { dur: 5.4 })
        .ask('Where should the line go so the friend gets through, but “Big cash now!” is still caught?', 'line',
          [[60, '60%'], [80, '80%'], [90, '90%']])
        .beat(ok(s, 'line', 80) + `80% sits between ${P1(fr)} and ${P1(bcn)}. The friend reaches the inbox; the other stays in spam.`,
          thr(.8), { dur: 5.6, move: 1.4 })
        .say('The price: spam scoring over 50% and up to 80% now reaches the inbox too. Raising the line hides fewer good messages, misses more spam.', { dur: 6 })
        .say('Where to put it depends on which mistake costs more. A missed spam is annoying; a lost message can matter more.', { dur: 5.4 })
        .done()
    }
  })

  Guide.chain({
    id: 'spam', track: 'classic', short: 'Spam filter', title: 'Is this message spam?',
    blurb: 'Count the words in marked messages, turn counts into chances, and weigh up a new message.',
    steps: ['spam-words', 'spam-count', 'spam-chance', 'spam-prior', 'spam-score', 'spam-decide']
  })
})()
