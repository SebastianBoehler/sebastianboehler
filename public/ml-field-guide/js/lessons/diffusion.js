// Three equally likely pictures. Each entry is an amount of ink.
(function () {
  const K = Kit, { all, each, range, num, pct, softmax } = K
  const names = ['cross', 'ring', 'bar']
  const pictures = [
    '00100 00100 11111 00100 00100',
    '01110 10001 10001 10001 01110',
    '00000 00000 00000 00000 11111'
  ].map(rows => [...rows.replaceAll(' ', '')].map(Number))
  const centre = 12, upper = 1
  const signal = [1, .96, .8, .6, .28, 0], last = signal.length - 1
  const alphaBar = signal.map(a => a * a)
  const noise = alphaBar.map(v => Math.sqrt(1 - v))
  const mix = (p, z, t) => p.map((v, i) => signal[t] * v + noise[t] * z[i])

  // Listed seeds for the two standard Gaussian grids. Box–Muller, one draw per pixel.
  function draw(seed) {
    const uniform = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
    return range(25, () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()))
  }
  const training = draw(18), start = draw(9)
  const fixed = { origin: 'chosen', why: 'Drawn at random once; fixed so the film always plays the same.' }

  // Exact conditional means under isotropic Gaussian noise and a uniform prior.
  function estimate(data, x, a, b) {
    const weights = softmax(data.map(p => -p.reduce((d, v, i) => d + (x[i] - a * v) ** 2, 0) / (2 * b * b)))
    const clean = x.map((_, i) => weights.reduce((sum, w, j) => sum + w * data[j][i], 0))
    return { weights, clean, predictedNoise: x.map((v, i) => (v - a * clean[i]) / b) }
  }
  function sample(data) {
    const path = [start], guesses = []
    for (let t = last; t > 0; t--) {
      const { clean, predictedNoise } = estimate(data, path.at(-1), signal[t], noise[t])
      guesses.push(clean)
      path.push(mix(clean, predictedNoise, t - 1))
    }
    return { path, guesses }
  }
  const { path, guesses } = sample(pictures)
  const ok = (s, key, right) => s[key] === undefined ? '' : s[key] === right ? 'Right. ' : 'Not quite. '
  const chosen = why => ({ origin: 'chosen', why })
  const computed = why => ({ origin: 'computed', why })
  const label = (text, x, y, size = 25, extra = {}) => ({ kind: 'text', text, x, y, size, o: 1, ...extra })
  const blue = { tc: 'blue', weight: 670 }
  const hide = (...ids) => each(ids, { o: 0, $at: [0, .45] })
  const pixels = id => range(25, i => id + i)
  const spot = (i, x, y, d) => ({ x: x + (i % 5 - 2) * d, y: y + (Math.floor(i / 5) - 2) * d })
  const place = (id, x, y, d) => each(pixels(id), i => ({ ...spot(i, x, y, d), w: d - 2, h: d - 2 }))
  const shade = v => {
    const ink = Math.max(0, Math.min(1, v))
    return '#' + [19, 43, 81].map(c => Math.round(235 + (c - 235) * ink).toString(16)).join('')
  }
  const paint = (id, p) => each(pixels(id), i => ({ fill: shade(p[i]) }))
  const grid = (id, p, x, y, d) => all(each(pixels(id), { kind: 'shape', rx: 1, o: 1, $at: [.4, 1] }),
    place(id, x, y, d), paint(id, p))
  const step = t => label('step ' + t, 740, 100, 26, { ...blue, ...chosen('We use five steps for visibility. A longer schedule works too.') })
  const factors = t => ({
    a: label(num(signal[t]) + ' × picture', 220, 419, 26, chosen('We picked a decreasing series of picture amounts. Other schedules are possible.')),
    b: label(num(noise[t]) + ' × noise', 480, 419, 26, computed('Square the picture amount, subtract it from one, then take the square root.')),
    level: step(t)
  })
  const change = t => all(paint('mix', mix(pictures[0], training, t)), factors(t))
  const glide = { dur: 4.5, move: 1.65 }

  Guide.lesson({
    id: 'dif-mix', chain: 'diffusion', title: 'How do we hide a picture?', term: 'Forward diffusion', gives: 'noisy picture',
    handoff: 'We kept the noise, so we can check a guess.',
    notes: ['Each pixel is an amount of ink. We show values below zero as pale and above one as dark, but keep the full numbers. We model the noise with independent standard Gaussian draws, one per pixel. The film fixes the draws for replay.',
      'We reuse one noise grid to compare levels, as in the deterministic DDIM forward process. A DDPM forward chain adds fresh noise each step. Both give the same distribution at each level. With picture amount a, ᾱ = a² and the mix is √ᾱ × picture + √(1 − ᾱ) × noise. We choose an exactly pure noise endpoint. Many real schedules stop just short of it. Real models usually rescale pixels to run from −1 to 1 first. Squares that add to one keep the overall spread steady: a <b>variance-preserving</b> schedule.'],
    film(s) {
      return K.film().add(grid('clean', pictures[0], 480, 265, 68))
        .say('How could we teach a machine to clear up a picture? First we need a way to mess one up.', { dur: 4.6 })
        .beat('Keep the cross. Beside it, draw a random number for each square. This jumble is noise.',
          all(place('clean', 220, 265, 40), grid('z', training, 480, 265, 40), {
            plus: label('+', 350, 265, 33), source: label('picture', 220, 100, 25, { origin: 'given', why: 'The cross is one of our three training pictures.' }), random: label('noise', 480, 100, 25, fixed)
          }), glide)
        .beat('Mix matching squares. Start with the whole picture and no noise.',
          all(grid('mix', pictures[0], 740, 265, 40), factors(0), { equals: label('=', 610, 265, 33) }), glide)
        .beat('Turn the picture down a little and the noise up. Watch the top left corner.', change(1), glide)
        .beat('Square each amount. We chose them so the squares add up to one, which keeps the overall spread of values steady.', change(2), glide)
        .beat('Now the noise has a larger multiplier than the picture.', change(3), glide)
        .beat('Only a faint trace of the cross is left in the numbers.', change(4), glide)
        .ask('If the picture amount falls to zero, what stays?', 'left', [['trace', 'A faint cross'], ['noise', 'Only noise']])
        .beat(ok(s, 'left', 'noise') + 'The last grid now matches the noise exactly. Any picture would give this result with this noise.', change(last), glide)
        .done()
    }
  })

  Guide.lesson({
    id: 'dif-guess', chain: 'diffusion', title: 'What can we teach it to guess?', term: 'Noise prediction', gives: 'noise guess',
    handoff: 'A noise guess lets us take a step toward a cleaner picture.',
    notes: ['We show one pixel of one training example and choose a trial guess. The target is the original noise draw before scaling. We round for display only.',
      'A neural network takes the noisy grid and step number. Training adjusts its weights to reduce the mean squared error over pixels, pictures, steps and fresh noise draws. We show the penalty without training a network here. Some models predict the clean picture or a blend (v) instead. Given the mix, each converts to the others.'],
    film(s) {
      const t = 2, trial = .5, target = training[centre], input = mix(pictures[0], training, t)
      const frame = i => ({ kind: 'shape', ...spot(centre, i, 265, 40), w: 44, h: 44, fill: 'none', stroke: 'blue', sw: 5, o: 1 })
      return K.film().add(K.endOf('dif-mix'))
        .beat('Go back to a step where some of the cross still shows. We know exactly what we mixed in.', change(t), glide)
        .beat('Give the machine just the mix and the step number. Hide both ingredients.',
          all(hide(...pixels('clean'), ...pixels('z'), 'plus', 'equals', 'source', 'random', 'a', 'b'),
            place('mix', 220, 265, 40), { level: { x: 220 } }), glide)
        .beat('Look at the centre square. How much noise did we draw for it before multiplying?', {
          focus: frame(220), input: label('mix ≈ ' + num(input[centre], 3), 220, 419, 26, computed('The centre has one unit of ink times the picture amount, plus the scaled noise.'))
        }, glide)
        .beat('The machine can use the whole grid to guess. Let’s try a made-up answer for the centre.', {
          tryName: label('guess', 480, 100), trial: label(num(trial), 480, 265, 44, { ...blue, ...chosen('A trial guess for this pixel. We could try any number.') })
        }, glide)
        .beat('Now uncover the noise we saved. We can check the guess without asking anyone to label the picture.',
          all(grid('z', training, 740, 265, 40), { random: { o: 1, x: 740 }, check: frame(740),
            truth: label('draw ≈ ' + num(target, 4), 740, 419, 26, fixed) }), glide)
        .ask('How do we stop opposite misses from cancelling out?', 'cost', [['sum', 'Add misses'], ['square', 'Square misses']])
        .beat(ok(s, 'cost', 'square') + 'Square the difference, so misses in either direction count. This is the cost for one square.', {
          cost: label('cost ≈ (' + num(trial) + ' − ' + num(target, 4) + ')² ≈ ' + num((trial - target) ** 2, 3), 480, 491, 27,
            { ...blue, ...computed('Square the gap between the trial guess and the unrounded draw.') })
        }, glide)
        .say('Training repeats this across pictures and noise levels, changing the network to lower the average cost.', { dur: 5.2 })
        .done()
    }
  })

  const levelAt = i => ({ ...step(last - i), x: 300, y: 81 })
  const advance = i => all(paint('mix', path[i]), { level: levelAt(i) })
  const refine = i => all(advance(i), paint('guess', guesses[i]), each(pixels('guess'), { $at: [.5, 1] }))
  Guide.lesson({
    id: 'dif-sample', chain: 'diffusion', title: 'Can we start with just noise?', term: 'Deterministic DDIM sampling', gives: 'a picture',
    handoff: 'Compare the first clean guess with the finished picture.',
    notes: ['Our entire dataset is a cross, a ring and a bar, equally likely. We calculate the best average guesses directly. A neural network would learn to approximate them. With the exact best guess, sampling can only return training pictures. A trained network only approximates it, and that lets it produce new ones. Five steps illustrate sampling but need not reproduce the exact data distribution.',
      'With mix = a × picture + b × noise, the clean guess is (mix − b × noise guess) ÷ a. At pure noise a is zero, so we use the average picture directly. Deterministic DDIM remixes both guesses at the next level. Standard DDPM sampling swaps part of the noise guess for fresh random noise at each intermediate step.'],
    film(s) {
      return K.film().add(K.endOf('dif-guess'))
        .beat('This time we want to make a picture. Start with fresh noise. There’s no original hidden in it.',
          all(hide('focus', 'input', 'tryName', 'trial', 'check', 'truth', 'cost', 'random', ...pixels('z')),
            place('mix', 300, 267, 55), paint('mix', start), { level: levelAt(0), seed: label('fresh noise', 300, 454, 24, fixed) }), glide)
        .beat('We have just a cross, a ring and a bar. We can calculate the best guess for squared error.',
          all(grid('guess', guesses[0], 660, 267, 55), { name: label('clean guess', 660, 81, 26) }), glide)
        .say('There’s no clue yet. The guess blends all three. At this step the noise is the entire grid on the left.', { dur: 5.2 })
        .beat('Mix a little of the clean guess into the noise. That gives the next grid on the left.',
          all(advance(1), hide('seed'), { amounts: label('new mix = ' + num(signal[last - 1]) + ' × clean guess + ' + num(noise[last - 1]) + ' × noise guess', 480, 466, 24,
            computed('Remix the two guesses using the next step’s picture and noise amounts.')) }), glide)
        .ask('Now that the grid has changed, which guess should we use?', 'again', [['old', 'Keep it'], ['new', 'Guess again']])
        .beat(ok(s, 'again', 'new') + 'Guess the noise again. Subtract its share and undo the picture scaling to get a new clean guess.',
          all(hide('amounts'), paint('guess', guesses[1])), glide)
        .beat('Remix with less noise. Each time the left grid changes, the clean guess on the right follows.',
          refine(2), glide)
        .beat('The guess on the right is losing the bar along the bottom.', refine(3), glide)
        .beat('The top of the ring fills in as we turn the noise down.', refine(4), glide)
        .beat('At the last step we keep just the clean guess. This draw gave us a ring.',
          all(advance(last), hide('name', ...pixels('guess')), place('mix', 480, 267, 62), { level: { x: 480, y: 60 } }), glide)
        .done()
    }
  })

  const gallery = ['pic0-', 'many', 'pic2-'], scores = ['w0', 'w1', 'w2']
  const column = i => 220 + 260 * i
  Guide.lesson({
    id: 'dif-jump', chain: 'diffusion', title: 'Why not do it all at once?', term: 'Conditional mean', gives: 'average',
    handoff: 'As the grid changes, each picture gets a different share of the average.',
    notes: ['For squared error, the best clean guess is the average of the possible originals weighted by their chances. At pure noise those chances equal the starting chances.',
      'This explains a single clean prediction under that loss. It does not rule out models trained specifically to generate in one step.'],
    film(s) {
      return K.film().add(K.endOf('dif-sample'))
        .beat('Keep the ring we made. Could we get it in one jump from the same starting noise?',
          all(place('mix', 700, 265, 45), grid('jump', start, 260, 265, 45), hide('level'), {
            initial: label('starting noise', 260, 94, 26, fixed), long: label('small steps', 700, 94, 26)
          }), glide)
        .beat('Here are all the originals we could have used in training. Each gets the same chance.',
          all(hide('initial', 'long', ...pixels('jump')), place('mix', 480, 265, 36),
            ...[0, 2].map(i => grid(gallery[i], pictures[i], column(i), 265, 36)),
            each(names, i => label(names[i], column(i), 117))), glide)
        .ask('Which original does pure noise favour?', 'favour', [['ring', 'The ring'], ['none', 'None of them']])
        .beat(ok(s, 'favour', 'none') + 'They’re still tied. With no clues, which clean guess costs least on average?',
          each(scores, i => label(pct(1 / pictures.length), column(i), 411, 33, { ...blue, ...computed('All three start equally likely, and pure noise gives no information.') })), glide)
        .beat('Take the centre. Only the cross has ink there. The best guess under squared error is one third ink.',
          each(['mark0', 'mark1', 'mark2'], i => ({ kind: 'shape', x: column(i), y: 265, w: 40, h: 40, fill: 'none', stroke: 'blue', sw: 5, o: 1 })), glide)
        .beat('Average every square the same way. All three outlines end up in the same picture.',
          all(hide('mark0', 'mark1', 'mark2', ...names, ...scores), ...[0, 2].map(i => all(place(gallery[i], 480, 265, 36),
            each(pixels(gallery[i]), { o: 0, $at: [.6, 1] }))), paint('mix', guesses[0]), { short: label('one jump', 480, 94, 26) }),
          { dur: 5, move: 2 })
        .beat('Small steps kept some of the random pattern. That let later guesses favour one shape.',
          all(place('mix', 260, 265, 45), grid('many', path[last], 700, 265, 45), { short: { x: 260 }, long: { o: 1 } }), glide)
        .say('How does a noisy grid give one shape more of a say?', { dur: 3.8 })
        .done()
    }
  })

  // Divide by the signal amount to plot clean + sigma × noise. In this view
  // halving sigma in DDIM moves exactly halfway to the conditional mean.
  const pairs = pictures.map(p => [p[centre], p[upper]])
  const probes = [[.92, .62], [.42, .89], [.35, .35]]
  const pos = ([x, y]) => ({ x: 527 + 280 * x, y: 404 - 280 * y })
  const dot = (p, fill, r) => ({ kind: 'shape', shape: 'circle', ...pos(p), r, fill, o: 1 })
  const dots = ['d0', 'd1', 'd2'], arrows = ['a0', 'a1', 'a2']
  const point = p => '(' + p.map(v => num(v)).join(', ') + ')'
  const rows = i => 123 + 145 * i
  const arrow = (p, q) => ({ kind: 'arrow', ...pos(p), dx: pos(q).x - pos(p).x, dy: pos(q).y - pos(p).y,
    color: 'blue', k: 1, sw: 3, o: 1 })
  const sizes = [.5, .25, .125]
  const at = (p, i) => estimate(pairs, p, 1, sizes[i])
  const first = at(probes[0], 0)
  const shares = each(scores, j => label(pct(first.weights[j]), 399, rows(j), 25,
    { ...blue, ...computed('We apply softmax to the negative squared distances scaled by the noise level. Percentages are rounded.') }))
  const levelName = i => label('noise size  ' + num(sizes[i], 3, true), 668, 49, 23,
    chosen('We halve the noise size to make each move easy to see. Other step sizes work too.'))
  const targets = ['crossDot', 'ringDot', 'barDot'], captions = ['crossName', 'ringName', 'barName']
  const markers = gallery.flatMap(id => [id + centre, id + upper])
  const mapLabels = ['xAxis', 'yAxis', 'xName', 'yName', ...targets, ...names, ...captions]
  const nextArrows = ['next0', 'next1', 'next2']
  const prepare = (ids, ps, i) => each(ids, j => ({ ...arrow(ps[j], at(ps[j], i).clean), k: 0 }))
  const moveDots = (ps, ids) => all(each(dots, j => pos(ps[j])), each(ids, { o: 0, $at: [.65, 1] }))

  Guide.lesson({
    id: 'dif-map', chain: 'diffusion', title: 'Which way should a noisy dot move?', term: 'Optimal denoiser', gives: 'arrows',
    handoff: 'Now give the same dot a word as well.',
    notes: ['We keep only two pixels and choose three noisy test points. For a positive picture amount a, divide the mix by a. Now the noise size σ is the noise amount divided by a. We switch to a schedule that halves σ. This moves the point halfway to the clean guess because it keeps half the estimated noise.',
      'With equal starting chances and independent Gaussian noise, the exact weights are softmax(−squared distance ÷ (2σ²)). Their weighted average is the best clean guess under squared error. Each arrow points to its own guess. A real network learns to approximate the denoiser.'],
    film(s) {
      const halfway = (ps, i) => ps.map(p => at(p, i).clean.map((v, j) => (v + p[j]) / 2))
      const middle = halfway(probes, 0), near = halfway(middle, 1)
      return K.film().add(K.endOf('dif-jump'))
        .beat('Keep just two squares from each original. Read the centre first, then the marked square near the top.',
          all(hide('short', 'long', ...pixels('mix')), ...gallery.map((id, i) => grid(id, pictures[i], column(i), 251, 39)),
            each(markers, { stroke: 'blue', sw: 4 })), glide)
        .beat('Write down their ink amounts. A dark square gives one, a pale square gives zero.',
          each(names, i => label(point(pairs[i]), column(i), 407, 29, { origin: 'given', why: 'These are the two marked pixels of the ' + names[i] + '.' })), glide)
        .beat('Now each picture is a dot. The centre square sets how far right. The other sets how far up.',
          all(...gallery.map((id, i) => place(id, 171, rows(i), 20)), each(names, i => ({ x: 288, y: rows(i), size: 24 })),
            each(targets, i => ({ ...dot(pairs[i], 'paper', 14), stroke: 'ink', sw: 3, $at: [.65, 1] })),
            each(captions, i => label(names[i], [807, 482, 527][i], [442, 124, 442][i], 20, { $at: [.65, 1] })), {
              xAxis: { kind: 'line', ...pos([0, 0]), dx: 310, o: 1, layer: 'back' },
              yAxis: { kind: 'line', ...pos([0, 0]), dy: -310, o: 1, layer: 'back' },
              xName: label('centre ink →', 668, 442, 20), yName: label('↑ upper ink', 594, 92, 20)
            }), { dur: 5.2, move: 2 })
        .beat('Undo the picture scaling so that only noise shifts the dot. Try this noisy pair in blue.', {
          d0: dot(probes[0], 'blue', 8), sigma: levelName(0), pair: label(point(probes[0]), 668, 491, 24,
            { ...blue, ...chosen('A test point we picked. Other noisy pairs give different arrows.') })
        }, glide)
        .ask('Which clean dot is nearest to the blue one?', 'near', names.map(n => [n, 'The ' + n]))
        .beat(ok(s, 'near', 'cross') + 'The cross is closest. Give closer dots higher scores. Softmax turns these scores into chances.',
          all(shares, prepare(arrows, probes, 0)), glide)
        .beat('Average the clean dots using those chances. The arrow points to that guess, between the originals.',
          { a0: { k: 1 } }, glide)
        .beat('Two more noisy pairs get their own arrows. Each has a different mix of chances.',
          all(hide('pair', ...scores), each(dots, i => dot(probes[i], 'blue', 8)), each(arrows, { k: 1 })), glide)
        .beat('Halve the noise size. Each dot slides halfway along its arrow.', all(moveDots(middle, arrows), prepare(nextArrows, middle, 1), { sigma: levelName(1) }), glide)
        .beat('Work out the arrows again. With less noise, the closest picture now has much more pull.',
          each(nextArrows, { k: 1 }), glide)
        .beat('Halve the noise size again. Watch the dots separate.', all(moveDots(near, nextArrows), { sigma: levelName(2) }), glide)
        .beat('At the last step, go all the way to each new guess. Here each lands almost exactly on an original.',
          all(each(dots, j => pos(at(near[j], 2).clean)), hide('sigma')), glide)
        .say('With the exact best guess, every run ends on a training picture. Real networks only approximate it, so they make new ones.', { dur: 5.6 })
        .done()
    }
  })

  Guide.lesson({
    id: 'dif-prompt', chain: 'diffusion', title: 'What changes if we ask for a ring?', term: 'Text conditioning', gives: 'a prompt',
    handoff: 'The same noise can lead to different pictures.',
    notes: ['We give each picture a unique label, so the matching example is the only possible original. Real text prompts can fit many pictures. A network learns from images paired with text and uses a numerical representation of the prompt.',
      'Many image models denoise an autoencoder’s compressed code and decode it into pixels. This is <b>latent diffusion</b>. Most text-to-image models also use <b>classifier-free guidance</b>: they push the prediction past the prompted one, away from the unprompted one. We show conditioning alone.'],
    film(s) {
      const runs = pictures.slice(0, 2).map(p => sample([p]).path)
      const both = i => all(paint('left', runs[0][i]), paint('right', runs[1][i]))
      const prompt = i => all({ a0: arrow(probes[0], pairs[i]), word: label('“' + names[i] + '”', 668, 491, 32, blue) },
        ...gallery.map((id, j) => each([...pixels(id), names[j], captions[j], targets[j]], { o: j === i ? 1 : .22 })))
      return K.film().add(K.endOf('dif-map'))
        .beat('Go back to the first blue dot. Without a word, all three originals have a say.',
          all(hide('d1', 'd2'), shares, { d0: pos(probes[0]), sigma: levelName(0), a0: { ...arrow(probes[0], first.clean), $at: [.75, 1] } }), glide)
        .beat('Suppose each picture has a name. Ask for “cross”. Only one picture in our tiny set fits.',
          all(hide(...scores), prompt(0)), glide)
        .ask('Keep the dot. Ask for “ring” instead. What changes?', 'turn', [['dot', 'The starting dot'], ['arrow', 'The arrow']])
        .beat(ok(s, 'turn', 'arrow') + 'The arrow turns. The starting dot stays put.', prompt(1), glide)
        .beat('Now use all the squares again. Start two runs with identical noise and give them different words.',
          all(hide(...mapLabels, ...gallery.flatMap(pixels), 'd0', 'a0', 'word', 'sigma'),
            grid('left', start, 296, 274, 55), grid('right', start, 664, 274, 55), {
              wordL: label('“cross”', 296, 81, 32, blue), wordR: label('“ring”', 664, 81, 32, blue),
              same: label('same starting noise', 480, 467, 23, fixed)
            }), glide)
        .beat('Even the first small step differs. Each word changes the clean guess we mix in.', all(hide('same'), both(1)), glide)
        .beat('Watch the middle column of the cross emerge on the left.', both(2), glide)
        .beat('The right grid favours ink around the edge.', both(3), glide)
        .beat('Same starting noise, same steps. Only the word changed.', both(4), glide)
        .beat('Our labels each fit just one picture. In a real model, the same words can fit many different pictures.', both(last), glide)
        .done()
    }
  })

  Guide.chain({
    id: 'diffusion', track: 'gen', short: 'Diffusion', title: 'How does noise become a picture?',
    blurb: 'Dissolve a cross into noise, build a ring from scratch and see how a word steers each step.',
    steps: ['dif-mix', 'dif-guess', 'dif-sample', 'dif-jump', 'dif-map', 'dif-prompt']
  })
})()
