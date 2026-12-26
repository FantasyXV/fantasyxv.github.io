import type { Lang } from '../../content/profile'
import { switchLang, icon } from '../html'
import {
  axle,
  cart,
  generate,
  metres,
  label,
  insert,
  nearest,
  place,
  review,
  room,
  type Station,
} from './geometry'
import { machines, reserved } from './sheet'
import { cameraControl } from './preview'
import { exportDxf } from './drawing'
import { connectProposal, coordinates, footprintDetail } from './proposal'
import { type Edit, readDrawing, encodeDrawing, drawingCommand } from './setup'
import { demoLink } from '../browser/demo-link'
import { showCommand } from '../browser/copy'
import { fillTrack } from '../browser/slider'

const initial = (): Edit => ({ plan: generate(300), id: 6 })
const directions: Record<string, number[]> = { left: [-10, 0], right: [10, 0], up: [0, -10], down: [0, 10] }

export function startDrawing(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const find = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!
  const button = (s: string) => find<HTMLButtonElement>(s)
  const sheet = find<SVGSVGElement>('.floor-sheet')
  const art = find<SVGGElement>('[data-machines]'),
    cartIcon = find<SVGGElement>('.cart-symbol')
  const range = find<HTMLInputElement>('#passage'),
    station = find<HTMLSelectElement>('#station')
  const status = find('[data-plan]'),
    test = button('[data-cart]'),
    fix = button('[data-repair]')
  const undo = button('[data-tool=undo]'),
    redo = button('[data-tool=redo]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const past: Edit[] = [],
    future: Edit[] = []
  const code = new URLSearchParams(location.search).get('plan')
  const restored = code === null ? undefined : readDrawing(code)
  let state = restored ?? initial(),
    checks = review(state.plan),
    frame = 0
  const detail = document.querySelector<HTMLElement>('.selection-detail')!
  const center = document.querySelector<HTMLElement>('[data-dxf-center]')!
  const save = document.querySelector<HTMLButtonElement>('.save-dxf')!
  const command = find('[data-rerun=layout]')
  const selected = () => state.plan.machines.find((m) => m.id === state.id)!
  const report = (message: string) => {
    status.textContent = message
  }
  const camera = cameraControl(el, l, { begin, move, end }, report)

  function changeCart(y: number) {
    cartIcon.setAttribute('transform', `translate(${axle} ${y})`)
    camera.position(y)
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    test.innerHTML = icon('play') + '<span>' + t('Run cart', '測試通行') + '</span>'
  }
  function issue(stopped = false) {
    const width = t(
      `${metres(checks.clearance)} clear along the centerline.`,
      `中央通行淨寬 ${metres(checks.clearance)}。`,
    )
    if (checks.narrow) return t('Widen the aisle to 1.8 m. ', '請把通道加寬至 1.8 m。') + width
    if (checks.obstacle) {
      const name = label(checks.obstacle.id)
      const reason = stopped
        ? t(`Stopped at ${name}. `, `在 ${name} 前停下。`)
        : t(`${name} blocks the cart. `, `${name} 擋住了搬運車。`)
      return reason + width
    }
    if (checks.intersections) return t('Machines overlap. ', '機台重疊。') + width
    if (checks.inLane) return t('A machine crosses the marking. ', '機台壓到通道標線。') + width
    return width
  }
  function run() {
    if (frame) {
      stop()
      report(issue())
      return
    }
    if (checks.narrow) {
      report(t('The cart can’t enter. ', '搬運車無法進入。') + issue())
      return
    }
    const { entrance, exit, stop: limit, obstacle } = checks
    const start = performance.now()
    test.innerHTML = icon('stop') + '<span>' + t('Stop', '停止') + '</span>'
    report(t('Testing the centerline…', '測試中央通道中…'))
    function tick(now: number) {
      const y = reduced.matches ? limit : Math.max(limit, entrance - (now - start) * 0.31)
      changeCart(y)
      if (y > limit) frame = requestAnimationFrame(tick)
      else {
        stop()
        if (obstacle) report(issue(true))
        else {
          changeCart(exit + cart.length + 14)
          report(t('The cart made it through.', '搬運車順利通過。') + ' ' + issue())
        }
      }
    }
    tick(start)
  }
  function paint() {
    const { plan, id } = state,
      m = selected()
    checks = review(plan)
    art.innerHTML = machines(plan, id, checks)
    find('[data-reserve]').innerHTML = reserved(plan)
    find('[data-coordinates]').textContent = `X ${metres(m.x)}   Y ${metres(m.y)}   ${m.angle}°`
    find('[data-count]').textContent = plan.machines.length + t(' machines', ' 台機台')
    const flagged = checks.conflicts.size
    find('[data-check]').textContent = checks.narrow
      ? t('Too narrow', '通道過窄')
      : flagged
        ? flagged + t(' to review', ' 台需檢查')
        : t('No conflicts', '無衝突')
    el.classList.toggle('issues', !!flagged || checks.narrow)
    el.classList.toggle('blocked', checks.narrow || !!checks.obstacle)
    fix.textContent = checks.narrow
      ? t('Widen to 1.8 m', '加寬至 1.8 m')
      : flagged
        ? t('Find space for ', '自動找空位 · ') + label(problem())
        : t('Try a blocked aisle', '模擬通道堵塞')
    camera.layout(plan, id, checks)
    changeCart(Math.max(room.h - cart.length / 2 - 14, checks.obstacle ? checks.stop : 0))
  }
  function problem() {
    return (
      checks.obstacle?.id ??
      (checks.conflicts.has(state.id) ? state.id : checks.conflicts.values().next().value!)
    )
  }
  function refresh() {
    stop()
    const { plan, id } = state
    range.value = String(plan.aisle / 100)
    fillTrack(range)
    find('output').textContent = metres(plan.aisle)
    range.setAttribute('aria-valuetext', metres(plan.aisle))
    if (
      station.length !== plan.machines.length ||
      plan.machines.some((m, i) => station.options[i].value !== String(m.id))
    ) {
      station.replaceChildren(...plan.machines.map((m) => new Option(label(m.id), String(m.id))))
    }
    station.value = String(id)
    detail.innerHTML = footprintDetail(selected())
    center.textContent = coordinates(selected())
    undo.disabled = !past.length
    redo.disabled = !future.length
    button('[data-remove]').disabled = plan.machines.length === 1
    paint()
    showCommand(command, drawingCommand(state))
    report(issue())
  }
  function remember(value: Edit) {
    past.push(value)
    if (past.length > 60) past.shift()
    future.length = 0
  }
  function apply(next: Edit) {
    remember(state)
    state = next
    refresh()
  }
  function replace(m: Station): Edit {
    const { plan } = state
    return {
      id: m.id,
      plan: { ...plan, machines: plan.machines.map((other) => (other.id === m.id ? m : other)) },
    }
  }
  function pick(id: number) {
    if (!state.plan.machines.some((m) => m.id === id)) return
    state = { ...state, id }
    refresh()
  }
  function nudge(direction: string) {
    const m = selected(),
      [dx, dy] = directions[direction]
    const updated = place(m, m.x + dx, m.y + dy)
    if (updated.x !== m.x || updated.y !== m.y) apply(replace(updated))
  }
  function rotate() {
    const m = selected()
    apply(replace(place(m, m.x, m.y, m.angle + 90)))
  }
  function add() {
    const { plan } = state
    let id = 1
    while (plan.machines.some((m) => m.id === id)) id++
    const next = insert(plan, { ...selected(), id })
    if (!next)
      return report(
        t(
          'No space at this angle. Try another orientation or a narrower aisle.',
          '目前角度沒有空位，請試著改變方向或縮窄通道。',
        ),
      )
    apply({ plan: next.plan, id })
    if (next.spaced)
      report(label(id) + t(' added. One column shifted to make room.', ' 已加入。重新分配了該列的機台間距。'))
  }
  function remove() {
    const { plan, id } = state
    const next = plan.machines.filter((m) => m.id !== id)
    if (next.length) apply({ plan: { ...plan, machines: next }, id: next[0].id })
  }
  function history(from: Edit[], to: Edit[]) {
    if (!from.length) return
    to.push(state)
    state = from.pop()!
    refresh()
  }
  function repair() {
    const { plan } = state
    if (checks.narrow) {
      apply({ plan: { ...plan, aisle: cart.width }, id: state.id })
      return
    }
    if (!checks.conflicts.size) {
      const m = selected()
      apply(replace(place(m, axle + (m.x < axle ? -60 : 60), room.h / 2)))
      return
    }
    const item = plan.machines.find((m) => m.id === problem())!
    const target = nearest(plan, item)
    if (target) apply(replace(target))
    else report(t('No open position. Rotate or remove a machine.', '目前沒有空位，請試著旋轉或移除機台。'))
  }
  // One history entry per gesture, regardless of input frequency.
  let changing = false
  range.oninput = () => {
    if (!changing) remember(state)
    changing = true
    const plan = generate(Math.round(range.valueAsNumber * 100), state.plan.rows)
    state = { plan, id: plan.machines[1].id }
    refresh()
  }
  range.onchange = () => {
    changing = false
  }
  station.onchange = () => pick(Number(station.value))

  function coord(e: PointerEvent) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(sheet.getScreenCTM()!.inverse())
  }
  type Point = { x: number; y: number }
  let drag: { start: Point; initial: Edit; m: Station } | undefined
  function begin(id: number, start: Point) {
    pick(id)
    drag = { start, initial: state, m: selected() }
    find('.blueprint').focus({ preventScroll: true })
  }
  sheet.onpointerdown = (e) => {
    const target = (e.target as Element).closest<SVGGElement>('[data-machine]')
    if (!e.isPrimary || e.button !== 0 || !target) return
    sheet.setPointerCapture(e.pointerId)
    begin(Number(target.dataset.machine), coord(e))
  }
  sheet.onpointermove = (e) => {
    if (!drag || !sheet.hasPointerCapture(e.pointerId)) return
    move(coord(e))
  }
  function move(p: Point) {
    if (!drag) return
    const { start, m } = drag
    const next = place(
      m,
      m.x + Math.round((p.x - start.x) / 5) * 5,
      m.y + Math.round((p.y - start.y) / 5) * 5,
    )
    if (next.x === selected().x && next.y === selected().y) return
    state = replace(next)
    paint()
    report(issue())
  }
  function end(cancel: boolean) {
    if (!drag) return
    const { initial, m } = drag
    drag = undefined
    if (cancel) state = initial
    else if (selected().x !== m.x || selected().y !== m.y) remember(initial)
    refresh()
  }
  sheet.onpointerup = () => end(false)
  sheet.onlostpointercapture = () => end(true)
  for (const direction of Object.keys(directions)) {
    button('[data-tool="' + direction + '"]').onclick = () => nudge(direction)
  }
  undo.onclick = () => history(past, future)
  redo.onclick = () => history(future, past)
  button('[data-tool=reset]').onclick = () => apply(initial())
  button('[data-rotate-piece]').onclick = rotate
  button('[data-add]').onclick = add
  button('[data-remove]').onclick = remove
  fix.onclick = repair
  test.onclick = run
  save.hidden = false
  save.onclick = button('[data-dxf]').onclick = () => {
    const data = exportDxf(state.plan)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([data], { type: 'application/dxf' }))
    link.download =
      'workshop-' +
      state.plan.machines.length +
      '-machines' +
      (checks.conflicts.size || checks.narrow ? '-review' : '') +
      '.dxf'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  el.addEventListener('keydown', (e) => {
    if (drag || e.altKey || e.target === range || e.target === station) return
    const key = e.key.toLowerCase()
    if (e.ctrlKey || e.metaKey) {
      if (key === 'z' && !e.shiftKey) undo.click()
      else if (key === 'y' || (key === 'z' && e.shiftKey)) redo.click()
      else return
    } else if (key.startsWith('arrow') && key.slice(5) in directions) nudge(key.slice(5))
    else if (key === 'r') rotate()
    else if (key === 'delete') remove()
    else return
    e.preventDefault()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) {
      stop()
      report(issue())
    }
  })
  find('.blueprint').tabIndex = 0
  connectProposal(l, (plan) => {
    apply({ plan, id: plan.machines[0].id })
    find('.blueprint').focus({ preventScroll: true })
    find('.draft').scrollIntoView({ block: 'start' })
  })
  for (const group of el.querySelectorAll<HTMLElement>('[inert]')) group.inert = false
  demoLink(l, () => '?plan=' + encodeDrawing(state), code !== null && !restored)
  refresh()
}
