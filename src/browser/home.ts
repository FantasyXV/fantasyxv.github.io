import { locale } from './frame'
import { connectStudies } from '../sketchbook/controller'
import { setupGo } from '../go/controller'
import { setupReel } from './reel'
import { previews } from './previews'
import { gallery } from './gallery'
import { studioWindow } from './window'
import { crossRiver } from './river'
gallery(document.querySelector<HTMLElement>('[data-gallery]')!)
studioWindow()
crossRiver()
const lake = document.querySelector<HTMLImageElement>('.lake img')!
new IntersectionObserver(
  async ([entry], observer) => {
    if (entry.intersectionRatio < 0.3) return
    observer.disconnect()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    try {
      const [, scene] = await Promise.all([lake.decode(), import('./lake')])
      scene.lightOnWater(lake)
    } catch (error) {
      console.warn('Lake scene unavailable', error)
    }
  },
  { threshold: 0.3 },
).observe(lake)
previews(locale)
setupReel()
connectStudies(document.querySelector<HTMLElement>('.archive')!, locale)
setupGo(document.querySelector<HTMLElement>('.puzzle')!, locale)
const view = document.querySelector<HTMLElement>('.view-toggle')
if (view) {
  view.hidden = false
  const toggles = view.querySelectorAll<HTMLButtonElement>('[data-view]')
  const collection = document.querySelector<HTMLElement>('.collection')!
  const heading = document.querySelector<HTMLElement>('[data-gallery-title]')!
  const applyView = (list: boolean) => {
    collection.classList.toggle('rows', list)
    heading.textContent = (list ? heading.dataset.listTitle : heading.dataset.galleryTitle)!
    for (const tab of toggles)
      tab.setAttribute('aria-pressed', String(list === (tab.dataset.view === 'list')))
  }
  if (location.hash === '#index') applyView(true)
  window.addEventListener('hashchange', () => {
    if (['#projects', '#index'].includes(location.hash)) applyView(location.hash === '#index')
  })
  for (const tab of toggles)
    tab.onclick = () => {
      const list = tab.dataset.view === 'list'
      if (list === collection.classList.contains('rows')) return
      history.replaceState(history.state, '', list ? '#index' : '#projects')
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
        applyView(list)
      else document.startViewTransition(() => applyView(list))
    }
}
