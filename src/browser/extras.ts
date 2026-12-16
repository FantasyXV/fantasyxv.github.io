import { icon, switchLang } from '../html'
import { trips } from '../../content/route-map'
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')
const gallery = document.querySelectorAll<HTMLButtonElement>('.expand')
if (gallery.length) {
  const dialog = document.createElement('dialog')
  const close = document.createElement('button')
  const view = document.createElement('div')
  const img = document.createElement('img')
  img.alt = ''
  close.innerHTML = icon('close')
  close.setAttribute('aria-label', t('Close', '關閉'))
  view.append(img)
  dialog.append(view, close)
  document.body.append(dialog)
  close.onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  for (const b of gallery) {
    b.hidden = false
    b.onclick = () => {
      const source = b.parentElement!.querySelector('img')!
      img.src = source.src
      img.alt = source.alt
      dialog.setAttribute('aria-label', img.alt)
      view.className = b.parentElement!.classList.contains('expo') ? 'expo-large' : ''
      dialog.showModal()
    }
  }
}
const map = document.querySelector<HTMLElement>('.route-map')
if (map) {
  map.hidden = false
  let current = 0
  const rows = map.querySelectorAll('dd')
  const label = map.querySelector('strong')!
  const focus = (index: number) => {
    current = (index + trips.length) % trips.length
    const trip = trips[current]
    map
      .querySelectorAll('[data-route]')
      .forEach((element, i) => element.classList.toggle('selected', current === i))
    label.textContent = t('Vehicle ', '車輛 ') + (current + 1) + ' / ' + trips.length
    rows[0].textContent = String(trip.points.split(' ').length - 2)
    rows[1].textContent = trip.load + ' / 200'
    rows[2].textContent = trip.distance.toFixed(2)
  }
  for (const b of map.querySelectorAll<HTMLButtonElement>('[data-step]'))
    b.onclick = () => focus(current + Number(b.dataset.step))
  focus(0)
}
