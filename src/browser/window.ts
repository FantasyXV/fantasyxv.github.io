import { setupPiano } from '../piano/controller'
import { switchLang } from '../html'
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')

export function studioWindow() {
  const light = document.querySelector<HTMLButtonElement>('.change-light')!
  const night = document.querySelector<HTMLImageElement>('.night-art')!
  const studio = document.querySelector<HTMLElement>('.studio')!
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
    const name = turnOn ? t('Sunset', '夕陽') : t('Night view', '夜景')
    light.setAttribute('aria-label', name)
    light.querySelector('span')!.textContent = name
  }
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('.workshop, .piano')) {
    dialog.querySelector<HTMLButtonElement>('.dismiss')!.onclick = () => dialog.close()
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
        dialog.close()
    })
  }
  setupPiano(
    document.querySelector<HTMLDialogElement>('.piano')!,
    document.documentElement.lang === 'en' ? 'en' : 'zh',
  )
}
