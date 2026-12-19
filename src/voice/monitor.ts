import type { Lang } from '../../content/profile'
import { tones } from '../../content/demos'
import { switchLang } from '../html'
import { type Output, type player, waveform } from './player'

// Use the exercise's single audio transport. The monitor in the painting
// traces the actual recorded waveform, distinct from the pitch guide below.
export function monitor(l: Lang, voice: ReturnType<typeof player>, silenceMic: () => void) {
  const scene = document.querySelector<HTMLElement>('.cover-tones')
  if (!scene) return
  const t = switchLang(l)
  const get = <T extends Element = Element>(s: string) => scene.querySelector<T>(s)!
  const launch = get<HTMLButtonElement>('.cue')
  const label = get('.cue-label')
  const resting = label.textContent
  const readings = [...scene.querySelectorAll('[data-syllable]')]
  const line = get('#sound-print')
  const illumination = get('[data-ink]')
  const head = get('[data-playhead]')
  const mask = get('[data-advance]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let current = -1,
    running = false

  const display: Output = {
    update(event) {
      if (!event) {
        scene.classList.remove('playing-scene')
        launch.removeAttribute('aria-label')
        label.textContent = resting
        running = false
        current = -1
        readings.forEach((s) => s.classList.remove('speaking'))
        return
      }
      const { samples, index, at } = event
      if (index !== current) {
        current = index
        scene.classList.add('playing-scene')
        const tone = tones[index]
        label.textContent = t('Stop · ', '停止 · ') + tone.pinyin
        get('[data-character]').textContent = tone.han
        get('[data-pronunciation]').textContent = tone.pinyin
        get('[data-gloss]').textContent = tone.gloss[l]
        readings.forEach((dot, i) => dot.classList.toggle('speaking', i === index))
        const d = samples ? waveform(samples, 700, 74) : ''
        line.setAttribute('d', d)
        illumination.setAttribute('d', d)
        head.setAttribute('visibility', samples && !reduced.matches ? 'visible' : 'hidden')
      }
      const x = Math.round(700 * (reduced.matches ? 1 : at))
      mask.setAttribute('width', String(x))
      head.setAttribute('transform', 'translate(' + x + ' 0)')
    },
    error() {
      label.textContent = t('Retry audio', '重試音訊')
    },
  }
  launch.hidden = false
  launch.onclick = () => {
    if (running) {
      voice.stop()
      return
    }
    silenceMic()
    running = true
    launch.setAttribute('aria-label', t('Stop the four tones', '停止播放四聲'))
    label.textContent = t('Stop', '停止')
    void voice.play(-1, true, undefined, display)
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && running) voice.stop()
  })
  scene.querySelector('.jump')!.addEventListener('click', () => {
    if (running) voice.stop()
  })
}
