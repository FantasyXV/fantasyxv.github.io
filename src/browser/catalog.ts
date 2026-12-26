import type { Lang } from '../../content/profile'

// Keep the search local. Only the named topics belong in links.
function normalize(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('en').replaceAll('臺', '台')
}

export function projectIndex(l: Lang) {
  const nothing = l === 'en' ? 'No matching projects' : '沒有符合條件的作品'
  const modes = document.querySelector<HTMLElement>('.view-toggle')!
  const collection = document.querySelector<HTMLElement>('.collection')!
  const heading = document.querySelector<HTMLElement>('[data-grid-title]')!
  const findings = document.querySelector<HTMLElement>('.findings')!
  const finder = document.querySelector<HTMLElement>('.finder')!
  const query = finder.querySelector('input')!
  const count = finder.querySelector<HTMLElement>('[role=status]')!
  const clear = finder.querySelector<HTMLButtonElement>('[data-clear-find]')!
  const empty = finder.querySelector<HTMLElement>('.no-projects')!
  const tabs = modes.querySelectorAll<HTMLButtonElement>('[data-view]')
  const covers = [...collection.querySelectorAll<HTMLImageElement>('.plate-photo img[sizes]')].map(
    (image) => ({ image, gallery: image.sizes }),
  )
  const filters = [...finder.querySelectorAll<HTMLButtonElement>('[data-topic]')]
  const cards = [...collection.querySelectorAll<HTMLElement>('[data-plate]')].map((el) => ({
    el,
    words: normalize(el.dataset.terms!),
    topics: el.dataset.topics!.split(' '),
  }))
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
    let visible = 0
    for (const card of cards) {
      const matches = words.every((word) =>
        word === 'ai' || word === 'code' ? card.topics.includes(word) : card.words.includes(word),
      )
      card.el.hidden = !matches || (!!topic && !card.topics.includes(topic))
      if (!card.el.hidden) visible++
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.topic === topic))
    const total =
      l === 'en' ? visible + (visible === 1 ? ' project' : ' projects') : '共 ' + visible + ' 件作品'
    count.textContent = visible ? total : nothing
    empty.hidden = visible !== 0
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
    finder.hidden = view !== 'list'
    heading.textContent = heading.dataset[view + 'Title']!
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(view === tab.dataset.view))
    filter()
  }

  function follow() {
    const hash = location.hash
    const subject = filters.find((b) => b.dataset.topic && hash === '#topic-' + b.dataset.topic)
    if (subject) setView('list', subject.dataset.topic)
    else if (hash === '#results') setView('results')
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
  follow()
  window.addEventListener('hashchange', follow)
  query.oninput = filter
  query.onchange = () => remember(query.value)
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
