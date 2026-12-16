import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import type { planScene } from './solid'
import { label, type Drawing, type Review } from './geometry'

export function cameraControl(
  root: HTMLElement,
  l: Lang,
  drag: {
    begin: (id: number, point: { x: number; y: number }) => void
    move: (point: { x: number; y: number }) => void
    end: (cancelled: boolean) => void
  },
  report: (message: string) => void,
) {
  const t = switchLang(l)
  const panel = root.querySelector<HTMLElement>('.blueprint')!
  const sheet = panel.querySelector<SVGSVGElement>('.floor-sheet')!
  const canvas = panel.querySelector<HTMLCanvasElement>('.floor-view')!
  const tag = panel.querySelector<HTMLElement>('.locator')!
  const buttons = panel.querySelector<HTMLElement>('.camera-buttons')!
  const flat = root.querySelector<HTMLButtonElement>('[data-plan-view=flat]')!
  const solid = root.querySelector<HTMLButtonElement>('[data-plan-view=solid]')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let model: ReturnType<typeof planScene> | undefined
  let drawing: Drawing, selection: number, checks: Review
  let y = 0,
    yaw = 0.57,
    frame = 0
  function render(portion = 1) {
    if (!model || canvas.hidden) return
    model.show(y, yaw, portion)
    const position = model.project(selection)
    tag.style.left = position.left + '%'
    tag.style.top = `max(calc(var(--s7) + var(--s1)), ${position.top}%)`
    tag.textContent = label(selection)
  }
  function resize() {
    if (canvas.hidden || !panel.clientWidth) return
    model!.resize(panel.clientWidth, panel.clientHeight)
    render()
  }
  function projection(on: boolean) {
    cancelAnimationFrame(frame)
    flat.setAttribute('aria-pressed', String(!on))
    solid.setAttribute('aria-pressed', String(on))
    sheet.toggleAttribute('hidden', on)
    tag.hidden = buttons.hidden = canvas.hidden = !on
    if (!on) return
    model!.layout(drawing, selection, checks)
    resize()
    if (reduced.matches) return
    const start = performance.now()
    function rise(now: number) {
      const f = Math.max(0, Math.min(1, (now - start) / 680))
      render(1 - (1 - f) ** 3)
      if (f < 1) frame = requestAnimationFrame(rise)
    }
    rise(start)
  }
  function fallback() {
    projection(false)
    model?.dispose()
    model = undefined
    report(
      t(
        '3D is unavailable here. The plan and DXF still work.',
        '目前無法顯示 3D，仍可編輯平面圖與匯出 DXF。',
      ),
    )
  }
  canvas.addEventListener('webglcontextlost', fallback)
  let wanted = false
  flat.onclick = () => {
    wanted = false
    projection(false)
  }
  solid.onclick = async () => {
    if (!canvas.hidden) return
    if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) return fallback()
    wanted = true
    solid.disabled = true
    solid.setAttribute('aria-busy', 'true')
    try {
      if (!model) {
        const { planScene } = await import('./solid')
        model = planScene(canvas)
      }
      if (wanted) projection(true)
    } catch (error) {
      console.warn('Unable to load 3D floor', error)
      fallback()
    } finally {
      solid.removeAttribute('aria-busy')
      solid.disabled = false
    }
  }
  new ResizeObserver(resize).observe(panel)
  function rotate(delta: number) {
    cancelAnimationFrame(frame)
    yaw += delta
    render()
  }
  panel.querySelector<HTMLButtonElement>('[data-tool=orbit-left]')!.onclick = () => rotate(-Math.PI / 6)
  panel.querySelector<HTMLButtonElement>('[data-tool=orbit-right]')!.onclick = () => rotate(Math.PI / 6)
  let start = 0,
    angle = 0,
    moving = false
  function ground(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    return model!.pick((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height)
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    cancelAnimationFrame(frame)
    const point = ground(e)
    moving = !!point.id
    if (moving) drag.begin(point.id, point)
    else {
      start = e.clientX
      angle = yaw
    }
  }
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId) || !model) return
    if (moving) drag.move(ground(e))
    else rotate(angle + (e.clientX - start) * 0.009 - yaw)
  }
  canvas.onpointerup = () => {
    if (moving) drag.end(false)
    moving = false
  }
  canvas.onlostpointercapture = () => {
    if (moving) drag.end(true)
    moving = false
  }
  return {
    layout(plan: Drawing, id: number, review: Review) {
      drawing = plan
      selection = id
      checks = review
      if (!canvas.hidden) model?.layout(plan, id, review)
    },
    position(value: number) {
      y = value
      render()
    },
  }
}
