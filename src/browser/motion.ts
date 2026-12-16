import { switchLang } from '../html'
import type { Lang } from '../../content/profile'

export function setupRobot(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const transport = document.querySelector<HTMLElement>('.robot-transport')!
  const slide = transport.querySelector<HTMLInputElement>('#pose')!
  const step = transport.querySelector<HTMLElement>('[data-stage]')!
  const stages = [
    t('Ready', '待命'),
    t('Approach', '接近'),
    t('Grip', '夾取'),
    t('Lift', '抬起'),
    t('Carry', '搬運'),
    t('Lower', '放下'),
    t('Release', '放開'),
    t('Retract', '收回'),
    t('Placed', '就位'),
  ]
  const phases = [0, 0.16, 0.24, 0.34, 0.66, 0.76, 0.84]
  let reverse = false
  const controls = document.querySelector<HTMLElement>('.machine-controls')!
  const poster = el.querySelector('img')!,
    canvas = el.querySelector('canvas')!
  const play = controls.querySelector<HTMLButtonElement>('[data-play]')!
  const rotate = controls.querySelector<HTMLButtonElement>('[data-rotate]')!
  const reset = controls.querySelector<HTMLButtonElement>('[data-reset]')!
  const status = document.querySelector('[data-phase]')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const label = play.querySelector('span')!,
    startText = label.textContent
  let model: ReturnType<typeof import('./arm').robot> | undefined
  let pending: Promise<void> | undefined
  let angle = 0,
    position = 0,
    serial = 0
  transport.hidden = false
  function readout() {
    const progress = Math.round(position * 100)
    const time = reverse ? 1 - position : position
    const name =
      position === 1
        ? stages[8]
        : position === 0
          ? stages[0]
          : stages[phases.filter((limit) => time > limit).length]
    if (slide.valueAsNumber !== progress) slide.value = String(progress)
    if (step.textContent !== name) step.textContent = name
    slide.setAttribute('aria-valuetext', name + ' · ' + progress + '%')
  }
  function paint() {
    readout()
    if (model) model.pose(position, angle)
    else {
      const next =
        position >= 0.75
          ? '/images/placed.webp'
          : position >= 0.25
            ? '/images/carry.webp'
            : '/images/arm.webp'
      if (!poster.src.endsWith(next)) poster.src = next
    }
  }
  function fallback() {
    model = undefined
    canvas.hidden = true
    poster.hidden = false
    rotate.hidden = true
    slide.step = '50'
    position = Math.round(position * 2) / 2
    paint()
    update()
    el.style.cursor = 'default'
  }
  function prepare() {
    if (pending) return pending
    pending = (async () => {
      if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) {
        fallback()
        return
      }
      try {
        const { robot } = await import('./arm')
        model = robot(canvas)
        const size = () => {
          if (!model) return
          model.resize(el.clientWidth, el.clientHeight, Math.min(devicePixelRatio, 1.75))
          paint()
        }
        size()
        canvas.hidden = false
        poster.hidden = true
        new ResizeObserver(size).observe(el)
      } catch (err) {
        console.warn('3D unavailable, using the still sequence.', err)
        fallback()
      }
    })()
    return pending
  }
  canvas.addEventListener('webglcontextlost', () => {
    serial++
    play.disabled = false
    fallback()
  })
  slide.oninput = () => {
    const token = ++serial
    play.disabled = false
    reverse = false
    position = slide.valueAsNumber / 100
    paint()
    update()
    void prepare().then(() => {
      if (token === serial) paint()
    })
  }
  slide.onpointerdown = () => void prepare()
  slide.onfocus = () => void prepare()
  readout()
  el.addEventListener('pointerenter', () => void prepare(), { once: true })
  controls.addEventListener('pointerover', () => void prepare(), { once: true })
  function update() {
    label.textContent =
      position === 1 ? t('Place back', '放回原位') : position === 0 ? startText : t('Continue', '繼續')
    status.textContent =
      position === 1
        ? t('Block on the second marker.', '積木已放到第二個標記。')
        : position === 0
          ? t('Block at the start.', '積木在起點。')
          : step.textContent
    poster.alt = status.textContent
  }
  play.onclick = async () => {
    const token = ++serial
    play.disabled = true
    label.textContent = t('Moving…', '移動中…')
    await prepare()
    if (token !== serial) return
    reverse = position === 1
    const target = reverse ? 0 : 1,
      from = position,
      start = performance.now()
    function frame(now: number) {
      if (serial !== token) return
      const phase =
        reduced.matches || !model
          ? 1
          : Math.min(1, Math.max(0, (now - start) / (3050 * Math.abs(target - from))))
      position = phase === 1 ? target : from + (target - from) * phase
      paint()
      if (phase < 1) requestAnimationFrame(frame)
      else {
        update()
        play.disabled = false
      }
    }
    frame(start)
  }
  rotate.onclick = async () => {
    await prepare()
    angle = angle < 0 ? 0 : angle === 0 ? 0.52 : -0.48
    paint()
  }
  reset.onclick = () => {
    serial++
    angle = 0
    position = 0
    play.disabled = false
    update()
    paint()
  }
  let grab: { x: number; angle: number } | null = null
  el.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    void prepare()
    grab = { x: e.clientX, angle }
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove = (e) => {
    if (!grab) return
    angle = Math.max(-0.65, Math.min(0.76, grab.angle + ((grab.x - e.clientX) * 3) / el.clientWidth))
    if (!play.disabled) paint()
  }
  el.onlostpointercapture = () => {
    grab = null
  }
}
