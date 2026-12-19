import { filmStock } from './paint'
import { frameAt, type Shot } from './edit'

export function project(width: number) {
  const expose = filmStock(width)
  // A is wide. B tracks the subject on the bridge or the water, or tilts
  // up with the lanterns instead of holding a fixed frame.
  const draw = (ctx: CanvasRenderingContext2D, shot: Shot, u: number) => {
    const w = ctx.canvas.width,
      h = ctx.canvas.height
    const n = shot.id
    ctx.save()
    if (shot.close) {
      const pan = n === 2 ? 0.25 + 0.25 * u : Math.min(1, Math.max(0, (u - 0.12) / 0.76))
      const tilt = n === 2 ? 0.99 - u * 0.94 : n === 0 ? 0.94 : 0.84
      const z = n === 2 ? 0.75 - u * 0.22 : n === 0 ? 0.71 : 0.59
      ctx.translate(-pan * w * z, -tilt * h * z)
      ctx.scale(1 + z, 1 + z)
    }
    expose(ctx, n, u, w, h)
    ctx.restore()
  }
  function render(ctx: CanvasRenderingContext2D, shots: Shot[], tick: number) {
    const { i, shot, u } = frameAt(shots, tick)
    draw(ctx, shot, u)
    return i
  }
  return { draw, render }
}
