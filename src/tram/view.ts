import type { Lang } from '../../content/profile.ts'
import { icon, switchLang } from '../html.ts'
import { flight, fit, frameAt, near, ease, blend, type Frame } from './camera.ts'
import { line, stops, panels, trainStops } from './platform'
import { routes, stillsFor, type Line } from './lines'
import { districtFor } from './district'
import type { railway } from './world.ts'

export const read = <E extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<E>(selector)!
const limit = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x))

export function view(l: Lang, visit: (index: number) => void) {
  const t = switchLang(l)
  let active = line,
    loaded: Line | undefined,
    request = 0
  let views = trainStops(active)
  const model = read('.model')
  const tools = read('.camera-tools')
  const img = read<HTMLImageElement>('[data-still]')
  const canvas = read<HTMLCanvasElement>('.model canvas')
  const tip = read('.model-tip')
  const align = read<HTMLButtonElement>('[data-align]')
  const zoomBar = read('.camera-zoom')
  const alt = img.alt
  const light = read<HTMLButtonElement>('[data-light]')
  const wide = read<HTMLButtonElement>('[data-wide]')
  const closer = read<HTMLButtonElement>('[data-closer]')
  const farther = read<HTMLButtonElement>('[data-farther]')
  const center = read<HTMLButtonElement>('[data-reset]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let cab: ReturnType<typeof railway> | undefined
  let current = -1,
    night = new URLSearchParams(location.search).get('night') === '1',
    expanded = false,
    stopped = false
  let seat: number | undefined
  let paused = false,
    angle = 0
  let w = 0,
    h = 0,
    scale = 1,
    zoom = 1,
    off = 0,
    slope = 0
  let camera: Frame = frameAt(-1, line)
  let journey: { from: Frame; to: Frame; start: number; length: number } | undefined
  let dusk: { from: number; to: number; start: number } | undefined
  let moon = night ? 1 : 0,
    id = 0
  const frozen = new Map<number, number>()
  const resetLabel = t('Reset view', '回到原視角')

  function poster() {
    if (cab) return
    const suffix = frozen.has(current) ? '-' + frozen.get(current) : ''
    const name =
      seat !== undefined
        ? (night ? 'night-' : 'view-') + views[Math.round(seat)].dataset.station
        : current === -1
          ? night
            ? 'midnight'
            : active
          : stops[current] + suffix
    const src = stillsFor(active) + name + '.webp'
    if (img.getAttribute('src') !== src) img.src = src
  }
  function rest() {
    const target = fit(frameAt(current, line), w / h)
    if (current === -1) target.angle += off
    else target.yaw += off
    target.tilt += slope
    target.span /= zoom
    return target
  }
  function draw() {
    if (!cab || document.hidden || loaded !== active) return
    if (seat === undefined) cab.frame(camera)
    else
      cab.ride(
        reduce.matches ? Math.round(seat) : seat,
        angle,
        night,
        routes[active].examples,
        reduce.matches && active === 'taipei' && Math.round(seat) === 0 ? 1 : undefined,
      )
  }
  function refresh() {
    if (id || !cab || document.hidden) return
    id = requestAnimationFrame(advance)
  }

  // Render only while the view changes. Cap the pixel budget during motion,
  // with a second step for software WebGL or underpowered phones.
  let last = 0,
    slow = 0
  function advance(time: number) {
    id = 0
    if (!cab || document.hidden) return
    if (journey) {
      const f = journey
      const u = reduce.matches ? 1 : limit((time - f.start) / f.length, 0, 1)
      camera = flight(f.from, f.to, u)
      if (u === 1) journey = undefined
      if (last && time - last > 66) slow++
      if (slow === 3 && scale > 0.725) {
        scale = Math.min(0.725, Math.sqrt(440000 / (w * h)))
        cab.resize(w, h, scale)
      }
      last = time
    }
    if (dusk) {
      const u = reduce.matches ? 1 : limit((time - dusk.start) / 815, 0, 1)
      moon = blend(dusk.from, dusk.to, ease(u))
      cab.lighting(moon)
      if (u === 1) dusk = undefined
    }
    draw()
    if (journey || dusk) refresh()
  }

  function travel(length = 0) {
    const to = rest()
    if (!length || reduce.matches) {
      journey = undefined
      camera = to
    } else {
      last = 0
      journey = { from: camera, to, start: performance.now(), length }
    }
    refresh()
  }
  function reset() {
    off = slope = 0
    zoom = 1
    closer.disabled = farther.disabled = false
    center.querySelector('span')!.textContent = t('Drag to turn', '拖曳旋轉')
  }
  function go(index: number, instant = false) {
    current = index
    reset()
    model.classList.remove('is-over')
    tip.hidden = true
    img.alt = index < 0 ? alt : panels[index].dataset.alt!
    model.setAttribute('aria-label', img.alt)
    poster()
    if (!cab) return
    const distance = Math.abs(near(camera.angle, frameAt(index, line).angle) - camera.angle)
    travel(instant ? 0 : Math.min(2800, 985 + distance * 883))
  }
  function act(i: number, choice: number, progress: number, syllable?: number) {
    frozen.set(i, choice)
    if (!cab || loaded !== line) {
      if (i === current) poster()
      return
    }
    cab.acts[i](choice, progress, syllable)
    refresh()
  }
  function resize() {
    const width = model.clientWidth,
      height = model.clientHeight
    if (!cab || !width || !height || (width === w && height === h)) return
    w = width
    h = height
    scale = Math.min(devicePixelRatio, 2, Math.sqrt((slow >= 3 ? 440000 : 1650000) / (w * h)))
    cab.resize(w, h, scale)
    if (journey) journey.to = rest()
    else camera = rest()
    refresh()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(model)

  function pose(next: number, vertical: number, moved = false) {
    const target = frameAt(current, line)
    off = current < 0 ? next : limit(next, -0.892 - target.yaw, 0.892 - target.yaw)
    slope = limit(vertical, 0.14 - target.tilt, 1.214 - target.tilt)
    center.querySelector('span')!.textContent = resetLabel
    travel(moved ? 0 : 432)
  }
  function magnify(n: number) {
    zoom = limit(zoom + n, 0.78, 1.67)
    closer.disabled = zoom === 1.67
    farther.disabled = zoom === 0.78
    center.querySelector('span')!.textContent = resetLabel
    travel(285)
  }
  function enlarge(on: boolean) {
    expanded = on
    document.body.classList.toggle('expanded', on)
    for (const elem of document.querySelectorAll<HTMLElement>('.rail-mast,.ride-copy,.loop-route,.skip'))
      elem.inert = on
    wide.innerHTML = icon(on ? 'collapse' : 'expand')
    wide.title = on ? t('Exit full screen', '離開全螢幕') : t('View model full screen', '全螢幕看模型')
    wide.setAttribute('aria-label', wide.title)
    zoomBar.hidden = !on || !cab
    zoom = 1
    closer.disabled = farther.disabled = false
    journey = undefined
    resize()
    if (seat === undefined) wide.focus({ preventScroll: true })
  }
  function look(delta: number) {
    if (!cab || !paused) return
    angle = limit(angle + delta, -1.413, 1.125)
    align.querySelector('span')!.textContent = angle
      ? t('Center camera', '鏡頭回正')
      : t('Drag to look around', '拖曳觀看四周')
    refresh()
  }
  align.onclick = () => look(-angle)
  function seating() {
    model.classList.toggle('look-around', paused && !!cab)
    align.hidden = !paused || !cab
    zoomBar.hidden = !expanded || !cab
  }
  function cinema(at?: number, freeze = false, route: Line = line) {
    const transfer = route !== active
    if (transfer) {
      active = route
      views = trainStops(route)
      if (!stopped) void mount()
    }
    const prev = seat
    seat = at
    const changed = paused !== freeze
    paused = freeze
    if (changed || prev === undefined || at === undefined) {
      seating()
      clear()
    }
    if (changed || at === undefined || prev === undefined || Math.round(prev) !== Math.round(at)) {
      angle = 0
      if (paused) look(0)
    }
    if ((prev === undefined) !== (seat === undefined)) {
      const open = at !== undefined
      read('.window-seat').hidden = !open
      document.body.classList.toggle('watching', open)
      enlarge(open)
      if (!open && loaded === line) cab?.restore(frozen)
      model.setAttribute('aria-label', open ? t('View from the tram', '電車窗景') : img.alt)
    }
    if (
      changed ||
      transfer ||
      seat === undefined ||
      prev === undefined ||
      !reduce.matches ||
      Math.round(seat) !== Math.round(prev)
    ) {
      poster()
      refresh()
    }
  }
  function fallback() {
    if (stopped) return
    stopped = true
    if (expanded && seat === undefined) enlarge(false)
    observer.disconnect()
    cancelAnimationFrame(id)
    cab?.dispose()
    cab = undefined
    seating()
    canvas.hidden = true
    light.hidden = tools.hidden = true
    read('.render-note').hidden = false
    tip.hidden = true
    img.hidden = false
    poster()
  }
  async function open() {
    canvas.addEventListener('webglcontextlost', fallback, { once: true })
    if (!window.WebGL2RenderingContext) return fallback()
    return mount()
  }
  async function mount() {
    const turn = ++request
    try {
      const [{ railway }, district] = await Promise.all([
        import('./world.ts'),
        districtFor(active),
        document.fonts.load('bold 40px Manrope'),
        document.fonts.load('bold 40px "TC Pinyin"', 'ǎ聲音電臺機器視覺'),
      ])
      if (stopped || turn !== request) return
      // Only one WebGL scene owns the canvas. The film changes the
      // district at a transfer, then restores the home route on exit.
      cab?.dispose()
      cab = undefined
      cab = railway(canvas, district)
      loaded = active
      w = h = 0
      if (moon) cab.lighting(moon)
      if (active === line) cab.restore(frozen)
      seating()
      tools.hidden = false
      light.hidden = false
      resize()
      // A single arrival, then complete stillness until the visitor interacts.
      if (seat === undefined && current < 0 && !reduce.matches && turn === 1) {
        camera = { ...camera, train: camera.train - 0.862, angle: camera.angle - 0.181 }
        travel(3150)
      }
      draw()
      canvas.hidden = false
      img.hidden = true
    } catch (e) {
      if (turn !== request) return
      console.warn('Showing the illustrated route', e)
      fallback()
    }
  }
  light.hidden = true
  function setSky() {
    document.body.classList.toggle('night', night)
    light.innerHTML = icon(night ? 'sun' : 'moon')
    light.title = night ? t('Sunset view', '切換夕陽') : t('Night view', '切換夜景')
    light.setAttribute('aria-label', light.title)
    read<HTMLAnchorElement>('.back-home').search = night ? '?night=1' : ''
  }
  if (night) setSky()
  light.onclick = () => {
    night = !night
    setSky()
    dusk = { from: moon, to: night ? 1 : 0, start: performance.now() }
    refresh()
  }

  let drag: { id: number; x: number; y: number; off: number; slope: number; moved: boolean } | undefined
  const keys = [...document.querySelectorAll<HTMLButtonElement>('[data-dial]')]
  function aim(e: PointerEvent) {
    if (!cab || seat !== undefined || loaded !== active) return -1
    const x = (2 * e.offsetX) / w - 1,
      y = 1 - (2 * e.offsetY) / h
    if (current === 0 && keys.length) return cab.tune(x, y, keys.filter((k) => !k.hidden).length)
    if (expanded || current !== -1) return -1
    return cab.pick(x, y)
  }
  function clear() {
    tip.hidden = true
    model.classList.remove('dragging', 'is-over')
    drag = undefined
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary || (seat !== undefined && !paused)) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, off: paused ? angle : off, slope, moved: false }
    canvas.setPointerCapture(e.pointerId)
    tip.hidden = true
  }
  canvas.onpointermove = (e) => {
    if (!drag) {
      if (e.pointerType !== 'mouse') return
      const index = aim(e)
      tip.hidden = index < 0
      model.classList.toggle('is-over', index >= 0)
      if (index >= 0) {
        tip.textContent =
          current === 0 ? keys[index].title : '0' + (1 + index) + ' · ' + panels[index].dataset.name + ' ↗'
        tip.style.transform =
          'translate(' +
          Math.min(e.offsetX + 14, w - tip.offsetWidth - 8) +
          'px,' +
          Math.max(12, e.offsetY - 47) +
          'px)'
      }
      return
    }
    if (e.pointerId !== drag.id) return
    const u = e.clientX - drag.x,
      v = e.clientY - drag.y
    if (!drag.moved && Math.hypot(u, v) < 6) return
    drag.moved = true
    model.classList.add('dragging')
    if (paused) {
      look(drag.off - angle + (u / w) * 2.1)
      return
    }
    pose(drag.off - (u / w) * (current < 0 ? 4.744 : 1.627), drag.slope + (v / h) * 0.772, true)
  }
  canvas.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const index = drag.moved ? -1 : aim(e)
    clear()
    if (index < 0) return
    if (current === 0) keys[index].click()
    else visit(index)
  }
  canvas.onlostpointercapture = canvas.onpointercancel = clear
  canvas.onpointerleave = () => {
    tip.hidden = true
  }
  read('[data-turn-back]').onclick = () => pose(off - (current < 0 ? (Math.PI * 2) / 5 : 0.29), slope)
  read('[data-turn-forward]').onclick = () => pose(off + (current < 0 ? (Math.PI * 2) / 5 : 0.29), slope)
  center.onclick = () => {
    reset()
    travel(629)
  }
  center.title = resetLabel
  wide.onclick = () => enlarge(!expanded)
  closer.onclick = () => magnify(0.225)
  farther.onclick = () => magnify(-0.225)
  document.addEventListener('keydown', (e) => {
    if (seat !== undefined || !expanded || e.ctrlKey || e.metaKey || e.altKey || seat !== undefined) return
    if (e.key === 'Escape') enlarge(false)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      pose(off + (e.key === 'ArrowLeft' ? -0.291 : 0.291), slope)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
      pose(off, slope + (e.key === 'ArrowUp' ? 0.107 : -0.107))
    else if (e.key === '+') magnify(0.225)
    else if (e.key === '-') magnify(-0.225)
    else return
    e.preventDefault()
  })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh()
  })
  window.addEventListener('pageshow', () => {
    resize()
    refresh()
  })
  return {
    open,
    go,
    act,
    cinema,
    look,
    expanded: () => expanded,
    settle: () => travel(),
    still: reduce,
    // The saved photograph stays sharp even on a low-resolution display.
    route: () => active,
    capture: (target: HTMLCanvasElement) => {
      if (!cab || active !== loaded) return false
      const density = Math.min(2048 / Math.max(w, h), Math.sqrt(2800000 / (w * h)))
      try {
        cab.resize(w, h, density)
        draw()
        target.width = canvas.width
        target.height = canvas.height
        target.getContext('2d')!.drawImage(canvas, 0, 0)
        return true
      } finally {
        cab.resize(w, h, scale)
        refresh()
      }
    },
    night: () => night,
  }
}
