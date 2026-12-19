import { onAir } from './broadcast'
import type { Lang } from '../../content/profile.ts'
import { line, captions } from './platform'
import { type Line, stillsFor, nextLine, pathFor, routes } from './lines'
import { icon, root, switchLang } from '../html.ts'
import { read, type view } from './view.ts'

// The camera follows the score's 42-second clock. A ride is a preview,
// separate from the choices a visitor actually makes at each stop.
export function windowSeat(l: Lang, model: ReturnType<typeof view>, visit: (i: number) => void) {
  const t = switchLang(l)
  const seat = read('.window-seat')
  const title = read('[data-film-title]')
  const map = read<HTMLDialogElement>('.timetable')
  const timetable = read<HTMLButtonElement>('[data-timetable]')
  const jumps = [...map.querySelectorAll<HTMLButtonElement>('[data-jump]')]
  const more = read<HTMLAnchorElement>('[data-continue]')
  const preview = more.querySelector('img')!
  const tour = read('[data-tour]')
  const shade = read('.transfer-shade')
  const sign = shade.querySelector('b')!
  const open = read('[data-play]')
  const pause = read<HTMLButtonElement>('[data-pause]')
  const music = read<HTMLButtonElement>('[data-music]')
  const timer = read('.timecode')
  const transcript = read('.radio-caption')
  const takes = [...transcript.querySelectorAll('span')]
  let hear = -1
  const seek = read<HTMLInputElement>('.lap input')
  const rate = 42 / 5
  let duration = 42,
    route = line,
    trigger: HTMLElement = open
  const previous = read<HTMLButtonElement>('[data-previous]')
  const next = read<HTMLButtonElement>('[data-next-stop]')
  const score = new Audio()
  let cue: Line | undefined
  const format = (sec: number) => Math.floor(sec / 60) + ':' + String(Math.floor(sec) % 60).padStart(2, '0')
  score.preload = 'none'
  score.volume = 0.64
  let time = 0,
    from = 0,
    playing = false,
    track = -1,
    frame = 0,
    sound = false
  function subtitle() {
    const take = sound && route === 'taipei' ? onAir(time % 42) : -1
    if (take === hear) return
    transcript.hidden = take < 0
    takes.forEach((el, i) => (el.hidden = take !== i))
    hear = take
  }
  function paint() {
    const index = Math.min((duration === 42 ? 5 : 15) - 1, Math.floor(time / rate))
    const offset = Math.floor(index / 5) * 42
    const local = time - offset
    const transfer =
      duration > 42 &&
      playing &&
      !model.still.matches &&
      ((local < 0.82 && offset > 0) || (local > 41.24 && offset < 84))
    shade.hidden = !transfer
    if (transfer) {
      const here = captions[index].dataset.ride as Line
      const key = local > 41 ? nextLine(here) : here
      const amount = Math.min(1, (0.82 - Math.min(local, 42 - local)) / 0.56)
      if (shade.dataset.to !== key) {
        shade.dataset.to = key
        sign.textContent = routes[key].name[l]
      }
      shade.style.opacity = String(Math.max(0, amount))
    }
    if (index !== track) {
      track = index
      const prev = route
      route = captions[track].dataset.ride as Line
      title.textContent = routes[route].name[l]
      timetable.setAttribute('aria-label', routes[route].name[l] + ' · ' + timetable.title)
      seat.dataset.playing = route
      previous.disabled = track === 0
      next.disabled = track === (duration === 42 ? 4 : 14)
      captions.forEach((caption, k) => (caption.hidden = k !== track))
      if (prev !== route) sync()
    }
    subtitle()
    more.hidden = time !== 42 || duration !== 42
    if (!more.hidden && !preview.hasAttribute('src')) {
      const dest = nextLine(line)
      preview.src = stillsFor(dest) + 'guide.webp'
    }
    seek.value = String(time)
    seek.style.setProperty('--covered', (100 * time) / duration + '%')
    const label = format(time) + ' / ' + format(duration)
    if (label !== timer.textContent) {
      timer.textContent = label
      seek.setAttribute(
        'aria-valuetext',
        t(
          Math.floor(time) + ' of ' + duration + ' seconds',
          Math.floor(time) + ' 秒，共 ' + duration + ' 秒',
        ),
      )
    }
    model.cinema(Math.min(local / rate - 0.5, 4.278), !playing, route)
  }
  function symbol() {
    pause.innerHTML = icon(playing ? 'pause' : time >= duration ? 'reset' : 'play')
    pause.title = playing
      ? t('Pause ride', '暫停')
      : time >= duration
        ? t('Replay ride', '再看一次')
        : t('Play ride', '繼續播放')
    pause.setAttribute('aria-label', pause.title)
  }
  function toggleSound(on: boolean) {
    sound = on
    music.setAttribute('aria-pressed', String(on))
    music.querySelector('svg')!.outerHTML = icon(on ? 'audio' : 'mute')
    if (!sound) score.pause()
    subtitle()
  }
  score.onplaying = () => {
    // A cold media request can resolve after the camera has moved on.
    if (playing && sound && time < duration && Math.abs(score.currentTime - (time % 42)) > 0.1)
      score.currentTime = time % 42
  }
  function sync() {
    if (!sound || !playing || time >= duration) return
    if (cue !== route) {
      cue = route
      score.src = '/media/' + routes[route].track + '.mp3'
    }
    score.currentTime = time % 42
    if (score.paused) {
      void score.play().catch((e) => {
        if (!sound || !playing || e.name === 'AbortError') return
        toggleSound(false)
        read('.music-note').textContent = t(
          'Audio unavailable. You can retry with the sound button.',
          '音訊無法播放，點音效鍵可再試一次。',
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
    time = Math.min(duration, Math.max(0, (now - from) / 1000))
    paint()
    if (time < duration) frame = requestAnimationFrame(advance)
    else stop()
  }
  function play() {
    if (time >= duration) time = 0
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
    if (time === duration) stop()
    else sync()
    symbol()
  }
  function exit(tryHere = false) {
    if (map.open) map.close()
    stop()
    more.hidden = shade.hidden = true
    if (tryHere && route !== line) {
      const suffix = model.night() ? '?night=1' : ''
      location.assign(root(l) + pathFor(route) + suffix + '#' + captions[track].dataset.station)
      return
    }
    model.cinema()
    if (location.hash === '#ride' || location.hash === '#tour')
      history.replaceState(history.state, '', location.pathname + location.search)
    if (tryHere) {
      visit(track % 5)
      read('h1').tabIndex = -1
      read('h1').focus({ preventScroll: true })
    } else trigger?.focus({ preventScroll: true })
  }
  function setTrip(all: boolean) {
    trigger = all ? tour : open
    const key = all ? '#tour' : '#ride'
    if (location.hash !== key)
      history.replaceState(history.state, '', location.pathname + location.search + key)
    duration = all ? 126 : 42
    seek.max = String(duration)
    seat.setAttribute(
      'aria-label',
      all ? t('Three lines, 15 projects', '三條路線，15 件作品') : routes[line].name[l],
    )
    track = -1
  }
  function start(all: boolean) {
    cancelAnimationFrame(frame)
    setTrip(all)
    time = 0
    play()
    pause.focus({ preventScroll: true })
  }
  // The fold-out map is also a chapter list. Closing it preserves the
  // playback state. A paused rider lands on the exhibit itself.
  let resume = false
  timetable.onclick = () => {
    resume = playing
    if (playing) stop()
    jumps.forEach((b, i) => {
      if (i === track) b.setAttribute('aria-current', 'step')
      else b.removeAttribute('aria-current')
    })
    map.showModal()
    jumps[track].focus({ preventScroll: true })
    jumps[track].scrollIntoView({ block: 'nearest' })
  }
  map.onclose = () => {
    if (resume && !seat.hidden && !document.hidden) play()
    resume = false
  }
  read('[data-fold]').onclick = () => map.close()
  map.onclick = (e) => {
    if (e.target !== map) return
    const b = map.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) map.close()
  }
  for (const [index, b] of jumps.entries())
    b.onclick = () => {
      if (index >= 5 && duration === 42) setTrip(true)
      jump((index + (resume ? 0.15 : 0.5)) * rate)
      map.close()
    }
  open.onclick = () => start(false)
  tour.onclick = () => start(true)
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
  next.onclick = () => jump(Math.min(duration === 42 ? 4 : 14, track + 1) * rate)
  document.addEventListener('keydown', (e) => {
    if (seat.hidden || map.open || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Escape') exit()
    else if (!playing && ['a', 'd'].includes(e.key.toLowerCase()))
      model.look(e.key.toLowerCase() === 'a' ? 0.231 : -0.231)
    else if (e.key === 'ArrowRight' && e.target !== seek)
      jump(Math.min(duration === 42 ? 4 : 14, track + 1) * rate)
    else if (e.key === 'ArrowLeft' && e.target !== seek) jump(Math.max(0, track - 1) * rate)
    else return
    e.preventDefault()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) stop()
    if (document.hidden) resume = false
  })
}
