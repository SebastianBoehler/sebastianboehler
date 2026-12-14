// kit.js — small helpers shared by every lesson: a film builder, layouts, maths.
(function () {
  // ---------- film builder ----------
  // const f = Kit.film(); f.add({...objs}); f.beat('caption', {id:{...}}, {dur}); f.ask(...); return f.done()
  function film() {
    const objs = {}, beats = []
    const api = {
      add(map) { Object.assign(objs, map); return api },
      beat(cap, changes = {}, opts = {}) { beats.push({ cap, do: changes, ...opts }); return api },
      // Hold the current picture with a new caption.
      say(cap, opts = {}) { beats.push({ cap, do: {}, move: .2, ...opts }); return api },
      // A prediction. The player stops; the learner's answer lands in state[key].
      ask(q, key, choices, changes = {}, opts = {}) {
        beats.push({ cap: opts.cap ?? '', do: changes, dur: opts.dur ?? 1.6, ask: { q, key, choices } })
        return api
      },
      done() { return { objs, beats } }
    }
    return api
  }

  // Merge several change maps into one beat's `do`.
  const all = (...maps) => {
    const out = {}
    for (const m of maps) for (const id in m) out[id] = { ...(out[id] || {}), ...m[id] }
    return out
  }
  // Apply the same change to many ids.
  const each = (ids, change) => Object.fromEntries(ids.map((id, i) => [id, typeof change === 'function' ? change(i, id) : change]))
  const range = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i))

  // ---------- layouts ----------
  // A row of tickets centred on cx. widths in stage units; returns centre x of each.
  function rowX(widths, cx, gap) {
    const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1)
    let x = cx - total / 2
    return widths.map(w => { const c = x + w / 2; x += w + gap; return c })
  }

  // A table of cells. Returns {objs, cell(r,c), rowLabel(r), colLabel(c), ids}
  function grid(prefix, { x, y, rows, cols, cw = 84, ch = 64, size = 28, labelSize = 26, values, fill = 'paper', rowTitle, colTitle }) {
    const objs = {}
    const cx = c => x + (c - (cols.length - 1) / 2) * cw
    const cy = r => y + (r - (rows.length - 1) / 2) * ch
    rows.forEach((label, r) => {
      objs[`${prefix}r${r}`] = { kind: 'text', text: label, x: cx(0) - cw / 2 - 18, y: cy(r), size: labelSize, weight: 680, anchor: 'end' }
      cols.forEach((_, c) => {
        objs[`${prefix}${r}${c}`] = { kind: 'cell', x: cx(c), y: cy(r), w: cw, h: ch, text: values ? values[r][c] : '', size, fill, layer: 'back' }
      })
    })
    cols.forEach((label, c) => {
      objs[`${prefix}c${c}`] = { kind: 'text', text: label, x: cx(c), y: cy(0) - ch / 2 - 24, size: labelSize, weight: 680 }
    })
    if (rowTitle) objs[`${prefix}rt`] = { kind: 'text', text: rowTitle, x: cx(0) - cw / 2 - 18, y: cy(0) - ch / 2 - 24, size: 17, weight: 500, tc: 'muted', anchor: 'end' }
    if (colTitle) objs[`${prefix}ct`] = { kind: 'text', text: colTitle, x: cx((cols.length - 1) / 2), y: cy(0) - ch / 2 - 56, size: 17, weight: 500, tc: 'muted' }
    const ids = {
      cell: (r, c) => `${prefix}${r}${c}`,
      row: r => cols.map((_, c) => `${prefix}${r}${c}`),
      col: c => rows.map((_, r) => `${prefix}${r}${c}`),
      cells: rows.flatMap((_, r) => cols.map((_, c) => `${prefix}${r}${c}`)),
      labels: [...rows.map((_, r) => `${prefix}r${r}`), ...cols.map((_, c) => `${prefix}c${c}`), ...(rowTitle ? [`${prefix}rt`] : []), ...(colTitle ? [`${prefix}ct`] : [])],
      cx, cy
    }
    ids.everything = [...ids.cells, ...ids.labels]
    return { objs, ...ids }
  }

  // ---------- maths ----------
  const exp = Math.exp
  const softmax = row => { const m = Math.max(...row), e = row.map(v => exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s) }
  const pct = (p, d = 1) => (100 * p).toFixed(d).replace(/\.0$/, '') + '%'
  // Whole numbers print whole; everything else keeps d decimals (1.10 stays 1.10).
  // strip = true drops trailing zeros (0.1000 → 0.1).
  const num = (v, d = 2, strip = false) => {
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v)).replace('-', '−')
    let s = v.toFixed(d)
    if (strip) s = s.replace(/\.?0+$/, '')
    return s.replace('-', '−')
  }

  // ---------- the banana world (chain A) ----------
  // Everything the language chain shows is computed here, so captions and
  // pictures can never disagree.
  const letters = [...'banana']
  const neighbours = letters.slice(1).map((r, i) => letters[i] + r)          // ba an na an na
  const pairCount = p => neighbours.filter(n => n === p).length
  const merged = ['b', 'an', 'an', 'a']                                        // after gluing "an"
  const vocab = ['b', 'an', 'a']                                               // first appearance
  const pairs = merged.slice(1).map((next, i) => [vocab.indexOf(merged[i]), vocab.indexOf(next)])
  const counts = vocab.map((_, r) => vocab.map((_, c) => pairs.filter(([a, b]) => a === r && b === c).length))
  // Full-batch gradient descent on mean log loss over the three pairs.
  function train(passes, rate = .9) {
    let S = vocab.map(() => vocab.map(() => 0))
    const history = [S.map(r => r.slice())]
    for (let t = 0; t < passes; t++) {
      const G = S.map(r => r.map(() => 0))
      for (const [r, c] of pairs) {
        const p = softmax(S[r])
        p.forEach((q, k) => { G[r][k] += (q - (k === c ? 1 : 0)) / pairs.length })
      }
      S = S.map((row, r) => row.map((v, k) => v - rate * G[r][k]))
      history.push(S.map(r => r.slice()))
    }
    return history
  }
  const banana = { letters, neighbours, pairCount, merged, vocab, pairs, counts, train }

  // Ticket geometry for the word line (shared by every banana film so the
  // last frame of one film is the first frame of the next).
  const LINE = { y: 200, size: 80, h: 108, w1: 76, w2: 132 }
  const letterX = rowX(letters.map(() => LINE.w1), 480, 24)
  const pieceW = merged.map(p => p.length === 1 ? LINE.w1 : LINE.w2)
  const pieceX = rowX(pieceW, 480, 28)
  // The word line, parked small at the top while later films work below it.
  const TOP = { y: 70, s: .62 }
  const topX = x => 480 + (x - 480) * TOP.s
  const TILT = [-3, 2, -2, 3, -2, 3]

  // The last frame of another lesson, as objects, so a film can open exactly
  // where the previous one ended.
  function endOf(id, state = {}) {
    const l = Guide.lessons[id]
    const f = Engine.timing(l.film({ ...(l.state || {}), ...state }))
    const S = Engine.stateAt(f, f.total).S
    // Hidden objects come along too, at o: 0, so a later film can bring one back
    // in place instead of recreating it from nothing.
    return Object.fromEntries(Object.entries(S).map(([k, p]) => {
      const q = { ...p }; delete q._fade
      if ((q.o ?? 1) <= .02 || (q.kind === 'arrow' && (q.k ?? 1) < .01)) q.o = 0
      return [k, q]
    }))
  }

  window.Kit = { endOf, film, all, each, range, rowX, grid, softmax, pct, num, banana, LINE, letterX, pieceW, pieceX, TOP, topX, TILT }
})()
