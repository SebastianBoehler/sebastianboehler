// One sentence, then one question. Keep the same three places for the next token.
(function () {
  const K = Kit
  const { all, each, range, pct, num, softmax } = K
  const ok = (s, key, right) => s[key] === undefined ? '' : (s[key] === right ? 'Right. ' : 'Not quite. ')
  // At the exact pause time the engine already reads the following caption.
  // Leave the question on its own until the player resumes.
  const done = film => {
    const beats = film.beats.flatMap(b => b.ask ? [b, { dur: .1, lead: 0, move: .1, do: {} }] : [b])
    return { ...film, beats }
  }
  const label = (text, x, y, size, extra = {}) => ({ kind: 'text', text, x, y, size, ...extra })
  const chosen = (text, why) => ({ text, origin: 'chosen', why })
  const computed = (text, why) => ({ text, origin: 'computed', why })
  const words = ['Paris', 'Lyon', 'What']
  const sentence = 'The capital of France is'
  const question = 'What is the capital of France?'
  const rate = 1.5
  const loss = scores => -Math.log(softmax(scores)[0])
  const slope = scores => softmax(scores)[0] - 1
  // Isolate one score, as in the slope film in the language model.
  const step = scores => [scores[0] - rate * slope(scores), ...scores.slice(1)]
  const start = [0, 0, 0], fact = step(start)
  const quiz = [0, 0, 1], reply = step(quiz)
  const chance = scores => pct(softmax(scores)[0])
  const row = i => 244 + i * 68
  const ids = prefix => range(3, i => prefix + i)
  const muted = { tc: 'muted' }
  const header = (text, x) => label(text, x, 184, 20, muted)
  const example = 'We made up these scores for this example. Another model could give different scores.'
  const learned = 'We changed this score by subtracting the step size times its slope.'
  const chart = {
    prompt: label(sentence, 480, 62, 38, { weight: 700 }),
    detail: label('Which piece comes next?', 480, 122, 28, { tc: 'blue' }),
    next: { ...header('next piece', 132), anchor: 'start' }, score: header('score', 340),
    source: header('illustrative model', 554), prob: header('chance', 780),
    work: label('guess   →   penalty   →   slope   →   step', 480, 473, 28, { tc: 'blue', weight: 640 }),
    ...each(ids('word'), i => label('', 132, row(i), 31, { anchor: 'start', weight: 660 })),
    ...each(ids('value'), i => label('', 340, row(i), 27)),
    ...each(ids('track'), i => ({ kind: 'shape', x: 554, y: row(i), w: 300, h: 20, fill: 'soft' })),
    ...each(ids('bar'), i => ({ kind: 'shape', y: row(i), h: 20 })),
    ...each(ids('pct'), i => label('', 780, row(i), 30, { weight: 680 }))
  }
  function predict(tokens, scores, focus, trained = [], temperature = 1) {
    const scaled = scores.map(v => v / temperature), p = softmax(scaled)
    const total = scaled.reduce((sum, v) => sum + Math.exp(v), 0)
    const ink = i => ({ tc: i === focus ? 'blue' : 'ink' })
    return all(
      each(ids('word'), i => ({ text: tokens[i], ...ink(i) })),
      each(ids('value'), i => trained.includes(i)
        ? { text: num(scores[i]), origin: 'learned', why: learned }
        : chosen(num(scores[i]), scores === start ? 'We chose a tie. Any three equal scores would work.' : example)),
      each(ids('bar'), i => ({ x: 404 + 150 * p[i], w: 300 * p[i], fill: i === focus ? 'blue' : 'muted' })),
      each(ids('pct'), i => ({ ...ink(i), ...computed(pct(p[i]),
        `Softmax gives e raised to ${num(scaled[i], 3)}, divided by the sum of all three amounts (about ${num(total)}).`) })))
  }
  const penalty = scores => computed('Paris penalty  ≈  ' + num(loss(scores)),
    'Take the negative natural log of the chance for Paris, using the unrounded chance.')
  const update = scores => computed(`Paris score   ${num(scores[0])} − ${num(rate, 1)} × (${num(slope(scores), 3)}) ≈ ${num(step(scores)[0])}`,
    'We chose a visible step, though smaller steps also lower this penalty. We round only for display.')

  Guide.lesson({
    id: 'fm-scale', chain: 'foundation', title: 'How does a model learn a capital city?', term: 'Pretraining', gives: 'Paris',
    handoff: 'Take the three scores and use them to write the next piece.',
    notes: ['Learning from the next pieces in a large collection of text is <b>pretraining</b>. A large language model can learn facts and patterns of language together. It can also learn mistakes.',
      'We treat whole words as tokens and adjust just the Paris score. Real networks change shared weights and can split words. We invent starting scores and calculate the bars over only the three pieces shown. We round for display. A full update would also lower Lyon and What, since their slopes are their chances.'],
    film(s) {
      return done(K.film().add(all(chart, predict(words, start)))
        .say('Cover the last word of a sentence. Our tiny model gives three possible endings equal chances.', { dur: 4.8 })
        .beat('Uncover the word. The text itself tells us what the model should have guessed.',
          all(predict(words, start, 0), { detail: { text: 'Paris' } }), { dur: 4.2 })
        .beat('As in “banana”, the less chance Paris got, the bigger the penalty.',
          { work: penalty(start) }, { dur: 4 })
        .beat('For the Paris score, the slope is its chance minus one. A negative slope means raising the score helps.',
          { work: computed(`Paris slope   ${num(softmax(start)[0])} − 1 ≈ ${num(slope(start))}`, 'Subtract one because Paris was the next word.') }, { dur: 5.6 })
        .beat(`Turn just this one knob. We chose a step size of ${num(rate, 1)} so the change is easy to see.`,
          { work: update(start) }, { dur: 5.2 })
        .ask('What will happen to the penalty for this sentence?', 'loss', [['up', 'It rises'], ['down', 'It falls']])
        .beat(ok(s, 'loss', 'down') + `Paris now gets ${chance(fact)}. Its penalty drops from ${num(loss(start))} to ${num(loss(fact))}.`,
          all(predict(words, fact, 0, [0]), { work: penalty(fact) }), { dur: 4.6 })
        .beat('Now imagine doing this for every next piece in trillions of pieces of text, from books to web pages.',
          { work: { o: 0, $at: [0, .4] }, loop: { ...chart.work, o: 1, $at: [.45, 1] } }, { dur: 5 })
        .say('To guess well, it helps to learn both a pattern, “a city goes here”, and a fact, “Paris goes with France”.', { dur: 5.4 })
        .done())
    }
  })

  // With a key, the divisor is a knob: the learner can drag it and watch the bars follow.
  const tempKnob = key => ({ key, min: .2, max: 4, step: .1, px: 14, hint: 'Drag the divisor. Small divisors sharpen the bars; big ones flatten them.' })
  const temp = (t, key) => all(predict(words, fact, 0, [0], t), {
    divisor: { o: 1, ...chosen('Divide scores by ' + num(t, 1), 'We chose this divisor to compare a sharper or flatter draw with the original chances.'), knob: key ? tempKnob(key) : false },
    work: { o: 1, ...computed('Scores into softmax     ' + fact.map(v => num(v / t, 1)).join(',  '),
      'Divide each original score by the same number before applying softmax.') }
  })
  const punctuation = ['full stop', 'comma', 'and'], afterCity = [3, 1, 0]
  // Fix two example draws so scrubbing always replays the same sentence.
  const draws = [.4, .7]
  const parts = ids('part'), stripX = p => 150 + 660 * p
  const strip = scores => {
    const p = softmax(scores)
    let left = 0
    return each(parts, i => {
      const x = stripX(left + p[i] / 2)
      left += p[i]
      return { x, w: 660 * p[i] - 4, rx: 0, o: 1 } // gap keeps the two grey parts apart
    })
  }
  const draw = i => ({
    next: { text: 'last draw' },
    pick: { x: stripX(draws[i]), o: 1, ...chosen('draw ' + pct(draws[i]),
      'We chose a draw inside the first row’s share. A random spot can land in any row.') },
    marker: { x: stripX(draws[i]), o: 1, k: 1 }
  })
  Guide.lesson({
    id: 'fm-generate', chain: 'foundation', title: 'How does one guess turn into a sentence?', term: 'Sampling and temperature', gives: 'Paris.',
    state: { T1: .5, T2: 2 },
    handoff: 'Try asking for the same fact as a question.',
    notes: ['<b>Sampling</b> means drawing one token according to its chance. Append it to the text and predict again. A less likely token can still win.',
      'We divide scores by a positive <b>temperature</b> before softmax. Lowering it favours the leader here. The weights stay fixed. We picked two example draws so you can replay them. Real models keep drawing until they draw a special end piece or reach a length limit.'],
    film(s) {
      return done(K.film().add(K.endOf('fm-scale'))
        .add(each(parts, i => ({ kind: 'shape', y: 496, h: 22, o: 0, fill: ['blue', 'muted', 'muted'][i] })))
        .add({ pick: label('', stripX(draws[0]), 434, 24, { tc: 'blue', o: 0 }),
          marker: { kind: 'arrow', x: stripX(draws[0]), y: 455, dx: 0, dy: 26, color: 'blue', o: 0, k: 0 },
          work: { ...chart.work, text: '', o: 0 }, divisor: { ...chart.detail, text: '', o: 0 } })
        .beat('This time the ending is missing. Always taking the top choice would give us the same ending every time.',
          { detail: { text: 'Which piece will we draw?' }, loop: { o: 0 } }, { dur: 5.2 })
        .beat('Instead, draw according to the chances. Can we make Paris win more often without training again?',
          all(temp(1), { detail: { o: 0, $at: [0, .35] }, divisor: { $at: [.4, 1] } }), { dur: 5 })
        .beat('Divide the scores by 0.5 before softmax. That doubles the gap between Paris and the others.',
          temp(s.T1, 'T1'), { dur: 5 })
        .ask('What if we divide the original scores by two?', 'heat', [['more', 'Paris wins more often'], ['less', 'Paris wins less often']])
        .beat(ok(s, 'heat', 'less') + 'The gap shrinks. Lyon and What both get more of a chance.',
          temp(s.T2, 'T2'), { dur: 4.2 })
        .beat('This divisor is called temperature. Set it back to one for our draw.', temp(1), { dur: 4.2 })
        .beat('Give each piece its share of a strip, in row order. Paris gets the first part, then Lyon, then “What”.',
          all(strip(fact), { work: { o: 0, $at: [0, .4] } }, each(parts, { $at: [.4, 1] })), { dur: 5.2 })
        .beat(`Give every spot the same chance. Our draw lands ${pct(draws[0])} of the way along, inside Paris. Add Paris.`,
          { ...draw(0), prompt: { text: sentence + ' Paris' },
            divisor: { o: 0, $at: [0, .35] }, detail: { text: 'We drew Paris', o: 1, $at: [.4, 1] } }, { dur: 5 })
        .beat('Now the model reads the longer text. A full stop is a likely next piece.',
          all(predict(punctuation, afterCity, 0), strip(afterCity), { marker: { o: 0, k: 0 }, detail: { text: 'What follows Paris?' }, next: { text: 'next piece' }, pick: { o: 0 } }), { dur: 4.8 })
        .beat('Draw again. This spot falls in the first part too. Append the full stop and we have a sentence.',
          { ...draw(1), prompt: { text: sentence + ' Paris.' }, detail: { text: 'We drew a full stop' } }, { dur: 5 })
        .done())
    }
  })

  Guide.lesson({
    id: 'fm-continue', chain: 'foundation', title: 'Why might a question get another question?', term: 'Text completion', gives: 'What…',
    handoff: 'Keep the question and change the kind of text we train on.',
    notes: ['A pretrained model learns <b>text completion</b>. It may have seen both quiz sheets and answered questions. Either pattern could fit.',
      'The text the model reads is its <b>context</b>. We chose example scores for each context and skipped ahead after “the”. Real models compute fresh scores at every step.'],
    film(s) {
      return done(K.film().add(K.endOf('fm-generate'))
        .say('The model finished a sentence about France. Let’s ask it for the same fact.', { dur: 4 })
        .beat('Keep the model exactly as it is. Change only the text it reads.',
          all(predict(words, quiz), each([...parts, 'marker'], { o: 0 }), { prompt: { text: question }, next: { text: 'next piece' }, pick: { o: 0 }, detail: { text: 'What comes next?' } }), { dur: 4.6 })
        .ask('If we take the most likely piece, how does the reply start?', 'first', words.map(w => [w, w]))
        .beat(ok(s, 'first', 'What') + '“What” wins. Imagine a geography quiz with a list of questions.',
          all(predict(words, quiz, 2), { detail: { text: 'What' }, next: { text: 'first piece' } }), { dur: 4.6 })
        .beat('After “What”, the next guess changes. Now “is” leads.',
          all(predict(['is', 'was', 'does'], [2, 1, 0], 0), { next: { text: 'next piece' } }), { dur: 4 })
        .beat('Add “is” and guess again. The start of another question is taking shape.',
          all(predict(['the', 'its', 'a'], [3, 0, 1], 0), { detail: { text: 'What is' } }), { dur: 4.6 })
        .beat('Keep going one piece at a time. We might get a perfectly good second quiz question.',
          { detail: { text: 'What is the capital of Italy?' }, next: { text: 'after “is”' }, trail: { ...label('the     →     capital     →     of     →     Italy     →     ?', 480, 473, 26, muted), o: 1 } }, { dur: 5 })
        .beat('Go back to the first choice. The model could answer, but continuing a quiz fits too.',
          all(predict(words, quiz, 2), { detail: { text: 'What …' }, next: { text: 'first piece' }, trail: { o: 0 } }), { dur: 4.8 })
        .say('How can we show it that we want an answer here?', { dur: 3.6 })
        .done())
    }
  })

  const demos = ['What is the capital of Italy?    →    Rome', 'What is the capital of Japan?    →    Tokyo']
  Guide.lesson({
    id: 'fm-tune', chain: 'foundation', title: 'How can we teach it to answer?', term: 'Supervised fine-tuning', gives: 'an answer',
    handoff: 'The model can give an answer. Which answer should it favour?',
    notes: ['<b>Supervised fine-tuning</b> starts with a trained model and gives it examples of the replies we want. Each piece of the example reply serves as a target.',
      'We update only the Paris score for the France example. The other questions illustrate the format. A real network shares weights across questions, so training on other replies can also help it answer new questions.'],
    film(s) {
      return done(K.film().add(K.endOf('fm-continue'))
        .add({ demo: label(demos[0], 480, 471, 26, { o: 0 }), work: label('', 480, 471, 27, { tc: 'blue', o: 0 }) })
        .beat('Give the model examples of what people want after a question. Here’s one about Italy.',
          { demo: { o: 1 } }, { dur: 4.8 })
        .beat('Here’s another. Each question leads straight to a city name.',
          { demo: { text: demos[1] } }, { dur: 4 })
        .beat('For France, we supply Paris as the reply. Follow just this example through training.',
          all(predict(words, quiz, 0), { demo: { o: 0 }, detail: { text: 'Example reply → Paris' } }), { dur: 4.8 })
        .beat(`Paris gets only ${chance(quiz)}. Use the same penalty we used for a missing word.`,
          { work: { o: 1, ...penalty(quiz) } }, { dur: 4.6 })
        .beat('Again, the slope is the chance of Paris minus one. Take the same size step.',
          { work: update(quiz) }, { dur: 4.8 })
        .ask('Will the new Paris score beat the score for “What”?', 'lead', [[true, 'Yes'], [false, 'No']])
        .beat(ok(s, 'lead', true) + `Paris takes the lead. Its chance rises from ${chance(quiz)} to ${chance(reply)}.`,
          all(predict(words, reply, 0, [0]), { work: penalty(reply) }), { dur: 4.8 })
        .beat('Ask again. This time the most likely first piece answers the question.',
          { detail: { text: 'Paris' }, work: { o: 0 } }, { dur: 4.4 })
        .say('The training rule stayed the same. We changed what we asked the model to copy.', { dur: 4.6 })
        .done())
    }
  })

  // Pairwise loss = −log softmax(Paris, Lyon)[0]. Its two slopes have opposite signs.
  const thirdRow = ['word2', 'value2', 'track2', 'bar2', 'pct2']
  const pair = reply.slice(0, 2)
  const nudge = -rate * slope(pair)
  const preferred = [reply[0] + nudge, reply[1] - nudge, reply[2]]
  Guide.lesson({
    id: 'fm-prefer', chain: 'foundation', title: 'What if a person picks the better reply?', term: 'Preference tuning', gives: 'a preference',
    handoff: 'Trace the assistant back to the model it started from.',
    notes: ['<b>Preference tuning</b> learns from comparisons. Here each reply is one token. We apply log loss to just the pair, then check the new chances across all three tokens.',
      'In <b>reinforcement learning from human feedback</b> (RLHF), comparisons can train a separate model to score whole replies. The assistant then learns to earn higher scores. Our toy update skips that extra model and moves just two scores. Methods such as DPO also skip that model. Real methods also keep the model close to where it started.'],
    film(s) {
      return done(K.film().add(K.endOf('fm-tune'))
        .add({ math: label('', 480, 473, 26, { tc: 'blue', o: 0 }) })
        .beat('Suppose we draw these two short answers. Both name a city. Only one names the capital.',
          { detail: { text: 'Paris     or     Lyon?' } }, { dur: 4.6 })
        .beat('A person chooses Paris. Now we have a comparison between two replies.',
          { detail: { text: 'Person’s choice → Paris' }, word1: { tc: 'muted' } }, { dur: 4.4 })
        .beat('Compare only these two scores with softmax. Leave “What” out of this calculation.',
          { ...each(thirdRow, { o: .32 }), math: { o: 1, ...computed(`Among the two cities, Paris gets ${chance(pair)}`,
            'Divide the chance of Paris by the combined chance of Paris and Lyon.') } }, { dur: 5.2 })
        .beat('Apply the same penalty to this pair. The slope for Lyon is the opposite of the slope for Paris.',
          { math: computed(`Paris slope   ${num(slope(pair))}  Lyon slope   +${num(-slope(pair))}`,
            'For Paris subtract one from its share of the pair. For Lyon use its share.') }, { dur: 5.2 })
        .ask('Which change would favour the person’s choice?', 'pick', [['paris', 'Raise Paris, lower Lyon'], ['lyon', 'Raise Lyon, lower Paris']])
        .beat(ok(s, 'pick', 'paris') + 'Use our usual step size. Raise the Paris score and lower the Lyon score by the same amount.',
          { math: computed(`Size of each change     ${num(rate, 1)} × ${num(-slope(pair), 3)} ≈ ${num(nudge)}`,
            'Multiply our step size by the size of either slope before rounding.') }, { dur: 5.2 })
        .beat(`Check all three chances again. Paris rises from ${chance(reply)} to ${chance(preferred)}.`,
          all(predict(words, preferred, 0, [0, 1]), each(thirdRow, { o: 1 }), { math: { o: 0 }, detail: { text: 'Paris' } }), { dur: 4.6 })
        .say('This step favoured Paris. If the person had chosen Lyon, we’d have reinforced a wrong answer.', { dur: 5.4 })
        .done())
    }
  })

  const tasks = ['Chat', 'Code', 'Translation', 'Search']
  const tabs = tasks.map((_, i) => 'task' + i)
  const task = (i, instruction, tokens, scores, lead) => all(
    each(tabs, j => ({ o: 1, tc: i === j ? 'blue' : 'muted', weight: i === j ? 720 : 500 })),
    { detail: { text: instruction } }, predict(tokens, scores, lead))
  Guide.lesson({
    id: 'fm-reuse', chain: 'foundation', title: 'Can the same model do other jobs?', term: 'Foundation models', gives: 'one base',
    handoff: 'The same pretrained weights can be the starting point for many tasks.',
    notes: ['A <b>foundation model</b> learns from broad data and can be adapted to many tasks. Pretraining is expensive. Fine-tuning a copy usually takes much less work.',
      '<b>Prompting</b> changes the text the model reads while leaving its weights alone. These are possible first pieces with made-up scores. Base models often need worked examples in the prompt. Tuned copies follow instructions more reliably. The search example writes a query. Running the search is a separate step.'],
    film(s) {
      return done(K.film().add(K.endOf('fm-prefer'))
        .add(each(tabs, i => label(tasks[i], 201 + i * 185, 477, 24, { o: 0 })))
        .beat('We trained a copy to chat. Do we have to start from scratch to get code or a translation?',
          each(tabs, i => ({ o: 1, tc: i ? 'muted' : 'blue' })), { dur: 4.8 })
        .beat('Go back to the original model, before it saw our example replies. The expensive part is already done.',
          all(predict(words, quiz, 2), { detail: { text: 'Original model, question alone' } }, each(tabs, muted)), { dur: 5.4 })
        .beat('Keep its weights fixed. Add an instruction to the question. Here a city name leads. Base models don’t always follow.',
          task(0, 'Answer with one city.', words, [2, 0, 1], 0), { dur: 4.6 })
        .beat('Change just the instruction. A Python answer might start with “print”, as in print("Paris").',
          task(1, 'Print the answer in Python.', ['Paris', 'print', 'What'], [0, 3, 1], 1), { dur: 5 })
        .ask('If we ask it to translate the question into French, which piece comes first?', 'french', [['Paris', 'Paris'], ['Quelle', 'Quelle'], ['print', 'print']])
        .beat(ok(s, 'french', 'Quelle') + '“Quelle est la capitale de la France ?” starts with “Quelle”.',
          task(2, 'Translate the question into French.', ['Paris', 'print', 'Quelle'], [1, 0, 3], 2), { dur: 4.8 })
        .beat('Ask for search terms. The model might write “France capital” for a search engine to look up.',
          task(3, 'Write a short search query.', ['Paris', 'France', 'Quelle'], [1, 2, 0], 1), { dur: 5 })
        .say('For these four examples we changed only the instructions. The model’s weights stayed fixed.', { dur: 4.6 })
        .beat('One expensive round of training can serve many jobs. Give the model context or fine-tune a copy.',
          each(tabs, { tc: 'blue', weight: 640 }), { dur: 5.2 })
        .done())
    }
  })

  Guide.chain({
    id: 'foundation', track: 'llm', short: 'From text to chat', title: 'How does a next-word guesser become an assistant?',
    blurb: 'Follow one fact about Paris from a missing word to a helpful answer, then use the same model for other jobs.',
    steps: ['fm-scale', 'fm-generate', 'fm-continue', 'fm-tune', 'fm-prefer', 'fm-reuse']
  })
})()
