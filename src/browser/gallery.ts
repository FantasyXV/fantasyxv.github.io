import { sceneLink } from './scene-link'
import type { exhibit, Exhibit } from './exhibit'
import { icon, switchLang } from '../html'
import { phrasePlayer } from '../voice/playback'
import { phrases, queryFor } from '../../content/mandarin'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')

export function gallery(stage: HTMLElement) {
  const dialog = stage.closest('dialog')!
  const desk = stage.closest('figure')!
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => desk.querySelector<T>(selector)!
  const canvas = get<HTMLCanvasElement>('canvas'),
    poster = get<HTMLImageElement>('[data-gallery] img')
  const overview = poster.alt
  const tools = get('.focus-tools')
  const play = get<HTMLButtonElement>('.exhibit-play')
  const demos = [...desk.querySelectorAll<HTMLAnchorElement>('[data-still]')]
  const link = get<HTMLAnchorElement>('.exhibit-link')
  const kit = get('.model-parts')
  const rotate = get<HTMLButtonElement>('.exhibit-rotate')
  const range = get<HTMLInputElement>('.model-parts input')
  const expand = get<HTMLButtonElement>('[data-apart]')
  const status = get('[data-gallery-status]')
  const hint = get('.listen-for')
  const originalHint = hint.textContent
  function resetHint() {
    hint.classList.remove('desk-alert')
    hint.textContent = originalHint
  }
  const buttons = [...desk.querySelectorAll<HTMLButtonElement>('[data-piece]')]
  const words = [...desk.querySelectorAll<HTMLButtonElement>('[data-word]')]
  let model: ReturnType<typeof exhibit> | undefined
  let loading: Promise<void> | undefined
  let active: Exhibit = 'overview',
    selection = buttons[0],
    serial = 0
  let progress = 0,
    orbit = 0,
    spread = 0
  let drag: { x: number; y: number; start: number } | undefined
  get('.selector').hidden = false

  function render() {
    if (dialog.open) model?.pose(active, progress, orbit, undefined, 1, spread)
  }
  function still() {
    model = undefined
    drag = undefined
    poster.hidden = false
    canvas.hidden = true
    poster.src = '/images/' + (active === 'overview' ? 'overview' : active + '-studio') + '.webp'
    play.hidden = active !== 'voice'
    for (const demo of demos) demo.hidden = active !== demo.dataset.still
    play.disabled = false
    kit.hidden = true
    tools.hidden = active === 'overview'
    stage.style.cursor = 'default'
    get('[data-story=overview] span').textContent = t('Project previews', '作品預覽')
    get('[data-story=overview] p').textContent = t(
      'Choose a model or its name below to try a project.',
      '點選模型或下方名稱，試試作品。',
    )
    for (const p of desk.querySelectorAll<HTMLElement>('[data-prompt]')) p.textContent = p.dataset.prompt!
  }
  async function prepare() {
    if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) return
    const { exhibit } = await import('./exhibit')
    model = exhibit(canvas)
    const resize = () => {
      if (!model || !stage.clientWidth) return
      model.resize(stage.clientWidth, stage.clientHeight, Math.min(devicePixelRatio, 1.8))
      render()
    }
    new ResizeObserver(resize).observe(stage)
    resize()
    poster.hidden = true
    canvas.hidden = false
  }
  canvas.addEventListener('webglcontextlost', () => {
    serial++
    still()
  })
  function animate(ms: number, draw: (u: number) => void, done: () => void) {
    const token = ++serial
    const begin = performance.now()
    function step(now: number) {
      if (token !== serial) return
      const u = motion.matches ? 1 : Math.min(1, Math.max(0, (now - begin) / ms))
      draw(u)
      if (u < 1) requestAnimationFrame(step)
      else done()
    }
    step(begin)
  }
  const ease = (u: number) => u * u * (3 - 2 * u)
  function setSpread(value: number) {
    spread = value
    range.valueAsNumber = Math.round(spread * 100)
    range.style.setProperty('--value', range.value + '%')
    const open = value > 0
    expand.querySelector('span')!.textContent = open
      ? t('Reassemble', '組回模型')
      : t('Take apart', '拆開模型')
    expand.classList.toggle('joining', open)
    range.setAttribute(
      'aria-valuetext',
      value === 0 ? t('Assembled', '已組合') : t('Separated ', '已拆開 ') + range.value + '%',
    )
  }
  let restore: HTMLButtonElement | undefined
  function lock(busy: boolean) {
    // Disabling a button during motion drops keyboard focus back to the document.
    if (busy) restore = [play, expand, rotate].find((el) => el === document.activeElement)
    play.disabled = range.disabled = expand.disabled = rotate.disabled = busy
    if (!busy && restore && dialog.open && document.activeElement === document.body) {
      restore.focus({ preventScroll: true })
    }
  }
  const voice = phrasePlayer()
  let playing = false,
    syllable = -1
  function speak(index: number) {
    if (playing && (index < 0 || syllable === index)) {
      voice.stop()
      return
    }
    voice.stop()
    if (spread && !range.disabled) separate(0)
    resetHint()
    playing = true
    play.innerHTML = icon('stop') + '<span>' + t('Stop', '停止') + '</span>'
    const p = phrases[0]
    link.search = queryFor(p)
    link.hash = ''
    voice.play(
      p,
      index < 0 ? {} : { syllable: index },
      (event) => {
        if (!event) {
          if (!playing) return
          playing = false
          syllable = -1
          for (const word of words) word.classList.remove('current')
          play.innerHTML = icon('play') + '<span>' + selection.dataset.action + '</span>'
          model?.levels.fill(0)
          render()
          return
        }
        if (syllable !== event.syllable) {
          syllable = event.syllable
          words.forEach((word, i) => word.classList.toggle('current', i === syllable))
          resetHint()
          status.textContent =
            p.han[syllable] +
            ' · ' +
            (event.take === 0 && syllable === p.at ? p.heard : p.pinyin.split(' ')[syllable])
        }
        if (!model || motion.matches || !event.samples) return
        // Each bar samples a short slice of the sound around the playback head.
        const samples = event.samples
        const bars = model.levels
        const width = Math.round(samples.length / 100)
        for (let i = 0; i < bars.length; i++) {
          const start = Math.round(samples.length * event.at) + (i - 16) * width
          let peak = 0
          for (let j = Math.max(0, start); j < Math.min(samples.length, start + width); j += 3)
            peak = Math.max(peak, Math.abs(samples[j]))
          bars[i] = Math.min(1, peak * 1.9)
        }
        render()
      },
      () => {
        hint.classList.add('desk-alert')
        link.hash = 'demo'
        hint.textContent = status.textContent = t(
          'Audio unavailable. Open the project for both readings.',
          '無法播放，點「看作品」比較兩種讀音。',
        )
      },
    )
  }
  words.forEach((word, i) => (word.onclick = () => speak(i)))

  const routes = buttons.map((b) =>
    b.dataset.piece === 'overview' ? '#studio' : '#studio-' + b.dataset.piece,
  )
  async function choose(b: HTMLButtonElement, keyboard = false) {
    const token = ++serial
    drag = undefined
    const departing = spread
    voice.stop()
    selection = b
    active = b.dataset.piece as Exhibit
    const route = routes[buttons.indexOf(b)]
    if (location.hash !== route) history.replaceState(history.state, '', route)
    const all = active === 'overview'
    for (const story of desk.querySelectorAll<HTMLElement>('[data-story]')) {
      story.inert = story.dataset.story !== active
      story.setAttribute('aria-hidden', String(story.inert))
    }
    for (const button of buttons) {
      button.classList.remove('aim')
      button.setAttribute('aria-pressed', String(button === b))
    }
    desk.classList.toggle('focused', !all)
    tools.hidden = false
    link.hidden = all
    rotate.hidden = all
    kit.hidden = true
    lock(true)
    play.hidden = false
    play.querySelector('span')!.textContent = b.dataset.action!
    link.href = b.dataset.href!
    poster.alt = all ? overview : b.textContent!
    resetHint()
    status.textContent = b.textContent
    orbit = progress = 0
    setSpread(0)
    loading ??= prepare().catch((err) => {
      console.warn('Using the still models.', err)
      model = undefined
    })
    await loading
    if (token !== serial) return
    if (!model) {
      still()
      if (keyboard && !all && document.activeElement === b)
        get('.desk-action:not([hidden])').focus({ preventScroll: true })
      return
    }
    const from = model.transforms()
    for (const entry of from) entry[3] = Math.atan2(Math.sin(entry[3]), Math.cos(entry[3]))
    stage.style.cursor = all ? 'pointer' : 'grab'
    kit.hidden = false
    animate(
      470,
      (u) => model?.pose(active, 0, 0, from, ease(u), 0, departing),
      () => {
        lock(false)
        if (keyboard && !all && document.activeElement === b) play.focus({ preventScroll: true })
      },
    )
  }
  buttons.forEach((b) => (b.onclick = (e) => void choose(b, e.detail === 0)))
  const enter = sceneLink(
    dialog,
    routes,
    (hash) => {
      if (!dialog.open) dialog.showModal()
      stage.style.cursor = 'progress'
      void choose(buttons[routes.indexOf(hash)])
    },
    '#top',
    '[data-studio=overview]',
  )
  for (const pin of document.querySelectorAll<HTMLElement>('[data-studio],.nav-models')) {
    pin.onclick = (e) => {
      if (pin instanceof HTMLAnchorElement && (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey)) return
      e.preventDefault()
      const i = buttons.findIndex((b) => b.dataset.piece === (pin.dataset.studio ?? 'overview'))
      enter(routes[i])
    }
  }
  dialog.addEventListener('close', () => {
    serial++
    voice.stop()
    drag = undefined
  })
  const pickAt = (x: number, y: number) => {
    const r = stage.getBoundingClientRect()
    const u = (x - r.left) / r.width,
      v = (y - r.top) / r.height
    if (model) return model.pick(u, v)
    // The still overview has a fixed crop. Leave the gaps between models inert.
    if (!poster.complete || !poster.naturalWidth || poster.getAttribute('src') !== '/images/overview.webp')
      return
    if (u >= 0.09 && u <= 0.38 && v >= 0.06 && v <= 0.63) return 'voice'
    if (u >= 0.42 && u <= 0.89 && v >= 0.06 && v <= 0.63 && (u < 0.56 || u > 0.68 || v < 0.34)) return 'robot'
    if (u >= 0.05 && u <= 0.48 && v >= 0.64 && v <= 0.94) return 'factory'
    if (u >= 0.54 && u <= 0.92 && v >= 0.63 && v <= 0.95) return 'town'
  }
  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    if (active === 'overview' ? !pickAt(e.clientX, e.clientY) : !model) return
    stage.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, start: orbit }
  }
  stage.onpointermove = (e) => {
    if (!e.isPrimary) return
    if (active === 'overview') {
      if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) drag = undefined
      const key = pickAt(e.clientX, e.clientY)
      stage.style.cursor = key ? 'pointer' : 'default'
      buttons.forEach((b) => b.classList.toggle('aim', b.dataset.piece === key))
    } else if (model && drag && !rotate.disabled) {
      orbit = drag.start + ((e.clientX - drag.x) * Math.PI * 2) / stage.clientWidth
      render()
    }
  }
  stage.onpointerleave = () => buttons.forEach((b) => b.classList.remove('aim'))
  stage.onlostpointercapture = () => {
    drag = undefined
  }
  stage.onpointerup = (e) => {
    if (
      !e.isPrimary ||
      !drag ||
      active !== 'overview' ||
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10
    )
      return
    const hit = pickAt(e.clientX, e.clientY)
    const b = buttons.find((b) => b.dataset.piece === hit)
    if (b) void choose(b)
  }
  function separate(end: number, after?: () => void) {
    voice.stop()
    const start = spread
    lock(true)
    animate(
      710,
      (u) => {
        setSpread(start + (end - start) * ease(u))
        render()
      },
      () => {
        lock(false)
        after?.()
      },
    )
  }
  expand.onclick = () => separate(spread > 0 ? 0 : 1)
  range.oninput = () => {
    voice.stop()
    setSpread(range.valueAsNumber / 100)
    render()
  }
  rotate.onclick = () => {
    const start = orbit
    lock(true)
    animate(
      380,
      (u) => {
        orbit = start + (Math.PI / 4) * ease(u)
        render()
      },
      () => lock(false),
    )
  }
  function run() {
    const reverse = progress === 1
    lock(true)
    animate(
      active === 'robot' || active === 'overview' ? 3050 : 2050,
      (u) => {
        progress = reverse ? 1 - u : u
        render()
      },
      () => {
        lock(false)
        play.querySelector('span')!.textContent =
          progress && active === 'robot'
            ? t('Place back', '放回原位')
            : progress && active === 'town'
              ? t('Walk home', '回家')
              : progress && active === 'factory'
                ? t('Rewind line', '倒轉產線')
                : progress && active === 'overview'
                  ? t('Run backwards', '倒轉模型')
                  : selection.dataset.action!
      },
    )
  }
  play.onclick = () => {
    if (active === 'voice') speak(-1)
    else if (spread) separate(0, run)
    else run()
  }
}
