import { setupPiano } from '../piano/controller'
import { switchLang } from '../html'
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')

export function studioWindow() {
  const light = document.querySelector<HTMLButtonElement>('.change-light')!
  const night = document.querySelector<HTMLImageElement>('.night-art')!
  const studio = document.querySelector<HTMLElement>('.studio')!
  const tools = document.querySelector<HTMLElement>('.scene-controls')!
  const actions = document.querySelector<HTMLElement>('.actions')!
  const desktop = matchMedia('(min-width: 981px)')
  const placeTools = () => (desktop.matches ? actions.prepend(tools) : studio.append(tools))
  placeTools()
  desktop.addEventListener('change', placeTools)
  const trainLinks = document.querySelectorAll<HTMLAnchorElement>('.tram-pass,.board-tram')
  const model = studio.querySelector<HTMLImageElement>('.tram-peek img')!
  // A hover uses the printed miniature. Three.js stays on the ride page.
  function preview() {
    if (!desktop.matches) return
    const wanted = studio.classList.contains('night') ? 'midnight' : 'taipei'
    const src = '/images/rail/' + wanted + '.webp'
    if (model.getAttribute('src') === src) return
    studio.classList.remove('ready-to-ride')
    model.onload = () => studio.classList.add('ready-to-ride')
    model.onerror = () => {
      model.removeAttribute('src')
      studio.classList.remove('ready-to-ride')
    }
    model.src = src
  }
  for (const a of trainLinks) {
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') preview()
    })
    a.addEventListener('focus', preview)
  }
  document
    .querySelectorAll<HTMLElement>('.pin, .sunset, .scene-controls, .play-piano')
    .forEach((el) => (el.hidden = false))
  light.onclick = async () => {
    if (light.hasAttribute('aria-busy')) return
    const turnOn = !studio.classList.contains('night')
    if (turnOn && night.hidden) {
      light.setAttribute('aria-busy', 'true')
      night.src = '/images/taipei-night.webp'
      try {
        await night.decode()
        night.hidden = false
        // Establish the starting frame before the light changes.
        night.getBoundingClientRect()
      } catch (error) {
        console.warn('Night illustration unavailable', error)
        const retry = t('Retry night view', '重試夜景')
        light.setAttribute('aria-label', retry)
        light.querySelector('span')!.textContent = retry
        return
      } finally {
        light.removeAttribute('aria-busy')
      }
    }
    studio.classList.toggle('night', turnOn)
    light.setAttribute('data-night', String(turnOn))
    for (const a of document.querySelectorAll<HTMLAnchorElement>(
      '.tram-pass,.board-tram,.crossing a,[data-tram]',
    ))
      a.search = turnOn ? '?night=1' : ''
    document.querySelector<HTMLAnchorElement>('.language')!.search = turnOn ? '?night=1' : ''
    const name = turnOn ? t('Sunset', '夕陽') : t('Night view', '夜景')
    light.setAttribute('aria-label', name)
    light.querySelector('span')!.textContent = name
  }
  if (new URLSearchParams(location.search).get('night') === '1') light.click()
  setupPiano(
    document.querySelector<HTMLDialogElement>('.piano')!,
    document.documentElement.lang === 'en' ? 'en' : 'zh',
  )
}
