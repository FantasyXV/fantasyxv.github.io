import { type Lang } from '../../content/profile'
import { tonePath } from '../models'
import { tones } from '../../content/demos'
import { player, waveform } from '../voice/player'
import { icon, switchLang } from '../html'
import { encodeSetup } from '../line/setup'
import { moment, schedule, workshop } from '../line/model'
import type { lineModel } from '../line/miniature'

function speech(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const tray = el.querySelector<HTMLElement>('.tone-sampler')!
  const screen = el.querySelector<SVGElement>('.monitor')!
  const status = tray.querySelector<HTMLElement>('[role=status]')!
  const buttons = [...tray.querySelectorAll<HTMLButtonElement>('[data-voice]')]
  const cursor = screen.querySelector<SVGPathElement>('[data-head]')!
  const all = buttons[0]
  const playLabel = all.innerHTML
  let selected = -2,
    item = -1
  const voice = player(
    (event) => {
      if (!event) {
        for (const btn of buttons) btn.classList.remove('playing')
        selected = -2
        item = -1
        all.innerHTML = playLabel
        cursor.style.opacity = '0'
        return
      }
      const { index, at, samples } = event
      if (item !== index) {
        item = index
        const tone = tones[index]
        screen.removeAttribute('hidden')
        for (const btn of buttons)
          btn.classList.toggle(
            'playing',
            Number(btn.dataset.voice) === index || (Number(btn.dataset.voice) === -1 && selected === -1),
          )
        screen.querySelector('[data-preview-han]')!.textContent = tone.han
        screen.querySelector('[data-preview-pinyin]')!.textContent = tone.pinyin
        screen.querySelector('[data-preview-meaning]')!.textContent = tone.gloss[l]
        const wave = screen.querySelector('path[data-wave]')!
        if (samples) wave.setAttribute('d', waveform(samples, 234, 42))
        else {
          wave.setAttribute('d', tonePath(tone.hz))
          wave.setAttribute('transform', 'scale(.65 .58) translate(-12 -92)')
          wave.setAttribute('style', 'stroke-width:5')
        }
        status.className = 'sr'
        status.textContent = tone.pinyin + ' · ' + tone.gloss[l]
        cursor.style.opacity = '1'
      }
      cursor.setAttribute('transform', 'translate(' + at * 234 + ' 0)')
    },
    () => {
      status.textContent = t(
        'Audio unavailable. Select a tone again to retry.',
        '聲音載入失敗，請再次點選聲調。',
      )
      status.className = 'audio-alert'
    },
  )
  for (const button of buttons)
    button.onclick = () => {
      const index = Number(button.dataset.voice)
      if (index === -1 && selected === -1) {
        voice.stop()
        return
      }
      status.className = 'sr'
      void voice.play(index)
      if (status.classList.contains('audio-alert')) return
      selected = index
      if (index === -1) {
        all.innerHTML = icon('stop') + '<span>' + t('Stop', '停止') + '</span>'
      }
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
  const rates = bar.querySelectorAll<HTMLButtonElement>('[data-rate]')
  const launch = el.querySelector<HTMLAnchorElement>('.launch')!
  const img = show.querySelector<HTMLImageElement>('img')!,
    canvas = show.querySelector<HTMLCanvasElement>('canvas')!
  let model: ReturnType<typeof lineModel> | undefined, ready: Promise<void> | undefined
  let run = schedule(workshop),
    at = 7.25,
    id = 0,
    prev = 0,
    version = 0
  function paint() {
    const frame = moment(run, at)
    model?.pose(frame, -1, 0, 0.38, 0.5)
    done.textContent = frame.done + ' / ' + run.line.batch + t(' finished', ' 完工')
    time.textContent = +at.toFixed(1) + ' / ' + run.duration + t(' s', ' 秒')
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
    img.hidden = false
    el.classList.add('bench-static')
    feedback.className = 'bench-result'
    feedback.textContent = t(
      'Live counts with a still image. Open the editor to use the floor plan.',
      '靜態示意圖搭配即時統計。請開啟編輯器操作平面圖。',
    )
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
  button.onclick = () => (id ? stop() : void play(result.hidden))
  for (const rate of rates)
    rate.onclick = () => {
      if (rate.getAttribute('aria-pressed') === 'true' && id) return
      stop()
      rates.forEach((b) => b.setAttribute('aria-pressed', String(rate === b)))
      const line = structuredClone(workshop)
      line.stations[2].value = Number(rate.dataset.rate)
      run = schedule(line)
      // Open at the original blockage with the visitor's mill setting.
      launch.search =
        line.stations[2].value === workshop.stations[2].value
          ? ''
          : '?line=' + encodeSetup({ origin: 'mill', line, selected: 2, part: 5, time: 8, view: 'model' })
      void play(true)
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
