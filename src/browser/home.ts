import { projectIndex } from './catalog'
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
projectIndex(locale)
