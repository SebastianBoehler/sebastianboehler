// app.js — registry, routing, home page and lesson page.
(function () {
  const lessons = {}, chains = []
  const Guide = window.Guide = {
    lesson(def) { lessons[def.id] = def },
    narrate(lines) { Object.assign(Engine.voice.lines, lines) },
    chain(def) { chains.push(def) },
    lessons, chains
  }
  const page = () => document.querySelector('#page')
  const params = new URLSearchParams(location.search)
  const exporting = params.has('export')
  if (exporting) document.body.classList.add('export')

  // A chain step is a lesson id, or {ref: 'chain/lesson'} for an atom reused from another chain.
  const stepsOf = c => c.steps.map(s => typeof s === 'string' ? { id: s, chain: c.id } : { id: s.ref.split('/')[1], chain: s.ref.split('/')[0], reuse: true })
  const chainById = id => chains.find(c => c.id === id)
  const filmLength = l => Engine.timing(l.film({ ...(l.state || {}) })).total
  const minutes = s => s < 60 ? Math.round(s) + ' s' : Math.round(s / 60) + ' min'
  const href = (chain, id, extra = '') => `#/${chain}/${id}${extra}`
  const films = 'https://github.com/SebastianBoehler/sebastianboehler/releases/download/ml-field-guide-v1.0.0'

  let player = null
  const TRACKS = [
    { id: 'llm', name: 'Language models', blurb: 'From one word to an assistant' },
    { id: 'nn', name: 'Neural networks', blurb: 'Neurons, layers, filters, memory' },
    { id: 'gen', name: 'Generative models', blurb: 'Making new pictures' },
    { id: 'classic', name: 'Classic machine learning', blurb: 'No neural network needed' }
  ]
  // Only chains whose films all exist (others may still be in progress).
  const ready = () => chains.filter(c => c.steps.length && stepsOf(c).every(s => lessons[s.id]))

  function home() {
    document.title = 'ML Field Guide'
    const first = ready()[0], firstStep = stepsOf(first)[0]
    page().innerHTML = `<div class="home">
      <section class="hero">
        <div>
          <h1>Machine learning, one small step at a time.</h1>
          <p>Follow a worked example through short narrated films. Pause to make a prediction or tap an underlined number to see where it came from.</p>
          <a class="start" href="${href(first.id, firstStep.id, '?play')}">${playIcon} Start with “${first.title}”</a>
        </div>
        <a class="poster" href="${href(first.id, firstStep.id, '?play')}" aria-label="Play the first film">
          <span class="frame"></span><span class="playmark"><i>${playIcon}</i>${lessons[firstStep.id].title}</span>
        </a>
      </section>
      ${TRACKS.map(t => {
        const list = ready().filter(c => (c.track || 'llm') === t.id)
        if (!list.length) return ''
        return `<section class="track" id="${t.id}"><h2 class="section">${t.name}<span>${t.blurb}</span></h2>
        ${list.map(c => {
          const steps = stepsOf(c)
          const own = steps.filter(s => !s.reuse)
          const total = own.reduce((sum, s) => sum + filmLength(lessons[s.id]), 0)
          return `<article class="chain">
            <div><h3><a href="${href(c.id, steps[0].id)}">${c.title}</a></h3>
              <p class="meta"><b>${own.length} films</b> · ${minutes(total)}</p><p class="meta">${c.blurb}</p></div>
            <div class="strip">${steps.map((s, i) => `<a href="${href(s.chain, s.id)}" class="${s.reuse ? 'reuse' : ''}">
              <span class="thumb" data-thumb="${s.id}"></span>${lessons[s.id].title}
              <small>${s.reuse ? 'Same as in ' + chainById(s.chain).short : (i + 1) + ' · ' + lessons[s.id].term}</small></a>`).join('')}</div>
          </article>`
        }).join('')}</section>`
      }).join('')}
      <section class="concepts"><h2 class="section">Every concept<span>A–Z, each one opens its film</span></h2><ul>
        ${(() => {
          const all = ready().flatMap(c => stepsOf(c).filter(s => !s.reuse).map(s => lessons[s.id]))
          const seen = {}; all.forEach(l => seen[l.term] = (seen[l.term] || 0) + 1)
          // A term taught in two chains gets the chain's short name, so the list has no twins.
          const label = l => seen[l.term] > 1 ? `${l.term} <em>in ${chainById(l.chain).short}</em>` : l.term
          return all.sort((a, b) => a.term.localeCompare(b.term)).map(l =>
            `<li><a href="${href(l.chain, l.id)}"><b>${label(l)}</b><span>${minutes(filmLength(l))}</span></a></li>`).join('')
        })()}
      </ul></section>
    </div>`
    Engine.still(page().querySelector('.poster .frame'), lessons[firstStep.id], {}, 0)
    page().querySelectorAll('[data-thumb]').forEach(n => Engine.still(n, lessons[n.dataset.thumb]))
  }

  function lessonPage(chainId, id) {
    const chain = chainById(chainId), l = lessons[id]
    const steps = stepsOf(chain)
    const i = steps.findIndex(s => s.id === id)
    const next = steps[i + 1], prev = steps[i - 1]
    document.title = l.title + ' · ML Field Guide'
    const nextHref = next && `${href(next.chain, next.id)}${next.reuse ? '' : '?play'}`
    const own = steps.filter(s => !s.reuse)
    const total = own.reduce((sum, s) => sum + filmLength(lessons[s.id]), 0)
    page().innerHTML = `<div class="lesson">
      <div class="main">
        <nav class="ribbon" aria-label="${chain.title}">
          <span class="chainname">${chain.short}</span>
          ${steps.map((s, k) => `<a href="${href(s.chain, s.id)}" ${k === i ? 'aria-current="step"' : ''} class="${k < i ? 'done' : ''}">
            <span>${k + 1}</span><b>${lessons[s.id].gives}</b></a>`).join('')}
        </nav>
        <div class="titlerow">
          <h1 tabindex="-1">${l.title}</h1>
          <div class="hop">
            ${prev ? `<a class="back" href="${href(prev.chain, prev.id)}" aria-label="Previous film: ${lessons[prev.id].title}" title="${lessons[prev.id].title}">←</a>` : ''}
            ${next ? `<a class="go" href="${nextHref}" title="${lessons[next.id].title}">Next film →</a>` : `<a class="go" href="#/">All chains →</a>`}
          </div>
        </div>
        <div id="film"></div>
        <a class="download" href="${films}/${l.chain}-${l.id}.mp4">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M8 2v8m-3-3 3 3 3-3M2 11v3h12v-3"/>
          </svg>Download MP4
        </a>
        <section class="after">
          <dl class="named"><dt>The name for what you just saw</dt><dd>${l.term}</dd>${(l.notes || []).map(n => `<p>${n}</p>`).join('')}</dl>
          <div class="next">
            ${next ? `<a class="go" href="${nextHref}">Next: ${lessons[next.id].title} →</a>
              <small>${lessons[id].handoff || ''}</small>`
            : `<a class="go" href="#/">Back to all chains →</a>`}
            ${prev ? `<a class="back" href="${href(prev.chain, prev.id)}">← ${lessons[prev.id].title}</a>` : ''}
          </div>
        </section>
      </div>
      <aside class="playlist" aria-label="Films in ${chain.title}">
        <p class="trackname">${(TRACKS.find(t => t.id === (chain.track || 'llm')) || {}).name || ''}</p>
        <h2>${chain.title}</h2>
        <p class="meta">${own.length} films · ${minutes(total)}</p>
        <ol>${steps.map((s, k) => `<li><a href="${href(s.chain, s.id)}" ${k === i ? 'aria-current="step"' : ''} class="${k < i ? 'done' : ''}">
          <span class="n">${k + 1}</span><span><b>${lessons[s.id].title}</b>
          <small>${s.reuse ? 'Same as in ' + chainById(s.chain).short : lessons[s.id].term + ' · ' + minutes(filmLength(lessons[s.id]))}</small></span></a></li>`).join('')}</ol>
      </aside>
    </div>`
    if (player) player.destroy()
    // After the last film of a chain, carry on with the next chain in the same track.
    const nextChain = !next && ready().filter(c => (c.track || 'llm') === (chain.track || 'llm'))
      .find((c, k, list) => list[k - 1]?.id === chain.id)
    const upNext = next ? { href: nextHref, title: lessons[next.id].title }
      : nextChain ? { href: href(nextChain.id, stepsOf(nextChain)[0].id, '?play'), title: nextChain.title } : null
    player = new Engine.Player(page().querySelector('#film'), l, { export: exporting, onEnd: () => upNext && countdown(upNext) })
    window.__player = player
    page().querySelector('h1').focus({ preventScroll: true })
    const cur = page().querySelector('.ribbon [aria-current]')
    if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - 120
    const item = page().querySelector('.playlist [aria-current]'), list = page().querySelector('.playlist')
    if (item && item.offsetTop + item.offsetHeight > list.clientHeight) list.scrollTop = item.offsetTop - list.clientHeight / 3
    if (params.has('play') || location.hash.includes('?play')) setTimeout(() => player.play(), 350)
  }

  // When a film ends, the next one starts by itself after a short countdown.
  let timer = null
  function stopCountdown() { clearInterval(timer); timer = null; document.querySelector('.upnext')?.remove() }
  function countdown(up) {
    stopCountdown()
    const stage = document.querySelector('.stage')
    if (!stage) return
    let left = 5
    stage.insertAdjacentHTML('beforeend', `<div class="upnext" role="status">
      <p><span>Up next in <b>${left}</b></span>${up.title}</p>
      <div><button class="now">${playIcon} Play now</button><button class="cancel">Cancel</button></div></div>`)
    const card = stage.querySelector('.upnext')
    const go = () => { stopCountdown(); location.hash = up.href.slice(1) }
    card.querySelector('.now').onclick = e => { e.stopPropagation(); go() }
    card.querySelector('.cancel').onclick = e => { e.stopPropagation(); stopCountdown() }
    card.addEventListener('click', e => e.stopPropagation())
    timer = setInterval(() => {
      left -= 1
      if (left <= 0) return go()
      card.querySelector('b').textContent = left
    }, 1000)
  }
  // Any interaction with the player cancels a running countdown.
  addEventListener('pointerdown', e => { if (timer && !e.target.closest('.upnext')) stopCountdown() }, true)
  addEventListener('keydown', () => timer && stopCountdown(), true)

  function render() {
    stopCountdown()
    const [path] = location.hash.slice(1).split('?')
    const [, a, b] = path.split('/')
    window.scrollTo(0, 0)
    document.body.dataset.view = a && b ? 'lesson' : 'home'
    if (a && b && lessons[b] && chainById(a)) return lessonPage(a, b)
    if (a === 'l' && lessons[b]) return lessonPage(lessons[b].chain, b)
    if (player) { player.destroy(); player = null }
    home()
  }

  const playIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>'
  Guide.start = () => {
    addEventListener('hashchange', render)
    document.fonts.ready.then(render)
  }
})()
