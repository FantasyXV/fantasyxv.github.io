import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { waveform } from './player'
import type { Moment } from './playback'
import type { Phrase } from '../../content/mandarin'

// Illuminate the monitor in the cover painting with the waveform being heard.
export function monitor(l: Lang) {
  const scene = document.querySelector<HTMLElement>('.cover-tones')!
  const get = <T extends Element = HTMLElement>(s: string) => scene.querySelector<T>(s)!
  const t = switchLang(l)
  const button = get<HTMLButtonElement>('.cue')
  const label = get('.cue-label')
  const base = label.textContent
  const line = get('#sound-print'),
    lit = get('[data-ink]'),
    head = get('[data-playhead]'),
    mask = get('[data-advance]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const ticks = get<SVGElement>('[data-word-ticks]')
  const note = get('[data-report-cue]')
  let current = -1
  function update(p: Phrase, event: Moment | null) {
    if (!event) {
      scene.classList.remove('playing-scene')
      button.removeAttribute('aria-label')
      label.textContent = base
      note.textContent = ''
      current = -1
      return
    }
    const { take, at, samples } = event
    if (take !== current) {
      current = take
      scene.classList.add('playing-scene')
      const sound = take ? p.target : p.heard
      label.textContent = t('Stop · ', '停止 · ') + sound
      note.textContent = p.han + ' · ' + p.heard + ' → ' + p.target
      button.setAttribute('aria-label', label.textContent)
      get('[data-character]').textContent = p.han
      get('[data-pronunciation]').textContent = sound
      get('[data-gloss]').textContent = ''
      get('[data-pronunciation]').setAttribute('fill', take ? '#96f5fd' : '#ffbd91')
      const d = samples ? waveform(samples, 700, 74) : ''
      line.setAttribute('d', d)
      lit.setAttribute('d', d)
      head.setAttribute('visibility', samples && !reduced.matches ? 'visible' : 'hidden')
      ticks.setAttribute('transform', 'translate(' + (9 - 41 * p.han.length) + ' 120)')
      ticks.innerHTML = [...p.han]
        .map((_, i) => `<rect x="${i * 82}" width="64" height="8" rx="4" data-syllable="${i}"/>`)
        .join('')
    }
    for (const [i, dot] of [...ticks.children].entries())
      dot.classList.toggle('speaking', i === (reduced.matches ? p.at : event.syllable))
    const x = Math.round(700 * (reduced.matches ? 1 : at))
    mask.setAttribute('width', String(x))
    head.setAttribute('transform', 'translate(' + x + ' 0)')
  }
  button.hidden = false
  function failed() {
    label.textContent = t('Retry audio', '重試音訊')
  }
  return { button, update, failed }
}
