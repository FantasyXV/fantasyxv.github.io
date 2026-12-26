import { demoLink } from '../browser/demo-link'
import { switchLang, icon } from '../html'
import type { StationOptions } from '../studies/boot'
import { cutLink, end, minimum, opening, receipt, restoreCut, runtime, seconds, source } from './edit'
import { project } from './shots'

export function start({ l, root, initial, select }: StationOptions) {
  const t = switchLang(l)
  const names = source(l)
  const get = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
  const buttons = (s: string) => [...root.querySelectorAll<HTMLButtonElement>(s)]
  const play = get<HTMLButtonElement>('[data-preview-start]'),
    screen = get<HTMLCanvasElement>('[data-preview-reel]')
  const ctx = screen.getContext('2d', { alpha: false })
  if (!ctx) throw Error('Canvas not available')
  const view = project(screen.width)
  const poster = get('[data-negative]'),
    central = get<HTMLButtonElement>('[data-view]')
  const meter = get<HTMLInputElement>('[data-needle]'),
    clock = get('[data-clock]'),
    length = get('[data-total]')
  const volume = get<HTMLButtonElement>('[data-audible]'),
    now = get('[data-edit-live]'),
    msg = get('[data-edit-status]')
  const [earlier, later] = buttons('[data-order]'),
    strip = buttons('[data-film-shot]'),
    takes = buttons('[data-lens]')
  const trims = [...root.querySelectorAll<HTMLInputElement>('[data-trim]')]
  const show = get<HTMLAnchorElement>('[data-cut-file]'),
    save = get<HTMLButtonElement>('[data-export]')
  const saveTitle = save.innerHTML
  const params = new URLSearchParams(location.search)
  const code = params.get('cut')
  const restored = code ? restoreCut(code, initial) : null
  let shots = restored ?? opening(initial)
  let audible = params.get('mute') !== '1' && !!window.AudioContext
  let active = 0,
    displayed = 0,
    tick = 0,
    frame = 0,
    performing = false,
    run = 0
  let edited = true
  let context: AudioContext | undefined,
    track: Promise<AudioBuffer> | undefined,
    music: AudioBufferSourceNode | undefined
  let job: AbortController | undefined
  function shareEdit() {
    const cursor = '&shot=' + (active + 1) + '&ms=' + Math.round(tick * 100)
    return cutLink(shots, audible) + cursor + (edited ? '' : '&resume=1')
  }
  demoLink(l, shareEdit, code !== null && !restored)
  poster.hidden = true
  screen.hidden = false
  const canExport = !!(window.VideoEncoder && window.VideoFrame)
  if (!canExport) {
    save.hidden = true
    msg.textContent = t(
      'Video export unavailable on this browser. You can save a frame or share your edit.',
      '此瀏覽器無法輸出影片，可以儲存單格或分享剪輯。',
    )
  }
  if (!window.AudioContext) volume.hidden = true
  function picture(at: number) {
    tick = at
    const i = view.render(ctx!, shots, at)
    displayed = shots[i].id
    const a = names[displayed]
    if (screen.getAttribute('aria-label') !== a[1]) screen.setAttribute('aria-label', a[1])
    for (const [j, b] of strip.entries()) b.classList.toggle('on-air', j === i)
    meter.value = String(Math.round(at))
    clock.textContent = (at / 10).toFixed(1)
    meter.setAttribute('aria-valuetext', a[0] + ' · ' + seconds(at))
    meter.style.setProperty('--playhead', (100 * at) / runtime(shots) + '%')
  }
  function mute() {
    if (music) {
      music.stop()
      music.disconnect()
      music = undefined
    }
  }
  function stop() {
    run++
    cancelAnimationFrame(frame)
    mute()
    performing = false
    play.innerHTML = icon('play')
    play.setAttribute('aria-label', t('Play film', '播放影片'))
    central.hidden = false
  }
  function needle(at: number) {
    stop()
    edited = false
    picture(at)
  }
  function listen() {
    const c = (context ??= new AudioContext())
    track ??= fetch('/media/harbor.mp3')
      .then(async (r) => {
        if (!r.ok) throw Error('Music unavailable')
        return c.decodeAudioData(await r.arrayBuffer())
      })
      .catch((e) => {
        track = undefined
        throw e
      })
    return track
  }
  async function startFilm() {
    if (performing) {
      stop()
      return
    }
    const cycle = ++run
    const total = runtime(shots)
    const from = edited || tick >= total ? 0 : tick
    performing = true
    edited = false
    play.innerHTML = icon('pause')
    play.setAttribute('aria-label', t('Pause film', '暫停影片'))
    central.hidden = true
    picture(from)
    if (audible) {
      try {
        const buffer = listen()
        const [clip] = await Promise.all([buffer, context!.resume()])
        if (cycle !== run) return
        const c = context!
        music = c.createBufferSource()
        music.buffer = clip
        const volume = c.createGain()
        const secondsLeft = (total - from) / 10,
          at = c.currentTime
        volume.gain.value = 0.78
        volume.gain.setValueAtTime(0.78, Math.max(at, at + secondsLeft - 0.72))
        volume.gain.linearRampToValueAtTime(0, at + secondsLeft)
        music.connect(volume).connect(c.destination)
        music.start(at, from / 10, secondsLeft)
      } catch (e) {
        if (cycle !== run) return
        console.warn('Preview music unavailable', e)
        mute()
        audible = false
        soundLabel()
        msg.textContent = t('Music unavailable. Playing the silent cut.', '無法載入音樂，播放無聲版。')
      }
    }
    const start = performance.now()
    function next(time: number) {
      if (cycle !== run) return
      picture(Math.min(total, from + Math.max(0, time - start) / 100))
      if (tick < total) frame = requestAnimationFrame(next)
      else stop()
    }
    frame = requestAnimationFrame(next)
  }
  play.onclick = () => void startFilm()
  central.onclick = (e) => {
    if (e.detail === 0) play.focus({ preventScroll: true })
    void startFilm()
  }
  get('[data-rewind]').onclick = () => needle(0)
  meter.oninput = () => needle(meter.valueAsNumber)
  function soundLabel() {
    volume.setAttribute('aria-pressed', String(audible))
    volume.innerHTML = icon(audible ? 'audio' : 'mute')
    get('[data-sound-label] span').textContent = audible ? t('Salt Light', '鹽光') : t('Silent', '無聲')
  }
  function cancel() {
    if (job) {
      job.abort()
      job = undefined
      save.innerHTML = saveTitle
    }
    if (canExport) msg.textContent = ''
    if (!show.hidden) {
      URL.revokeObjectURL(show.href)
      show.removeAttribute('href')
      show.hidden = true
    }
  }
  volume.onclick = () => {
    cancel()
    const wasPlaying = performing
    stop()
    audible = !audible
    soundLabel()
    if (wasPlaying) void startFilm()
  }
  soundLabel()
  function focusShot(i: number, edge?: number) {
    stop()
    active = i
    edited = true
    const s = shots[i]
    earlier.disabled = i === 0
    later.disabled = i === 2
    get('[data-position]').textContent = '0' + (i + 1)
    get('[data-current]').textContent = names[s.id][0]
    const time = runtime(shots)
    length.textContent = get('[data-log-time]').textContent = seconds(time)
    meter.max = String(time)
    get('[data-length]').textContent = seconds(s.end - s.start)
    get('[data-receipt]').innerHTML = receipt(l, shots)
    function thumbnail(button: HTMLButtonElement, id: number, close: boolean, checked: boolean) {
      button.setAttribute('aria-pressed', String(checked))
      const image = button.querySelector('img')!
      const path = '/images/cinema/' + id + (close ? 'b' : 'a') + '.webp'
      if (image.getAttribute('src') !== path) image.src = path
    }
    for (const [k, b] of strip.entries()) {
      const scene = shots[k]
      const name = names[scene.id][0]
      thumbnail(b, scene.id, scene.close, k === i)
      b.querySelector('b')!.textContent = '0' + (k + 1) + '  ' + name
      b.querySelector('span>span')!.textContent = seconds(scene.end - scene.start)
    }
    for (const [k, button] of takes.entries()) thumbnail(button, s.id, k === 1, Number(s.close) === k)
    for (const [k, slider] of trims.entries()) {
      slider.min = String(k === 0 ? 0 : s.start + minimum)
      slider.max = String(k === 0 ? s.end - minimum : end)
      slider.value = String(k ? s.end : s.start)
      const text = seconds(slider.valueAsNumber)
      slider.setAttribute('aria-valuetext', text)
      slider.nextElementSibling!.textContent = text
    }
    now.textContent = i + 1 + ' · ' + names[s.id][0] + ' · ' + seconds(s.end - s.start)
    const start = runtime(shots.slice(0, i))
    const span = s.end - s.start
    picture(start + (edge === undefined ? span * 0.52 : edge ? span - 1 / 3 : 0))
    select(shots[0].id)
  }
  function move(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || to > 2) return
    cancel()
    const item = shots.splice(from, 1)[0]
    shots.splice(to, 0, item)
    focusShot(to)
    if (document.activeElement?.matches('[data-order]:disabled')) strip[to].focus({ preventScroll: true })
  }
  let dragging = -1
  for (const [i, b] of strip.entries()) {
    b.onclick = () => focusShot(i)
    b.ondragstart = (e) => {
      dragging = i
      e.dataTransfer!.setData('text/plain', names[shots[i].id][0])
      e.dataTransfer!.effectAllowed = 'move'
    }
    b.ondragover = (e) => {
      if (dragging !== -1) {
        e.preventDefault()
        b.classList.add('aim')
      }
    }
    b.ondragleave = () => b.classList.remove('aim')
    b.ondrop = (e) => {
      e.preventDefault()
      move(dragging, i)
    }
    b.ondragend = () => {
      dragging = -1
      strip.forEach((x) => x.classList.remove('aim'))
    }
  }
  earlier.onclick = () => move(active, active - 1)
  later.onclick = () => move(active, active + 1)
  takes.forEach(
    (b, i) =>
      (b.onclick = () => {
        cancel()
        shots[active].close = i === 1
        focusShot(active)
      }),
  )
  trims.forEach(
    (input, i) =>
      (input.oninput = () => {
        cancel()
        shots[active][i ? 'end' : 'start'] = input.valueAsNumber
        focusShot(active, i)
      }),
  )
  get('[data-restore]').onclick = () => {
    cancel()
    shots = opening(initial)
    audible = !!window.AudioContext
    soundLabel()
    focusShot(0)
  }
  get('[data-png]').onclick = () => {
    stop()
    const a = document.createElement('a')
    a.href = screen.toDataURL('image/png')
    a.download = 'Dusk-' + names[displayed][0] + '.png'
    a.click()
  }
  save.onclick = async () => {
    if (job) {
      cancel()
      return
    }
    stop()
    cancel()
    const next = (job = new AbortController())
    save.innerHTML = icon('stop') + t('Cancel export', '取消輸出')
    msg.textContent = t('Preparing film…', '準備影片中…')
    try {
      const [{ encode }, clip] = await Promise.all([import('./encode'), audible ? listen() : undefined])
      const result = await encode(
        shots.map((s) => ({ ...s })),
        clip,
        next.signal,
        (percent) => {
          msg.textContent = t('Exporting', '輸出中') + ' · ' + Math.floor(percent * 100) + '%'
        },
      )
      if (job !== next) return
      if (!result) {
        msg.textContent = t(
          'No compatible encoder. Save a frame or copy the edit link.',
          '沒有適合的編碼器，請改用儲存畫面或複製連結。',
        )
        return
      }
      const { extension, blob } = result
      show.href = URL.createObjectURL(blob)
      show.download = 'At-dusk.' + extension
      show.querySelector('span')!.textContent =
        t('Save ', '儲存 ') + extension.toUpperCase() + ' · ' + (blob.size / 1e6).toFixed(1) + ' MB'
      show.hidden = false
      msg.textContent = t('Film ready', '影片已完成')
    } catch (error) {
      if (job !== next) return
      console.warn('Film export unavailable', error)
      msg.textContent = t(
        'Export failed. Try again or copy the edit link.',
        '輸出失敗，請重試或複製剪輯連結。',
      )
    } finally {
      if (job === next) {
        job = undefined
        save.innerHTML = saveTitle
      }
    }
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (performing) stop()
      else if (job) cancel()
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  window.addEventListener('pagehide', () => {
    stop()
    cancel()
  })
  const shot = Number(params.get('shot')) - 1
  focusShot(restored && Number.isInteger(shot) && shots[shot] ? shot : 0)
  const ms = Number(params.get('ms') ?? '-1')
  if (restored && Number.isInteger(ms) && ms >= 0 && ms <= runtime(shots) * 100) {
    // Opening a link never plays the film. Play resumes a paused preview
    // or starts the complete cut if this was a trim or shot selection.
    edited = params.get('resume') !== '1'
    picture(ms / 100)
  }
}
