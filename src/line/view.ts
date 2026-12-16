import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'
import type { Frame, Line, Station } from './model'
import { frontView, frontMotion } from './elevations'
import type { lineModel } from './miniature'

export function stationName(l: Lang) {
  const t = switchLang(l)
  const names = {
    conveyor: t('Conveyor', '輸送帶'),
    buffer: t('Staging', '暫存區'),
    machine: t('CNC mill', '銑床'),
    inspect: t('Inspection', '檢驗'),
    press: t('Press', '沖壓'),
    wash: t('Washer', '清洗'),
    label: t('Labeler', '貼標'),
    pack: t('Packing', '包裝'),
  }
  return (s: Station, i?: number) =>
    (i === undefined ? '' : String(i + 1).padStart(2, '0') + '  ') + names[s.kind]
}

export function workshopView(editor: HTMLElement, l: Lang, select: (i: number) => void, planOnly = false) {
  const t = switchLang(l),
    name = stationName(l)
  const stage = editor.querySelector<HTMLElement>('.line-stage')!
  const tag = stage.querySelector<HTMLElement>('.part-tag')!
  const canvas = stage.querySelector<HTMLCanvasElement>('canvas')!
  const diagram = stage.querySelector<HTMLElement>('.line-diagram')!
  const feedback = editor.querySelector<HTMLElement>('.line-message')!
  const orbit = editor.querySelector<HTMLButtonElement>('[data-line-orbit]')!
  const mode = editor.querySelector<HTMLButtonElement>('[data-line-mode]')!
  let spin: ReturnType<typeof lineModel> | undefined
  let line: Line,
    frame: Frame,
    station = 0,
    track = 0
  let yaw = 0.31,
    elevation = 0.48
  let showModel = !planOnly,
    running = false,
    failed = false,
    cameraStep = 0
  const planStages: {
    step: HTMLElement
    cell: HTMLButtonElement
    bins: HTMLElement
    slots: number
    move: ReturnType<typeof frontMotion>
  }[] = []
  // Keep DOM order, keyboard order and the drawn material path identical.
  function arrange() {
    const n = planStages.length
    if (!n) return
    const rows = Math.ceil(n / Number(getComputedStyle(diagram).getPropertyValue('--span')))
    const cols = Math.ceil(n / rows)
    diagram.style.setProperty('--cols', String(cols))
    for (const [i, { step }] of planStages.entries()) {
      const row = Math.floor(i / cols),
        reverse = row % 2 === 1
      const column = reverse ? cols - (i % cols) : 1 + (i % cols)
      step.style.gridArea = row + 1 + ' / ' + column
      step.classList.toggle('reverse', reverse)
      step.dataset.flow = (i + 1) % cols === 0 ? 'down' : reverse ? 'left' : 'right'
    }
  }
  function plan() {
    diagram.replaceChildren()
    planStages.length = 0
    for (const [i, s] of line.stations.entries()) {
      const step = document.createElement('div')
      step.className = 'flow-stop'
      const button = document.createElement('button')
      const slots = s.sections ?? (s.kind === 'buffer' ? s.value : 1)
      button.innerHTML = `${frontView(s.kind, slots)}<span class="plan-bins"></span><span class="flow-head"><strong>${name(s, i)}</strong><span class="plan-state"></span></span>`
      button.onclick = () => {
        // Do not replace a plan someone is using when the 3D view finishes loading.
        showModel = false
        select(i)
      }
      step.append(button)
      diagram.append(step)
      planStages.push({
        step,
        cell: button,
        bins: button.querySelector<HTMLElement>('.plan-bins')!,
        slots,
        move: frontMotion(button.querySelector('svg')!, s.kind),
      })
    }
    arrange()
  }
  function paint() {
    if (!line || !frame) return
    if (!canvas.hidden && spin) {
      const point = spin.pose(frame, station, track, yaw, elevation)
      tag.hidden = !point
      if (point) {
        tag.textContent = 'U' + track
        tag.style.left = point.x * 100 + '%'
        tag.style.top = canvas.offsetTop + point.y * canvas.clientHeight + 'px'
      }
      return
    }
    tag.hidden = true
    for (const [i, row] of frame.stations.entries()) {
      const s = line.stations[i]
      const key = [row.map((u) => u.id + '-' + u.slot + u.state).join(','), station, track].join('/')
      const { cell, bins: parts, slots, move } = planStages[i]
      move(row, track)
      if (cell.dataset.current !== key) {
        cell.dataset.current = key
        cell.setAttribute('aria-pressed', String(station === i))
        const bins = Array.from({ length: slots }, (_, k) => {
          const u = row.find((u) => u.slot === k)
          return u ? `<i class="${u.state} ${u.id === track ? 'track' : ''}">U${u.id}</i>` : '<i></i>'
        })
        parts.innerHTML = bins.join('') || '—'
        cell.querySelector('.plan-state')!.textContent =
          s.kind === 'buffer'
            ? row.length + ' / ' + slots
            : row.some((u) => u.state === 'held')
              ? t('Blocked', '堵塞')
              : row.length
                ? t('Running', '運作中')
                : t('Idle', '待機')
      }
      for (const unit of row) {
        if (unit.state !== 'work') continue
        const bin = parts.children[unit.slot] as HTMLElement
        bin.style.setProperty('--fraction', String(unit.progress))
      }
    }
  }
  function resize() {
    if (!spin || canvas.hidden || !stage.clientWidth) return
    spin.resize(stage.clientWidth, stage.clientHeight, Math.min(devicePixelRatio, 1.75))
    paint()
  }
  function view() {
    const active = !!spin && showModel
    canvas.hidden = !active
    diagram.hidden = active
    orbit.hidden = !active
    mode.hidden = failed
    mode.disabled = running
    mode.innerHTML = active ? icon('plan') + t('Plan', '平面圖') : icon('cube') + '3D'
    if (active) resize()
    else {
      arrange()
      paint()
    }
  }
  function fallback() {
    spin?.dispose()
    spin = undefined
    failed = true
    feedback.textContent = t(
      '3D is unavailable. The floor plan has the same controls.',
      '這台裝置無法顯示 3D，平面圖可使用相同的控制功能。',
    )
    view()
  }
  async function load() {
    if (spin || running || failed) return
    if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) {
      fallback()
      return
    }
    running = true
    view()
    try {
      const { lineModel } = await import('./miniature')
      spin = lineModel(canvas)
      spin.layout(line)
    } catch (error) {
      console.warn('3D factory unavailable', error)
      fallback()
    } finally {
      running = false
      view()
    }
  }
  mode.onclick = () => {
    showModel = !spin || !showModel
    if (showModel && !spin) void load()
    else view()
  }
  orbit.onclick = () => {
    cameraStep = (cameraStep + 1) % 3
    ;[yaw, elevation] = [
      [0.31, 0.48],
      [-0.56, 0.6],
      [0, 1.03],
    ][cameraStep]
    paint()
  }
  let drag: { x: number; y: number; yaw: number; turned: boolean } | undefined
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return
    drag = { x: e.clientX, y: e.clientY, yaw, turned: false }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return
    const dx = drag.x - e.clientX
    if (Math.abs(dx) > 5) drag.turned = true
    if (!drag.turned) return
    yaw = Math.max(-0.98, Math.min(0.98, drag.yaw + (dx * 2.5) / canvas.clientWidth))
    paint()
  }
  canvas.onpointerup = (e) => {
    if (!drag || drag.turned || !spin || Math.abs(e.clientY - drag.y) > 6) return
    const r = canvas.getBoundingClientRect()
    const index = spin.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
    if (index >= 0) select(index)
  }
  canvas.onlostpointercapture = () => {
    drag = undefined
  }
  canvas.addEventListener('webglcontextlost', fallback)
  new ResizeObserver(() => {
    arrange()
    resize()
  }).observe(stage)
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || !line) return
      observer.disconnect()
      if (showModel && !matchMedia('(prefers-reduced-data: reduce)').matches) void load()
    },
    { rootMargin: '380px' },
  )
  observer.observe(stage)
  view()
  return (current: Line, snapshot: Frame, focus: number, part: number) => {
    if (current !== line) {
      line = current
      plan()
      spin?.layout(current)
      stage.classList.toggle('multiple', current.stations.length > 4)
    }
    frame = snapshot
    station = focus
    track = part
    paint()
  }
}
