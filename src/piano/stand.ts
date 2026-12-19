import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { barWidth, clefWidth, height, measureInk, clefs } from './engraving'
import { bars, measures, noteName, contours } from './score'

export function musicStand(panel: HTMLElement, l: Lang, perform: (bar: number) => void, stop: () => void) {
  const t = switchLang(l)
  const music = panel.querySelector<HTMLElement>('.systems')!
  const previous = panel.querySelector<HTMLButtonElement>('[data-earlier]')!
  const next = panel.querySelector<HTMLButtonElement>('[data-later]')!
  const range = panel.querySelector<HTMLElement>('[data-folio]')!
  const small = matchMedia('(max-width: 499px)')
  const tablet = matchMedia('(max-width: 959px)')
  const size = () => (small.matches ? 1 : tablet.matches ? 2 : 4)
  const icon = (width: number, ink: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 ${width} ${height}">${ink}</svg>`
  music.innerHTML =
    icon(clefWidth, clefs()) +
    bars
      .map(({ tune }, i) => {
        const [shape, gesture] = contours[i % 4]
        const desc =
          t('Play bar ', '播放小節 ') +
          (i + 1) +
          ' ' +
          shape +
          ' · ' +
          t('melody', '旋律') +
          ' ' +
          tune.map(([, midi]) => noteName(midi)).join(' ')
        const ink =
          measureInk(i) +
          `<text x="12" y="24" class="score-number">${i + 1}</text>
      <g transform="translate(${barWidth / 2} 8)" class="tone-type">
       <text x="-5" y="17" text-anchor="end">${shape}</text>
       <path transform="translate(3 0)" d="${gesture}" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="2.3"/>
      </g>`
        return `<button data-tune="${i}" aria-label="${desc}" aria-pressed="false">${icon(barWidth, ink)}</button>`
      })
      .join('')
  const parts = [...music.querySelectorAll('button')]
  const keys = parts.map((part) => [...part.querySelectorAll<SVGGElement>('[data-head]')])
  const actions = panel.querySelector<HTMLElement>('.page-turn')!
  actions.hidden = false
  let focus = 0,
    active = -1
  function show(index: number) {
    focus = index
    const count = size()
    const first = Math.floor(focus / count) * count
    parts.forEach((part, i) => (part.hidden = i < first || i >= first + count))
    previous.disabled = first === 0
    next.disabled = first + count === parts.length
    range.textContent =
      (count === 1 ? String(first + 1) : first + 1 + '–' + (first + count)) + ' / ' + parts.length
    music.style.gridTemplateColumns = clefWidth + 'fr repeat(' + count + ',' + barWidth + 'fr)'
  }
  function flip(delta: number) {
    stop()
    show(focus + delta * size())
    if (document.activeElement === document.body || document.activeElement === panel.closest('dialog')) {
      ;(delta === 1 ? previous : next).focus({ preventScroll: true })
    }
  }
  previous.onclick = () => flip(-1)
  next.onclick = () => flip(1)
  for (const query of [small, tablet]) query.addEventListener('change', () => show(focus))
  parts.forEach((part, index) => (part.onclick = () => perform(index)))
  show(0)
  function follow(i: number, absoluteTime = 0) {
    if (active !== i) {
      if (active >= 0) {
        parts[active].classList.remove('now-reading')
        keys[active].forEach((n) => n.classList.remove('struck'))
      }
      if (i >= 0) {
        if (parts[i].hidden) show(i)
        focus = i
        parts[i].classList.add('now-reading')
      }
      active = i
    }
    if (i < 0) return
    for (const glyph of keys[i]) {
      const note = measures[i].notes[Number(glyph.dataset.head)]
      glyph.classList.toggle('struck', absoluteTime >= note.time && absoluteTime < note.time + note.duration)
    }
  }
  function state(selected: number, recording: boolean) {
    parts.forEach((part, i) => {
      part.setAttribute('aria-pressed', String(i === selected))
      part.disabled = recording
    })
    if (selected < 0) follow(-1)
  }
  return { state, follow }
}
