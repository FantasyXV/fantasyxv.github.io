import './extras'
import { previews } from './previews'
import { switchLang } from '../html'
import { attachDemo, connectFilm } from './demos'
import { gallery } from './gallery'
import { studioWindow } from './window'
const desk = document.querySelector<HTMLElement>('[data-gallery]')
if (desk) {
  gallery(desk)
  studioWindow()
  previews(document.documentElement.lang === 'en' ? 'en' : 'zh')
}
const demo = document.querySelector<HTMLElement>('[data-demo]')
if (demo) attachDemo(demo, document.documentElement.lang === 'en' ? 'en' : 'zh')
const film = document.querySelector<HTMLElement>('#film')
if (film) connectFilm(film)
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')
const voiceLab = document.querySelector<HTMLElement>('.voice-lab')
if (voiceLab) {
  void import('../voice/controller')
    .then(({ startVoice }) => startVoice(voiceLab, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('Pitch exercise unavailable', error)
      voiceLab.querySelector('.listen-result')!.textContent = t(
        'The pitch exercise could not load. Reload to retry.',
        '音高練習載入失敗，請重新整理頁面。',
      )
    })
}
const bench = document.querySelector<HTMLElement>('.inspection')
if (bench) {
  void import('../reach/controller')
    .then(({ startBench }) => startBench(bench, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('Placement experiment unavailable', error)
      bench.querySelector('[data-render-status]')!.textContent = t(
        'The placement experiment could not load. Reload to try again.',
        '放置實驗載入失敗，請重新整理頁面。',
      )
    })
}
const town = document.querySelector<HTMLElement>('.town-lab')
if (town) {
  void import('../town/controller')
    .then(({ startTown }) => startTown(town, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('Willow Town could not load', error)
      town.querySelector('.lab-credit')!.textContent = t(
        'The story could not load. Reload this page to try again.',
        '小鎮故事載入失敗，請重新整理頁面。',
      )
    })
}
const planEditor = document.querySelector<HTMLElement>('.plan-lab')
if (planEditor) {
  void import('../plan/controller')
    .then(({ startDrawing }) =>
      startDrawing(planEditor, document.documentElement.lang === 'en' ? 'en' : 'zh'),
    )
    .catch((error) => {
      console.warn('Layout editor unavailable', error)
      planEditor.querySelector('.lab-credit')!.textContent = t(
        'The drawing editor could not load. Reload to retry.',
        '圖面編輯器載入失敗，請重新整理頁面。',
      )
    })
}
const lineEditor = document.querySelector<HTMLElement>('.line-lab')
if (lineEditor) {
  void import('../line/controller')
    .then(({ startLine }) => startLine(lineEditor, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('The editor failed to load', error)
      lineEditor.querySelector('.lab-credit')!.textContent = t(
        'The editor could not load. Reload this page or watch the recorded shift below.',
        '編輯器無法載入。請重新整理，或觀看下方的班次錄影。',
      )
    })
}
const menu = document.querySelector<HTMLButtonElement>('.menu')!
const header = document.querySelector('.top')!
function nav(open: boolean) {
  menu.setAttribute('aria-expanded', String(open))
  header.classList.toggle('open', open)
}
menu.onclick = () => nav(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target as Node)) nav(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    nav(false)
    menu.focus()
  }
})
const language = document.querySelector<HTMLAnchorElement>('.language')!
language.addEventListener('click', () => {
  language.hash = location.hash
})
const view = document.querySelector<HTMLElement>('.view-toggle')
if (view) {
  view.hidden = false
  const toggles = view.querySelectorAll<HTMLButtonElement>('[data-view]')
  for (const btn of toggles)
    btn.onclick = () => {
      document.querySelector('.collection')!.classList.toggle('rows', btn.dataset.view === 'list')
      toggles.forEach((other) => other.setAttribute('aria-pressed', String(other === btn)))
    }
}
const puzzle = document.querySelector('.puzzle')
if (puzzle) {
  const buttons = puzzle.querySelectorAll<HTMLButtonElement>('[data-move]')
  const msg = puzzle.querySelector('[data-go-status]')!,
    initial = msg.textContent
  const reset = puzzle.querySelector<HTMLButtonElement>('[data-go-reset]')!
  const whites = puzzle.querySelectorAll('.white')
  for (const b of buttons)
    b.onclick = () => {
      buttons.forEach((el) => el.classList.remove('wrong'))
      if (b.dataset.move === 'D3') {
        b.classList.add('played')
        whites.forEach((s) => {
          s.classList.remove('stone')
          s.setAttribute('aria-hidden', 'true')
        })
        buttons.forEach((el) => (el.disabled = true))
        msg.textContent = t(
          'D3 closes the last open point. You captured both stones.',
          'D3 是最後一口氣。兩顆白子都提掉了！',
        )
        reset.focus({ preventScroll: true })
      } else {
        b.classList.add('wrong')
        msg.textContent = t(
          'White still has a way out. Look just to the right of the pair.',
          '白棋還有一口氣，看看兩顆白子的右邊。',
        )
      }
    }
  reset.onclick = () => {
    buttons.forEach((el) => {
      el.disabled = false
      el.classList.remove('wrong', 'played')
    })
    whites.forEach((s) => {
      s.classList.add('stone')
      s.removeAttribute('aria-hidden')
    })
    msg.textContent = initial
  }
}

const viewport = document.querySelector<HTMLElement>('[data-arm]')
if (viewport) setupRobot(viewport)
function setupRobot(el: HTMLElement) {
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
  controls.hidden = false
  const paint = () => model?.pose(position, angle)
  function fallback() {
    model = undefined
    canvas.hidden = true
    poster.hidden = false
    rotate.hidden = true
    poster.src = position > 0.5 ? '/images/placed.webp' : '/images/arm.webp'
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
  el.addEventListener('pointerenter', () => void prepare(), { once: true })
  controls.addEventListener('pointerover', () => void prepare(), { once: true })
  function update() {
    label.textContent = position ? t('Place back', '放回原位') : startText
    status.textContent = position
      ? t('Block on the second marker.', '積木已放到第二個標記。')
      : t('Block at the start.', '積木在起點。')
    poster.alt = status.textContent
  }
  play.onclick = async () => {
    const token = ++serial
    play.disabled = true
    label.textContent = t('Moving…', '移動中…')
    await prepare()
    if (token !== serial) return
    const target = position === 0 ? 1 : 0,
      start = performance.now()
    function frame(now: number) {
      if (serial !== token) return
      const phase = reduced.matches || !model ? 1 : Math.min(1, Math.max(0, (now - start) / 3050))
      position = target ? phase : 1 - phase
      if (model) paint()
      else fallback()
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
    if (model) paint()
    else poster.src = '/images/arm.webp'
  }
  let grab: { x: number; angle: number } | null = null
  el.onpointerdown = (e) => {
    if (e.button !== 0) return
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
