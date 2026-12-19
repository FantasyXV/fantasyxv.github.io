import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { type Unit, journey } from './model'

export function showWatch(l: Lang, part: Unit) {
  const scene = document.querySelector<HTMLElement>('.cover-line')
  if (!scene) return
  const { active, waiting, spans } = journey(part)
  const t = switchLang(l)
  const unit = 'U' + part.id
  const activeText = active + t(' s active', ' 秒作業')
  const waitingText = waiting + t(' s waiting', ' 秒等待')
  const label = t('Trace ', '追蹤 ') + unit
  const cue = scene.querySelector<HTMLElement>('.cue')!
  cue.dataset.rest = label
  if (!scene.classList.contains('playing-scene')) cue.querySelector('.cue-label')!.textContent = label
  scene.querySelector('[data-watch-part]')!.textContent = unit
  scene.querySelector('[data-active-time]')!.textContent = activeText
  scene.querySelector('[data-waiting-time]')!.textContent = waitingText
  const arc = scene.querySelector('[data-elapsed-arc]')!
  const time = part.done - part.enter
  arc.innerHTML = spans
    .map((s) => {
      const start = (s.start - part.enter) / time
      const width = (s.end - s.start) / time
      return `<circle r="77" pathLength="1" stroke-dasharray="${width} 1" stroke-dashoffset="${-start}" class="${s.waiting ? 'clock-idle' : 'clock-live'}" stroke="currentColor"/>`
    })
    .join('')
  scene.querySelector('[data-scene-value]')!.textContent = [unit, activeText, waitingText].join(' · ')
}
