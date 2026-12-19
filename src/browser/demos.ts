import { simulate } from '../models'
import { fillTrack } from './slider'
import { switchLang } from '../html'
import type { Lang } from '../../content/profile'
export function attachDemo(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const read = (s: string) => el.querySelector<HTMLElement>(s)!
  const range = el.querySelector<HTMLInputElement>('[type=range]')!
  const status = el.querySelector('output')!
  const check = el.querySelector<HTMLInputElement>('[type=checkbox]')!
  const rows = el.querySelectorAll('[data-timeline]')
  const update = () => {
    const { spans, completed } = simulate(range.valueAsNumber, check.checked)
    fillTrack(range)
    status.textContent = range.value + t(' s', ' 秒')
    rows.forEach((row, i) => {
      row.innerHTML =
        (i === 1 && check.checked ? '<rect class="outage" x="240" width="100" y="0" height="34"/>' : '') +
        spans[i]
          .map(([a, b]) => `<rect x="${a * 5}" y="1" width="${(b - a) * 5 - 2}" height="32" rx="3"/>`)
          .join('')
      row.nextElementSibling!.textContent = String(completed[i])
    })
    const [s, , q] = completed
    read('[data-finished]').textContent = t(
      `${q} inspected · ${s - q} cut parts still in process`,
      `通過檢驗 ${q} 件 · 尚在製程中 ${s - q} 件`,
    )
  }
  range.oninput = check.onchange = update
  update()
  el.hidden = false
}

export function connectFilm(film: HTMLElement) {
  const video = film.querySelector('video')!
  const jumps = film.querySelector<HTMLElement>('.chapters')!
  const buttons = Array.from(jumps.querySelectorAll('button'))
  const starts = buttons.map((btn) => Number(btn.dataset.time))
  const message = film.querySelector<HTMLElement>('.movie-error')!
  const half = film.querySelector<HTMLButtonElement>('.half-time')!
  half.onclick = () => {
    video.playbackRate = video.playbackRate === 0.5 ? 1 : 0.5
  }
  video.onratechange = () => half.setAttribute('aria-pressed', String(video.playbackRate === 0.5))
  function sync() {
    const now = video.currentTime
    buttons.forEach((button, i) => {
      const active = now >= starts[i] && now < (starts[i + 1] ?? Infinity)
      if (active) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    })
  }
  function watch(start: number) {
    video.currentTime = start
    video.play().catch((error: DOMException) => {
      if (error.name === 'AbortError') return
      console.warn('Shift playback did not start', error)
      message.hidden = false
    })
  }
  video.addEventListener('play', () => {
    message.hidden = true
  })
  video.addEventListener('error', () => {
    message.hidden = false
    jumps.hidden = half.hidden = true
  })
  video.addEventListener('timeupdate', sync)
  video.addEventListener('seeked', sync)
  for (const [index, btn] of buttons.entries()) {
    btn.onclick = () => {
      watch(starts[index])
      const rect = video.getBoundingClientRect()
      if (rect.top < 0 || rect.bottom > window.innerHeight) video.scrollIntoView({ block: 'center' })
    }
  }
  for (const replay of document.querySelectorAll<HTMLAnchorElement>(
    'a.read-on[href="#film"], a[data-replay-at]',
  )) {
    replay.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      watch(Number(replay.dataset.replayAt ?? 0))
    }
  }
  sync()
  if (video.error) message.hidden = false
  else jumps.hidden = half.hidden = false
}
