import { writeFileSync } from 'node:fs'
import { browser } from './chromium.ts'

// An imaginary crossing, drawn in layers. The carriage, near bank and sky have
// independent positions so a scroll never resizes or repaints the whole scene.
const chrome = await browser()
try {
  const page = await chrome.newPage()
  await page.addScriptTag({ content: 'window.__name=(x)=>x;' })
  const sheets = await page.evaluate(() => {
    const paper = document.createElement('canvas')
    const c = paper.getContext('2d', { willReadFrequently: true })!
    type Ink = string | CanvasGradient
    const layers: Record<string, string> = {}
    let seed = 1747
    function r(max = 1) {
      seed = (seed * 16807) % 2147483647
      return ((seed - 1) / 2147483646) * max
    }
    function start(w: number, h: number, scale: number) {
      paper.width = Math.round(w * scale)
      paper.height = Math.round(h * scale)
      c.scale(scale, scale)
      c.lineJoin = 'round'
      c.lineCap = 'round'
    }
    function save(sheet: string, quality: number, grain = 0) {
      if (grain) {
        const ink = c.getImageData(0, 0, paper.width, paper.height)
        for (let i = 0; i < ink.data.length; i += 4) {
          const delta = (r() + r() - 1) * grain
          for (let rgb = 0; rgb < 3; rgb++) ink.data[i + rgb] += delta
        }
        c.putImageData(ink, 0, 0)
      }
      layers[sheet] = paper.toDataURL('image/webp', quality).split(',')[1]
    }
    function fade(g: CanvasGradient, colors: string[]) {
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
      return g
    }
    function sky(top: number, bottom: number, ...colors: string[]) {
      return fade(c.createLinearGradient(0, top, 0, bottom), colors)
    }
    function rect(x: number, y: number, w: number, h: number, fill: Ink) {
      c.fillStyle = fill
      c.fillRect(x, y, w, h)
    }
    function oval(x: number, y: number, rx: number, ry: number, fill: Ink, angle = 0) {
      c.fillStyle = fill
      c.beginPath()
      c.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI)
      c.fill()
    }
    function dot(x: number, y: number, radius: number, fill: Ink) {
      oval(x, y, radius, radius, fill)
    }
    function draw(ink: Ink, d: string, stroke = 0) {
      const p = new Path2D(d)
      if (stroke) {
        c.strokeStyle = ink
        c.lineWidth = stroke
        c.stroke(p)
      } else {
        c.fillStyle = ink
        c.fill(p)
      }
    }
    function beam(x: number, y: number, a: number, b: number, w: number, color: Ink) {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(a, b)
      c.lineWidth = w
      c.strokeStyle = color
      c.stroke()
    }
    function light(x: number, y: number, radius: number, hue: string, strength = 1) {
      const g = fade(c.createRadialGradient(x, y, 0, x, y, radius), [
        hue + 'da',
        hue + '5e',
        hue + '19',
        hue + '00',
      ])
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha = strength
      rect(x - radius, y - radius, radius * 2, radius * 2, g)
      c.restore()
    }
    const blue = '#10192f',
      deep = '#070f20',
      edge = '#ef9868',
      glow = '#fff3ba',
      silver = '#9dd5e0'
    const W = 2000,
      H = 700,
      moon = 1276
    start(W, H, 1.2)
    rect(0, 0, W, H, sky(0, 431, '#0b2148', '#254b79', '#90688b', '#e68681', '#ffba70'))
    light(moon, 302, 612, '#ea7643', 0.43)
    light(moon, 249, 297, '#fb8431', 0.38)
    // Star fields, a few diffraction crosses and the remnants of two vapour trails.
    for (let i = 0; i < 705; i++) {
      const x = r(W),
        y = r(262),
        s = r() ** 7 * 1.07 + 0.26
      c.globalAlpha = (1 - y / 310) * (0.25 + r(0.7))
      dot(x, y, s, glow)
      if (s > 1.15) {
        beam(x - s * 2.4, y, x + s * 2.4, y, 0.7, glow)
        beam(x, y - s * 4, x, y + s * 4, 0.7, glow)
        light(x, y, 11, '#a4d4ff', 0.22)
      }
    }
    c.globalAlpha = 1
    for (const [x, y, size] of [
      [818, 121, 1],
      [861, 101, 0.44],
      [1720, 136, 0.28],
    ]) {
      const g = fade(c.createLinearGradient(x, y, x + 326 * size, y - 135 * size), [
        glow,
        '#ffe5c475',
        '#ffc1b800',
      ])
      draw(g, `M${x} ${y}l${358 * size} ${-161 * size} l${4 * size} ${-2 * size}Z`, 1.54 * size)
      dot(x, y, 1.6, glow)
      light(x, y, 22, '#ffc777', 0.37)
    }
    // Elliptical brush prints build long, scalloped banks of backlit cloud.
    function cloud(x: number, y: number, w: number, h: number, a: string, b: string) {
      const bank = sky(y - h, y, a, b)
      const chunks = []
      for (let u = 0; u < 34; u++) {
        const t = r(),
          k = Math.sin(Math.PI * t)
        const mx = x + w * t,
          my = y - h * (0.24 + 0.74 * k) * r(0.7),
          rx = w * (0.02 + r(0.113)),
          ry = (0.17 + r(0.55)) * h * k + 0.75
        chunks.push([mx, my, rx, ry])
        oval(mx, my + 2, rx + 1, ry, '#ffbd8085')
      }
      for (const [cx, cy, rx, ry] of chunks) oval(cx, cy, rx, ry, bank)
      for (let j = 0; j < 11; j++) {
        const t = r()
        oval(x + t * w, y + r(12), (0.03 + r(0.14)) * w, 0.41 + r(1.43), r() < 0.74 ? b : '#ffd69a')
      }
    }
    cloud(-127, 227, 760, 93, '#1e385e', '#825079')
    cloud(569, 213, 373, 31, '#58678c', '#c27783')
    cloud(1395, 72, 704, 76, '#0b224e', '#485687')
    cloud(1036, 113, 238, 12, '#5b668e', '#ac7491')
    cloud(1597, 161, 434, 31, '#5a5786', '#ae6981')
    dot(moon, 247, 121, sky(126, 354, '#fff9de', '#fff6bf', '#ffda8f', '#ffb574'))
    c.save()
    c.beginPath()
    c.arc(moon, 247, 120, 0, Math.PI * 2)
    c.clip()
    for (let j = 0; j < 83; j++) {
      const x = moon + r(226) - 113,
        y = 147 + r(200)
      dot(x, y, 1 + r() ** 2 * 17, '#ffc88126')
    }
    c.restore()
    cloud(960, 206, 255, 13, '#d98a94', '#fca887')
    cloud(1310, 287, 300, 15, '#db7d82', '#fa9f7a')
    cloud(840, 260, 304, 13, '#ab698d', '#ef8976')
    for (let j = 0; j < 205; j++) {
      const x = r(W),
        y = 220 + r(146)
      oval(x, y, 3 + r() ** 3 * 158, r() ** 2 * 2 + 0.3, r() > 0.32 ? '#ffd18f77' : '#f6785457')
    }

    // Successively sharper ridges, broken up at three scales.
    for (const [base, a, b, j] of [
      [315, '#ba6779', '#ffa476', 1],
      [340, '#80516c', '#dc8077', 2],
      [369, '#434266', '#ac5d68', 3],
      [393, '#2c3158', '#83475d', 4],
    ] as const) {
      let d = 'M-6 450',
        n = 0
      for (let x = -6; x < W + 6; x += 2) {
        n = 0.963 * n + r(6) - 2.97
        const y =
          base +
          Math.sin(x * 0.014 + j) * 19 +
          Math.sin(x * 0.051 + j * 1.23) * 4 +
          Math.sin(x * 0.009) * 17 +
          n -
          75 * Math.max(0, (x - 1625) / 375)
        d += `L${x} ${y}`
      }
      draw(sky(base - 34, base + 68, a, b), d + 'V460H-6Z')
    }
    light(moon, 335, 280, '#fa7446', 0.38)
    const lit = ['#fff4b4', '#ffe083', '#ff794d', '#fcab5c', '#92f1fc', '#de9a81']
    function buildings(
      left: number,
      right: number,
      base: number,
      high: number,
      scale: number,
      shadow: string,
      face: string,
    ) {
      for (let x = left; x < right;) {
        const w = (10 + r(48)) * scale,
          top = base - (0.28 + r() ** 2) * high
        const split = w * (0.52 + r(0.35)),
          warm = x > moon
        rect(x, top, w, base - top, shadow)
        rect(x + (warm ? 0 : split), top, w - split, base - top, face)
        rect(x, top, w, 1.2, edge)
        if (r() > 0.4) {
          rect(x + w * 0.22, top - 5 * scale, w * 0.59, 6 * scale, shadow)
          if (r() < 0.4) {
            const height = 6 + r(23)
            beam(x + w * 0.5, top - height, x + w * 0.5, top, 1.42, shadow)
            dot(x + w * 0.5, top - height, 1.5, '#fc6149')
          }
        }
        for (let j = top + 4 * scale; j < base - 3; j += 5.8 * scale) {
          if (r() < 0.09) {
            rect(x + 1, j, w - 2, 1.8 * scale, lit[~~r(lit.length)])
            continue
          }
          for (let i = x + 1.8 * scale; i < x + w - 3 * scale; i += 5 * scale) {
            const bright = r() < 0.51
            const fill = bright ? lit[~~r(lit.length)] : '#181f4290'
            rect(i, j, 2.48 * scale, 2.61 * scale, fill)
            if (bright && scale > 1 && r() < 0.095) light(i, j, 10, fill, 0.4)
          }
        }
        x += w + r() * 2
      }
    }
    buildings(0, W, 427, 76, 0.76, '#594060', '#a96469')
    buildings(0, 1043, 428, 139, 1.18, '#293455', '#6e4360')
    buildings(1410, W, 430, 129, 1.08, '#28334f', '#874e63')
    buildings(1720, W, 430, 165, 1.34, '#272b49', '#663753')
    buildings(0, W, 432, 55, 0.99, '#1c294a', '#412e50')
    light(moon, 386, 240, '#f67332', 0.47)

    // Eight stacked sections and the lit spine of Taipei 101.
    c.save()
    c.translate(1520, 57)
    rect(-1.5, 0, 3, 68, '#253251')
    rect(-5, 28, 10, 36, blue)
    rect(-9, 44, 18, 25, blue)
    rect(-13, 56, 26, 21, blue)
    rect(-18, 69, 36, 14, blue)
    for (const y of [11, 24, 39, 49, 66, 69]) {
      const w = 0.18 * y
      beam(-w, y, w, y, 1.7, glow)
    }
    light(0, 1, 26, '#ff592f', 0.8)
    dot(0, 1, 2.44, '#ffdb91')
    draw('#111b38', 'M-25 249L25 249 51 370H-51Z')
    for (let i = 0; i < 8; i++) {
      c.save()
      c.translate(0, 75 + 22.1 * i)
      draw(sky(-1, 24, '#1b2847', '#0e2a34', '#235559'), 'M-28 0H28L24 23H-24Z')
      draw('#42837c', 'M-28 0H-4L-5 23H-24Z')
      draw('#ffe091', 'M-28 0L-24 22L-22 22L-26 0Z')
      for (let j = 0; j < 4; j++) {
        rect(-25 + j * 0.55, 2.5 + j * 5, 50 - j * 1.1, 1.52, '#174457')
        for (let x = -22 + j * 0.55; x < 22 - j * 0.55; x += 3) {
          if (r() > 0.71) rect(x, 2.7 + j * 5, 2.11, 1.64, r() > 0.24 ? '#91f1ce' : glow)
        }
      }
      beam(-29, -3, -26, 0, 2, deep)
      beam(29, -3, 26, 0, 2, deep)
      rect(-27, -1, 54, 2, '#051a2c')
      rect(-26, 0.33, 52, 1.48, '#78f5d3')
      rect(-5, 0, 1.4, 22, '#bffff0')
      for (const x of [-26, -6, 26]) {
        dot(x, 0, 1.8, '#fff2af')
        light(x, 0, 8, '#fabc4c', 0.5)
      }
      c.restore()
    }
    for (let j = 0; j < 10; j++) {
      const y = 253 + j * 10,
        w = 24 + j * 1.79
      rect(-w, y, w - 0.4, 8, '#23555b')
      rect(-w, y, 1.47, 8, '#ffc57d')
      for (let x = -w + 3; x < w - 3; x += 3.5) if (r() < 0.47) rect(x, y + 1, 2, 4, '#8fd6ab')
    }
    rect(-25, 259, 51, 6, '#7ac1a1')
    for (const x of [-26, 25]) {
      dot(x, 262, 6, blue)
      dot(x, 262, 5.3, '#f2b762')
      dot(x, 262, 3.8, '#985949')
    }
    light(-14, 132, 99, '#4fb193', 0.24)
    c.restore()
    buildings(1381, 1662, 433, 65, 1.04, '#1b2745', '#4e3144')
    // Low arched road bridge with a broken trail of sodium lights.
    rect(0, 428, W, 14, blue)
    draw(blue, 'M722 432Q960 380 1176 421Q1287 389 1462 424H1724V439H722Z')
    draw(edge, 'M722 432Q960 380 1176 421Q1287 389 1462 424H1724', 1.21)
    for (let x = 0; x < W; x += 6) {
      rect(x, 422 + r(5), r(6) + 0.4, 2, lit[~~r(4)])
      if (x % 30 === 0) {
        beam(x, 418, x, 430, 1.6, blue)
        dot(x, 418, 1.76, glow)
        light(x, 418, 13, '#ff9431', 0.72)
      }
    }
    for (const [x, y, s] of [
      [1037, 197, 1],
      [1082, 189, 0.79],
      [1099, 174, 0.47],
      [1128, 182, 0.62],
      [1223, 232, 0.57],
      [1250, 243, 0.91],
      [1263, 223, 0.62],
      [1304, 234, 0.5],
      [1299, 253, 0.35],
      [1190, 266, 0.34],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(s, s)
      draw(blue, 'M-13 -5Q-5 -5 0 -1Q7 -6 16 -5Q8 -4 1 3L-1 2Q-7 -3 -13 -5')
      c.restore()
    }
    // Thread lines of reflected light on the river.
    rect(0, 433, W, 267, sky(433, 697, '#cf7c75', '#5a5181', '#264674', '#17284b'))
    rect(
      0,
      433,
      W,
      267,
      fade(c.createLinearGradient(0, 0, W, 0), ['#080f20', '#0b2038', '#13386496', '#364e8700', '#152554c3']),
    )
    for (let i = 0; i < 1100; i++) {
      const y = 435 + r(267),
        x = r(W)
      rect(x, y, r(69), 0.55 + r(2), r() < 0.5 ? '#d6c8ff32' : '#11133547')
    }
    for (let i = 0; i < 73; i++) {
      const y = 434 + Math.pow(r(), 1.84) * 265,
        x = r(W)
      const color = lit[~~r(6)]
      for (let j = 434; j < y; j += r(8) + 1) {
        const rip = (j - 433) * 0.066
        rect(x + r(rip) - rip * 0.5, j, 1 + r(8 + rip), r(1.8) + 0.4, color + '9f')
      }
    }
    light(moon, 451, 177, '#ff6013', 0.32)
    for (let i = 0; i < 514; i++) {
      const y = 435 + Math.pow(r(), 1.5) * 266
      const dist = r() ** 1.89 * (y - 135) * 0.47 * (r() < 0.52 ? -1 : 1)
      c.globalAlpha = 1 - Math.abs(dist) * 0.0032
      rect(moon + dist - 9, y, 3 + r(33), 0.59 + r(2), lit[~~r(4)])
    }
    c.globalAlpha = 1
    // A ferry passes under the tracks.
    for (const [x, y, scale] of [
      [1421, 462, 0.81],
      [755, 615, 1.11],
      [397, 545, 0.4],
      [1866, 502, 0.39],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(scale, scale)
      draw(blue, 'M-51 -8H48L37 0H-45ZM-35 -8V-17H19V-24H31V-12L38 -10V-8Z')
      rect(-28, -20, 45, 3, edge)
      for (let i = -34; i < 23; i += 6) rect(i, -15, 4, 4, glow)
      beam(-51, 1, 183, 1, 0.9, glow)
      for (let i = 0; i < 14; i++) rect(37 + r(63), r(8), r(100), 1, '#fff7df85')
      dot(-47, -9, 2.4, '#ffe2b2')
      light(-47, -9, 16, '#fc5220', 0.8)
      c.restore()
    }
    const left = fade(c.createLinearGradient(0, 0, 1205, 0), [
      '#061222ee',
      '#091633ed',
      '#091835cd',
      '#12214b45',
      '#23284d00',
    ])
    rect(0, 0, W, H, left)
    // Trestles and the suspended contact wire. The train wheels land on y=536.
    for (let i = -1; i < 7; i++) {
      c.save()
      c.translate(24 + i * 332, 534)
      draw(blue, 'M-21 35H21V62L13 69L21 186H-21L-13 69L-21 62Z M0 34H332V63H0ZM-28 38H28V51H-28Z')
      draw('#624051', 'M-21 54H-12L-5 66V166H-18L-12 66L-21 62Z')
      rect(0, 45, 332, 7, '#311c33')
      rect(-30, 36, 60, 4, '#e87c56')
      for (let j = 0; j < 12; j++) {
        const x = (j * 332) / 12
        beam(x, 14, x, 43, 4, blue)
        beam(x, 14, x + 27.67, 43, 4, blue)
        beam(x, 43, x + 27.67, 14, 4, blue)
        beam(x, 14, x + 27.67, 43, 1, '#a8534b')
        rect(x - 2, 3, 5, 12, blue)
      }
      draw(blue, 'M0 165C13 27 319 27 332 165', 12)
      draw('#764151', 'M0 161C13 24 319 24 332 161', 2.5)
      for (const [x, h] of [
        [39, 96],
        [69, 78],
        [98, 71],
        [234, 71],
        [263, 78],
        [293, 96],
      ]) {
        beam(x, 54, x, h, 8, deep)
      }
      rect(0, 5, 332, 7, '#381f31')
      rect(0, 7, 332, 1.42, edge)
      rect(0, 13, 332, 3, blue)
      rect(0, 35, 332, 3, blue)
      rect(0, 41, 332, 2, '#7c3c42')
      for (let j = 0; j < 6; j++) {
        const x = (j * 332) / 6
        rect(x, 6, 12, 1.6, glow)
        light(x + 5, 6, 15, '#ff7c35', 0.48)
      }
      c.restore()
    }
    rect(0, 535, W, 3, deep)
    rect(0, 534, W, 1.5, glow)
    for (let x = 0; x <= W; x += 15) {
      rect(x, 516, 1.66, 19, blue)
    }
    rect(0, 516, W, 2, blue)
    rect(0, 525, W, 1.38, blue)
    for (let x = 11; x < W + 189; x += 398) {
      c.save()
      c.translate(x, 398)
      draw('#0f192f', 'M-3 137L-1 -22H4L7 137Z')
      rect(3, -22, 1.6, 154, '#924848')
      draw(blue, 'M-37 -10H44M-22 -10L1 15L28 -10M-23 4H31', 3.4)
      for (const xx of [-35, -13, 14, 40]) {
        rect(xx, -16, 4.65, 6, blue)
        rect(xx, -15, 5, 1.8, '#82757c')
      }
      draw(blue, 'M0 -7Q204 14 398 -7M0 2Q203 15 398 2M0 18H398', 1.3)
      draw(blue, 'M-40 18L0 -6L33 18', 1.8)
      for (let j = 0; j < 4; j++) {
        const pos = (j + 0.5) / 4
        beam(pos * 398, -6 + pos * (1 - pos) * 41, pos * 398, 18, 0.9, blue)
      }
      draw(blue, 'M1 107V66q0 -15 17 -16h10', 3.5)
      oval(28, 51, 7, 3, deep)
      rect(23, 52, 10, 3.6, glow)
      light(27, 55, 36, '#ff7b22', 0.72)
      c.restore()
    }
    save('river', 0.865, 4.3)
    start(W, H, 0.93)
    // Cut out dark leaves and fine edge-lit branches on both near banks.
    function bough(
      x: number,
      y: number,
      angle: number,
      len: number,
      tier: number,
      bark: string,
      tips: string,
    ) {
      const x1 = x + Math.cos(angle) * len,
        y1 = y + Math.sin(angle) * len
      beam(x, y, x1, y1, len * 0.103, bark)
      if (tier > 0) {
        for (let i = -1; i <= 1; i++)
          bough(x1, y1, angle + i * (0.37 + r(0.32)), len * (0.51 + r(0.23)), tier - 1, bark, tips)
      } else {
        for (let i = 0; i < 14; i++) {
          const beta = r(6.28),
            len = r(23)
          oval(
            x1 + Math.cos(beta) * len,
            y1 + Math.sin(beta) * len,
            4 + r(9),
            2 + r(3),
            r() > 0.85 ? tips : bark,
            beta + 0.21,
          )
        }
      }
    }
    for (let x = 0; x < W; x += 8) {
      const y = 710 - Math.max(0, Math.abs(x - 1020) - 500) * 0.18 + Math.sin(x * 0.015) * 25
      dot(x, y, r(24) + 20, blue)
      if (r() < 0.43) bough(x, y + 29, -1.45, r(15) + 17, 2, blue, '#27364b')
    }
    bough(-20, 670, -0.82, 149, 5, blue, '#1b3056')
    bough(-55, 579, -0.88, 122, 5, deep, '#131f3b')
    bough(2060, 640, -2.17, 102, 6, blue, '#69394d')
    bough(2017, 589, -2.1, 149, 5, deep, '#142439')
    bough(1957, 640, -2.54, 108, 5, '#091427', '#302942')
    bough(2082, 97, -2.93, 147, 5, blue, '#253454')
    bough(2002, 25, 3.26, 126, 5, '#08152b', '#152039')
    for (let i = 0; i < 84; i++) {
      const x = r(W),
        y = 689 - r(111)
      if (Math.abs(x - 1050) < 806 && y < 658) continue
      dot(x, y, r(1.45), glow)
      light(x, y, 9, '#ffaa3b', 0.36)
    }
    rect(0, 618, W, 82, sky(618, 700, '#050e1e00', '#050e1e6e', '#050e1ee6'))
    save('banks', 0.825)

    // Green and cream carriage, two bogies per unit. The pantograph contacts
    // the overhead wire at y=416. This plate starts at y=407.
    start(732, 148, 2)
    function carriage(left: number, direction: number) {
      c.save()
      c.translate(left, 0)
      c.scale(direction, 1)
      // Roofline and retractable pantograph
      rect(28, 38, 213, 7, deep)
      rect(38, 32, 47, 6, blue)
      rect(185, 31, 51, 7, blue)
      draw(deep, 'M81 39L54 22L87 10H35L65 22L87 36M59 9H96', 3.4)
      draw(edge, 'M84 38L56 22L87 11', 1.2)
      draw(deep, 'M52 39L85 22L55 10L24 22L52 37', 1.94)
      for (let j = 0; j < 5; j++) rect(190 + j * 9, 30, 5, 8, blue)
      for (const x of [53, 224]) {
        for (const axis of [x - 15, x + 15]) {
          dot(axis, 119, 10.44, deep)
          dot(axis, 119, 8.03, '#374452')
          dot(axis, 119, 6.1, blue)
          dot(axis, 119, 2.2, '#8a6260')
        }
        rect(x - 23, 109, 46, 6, blue)
        rect(x - 19, 114, 38, 4, '#403d4a')
        for (let i = -8; i <= 8; i += 4) rect(x + i, 111, 2.6, 7, deep)
      }
      rect(14, 109, 246, 5, blue)
      rect(0, 108, 26, 5, '#42404a')
      rect(0, 113, 23, 4, deep)
      rect(89, 115, 47, 9, blue)
      rect(144, 115, 52, 9, blue)
      for (let i = 0; i < 10; i++) rect(150 + i * 4, 115, 1.4, 7, '#49515a')
      draw(
        sky(40, 114, '#fff7be', '#d68558', '#fdd695', '#f39e56'),
        'M4 107V51Q4 43 18 41H255Q271 41 276 57L281 99Q282 111 269 111H9Z',
      )
      draw(sky(86, 110, '#185350', '#0b3539', '#0a252e'), 'M4 85H280L281 102Q281 111 271 111H4Z')
      draw(sky(36, 48, '#fbc779', '#904d3f', '#201932'), 'M2 49Q6 37 31 37H248Q276 36 278 49Z')
      rect(5, 49, 271, 4, '#934333')
      rect(4, 84, 276, 2.1, '#81391e')
      rect(6, 87, 273, 1.61, glow)
      rect(7, 105, 271, 1.6, '#e69c56')
      rect(13, 108, 257, 2, '#0a1425')
      const windows = sky(59, 81, glow, '#ffe993', '#fa995b')
      for (const x of [10, 209]) {
        rect(x, 55, 35, 55, '#66342b')
        for (let j = 0; j < 2; j++) {
          const k = x + 1 + j * 16.9
          rect(k, 56, 16, 51, '#12504b')
          rect(k + 1.2, 57, 13, 25, '#14202e')
          rect(k + 2.3, 58, 11, 22, windows)
          rect(k + 2.3, 58, 11, 2.2, edge)
          rect(k + 1.75, 86, 12, 1.6, glow)
          rect(k + 1.8, 90, 12, 12, '#153036')
          rect(k + 2.7, 91, 10, 10, '#204645')
          rect(k + 12, 83, 1.47, 5, glow)
        }
        rect(x + 3, 47, 28, 8, deep)
        rect(x + 6, 49, 12, 2.1, glow)
        rect(x + 20, 49, 6, 2.1, edge)
        rect(x + 4, 109, 29, 2.45, edge)
      }
      for (let i = 0; i < 6; i++) {
        const x = 49 + i * 26.51
        rect(x, 55, 24, 27, '#643225')
        rect(x + 1.56, 56.74, 20.9, 23.94, windows)
        rect(x + 1.56, 56.7, 20.9, 4.7, '#ffbc60')
        rect(x + 1.56, 61, 21, 0.94, '#985b3b')
        rect(x + 8, 57.9, 10, 1.4, '#fffde6')
        beam(x + 9, 64, x + 7, 60, 0.87, '#8e5738')
        draw('#c47d3f', `M${x + 7} 64l-1.45 3h4.8l-2 -3Z`, 1.15)
        if (i === 1 && direction === 1) continue
        // Commuter silhouettes.
        for (let j = 0; j < (i % 3 === 0 ? 2 : 1); j++) {
          const u = x + (j === 1 ? 6 : 14 + r(2.3)),
            v = 69 + r(5)
          const color = r() < 0.5 ? '#44313a' : '#532832'
          dot(u, v, 3.24, color)
          oval(u - 0.3, v + 6, 4.79, 3.73, color)
          rect(u - 1.6, v, 3, 7, color)
        }
        rect(x + 1, 79, 22, 2, '#522d2a')
        beam(x + 2, 77, x + 15, 60, 1.65, '#fff9da7d')
        light(x + 10, 69, 19, '#ff990f', 0.29)
      }
      // Roundel, gold pinstripes and copper corner trims.
      dot(126, 97, 6.31, '#edb460')
      dot(126, 97, 5.26, '#16564e')
      draw('#ffe2a1', 'M123 100V94M123 98L128 94M125 96L129 100M129 95V99', 1.12)
      rect(135, 96, 48, 0.83, edge)
      rect(71, 96, 46, 0.83, edge)
      for (let i = 0; i <= 121; i += 7) dot(53 + i * 1.2, 89.19, 0.71, edge)
      draw(blue, 'M247 56H272L277 81H247Z')
      draw(windows, 'M249 58H270L275 79H249Z')
      draw('#543336', 'M253 79L254 73L259 71L258 66L265 66L265 71L269 79Z')
      rect(255, 65, 10, 2, deep)
      draw(edge, 'M273 59L277 81', 1.61)
      rect(278, 95, 5, 6, glow)
      draw(deep, 'M269 111H284L286 120L271 118Z')
      rect(273, 111, 11, 1.88, edge)
      light(278, 99, 24, direction === 1 ? '#ff9e30' : '#ff2525', 0.74)
      if (direction === 1) {
        draw(
          fade(c.createLinearGradient(281, 0, 397, 0), ['#ffffa4a4', '#ffde8e00']),
          'M280 96L387 83L404 128L280 100Z',
        )
        light(282, 98, 45, '#ffc343', 0.53)
      }
      c.restore()
    }
    rect(311, 108, 45, 7, deep)
    carriage(320, -1)
    carriage(330, 1)
    save('express', 0.916)
    return layers
  })
  for (const [name, data] of Object.entries(sheets)) {
    const bytes = Buffer.from(data, 'base64')
    if (bytes.subarray(8, 12).toString() !== 'WEBP') throw Error('Expected WebP')
    writeFileSync('public/images/rail/' + name + '.webp', bytes)
    console.log(name, Math.ceil(bytes.length / 1024) + ' KiB')
  }
} finally {
  await chrome.close()
}
