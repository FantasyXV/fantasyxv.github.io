import { type Lang } from '../../content/profile'
import { phrases, queryFor } from '../../content/mandarin'
import { runs } from '../../content/recognition-runs'
import { waveform } from '../voice/player'
import { phrasePlayer } from '../voice/playback'
import { icon, switchLang } from '../html'
import { encodeSetup } from '../line/setup'
import { moment, schedule, workshop } from '../line/model'
import type { lineModel } from '../line/miniature'

function speech(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const tray = el.querySelector<HTMLElement>('.tone-sampler')!
  const screen = el.querySelector<SVGElement>('.monitor')!
  const status = tray.querySelector<HTMLElement>('[role=status]')!
  const launch = el.querySelector<HTMLAnchorElement>('.launch')!
  const buttons = [...tray.querySelectorAll<HTMLButtonElement>('[data-voice]')]
  const cursor = screen.querySelector<SVGPathElement>('[data-head]')!
  const all = buttons[0]
  const playLabel = all.innerHTML
  const voice = phrasePlayer()
  const p = phrases[0]
  const pinyin = [runs.ticket.syllables[0].split(' '), p.pinyin.split(' ')]
  let selected = -2
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  for (const button of buttons)
    button.onclick = () => {
      const index = Number(button.dataset.voice)
      if (index === selected) {
        voice.stop()
        return
      }
      voice.stop()
      selected = index
      launch.search = queryFor(p)
      if (index === -1) all.innerHTML = icon('stop') + '<span>' + t('Stop', '停止') + '</span>'
      let last = -1
      voice.play(
        p,
        index === -1 ? {} : { syllable: index },
        (event) => {
          if (!event) {
            selected = -2
            all.innerHTML = playLabel
            cursor.style.opacity = '0'
            for (const btn of buttons) btn.classList.remove('playing')
            return
          }
          const { take, syllable, at, samples } = event
          const key = take * 10 + syllable
          if (last !== key) {
            screen.removeAttribute('hidden')
            const sound = pinyin[take][syllable]
            for (const btn of buttons)
              btn.classList.toggle(
                'playing',
                Number(btn.dataset.voice) === syllable || (btn === all && index === -1),
              )
            screen.querySelector('[data-preview-han]')!.textContent = p.han[syllable]
            screen.querySelector('[data-preview-pinyin]')!.textContent = sound
            screen.querySelector('[data-preview-meaning]')!.textContent = take
              ? t('Reference', '參考讀音')
              : t('Edited take', '改音版')
            if (samples && Math.floor(last / 10) !== take)
              screen.querySelector('path[data-wave]')!.setAttribute('d', waveform(samples, 234, 42))
            status.className = 'sr'
            status.textContent = p.han[syllable] + ' · ' + sound
            cursor.style.opacity = quiet.matches ? '0' : '1'
            last = key
          }
          if (!quiet.matches) cursor.setAttribute('transform', 'translate(' + at * 234 + ' 0)')
        },
        () => {
          status.className = 'audio-alert'
          status.textContent = t('Audio unavailable. Choose a word to retry.', '聲音載入失敗，請再點一次。')
        },
      )
    }
  tray.hidden = false
  return voice.stop
}

function factory(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const show = el.querySelector<HTMLElement>('.bench-sampler')!
  const bar = el.querySelector<HTMLElement>('.bench-footer')!
  const feedback = el.querySelector<HTMLElement>('.bench-result')!
  const result = show.querySelector<HTMLElement>('.bench-readout')!
  const done = result.querySelector<HTMLElement>('[data-preview-finished]')!
  const time = result.querySelector<HTMLElement>('[data-preview-time]')!
  const button = bar.querySelector<HTMLButtonElement>('[data-batch]')!
  const scrub = bar.querySelector<HTMLInputElement>('[data-when]')!
  const inspect = el.querySelector<HTMLButtonElement>('[data-find-part]')!
  const tag = el.querySelector<HTMLElement>('.part-mark')!
  const rates = bar.querySelectorAll<HTMLButtonElement>('[data-rate]')
  const launch = el.querySelector<HTMLAnchorElement>('.launch')!
  const img = show.querySelector<HTMLImageElement>('img')!,
    canvas = show.querySelector<HTMLCanvasElement>('canvas')!
  let model: ReturnType<typeof lineModel> | undefined, ready: Promise<void> | undefined
  const normal = schedule(workshop)
  const focus = normal.block!
  const step = t(' s', ' 秒')
  const still = t(
    'Live counts with a still image. Open the editor to use the floor plan.',
    '靜態示意圖搭配即時統計。請開啟編輯器操作平面圖。',
  )
  let run = normal,
    at = 7.25,
    pinned = false,
    id = 0,
    prev = 0,
    version = 0
  function paint() {
    const frame = moment(run, at)
    const sameTime = at === focus.at
    const position = model?.pose(frame, -1, focus.id, 0.38, 0.5)
    const station = frame.stations.findIndex((items) => items.some((part) => part.id === focus.id))
    const held = station === 0 && frame.stations[0].some((u) => u.id === focus.id && u.state === 'held')
    const task = held
      ? t('Belt stopped', '輸送帶停住')
      : ([t('Belt', '輸送中'), t('In queue', '排隊中'), t('Milling', '銑削中'), t('Inspection', '檢驗中')][
          station
        ] ?? (frame.done >= focus.id ? t('Finished', '已完工') : t('Waiting', '未入線')))
    const part = 'U' + focus.id + ' · ' + task
    tag.hidden = !position || result.hidden
    if (position) {
      if (tag.textContent !== part) tag.textContent = part
      tag.classList.toggle('held', held)
      tag.classList.toggle('near-start', position.x < 0.21)
      tag.classList.toggle('near-end', position.x > 0.78)
      tag.style.left = position.x * 100 + '%'
      tag.style.top = position.y * 100 + '%'
    }
    inspect.classList.toggle('located', sameTime)
    scrub.max = String(run.duration)
    scrub.value = String(at)
    scrub.setAttribute('aria-valuetext', +at.toFixed(2) + step + ' · ' + part)
    scrub.style.setProperty('--played', (100 * at) / run.duration + '%')
    done.textContent = frame.done + ' / ' + run.line.batch + t(' finished', ' 完工')
    time.textContent = +at.toFixed(1) + ' / ' + run.duration + step
    if (pinned)
      feedback.textContent =
        part + ' · ' + time.textContent + (el.classList.contains('bench-static') ? ' · ' + still : '')
  }
  function resize() {
    if (!model || !show.clientWidth) return
    model.resize(show.clientWidth, show.clientHeight, Math.min(devicePixelRatio, 1.75))
    paint()
  }
  function fallback() {
    model?.dispose()
    model = undefined
    canvas.hidden = true
    tag.hidden = true
    img.hidden = false
    el.classList.add('bench-static')
    feedback.className = 'bench-result'
    feedback.textContent = still
    paint()
  }
  canvas.addEventListener('webglcontextlost', () => {
    stop()
    fallback()
  })
  async function prepare() {
    if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) return fallback()
    try {
      const { lineModel } = await import('../line/miniature')
      model = lineModel(canvas)
      model.layout(workshop)
      img.hidden = true
      canvas.hidden = false
      resize()
      new ResizeObserver(resize).observe(show)
    } catch (error) {
      console.warn('3D preview unavailable', error)
      fallback()
    }
  }
  function stop() {
    version++
    cancelAnimationFrame(id)
    id = 0
    button.disabled = false
    const text = at >= run.duration ? t('Replay', '重播') : t('Run batch', '播放批次')
    button.innerHTML = icon('play') + '<span>' + text + '</span>'
  }
  function link(time: number) {
    launch.search =
      time === focus.at && run.line.stations[2].value === workshop.stations[2].value
        ? ''
        : '?line=' +
          encodeSetup({ origin: 'mill', line: run.line, selected: 2, part: focus.id, time, view: 'model' })
  }
  function freeze(tick: number) {
    at = tick
    stop()
    pinned = true
    result.hidden = false
    link(tick)
    paint()
    // The clock and station labels work while the geometry downloads.
    ready ??= prepare()
  }
  function tick(now: number) {
    at = Math.min(run.duration, at + Math.max(0, now - prev) / 250)
    prev = now
    paint()
    if (at < run.duration) id = requestAnimationFrame(tick)
    else {
      stop()
      if (model)
        feedback.textContent = t(
          `Eight parts finished in ${run.duration} seconds.`,
          `八件全數完工，耗時 ${run.duration} 秒。`,
        )
    }
  }
  async function play(restart = false) {
    pinned = false
    link(focus.at)
    const token = ++version
    button.disabled = true
    button.querySelector('span')!.textContent = t('Loading…', '準備中…')
    await (ready ??= prepare())
    if (token !== version) return
    result.hidden = false
    button.disabled = false
    if (restart || at === run.duration) at = 0
    button.innerHTML = icon('pause') + '<span>' + t('Pause', '暫停') + '</span>'
    prev = performance.now()
    id = requestAnimationFrame(tick)
  }
  button.onclick = () => (id ? freeze(at) : void play(result.hidden))
  inspect.hidden = false
  inspect.onclick = () => freeze(focus.at)
  scrub.oninput = () => freeze(scrub.valueAsNumber)
  for (const rate of rates)
    rate.onclick = () => {
      if (rate.getAttribute('aria-pressed') === 'true' && id) return
      stop()
      rates.forEach((b) => b.setAttribute('aria-pressed', String(rate === b)))
      const line = structuredClone(workshop)
      line.stations[2].value = Number(rate.dataset.rate)
      run = schedule(line)
      // Scrubbers compare the same instant. Movie playback restarts the batch.
      if (pinned) freeze(Math.min(at, run.duration))
      else void play(true)
    }
  bar.hidden = false
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && (id || button.disabled)) stop()
  }).observe(el)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  return stop
}

export function previews(l: Lang) {
  const haltVoice = speech(document.querySelector<HTMLElement>('.speech-plate')!, l)
  const haltLine = factory(document.querySelector<HTMLElement>('.factory-plate')!, l)
  const halt = () => {
    haltVoice()
    haltLine()
  }
  document.querySelector('.view-toggle')!.addEventListener('click', halt)
  for (const layer of document.querySelectorAll('dialog')) layer.addEventListener('beforetoggle', halt)
}
