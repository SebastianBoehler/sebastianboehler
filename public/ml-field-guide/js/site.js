// The published guide has one URL per concept. The standalone player and the
// exporter continue to use chapter/lesson fragments when opened from a file.
const GuideSite = (() => {
  const base = '/ml-field-guide'
  const canonical = document.querySelector('link[rel=canonical]')
  const origin = new URL(canonical.href).origin
  const routes = new Map([[base, '#/']])
  const paths = new Map([['#/', base]])
  for (const { id, chain } of Object.values(Guide.lessons)) {
    const slug = guideTopics[id]?.[0]
    const path = base + '/' + slug
    if (!slug || routes.has(path)) throw Error('Missing or duplicate lesson URL for ' + id)
    const hash = '#/' + chain + '/' + id
    routes.set(path, hash)
    paths.set(hash, path)
    paths.set('#/l/' + id, path)
  }

  let render
  function navigate(hash, replace = false) {
    const path = paths.get(hash.split('?')[0])
    if (!path) throw Error('Unknown lesson ' + hash)
    if (replace) history.replaceState(null, '', path)
    else history.pushState(null, '', path)
    render(routes.get(path) + (hash.endsWith('?play') ? '?play' : ''))
  }

  function start(show) {
    render = show
    const restore = () => {
      if (location.hash.startsWith('#/')) navigate(location.hash, true)
      else render(routes.get(location.pathname))
    }
    document.addEventListener('click', event => {
      const link = event.target.closest('a')
      if (!link || link.origin !== location.origin || !routes.has(link.pathname)) return
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      navigate(routes.get(link.pathname) + (link.hasAttribute('data-play') ? '?play' : ''))
    })
    addEventListener('popstate', restore)
    document.fonts.ready.then(restore)
  }

  function update(lesson) {
    for (const link of document.querySelectorAll('a[href^="#/"]')) {
      const [hash, action] = link.getAttribute('href').split('?')
      if (!paths.has(hash)) throw Error('Broken lesson link ' + hash)
      link.href = paths.get(hash)
      if (action === 'play') link.setAttribute('data-play', '')
    }
    const title = lesson
      ? guideTopics[lesson.id][1] + ' | ML Field Guide'
      : 'ML Field Guide | Interactive Machine Learning Lessons'
    const description = lesson
      ? guideTopics[lesson.id][2]
      : 'Explore machine learning through short, narrated lessons on language models, neural networks, diffusion and classic algorithms. Pause and try the examples.'
    const url = origin + location.pathname
    document.title = title
    canonical.href = url
    document.querySelector('meta[name=description]').content = description
    for (const [key, value] of Object.entries({ title, description, url })) {
      document.querySelector('meta[property="og:' + key + '"]').content = value
    }
    document.querySelector('script[type="application/ld+json"]').textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': lesson ? 'LearningResource' : 'CollectionPage',
      name: lesson ? lesson.term + ' · ' + lesson.title : 'ML Field Guide',
      description, url, inLanguage: 'en', isAccessibleForFree: true,
      author: { '@type': 'Person', name: 'Sebastian Böhler', url: origin + '/' },
      ...(lesson ? {
        learningResourceType: 'Interactive lesson', teaches: lesson.term,
        isPartOf: { '@type': 'CollectionPage', name: 'ML Field Guide', url: origin + base }
      } : {})
    }).replaceAll('<', '\\u003c')
  }

  return { start, navigate, update }
})()
