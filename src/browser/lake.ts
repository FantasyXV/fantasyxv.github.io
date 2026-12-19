// Coordinates on the 2172 × 724 painting. The transparent layer shares its
// aspect ratio and crop. The photographs below are outside the scene.
function reflections(c: CanvasRenderingContext2D, t: number, fade: number) {
  for (const [x, y, width, color] of [
    [1569, 501, 24, '#ffe6c7'],
    [1493, 502, 74, '#f8a66e'],
    [1355, 502, 40, '#f8b06f'],
    [1209, 504, 73, '#f9c995'],
    [1819, 552, 75, '#ffcb8e'],
    [1918, 553, 95, '#f9b170'],
  ] as const) {
    c.fillStyle = color
    for (let i = 0; i < 29; i++) {
      const depth = (i * 0.618) % 1
      const phase = t * (3.8 + 1.2 * Math.sin(i)) + i * 6.7 + x * 0.2
      const amplitude = Math.max(0, Math.cos(phase)) ** 2
      c.globalAlpha = fade * amplitude * (0.59 - 0.32 * depth)
      const left = x + (width + depth * 31) * Math.sin(i * 21.7) + Math.sin(phase * 0.6) * 9
      c.fillRect(left, y + 155 * depth + t * 3, 5 + amplitude * (5 + depth * 12), 1.6 + depth)
    }
  }
}

function spray(c: CanvasRenderingContext2D, t: number, fade: number) {
  c.lineCap = 'round'
  c.strokeStyle = '#fff3db'
  // Jets of different heights rise together. Above the apex, wind spreads
  // the falling water to the right, fading behind the shore.
  for (let i = 0; i < 385; i++) {
    const height = 302 + 18 * Math.cos(i * 38.4)
    const spread = Math.sin(i * 11.2)
    const age = ((t * (0.29 + 0.02 * spread) + i * 0.618) % 1) * 2 - 1
    const x = 1564 + (22 + 6 * spread) * (age + 1) ** 2 + Math.max(age, 0) * (37 + 31 * Math.sin(i))
    const y = 495 - height * (1 - age * age)
    const falling = age > 0
    const alpha = falling ? 0.48 * Math.max(0, Math.min(1, (427 - y) / 95)) : 0.35
    c.globalAlpha = fade * alpha
    c.lineWidth = falling ? 1.4 : 1.7
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + (falling ? 1.4 : 0.55), y + age * (falling ? 8 : 15))
    c.stroke()
  }
}

// Each wing bends from the shoulder to its folded tip, with a glide between beats.
function gull(c: CanvasRenderingContext2D, t: number, i: number) {
  const phase = t * 2.75 + i
  const beat = Math.sin(t * 11.2 + i * 2.6) * (0.56 + 0.44 * Math.cos(phase))
  const near = i < 3
  const height = 264 - i * 11 - t * 18 + Math.sin(t * 1.35 + i * 1.7) * 16 + beat * 1.7
  c.save()
  c.translate(2168 + i * 61 + Math.cos(i * 13) * 27 - t * (291 - i * 5), height)
  c.rotate(0.08 + Math.sin(phase) * 0.05)
  const size = (near ? 1.26 : 0.79) - i * 0.035
  c.scale(size, size)
  c.fillStyle = '#142142'
  c.beginPath()
  c.moveTo(-8, 0)
  c.quadraticCurveTo(-4, -2.4, 2, -1)
  c.lineTo(8, -2)
  c.quadraticCurveTo(4, 3.4, -8, 0)
  c.fill()
  for (const side of [-1, 1]) {
    const lift = beat * (side > 0 ? 10 : 8)
    const elbow = -5 - lift * 0.52
    c.beginPath()
    c.moveTo(-3, 0)
    c.quadraticCurveTo(side * 3 - 1, elbow, side * 6, elbow)
    c.quadraticCurveTo(side * 9, elbow, side * 12 + 2, -6 - lift)
    c.quadraticCurveTo(side * 5, elbow + 1, 2, 1)
    c.fill()
  }
  c.restore()
}

export function lightOnWater(image: HTMLImageElement) {
  const layer = document.createElement('canvas')
  const c = layer.getContext('2d')
  if (!c) return
  layer.width = image.naturalWidth
  layer.height = image.naturalHeight
  image.after(layer)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const start = performance.now()
  let last = 0
  const paint = (now: number) => {
    const t = Math.max(0, (now - start) / 1000)
    const rect = image.getBoundingClientRect()
    if (t >= 4.8 || document.hidden || motion.matches || rect.bottom <= 0 || rect.top >= innerHeight) {
      layer.remove()
      return
    }
    requestAnimationFrame(paint)
    if (now - last < 30) return
    last = now
    const opacity = Math.min(t * 2.8, 1, (4.8 - t) * 1.5)
    c.clearRect(0, 0, layer.width, layer.height)
    spray(c, t, opacity)
    reflections(c, t, opacity)
    c.globalAlpha = opacity
    for (let i = 0; i < 5; i++) gull(c, t, i)
  }
  requestAnimationFrame(paint)
}
