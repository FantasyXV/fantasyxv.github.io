import type { exhibit, Exhibit } from './exhibit'
import { pitch } from '../models'
import { tones } from '../../content/demos'
import { switchLang } from '../html'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')
let audio: AudioContext | undefined

// Four illustrative pitch contours. No microphone, speaker recording or network request.
async function playTones() {
  audio ??= new AudioContext()
  await audio.resume()
  const start = audio.currentTime
  for (const [i, tone] of tones.entries()) {
    const osc = audio.createOscillator(),
      gain = audio.createGain()
    const when = start + i * 0.61
    osc.type = 'sine'
    osc.frequency.setValueCurveAtTime(
      Float32Array.from({ length: 81 }, (_, i) => pitch(tone.hz, i / 80)),
      when,
      0.52,
    )
    gain.gain
      .setValueAtTime(0, when)
      .linearRampToValueAtTime(0.12, when + 0.04)
      .setValueAtTime(0.12, when + 0.39)
      .linearRampToValueAtTime(0, when + 0.52)
    osc.connect(gain).connect(audio.destination)
    osc.start(when)
    osc.stop(when + 0.53)
  }
}

export function gallery(stage: HTMLElement) {
  const dialog = stage.closest('dialog')!
  const root = stage.closest('figure')!
  const canvas = stage.querySelector('canvas')!,
    poster = stage.querySelector('img')!
  const tools = root.querySelector<HTMLElement>('.focus-tools')!
  const play = root.querySelector<HTMLButtonElement>('.exhibit-play')!
  const label = play.querySelector('span')!
  const rotate = root.querySelector<HTMLButtonElement>('.exhibit-rotate')!
  const link = root.querySelector<HTMLAnchorElement>('.exhibit-link')!
  const status = root.querySelector<HTMLElement>('[data-gallery-status]')!
  const selector = root.querySelector<HTMLElement>('.selector')!
  const buttons = [...selector.querySelectorAll<HTMLButtonElement>('[data-piece]')]
  const description = poster.alt
  let model: ReturnType<typeof exhibit> | undefined
  let loading: Promise<void> | undefined
  let active: Exhibit = 'overview',
    progress = 0,
    orbit = 0,
    serial = 0
  let gesture: { x: number; y: number; start: number } | null = null
  selector.hidden = false

  function still() {
    model = undefined
    poster.hidden = false
    canvas.hidden = true
    poster.src = '/images/' + (active === 'overview' ? 'overview' : active + '-studio') + '.webp'
    rotate.hidden = play.hidden = true
    stage.style.cursor = 'default'
  }
  const render = () => model?.pose(active, progress, orbit)
  function prepare() {
    if (loading) return loading
    loading = (async () => {
      try {
        if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) {
          still()
          return
        }
        const { exhibit } = await import('./exhibit')
        model = exhibit(canvas)
        const resize = () => {
          if (!model || !stage.clientWidth) return
          model.resize(stage.clientWidth, stage.clientHeight, Math.min(devicePixelRatio, 1.6))
          render()
        }
        resize()
        new ResizeObserver(resize).observe(stage)
        poster.hidden = true
        canvas.hidden = false
      } catch (err) {
        console.warn('Using static project views.', err)
        still()
      }
    })()
    return loading
  }
  canvas.addEventListener('webglcontextlost', () => {
    serial++
    still()
  })

  function animate(duration: number, frame: (u: number) => void, done: () => void) {
    const current = ++serial
    const start = performance.now()
    function step(time: number) {
      if (current !== serial) return
      const progress = motion.matches ? 1 : Math.min(1, Math.max(0, (time - start) / duration))
      frame(progress)
      if (progress < 1) requestAnimationFrame(step)
      else done()
    }
    step(start)
  }
  async function choose(b: HTMLButtonElement, keyboard = false) {
    const token = ++serial
    if (audio && audio.state !== 'closed') void audio.close().catch((err) => console.warn(err))
    audio = undefined
    const next = b.dataset.piece as Exhibit
    dialog
      .querySelectorAll<HTMLElement>('[data-story]')
      .forEach((el) => (el.hidden = el.dataset.story !== next))
    buttons.forEach((v) => v.setAttribute('aria-pressed', String(b === v)))
    root.classList.toggle('focused', next !== 'overview')
    tools.hidden = next === 'overview'
    play.disabled = true
    label.textContent = b.dataset.action!
    link.href = b.dataset.href!
    poster.alt = next === 'overview' ? description : b.textContent!
    status.textContent = b.textContent
    await prepare()
    if (token !== serial) return
    const from = model?.transforms()
    active = next
    progress = orbit = 0
    stage.style.cursor = active === 'overview' ? 'pointer' : 'grab'
    if (!model) {
      still()
      if (keyboard && !tools.hidden) link.focus({ preventScroll: true })
      return
    }
    animate(
      425,
      (u) => model?.pose(active, 0, 0, from, u * u * (3 - 2 * u)),
      () => {
        play.disabled = false
        if (keyboard && !tools.hidden) play.focus({ preventScroll: true })
      },
    )
  }
  buttons.forEach((b) => (b.onclick = (e) => void choose(b, e.detail === 0)))
  for (const pin of document.querySelectorAll<HTMLButtonElement>('[data-studio]')) {
    pin.onclick = () => {
      dialog.showModal()
      const target = buttons.find((b) => b.dataset.piece === pin.dataset.studio)!
      stage.style.cursor = 'progress'
      void choose(target)
    }
  }
  dialog.addEventListener('close', () => {
    serial++
    if (audio && audio.state !== 'closed') void audio.close().catch((err) => console.warn(err))
    audio = undefined
  })
  function pickAt(x: number, y: number) {
    const rect = stage.getBoundingClientRect()
    return model?.pick((x - rect.left) / rect.width, (y - rect.top) / rect.height)
  }
  stage.onpointerenter = () => void prepare()
  selector.onpointerenter = () => void prepare()
  stage.onpointerdown = (e) => {
    if (e.button !== 0) return
    void prepare()
    stage.setPointerCapture(e.pointerId)
    gesture = { x: e.clientX, y: e.clientY, start: orbit }
  }
  stage.onpointermove = (e) => {
    if (active === 'overview' && model) {
      const key = pickAt(e.clientX, e.clientY)
      stage.style.cursor = key ? 'pointer' : 'default'
      buttons.forEach((b) => b.classList.toggle('aim', b.dataset.piece === key))
    } else if (gesture && active !== 'overview' && model) {
      orbit = Math.max(
        -0.94,
        Math.min(1.1, gesture.start + ((gesture.x - e.clientX) * 3.5) / stage.clientWidth),
      )
      if (!play.disabled) render()
    }
  }
  stage.onpointerleave = () => buttons.forEach((b) => b.classList.remove('aim'))
  stage.onpointercancel = () => {
    gesture = null
  }
  stage.onpointerup = async (e) => {
    const tap = gesture && Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) < 10
    gesture = null
    if (active !== 'overview' || !tap) return
    const token = serial
    await prepare()
    if (token !== serial) return
    const hit = pickAt(e.clientX, e.clientY)
    const b = buttons.find((b) => b.dataset.piece === hit)
    if (b) void choose(b)
  }
  play.onclick = () => {
    const reverse = active !== 'factory' && active !== 'voice' && progress === 1
    const action = buttons.find((b) => b.dataset.piece === active)!.dataset.action!
    if (active === 'voice' && audio) void audio.close().catch((err) => console.warn(err))
    audio = undefined
    if (active === 'voice')
      void playTones().catch(() => {
        label.textContent = t('Audio unavailable', '音訊無法播放')
      })
    play.disabled = true
    animate(
      active === 'voice' ? 2440 : active === 'robot' ? 3050 : 2050,
      (u) => {
        progress = reverse ? 1 - u : u
        render()
      },
      () => {
        play.disabled = false
        label.textContent =
          progress && active === 'robot'
            ? t('Place back', '放回原位')
            : progress && active === 'town'
              ? t('Walk home', '回家')
              : action
      },
    )
  }
  rotate.onclick = () => {
    orbit = orbit < 0 ? 0 : orbit === 0 ? 0.7 : -0.55
    render()
  }
}
