import { scenery } from './junction'
import { onFilm, scale, subdivide } from './lens'

// Only load this on a lens change. Project each vertex once. A frame between
// the two views then needs just a linear interpolation on the same road.
export function overlay(ctx: CanvasRenderingContext2D) {
  const layers: { color: string; points: Float32Array }[] = []
  scenery((color, shape) => {
    const vertices: number[] = []
    subdivide(shape, (x, y) => {
      const [u, v] = onFilm(x, y)
      vertices.push(u, v, x * scale - u, y * scale - v)
    })
    layers.push({ color, points: Float32Array.from(vertices) })
  })
  const canvas = ctx.canvas
  canvas.width = 1760
  canvas.height = 920
  ctx.setTransform(2, 0, 0, 2, 880, 460)
  const shade = ctx.createRadialGradient(0, 0, 0.25, 0, 0, 0.5)
  shade.addColorStop(0, '#25314200')
  shade.addColorStop(1, '#051c316b')
  return (flat: number) => {
    ctx.fillStyle = '#193443'
    ctx.fillRect(-440, -230, 880, 460)
    for (const { points: p, color } of layers) {
      ctx.beginPath()
      ctx.fillStyle = color
      for (let i = 0; i < p.length; i += 4) ctx.lineTo(p[i] + p[i + 2] * flat, p[i + 1] + p[i + 3] * flat)
      ctx.fill()
    }
    ctx.save()
    ctx.scale(880, 460)
    ctx.fillStyle = shade
    ctx.fillRect(-0.5, -0.5, 1, 1)
    ctx.restore()
  }
}
