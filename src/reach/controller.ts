import { switchLang } from '../html'
import type { Lang } from '../../content/profile'
import { inspect, move, stopAt, sample, zone, half, placementFrom, type Placement } from './geometry'
import { demoLink } from '../browser/demo-link'
import { fillTrack } from '../browser/slider'
import { trackSketch } from './sweep'
import type { inspectionView } from './scene'

export function startBench(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const find = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!
  const buttons = (s: string) => [...el.querySelectorAll<HTMLButtonElement>(s)]
  const inputs = [...el.querySelectorAll<HTMLInputElement>('[data-axis]')]
  const values = [...el.querySelectorAll<HTMLOutputElement>('.position output')]
  const answers = [...el.querySelectorAll<HTMLElement>('.verdict b')]
  const svg = find<SVGSVGElement>('.target'),
    canvas = find<HTMLCanvasElement>('canvas')
  const view = buttons('[data-view-angle]'),
    tests = buttons('[data-trial]')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const corners = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
  ]
  find('[data-corners]').innerHTML = corners.map(() => '<circle r="1.2"/>').join('')
  const dots = el.querySelectorAll('[data-corners] circle')
  const code = new URLSearchParams(location.search).get('block')
  const restored = code === null ? undefined : placementFrom(code)
  let place = restored ?? { ...sample },
    tilt = 0
  let trial = 0,
    turn = 0
  let block: ReturnType<typeof inspectionView> | undefined
  function paint() {
    const { x, y, angle } = place
    const a = (angle * Math.PI) / 180
    if (block) block.render(place, tilt)
    else find('[data-block]').setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`)
    // Project the footprint on the tabletop. The square's upper face can be
    // offset in a tilted view. The test is always made on its base.
    const p = corners.map(([u, v]) => [
      x + u * Math.cos(a) - v * Math.sin(a),
      y + u * Math.sin(a) + v * Math.cos(a),
    ])
    const project = (d: number) => d * Math.cos(tilt)
    const coords = p.map(([u, v]) => u + ' ' + project(v))
    const footprint = 'M' + coords.join('L') + 'Z'
    const edge = project(zone)
    find('[data-bounds]').setAttribute(
      'd',
      `M-101 -66H101V66H-101ZM-${zone} -${edge}H${zone}V${edge}H-${zone}Z`,
    )
    find('[data-print]').setAttribute('d', tilt ? footprint : '')
    find('[data-overhang]').setAttribute('d', footprint)
    dots.forEach((dot, i) => {
      const [u, v] = p[i]
      dot.setAttribute('cx', String(u))
      dot.setAttribute('cy', String(project(v)))
      dot.classList.toggle('beyond', Math.max(Math.abs(u), Math.abs(v)) > zone + 1e-9)
    })
    const ids = p.map(([u, v]) => Math.max(Math.abs(u), Math.abs(v)))
    const idx = ids.indexOf(Math.max(...ids)),
      [px, py] = p[idx]
    // The short dimension across the closest edge identifies the error.
    const horizontal = Math.abs(px) >= Math.abs(py)
    const endX = horizontal ? zone * Math.sign(px) : px
    const endY = horizontal ? py : zone * Math.sign(py)
    find('[data-hint]').setAttribute('d', `M${px} ${project(py)}L${endX} ${project(endY)}`)
  }
  const sketch = trackSketch(l, (angle) => {
    cancel()
    update({ ...place, angle })
  })
  function update(next: Placement) {
    place = next
    paint()
    sketch(place.angle)
    const { margin, inside } = inspect(place)
    const gap = Math.abs(margin)
    const distance = gap < 1e-9 ? '0' : gap < 0.05 ? '<0.1' : String(Number(gap.toFixed(1)))
    find('[data-measure]').textContent =
      gap < 1e-9
        ? t('Exactly on the line', '正好齊邊')
        : inside[1]
          ? t(distance + ' mm to spare', '還有 ' + distance + ' mm')
          : t(distance + ' mm over the line', '超出邊界 ' + distance + ' mm')
    answers.forEach((ans, i) => {
      ans.textContent = inside[i] ? t('Yes', '是') : t('No', '否')
      ans.classList.toggle('yes', inside[i])
    })
    inputs.forEach((input, i) => {
      const v = place[input.dataset.axis as keyof Placement]
      input.value = String(v)
      fillTrack(input)
      values[i].value = (v > 0 ? '+' : '') + v + (i === 2 ? '°' : ' mm')
      input.setAttribute('aria-valuetext', values[i].value)
    })
  }
  function cancel() {
    find('.verdict').removeAttribute('aria-busy')
    cancelAnimationFrame(trial)
    trial = 0
    for (const b of tests) b.classList.remove('current')
    find('[data-trial-note]').textContent = t(
      'Each run starts on the right and moves left in 1 mm steps at your chosen angle.',
      '保持目前角度，沿中線從右往左移動，每步 1 mm。',
    )
  }
  function compare(i: number, immediate = false) {
    cancel()
    const { angle } = place
    const goal = stopAt(angle, i)
    const start = performance.now()
    const b = tests[i]
    b.classList.add('current')
    find('.verdict').setAttribute('aria-busy', 'true')
    function tick(now: number) {
      const f = immediate || motion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 1450))
      const x = Math.round(goal + (74 - goal) * (1 - f) ** 2)
      update({ angle, x, y: 0 })
      if (f < 1 && x > goal) trial = requestAnimationFrame(tick)
      else {
        trial = 0
        find('.verdict').removeAttribute('aria-busy')
        const extra = zone - stopAt(angle, 1)
        find('[data-trial-note]').textContent = t(
          `Stopped at X = +${goal} mm. The corner rule needs ${extra} mm more travel than the center rule.`,
          `停在 X = +${goal} mm。檢查四角比檢查中心多移動 ${extra} mm。`,
        )
      }
    }
    tick(start)
  }
  tests.forEach((btn, i) => (btn.onclick = () => compare(i)))
  inputs.forEach(
    (input) =>
      (input.oninput = () => {
        cancel()
        update({ ...place, [input.dataset.axis!]: input.valueAsNumber })
      }),
  )
  function aim(index: number) {
    cancelAnimationFrame(turn)
    view.forEach((b, i) => b.setAttribute('aria-pressed', String(index === i)))
    const begin = performance.now(),
      from = tilt,
      to = index ? 0.68 : 0
    function turnCamera(now: number) {
      const f = motion.matches ? 1 : Math.min(1, Math.max(0, (now - begin) / 480))
      tilt = to + (from - to) * (1 - f) ** 3
      paint()
      if (f < 1) turn = requestAnimationFrame(turnCamera)
    }
    turnCamera(begin)
  }
  view.forEach((b, i) => (b.onclick = () => aim(i)))
  find('[data-recenter]').onclick = () => {
    cancel()
    aim(0)
    update({ ...sample })
  }

  function plane(e: PointerEvent) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    return { x: p.x, y: p.y / Math.cos(tilt) }
  }
  let dx = 0,
    dy = 0
  function drag(e: PointerEvent) {
    const p = plane(e)
    update(move(p.x - dx, p.y - dy, place.angle))
  }
  svg.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    cancel()
    cancelAnimationFrame(turn)
    tilt = view[1].getAttribute('aria-pressed') === 'true' ? 0.68 : 0
    svg.setPointerCapture(e.pointerId)
    const p = plane(e)
    const side = p.x - place.x,
      along = p.y - place.y + 2 * half * Math.tan(tilt)
    const a = (place.angle * Math.PI) / 180
    const held =
      Math.max(
        Math.abs(side * Math.cos(a) + along * Math.sin(a)),
        Math.abs(-side * Math.sin(a) + along * Math.cos(a)),
      ) <= half
    dx = held ? p.x - place.x : 0
    dy = held ? p.y - place.y : 0
    drag(e)
  }
  svg.onpointermove = (e) => {
    if (svg.hasPointerCapture(e.pointerId)) drag(e)
  }
  function resize() {
    if (block && svg.clientWidth) {
      block.resize(svg.clientWidth, svg.clientHeight, Math.min(devicePixelRatio, 1.75))
      paint()
    }
  }
  function flat() {
    cancelAnimationFrame(turn)
    tilt = 0
    view[0].setAttribute('aria-pressed', 'true')
    view[1].setAttribute('aria-pressed', 'false')
    block = undefined
    canvas.hidden = true
    find('.camera-selector').hidden = true
    find('[data-drawing]').removeAttribute('display')
    paint()
  }
  canvas.addEventListener('webglcontextlost', flat)
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) return
      void import('./scene')
        .then(({ inspectionView }) => {
          block = inspectionView(canvas)
          resize()
          canvas.hidden = false
          find('[data-drawing]').setAttribute('display', 'none')
          find('.camera-selector').hidden = false
          new ResizeObserver(resize).observe(svg)
        })
        .catch((error) => {
          console.warn('Using the drawing for placement trials', error)
          flat()
        })
    },
    { rootMargin: '96px' },
  )
  observer.observe(svg)
  for (const node of el.querySelectorAll<HTMLElement>('[inert]')) node.inert = false
  demoLink(l, () => '?block=' + [place.x, place.y, place.angle].join(','), code !== null && !restored)
  if (code === 'center' || code === 'corners') compare(code === 'center' ? 0 : 1, true)
  else {
    cancel()
    update(place)
  }
}
