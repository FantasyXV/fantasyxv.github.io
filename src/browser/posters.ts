import { switchLang, icon } from '../html'
import type { Lang } from '../../content/profile'

// The original illustration remains usable on its own. Motion is finite.
// With reduced motion, the same button reveals a single annotated frame.
export function revealScene(scene: HTMLElement, l: Lang) {
  if (!CSS.supports('width:1cqh')) return
  const t = switchLang(l)
  const cue = scene.querySelector<HTMLButtonElement>('.cue')!
  const action = scene.querySelector<SVGGElement>('[data-run]')!
  const image = scene.querySelector<HTMLImageElement>('.cover-art img')!
  const label = cue.querySelector<HTMLElement>('.cue-label')!
  const stop = cue.querySelector<HTMLElement>('.cue-stop')!
  const original = label.textContent
  const status = scene.querySelector<HTMLElement>('[data-report-cue]')!
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  function show() {
    if (image.naturalWidth) cue.hidden = false
  }
  if (image.complete) show()
  else image.addEventListener('load', show, { once: true })
  function close() {
    scene.classList.remove('playing-scene')
    cue.removeAttribute('aria-label')
    label.textContent = cue.dataset.rest ?? original
    status.textContent = ''
  }
  cue.onclick = () => {
    if (scene.classList.contains('playing-scene')) return close()
    scene.classList.add('playing-scene')
    status.textContent = scene.querySelector('[data-scene-value]')!.textContent
    stop.innerHTML = icon(still.matches ? 'close' : 'stop')
    label.textContent = cue.dataset.inscription ?? (still.matches ? t('Hide', '收起') : t('Stop', '停止'))
    if (cue.dataset.inscription)
      cue.setAttribute('aria-label', t('Close the lantern · ', '收起天燈 · ') + cue.dataset.inscription)
  }
  action.addEventListener('animationend', (e) => {
    if (e.target === action) close()
  })
  still.addEventListener('change', close)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) close()
  })
  scene.querySelector('.jump')?.addEventListener('click', close)
}
