import type { Lang } from '../../content/profile'
import { bus, busLimit, busWidth, onRoad } from './lens'
import { icon, switchLang } from '../html'
import type { overlay } from './projection'

export function traffic(section: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const pos = section.querySelector<HTMLInputElement>('#car-position')!
  const street = section.querySelector<HTMLElement>('.street')!
  const canvas = street.querySelector('canvas')!
  const button = street.querySelector<HTMLButtonElement>('[data-straighten]')!
  const drive = street.querySelector<HTMLButtonElement>('[data-drive]')!
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const feedback = street.querySelector('[data-view-feedback]')!
  const moving = street.querySelector('[data-bus]')!
  const value = section.querySelector('[data-bus-width]')!
  let flat = 0,
    straight = false,
    change = 0,
    driveFrame = 0
  let draw: ReturnType<typeof overlay> | undefined
  function project() {
    const x = pos.valueAsNumber
    const width = busWidth(x, flat) + '%'
    moving.innerHTML = bus(x, flat)
    if (value.textContent !== width) value.textContent = width
    const place = x === 0 ? t('Center', '中央') : x < 0 ? t('Left', '左側') : t('Right', '右側')
    pos.setAttribute(
      'aria-valuetext',
      place + ' · ' + width + t(' of the width at center', '，相對於中央的車身寬度'),
    )
  }
  function snap() {
    cancelAnimationFrame(change)
    flat = straight ? 1 : 0
    change = 0
    canvas.hidden = !straight
    if (straight) draw!(1)
    project()
  }
  function shift() {
    cancelAnimationFrame(change)
    const from = flat,
      to = straight ? 1 : 0
    const start = performance.now()
    button.querySelector('span')!.textContent = straight
      ? t('Fisheye', '魚眼畫面')
      : t('Straighten', '拉直畫面')
    feedback.textContent = straight
      ? t('Overhead view. The bus keeps its width.', '俯視圖。公車寬度不變。')
      : t('Fisheye lens. The bus looks narrower near the edges.', '魚眼鏡頭。公車越靠近邊緣，看起來越窄。')
    canvas.hidden = false
    function step(now: number) {
      const u = (now - start) / 610
      if (u >= 1 || still.matches) return snap()
      flat = from + (to - from) * u * u * (3 - 2 * u)
      draw!(flat)
      project()
      change = requestAnimationFrame(step)
    }
    step(start)
  }
  button.hidden = false
  button.onclick = async () => {
    if (!draw) {
      if (button.hasAttribute('aria-busy')) return
      button.setAttribute('aria-busy', 'true')
      try {
        const { overlay } = await import('./projection')
        const ctx = canvas.getContext('2d', { alpha: false })
        if (!ctx) throw Error('Canvas unavailable')
        draw = overlay(ctx)
      } catch (error) {
        console.warn('The overhead view is unavailable', error)
        feedback.textContent = t('Could not load the overhead view. Try again.', '無法載入俯視圖，請重試。')
        button.querySelector('span')!.textContent = t('Retry lens', '重試')
        return
      } finally {
        button.removeAttribute('aria-busy')
      }
    }
    straight = !straight
    shift()
  }
  function tempo(play: boolean) {
    drive.innerHTML = icon(play ? 'pause' : 'play')
    drive.title = play ? t('Pause bus', '暫停') : t('Drive the bus', '發車')
    drive.setAttribute('aria-label', drive.title)
  }
  function stop() {
    if (!driveFrame) return
    cancelAnimationFrame(driveFrame)
    driveFrame = 0
    tempo(false)
  }
  drive.hidden = false
  tempo(false)
  drive.onclick = () => {
    if (driveFrame) return stop()
    const initial = pos.valueAsNumber
    const from = initial === busLimit ? -busLimit : initial
    const start = performance.now()
    tempo(true)
    function driveOn(now: number) {
      const x = Math.min(busLimit, from + Math.round((now - start) * 0.19))
      pos.valueAsNumber = x
      project()
      if (x >= busLimit) stop()
      else driveFrame = requestAnimationFrame(driveOn)
    }
    driveFrame = requestAnimationFrame(driveOn)
  }
  pos.oninput = () => {
    stop()
    project()
  }
  function drag(e: PointerEvent) {
    const rect = street.getBoundingClientRect()
    pos.valueAsNumber = onRoad(((e.clientX - rect.left) / rect.width - 0.5) * 880, straight)
    project()
  }
  street.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest('button')) return
    stop()
    if (change) snap()
    street.setPointerCapture(e.pointerId)
    drag(e)
  }
  street.onpointermove = (e) => {
    if (street.hasPointerCapture(e.pointerId)) drag(e)
  }
  section.addEventListener('change', (e) => {
    if ((e.target as Element).matches('[name=sketch]')) stop()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop()
  }).observe(street)
  project()
}
