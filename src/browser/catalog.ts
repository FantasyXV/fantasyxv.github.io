import type { Lang } from '../../content/profile'

// Keep the search local. Only the named topics belong in links.
function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/(\d),(?=\d)/g, '$1')
    .toLocaleLowerCase('en')
    .replaceAll('臺', '台')
}

// WebKit can restore the scroll position and then jump to the section's
// fragment again. Remember the selected link in just this history entry.
function rememberProject(section: HTMLElement) {
  const links = [...section.querySelectorAll<HTMLAnchorElement>('article a[href]')]
  section.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const link = (e.target as Element).closest<HTMLAnchorElement>('a')
    if (!link || link.pathname === location.pathname) return
    const index = links.indexOf(link)
    if (index < 0) return
    const from = { index, top: link.getBoundingClientRect().top, keyboard: !e.detail }
    history.replaceState({ ...history.state, projectLink: from }, '')
  })
  window.addEventListener('pageshow', () => {
    const from = history.state?.projectLink
    if (!from) return
    const link = links[from.index]
    history.replaceState({ ...history.state, projectLink: null }, '')
    // Wait for native fragment navigation, which can finish after first paint.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!link?.offsetWidth) return
        const top = from.top >= 0 && from.top < innerHeight ? from.top : innerHeight / 3
        const difference = link.getBoundingClientRect().top - top
        if (Math.abs(difference) > 2) scrollBy({ top: difference, behavior: 'instant' })
        if (from.keyboard) link.focus({ preventScroll: true })
      }),
    )
  })
}

export function projectIndex(l: Lang) {
  const nothing = l === 'en' ? 'No matching projects' : '沒有符合條件的作品'
  const elsewhere = l === 'en' ? 'No matches in this topic' : '這個主題沒有符合的作品'
  const modes = document.querySelector<HTMLElement>('.view-toggle')!
  const collection = document.querySelector<HTMLElement>('.collection')!
  const heading = document.querySelector<HTMLElement>('[data-grid-title]')!
  const findings = document.querySelector<HTMLElement>('.findings')!
  const examples = findings.querySelector('details')!
  const finder = document.querySelector<HTMLElement>('.finder')!
  const query = finder.querySelector('input')!
  const count = finder.querySelector<HTMLElement>('[role=status]')!
  const clear = finder.querySelector<HTMLButtonElement>('[data-clear-find]')!
  const empty = finder.querySelector<HTMLElement>('.no-projects')!
  const widen = finder.querySelector<HTMLButtonElement>('[data-widen]')!
  const tabs = modes.querySelectorAll<HTMLButtonElement>('[data-view]')
  const covers = [...collection.querySelectorAll<HTMLImageElement>('.plate-photo img[sizes]')].map(
    (image) => ({ image, gallery: image.sizes }),
  )
  const filters = [...finder.querySelectorAll<HTMLButtonElement>('[data-topic]')]
  const cards = [...collection.querySelectorAll<HTMLElement>('[data-plate]')].map((el) => {
    const source = el.dataset.terms!
    const words = normalize(source)
    return {
      el,
      words,
      tokens: words.match(/[a-z0-9]+/g) ?? [],
      acronyms: (source.match(/\b[A-Z]{2,}\b/g) ?? []).map(normalize),
      topics: el.dataset.topics!.split(' '),
    }
  })
  const acronyms = new Set(cards.flatMap((card) => card.acronyms))
  let topic = ''
  let view = 'grid'

  function chooseTopic(next: string) {
    if (topic === next) return
    topic = next
    for (const { el } of cards) {
      for (const link of el.querySelectorAll<HTMLAnchorElement>('.project,.plate-photo,.launch,.read-case')) {
        const target = new URL(link.href)
        if (topic) target.searchParams.set('via', topic)
        else target.searchParams.delete('via')
        link.search = target.search
      }
    }
  }

  function filter() {
    const words = normalize(query.value).trim().split(/\s+/).filter(Boolean)
    let visible = 0,
      all = 0
    for (const card of cards) {
      const matches = words.every((word) => {
        if (word === 'ai') return card.topics.includes('ai') || card.acronyms.includes('ai')
        if (word === 'code') return card.topics.includes('code')
        // Treat a standalone acronym as a technical term ("LED"). Inside
        // a phrase ("I led our team") keep ordinary word matching.
        if (words.length === 1 && acronyms.has(word)) return card.acronyms.includes(word)
        if (/^[a-z0-9]+$/.test(word)) return card.tokens.some((token) => token.startsWith(word))
        return card.words.includes(word)
      })
      if (matches) all++
      card.el.hidden = !matches || (!!topic && !card.topics.includes(topic))
      if (!card.el.hidden) visible++
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.topic === topic))
    const total =
      l === 'en' ? visible + (visible === 1 ? ' project' : ' projects') : '共 ' + visible + ' 件作品'
    count.textContent = visible ? total : all ? elsewhere : nothing
    empty.hidden = visible !== 0
    if (!visible) {
      empty.querySelector('span')!.hidden = all > 0
      widen.hidden = all === 0
      if (all)
        widen.querySelector('span')!.textContent =
          l === 'en'
            ? 'Show ' + all + (all === 1 ? ' match' : ' matches') + ' across all topics'
            : '查看所有主題中的 ' + all + ' 筆結果'
    }
    clear.hidden = !words.length && !topic
  }

  // Back restores this entry's search. Never put typed text into a shared URL.
  function remember(search: string, hash = topic ? '#topic-' + topic : '#index') {
    history.replaceState({ ...history.state, projectSearch: search }, '', hash)
  }
  function setView(mode: string, subject = '') {
    view = mode
    chooseTopic(subject)
    const saved = history.state?.projectSearch
    query.value = view === 'list' && typeof saved === 'string' ? saved.slice(0, query.maxLength) : ''
    collection.classList.toggle('rows', view === 'list')
    // A 10rem slot covers the square phone crop and desktop thumbnails at up to 3×.
    if (view !== 'results')
      for (const { image, gallery } of covers) image.sizes = view === 'list' ? '10rem' : gallery
    collection.hidden = view === 'results'
    findings.classList.toggle('open', view === 'results')
    examples.open = view === 'results' && location.hash === '#examples'
    finder.hidden = view !== 'list'
    heading.textContent = heading.dataset[view + 'Title']!
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(view === tab.dataset.view))
    filter()
  }

  function follow() {
    const hash = location.hash
    const subject = filters.find((b) => b.dataset.topic && hash === '#topic-' + b.dataset.topic)
    if (subject) setView('list', subject.dataset.topic)
    else if (hash === '#results' || hash === '#examples') setView('results')
    else if (hash === '#index' || hash === '#projects') setView(hash === '#index' ? 'list' : 'grid')
    else if (hash.startsWith('#work-')) {
      const card = cards.find(({ el }) => el.id === hash.slice(1))?.el
      if (card && (card.hidden || !card.offsetWidth)) {
        setView('list')
        card.scrollIntoView({ behavior: 'instant' })
      }
    }
  }

  modes.hidden = false
  rememberProject(collection.closest('section')!)
  // Returning from a demo must restore the unfolded section before the
  // browser restores scroll position, even after a full page reload.
  examples.ontoggle = () => {
    if (view !== 'results' || !['#results', '#examples'].includes(location.hash)) return
    const hash = examples.open ? '#examples' : '#results'
    if (hash !== location.hash) remember('', hash)
  }
  follow()
  window.addEventListener('hashchange', follow)
  query.oninput = filter
  query.onchange = () => remember(query.value)
  function firstMatch() {
    return collection.querySelector<HTMLAnchorElement>('.plate:not([hidden]) .project')
  }
  query.onkeydown = (event) => {
    if (event.key !== 'Enter' || event.isComposing || !query.value.trim()) return
    event.preventDefault()
    const first = firstMatch()
    if (first) first.focus()
    else if (!widen.hidden) widen.focus()
  }
  widen.onclick = () => {
    chooseTopic('')
    remember(query.value)
    filter()
    firstMatch()?.focus()
  }
  clear.onclick = () => {
    remember('', '#index')
    setView('list')
    query.focus({ preventScroll: true })
  }
  for (const button of filters) {
    button.onclick = () => {
      chooseTopic(button.dataset.topic!)
      remember(query.value)
      filter()
    }
  }
  for (const tab of tabs) {
    tab.onclick = () => {
      const mode = tab.dataset.view!
      if (mode === view) {
        if (mode === 'list' && !clear.hidden) clear.click()
        return
      }
      const name = mode === 'list' ? '#index' : mode === 'results' ? '#results' : '#projects'
      remember('', name)
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
        setView(mode)
      else document.startViewTransition(() => setView(mode))
    }
  }
}
