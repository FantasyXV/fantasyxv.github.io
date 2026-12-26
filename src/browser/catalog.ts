import { switchLang } from '../html'
import type { Lang } from '../../content/profile'

// Keep the search local. Only the named topics belong in links.
function normalize(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('en').replaceAll('臺', '台')
}

export function projectIndex(l: Lang) {
  const t = switchLang(l)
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
  const filters = [...finder.querySelectorAll<HTMLButtonElement>('[data-topic]')]
  const cards = [...collection.querySelectorAll<HTMLElement>('[data-plate]')].map((el) => ({
    el,
    words: normalize(el.dataset.terms!),
    topics: el.dataset.topics!.split(' '),
  }))
  let topic = ''
  let view = 'grid'

  function filter() {
    const words = normalize(query.value).trim().split(/\s+/).filter(Boolean)
    let visible = 0
    for (const card of cards) {
      const matches = words.every((word) =>
        word === 'ai' ? card.topics.includes('ai') : card.words.includes(word),
      )
      card.el.hidden = !matches || (!!topic && !card.topics.includes(topic))
      if (!card.el.hidden) visible++
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.topic === topic))
    count.textContent = visible
      ? t(visible + (visible === 1 ? ' project' : ' projects'), '共 ' + visible + ' 件作品')
      : t('No matching projects', '沒有符合條件的作品')
    empty.hidden = visible !== 0
    clear.hidden = !words.length && !topic
  }

  function setView(mode: string, subject = '') {
    view = mode
    topic = subject
    query.value = ''
    collection.classList.toggle('rows', view === 'list')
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
  clear.onclick = () => {
    history.replaceState(history.state, '', '#index')
    setView('list')
    query.focus({ preventScroll: true })
  }
  for (const button of filters) {
    button.onclick = () => {
      topic = button.dataset.topic!
      history.replaceState(history.state, '', topic ? '#topic-' + topic : '#index')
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
      history.replaceState(history.state, '', name)
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
        setView(mode)
      else document.startViewTransition(() => setView(mode))
    }
  }
}
