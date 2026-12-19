import type { Lang } from '../../content/profile.ts'
import { icon, switchLang } from '../html.ts'
import { read, type view } from './view.ts'

// The camera follows the score's 42-second clock. A ride is a preview,
// separate from the choices a visitor actually makes at each stop.
export function windowSeat(l: Lang, model: ReturnType<typeof view>, visit: (i: number) => void) {
  const t = switchLang(l)
  const seat = read('.window-seat')
  const captions = [...seat.querySelectorAll<HTMLElement>('.captions > div')]
  const open = read('[data-play]')
  const pause = read<HTMLButtonElement>('[data-pause]')
  const music = read<HTMLButtonElement>('[data-music]')
  const timer = read('.timecode')
  const seek = read<HTMLInputElement>('.lap input')
  const rate = 42 / captions.length
  const previous = read<HTMLButtonElement>('[data-previous]')
  const next = read<HTMLButtonElement>('[data-next-stop]')
  const score = new Audio()
  score.preload = 'none'
  score.volume = 0.64
  let time = 0,
    from = 0,
    playing = false,
    track = -1,
    frame = 0,
    sound = false
  function paint() {
    const index = Math.min(captions.length - 1, Math.floor(time / rate))
    if (index !== track) {
      track = index
      previous.disabled = track === 0
      next.disabled = track === captions.length - 1
      captions.forEach((caption, k) => (caption.hidden = k !== track))
    }
    seek.value = String(time)
    seek.style.setProperty('--covered', (100 * time) / 42 + '%')
    const label = '0:' + String(Math.floor(time)).padStart(2, '0') + ' / 0:42'
    if (label !== timer.textContent) {
      timer.textContent = label
      seek.setAttribute(
        'aria-valuetext',
        t(Math.floor(time) + ' of 42 seconds', Math.floor(time) + ' 秒，共 42 秒'),
      )
    }
    model.cinema(Math.min(time / rate - 0.5, 4.278), !playing)
  }
  function symbol() {
    pause.innerHTML = icon(playing ? 'pause' : time >= 42 ? 'reset' : 'play')
    pause.title = playing
      ? t('Pause ride', '暫停')
      : time >= 42
        ? t('Replay ride', '再看一次')
        : t('Play ride', '繼續播放')
    pause.setAttribute('aria-label', pause.title)
  }
  function toggleSound(on: boolean) {
    sound = on
    music.setAttribute('aria-pressed', String(on))
    music.querySelector('svg')!.outerHTML = icon(on ? 'audio' : 'mute')
    if (!sound) score.pause()
  }
  function sync() {
    if (!sound || !playing || time >= 42) return
    if (!score.src) score.src = '/media/loop.mp3'
    score.currentTime = time
    if (score.paused) {
      void score.play().catch((e) => {
        if (!sound || !playing || e.name === 'AbortError') return
        toggleSound(false)
        read('.music-note').textContent = t(
          'Piano unavailable. You can retry with the sound button.',
          '鋼琴音樂無法播放，點音效鍵可再試一次。',
        )
      })
    }
  }
  function stop() {
    cancelAnimationFrame(frame)
    score.pause()
    playing = false
    paint()
    symbol()
  }
  function advance(now: number) {
    time = Math.min(42, Math.max(0, (now - from) / 1000))
    paint()
    if (time < 42) frame = requestAnimationFrame(advance)
    else stop()
  }
  function play() {
    if (time >= 42) time = 0
    from = performance.now() - time * 1000
    playing = true
    paint()
    symbol()
    sync()
    frame = requestAnimationFrame(advance)
  }
  function jump(n: number) {
    time = n
    from = performance.now() - time * 1000
    paint()
    if (time === 42) stop()
    else sync()
    symbol()
  }
  function exit(tryHere = false) {
    stop()
    model.cinema()
    if (location.hash === '#ride')
      history.replaceState(history.state, '', location.pathname + location.search)
    if (tryHere) {
      visit(track)
      read('h1').tabIndex = -1
      read('h1').focus({ preventScroll: true })
    } else open.focus({ preventScroll: true })
  }
  open.onclick = () => {
    if (location.hash !== '#ride')
      history.replaceState(history.state, '', location.pathname + location.search + '#ride')
    time = 0
    play()
    pause.focus({ preventScroll: true })
  }
  music.onclick = () => {
    read('.music-note').textContent = ''
    toggleSound(!sound)
    sync()
  }
  pause.onclick = () => (playing ? stop() : play())
  read('[data-alight]').onclick = () => exit()
  read('[data-visit]').onclick = () => exit(true)
  seek.oninput = () => jump(seek.valueAsNumber)
  previous.onclick = () => jump(Math.max(0, track - 1) * rate)
  next.onclick = () => jump(Math.min(4, track + 1) * rate)
  document.addEventListener('keydown', (e) => {
    if (seat.hidden || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Escape') exit()
    else if (!playing && ['a', 'd'].includes(e.key.toLowerCase()))
      model.look(e.key.toLowerCase() === 'a' ? 0.231 : -0.231)
    else if (e.key === 'ArrowRight' && e.target !== seek) jump(Math.min(4, track + 1) * rate)
    else if (e.key === 'ArrowLeft' && e.target !== seek) jump(Math.max(0, track - 1) * rate)
    else return
    e.preventDefault()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) stop()
  })
}
