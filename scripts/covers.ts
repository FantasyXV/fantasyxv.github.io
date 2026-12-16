// These are editorial illustrations. The factory recording and study figures are kept separate.
import * as T from 'three'
import { group, box, cyl, finish, PI, put, paint, studio } from '../src/browser/studio'
function lineArt(kind: string) {
  const c = document.createElement('canvas')
  c.width = 1400
  c.height = 720
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 1200, 750)
  const speech = kind === 'speech'
  g.addColorStop(0, speech ? '#241c36' : '#204467')
  g.addColorStop(1, speech ? '#190f21' : '#10293e')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1400, 720)
  ctx.lineWidth = 1
  ctx.strokeStyle = speech ? '#ffffff0d' : '#ffffff18'
  for (let i = 0; i < 1400; i += 40) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 720)
    ctx.moveTo(0, i)
    ctx.lineTo(1400, i)
    ctx.stroke()
  }
  if (speech) {
    ctx.globalCompositeOperation = 'lighter'
    const line = ctx.createLinearGradient(0, 0, 1400, 0)
    for (const [i, v] of ['#9c77ff', '#b09afb', '#ffa295', '#ff8146', '#fa7453', '#9a7cff'].entries())
      line.addColorStop(i / 5, v)
    ctx.strokeStyle = line
    for (let j = 0; j < 94; j++) {
      const a = j / 93
      ctx.lineWidth = j % 6 === 1 ? 2 : 1.2
      ctx.globalAlpha = j % 6 === 1 ? 0.55 : 0.29
      ctx.beginPath()
      for (let x = 0; x <= 1400; x += 2) {
        const u = x / 1400
        const hill = (k: number, w: number) => Math.exp(-(((u - k) / w) ** 2))
        const env = 45 + hill(0.26, 0.112) * 134 + hill(0.565, 0.125) * 247 + hill(0.811, 0.09) * 94
        const v =
          env *
          (0.68 * Math.sin(u * 21.6 + 3.35 * a) +
            0.34 * Math.cos(u * 35 - 5 * a) +
            0.23 * Math.sin(u * 49 + 6 * a))
        ctx.lineTo(x, 345 + v + 64 * (a - 0.5))
      }
      ctx.stroke()
    }
    ctx.fillStyle = '#ffcfb4'
    ctx.globalAlpha = 0.64
    for (let i = 0; i < 200; i++) {
      const h = 2 + Math.abs(Math.sin(i * 3.95) * Math.cos(i * 0.56) * Math.sin(i * 0.196)) * 40
      ctx.fillRect(7 * i, 360 - h, 2, h * 2)
    }
  } else {
    ctx.translate(720, 380)
    ctx.rotate(-0.25)
    ctx.strokeStyle = '#9bbdd6'
    ctx.lineWidth = 2
    for (const x of [-610, 610]) {
      ctx.strokeRect(x, -494, 5, 980)
      ctx.strokeRect(x + 8, -494, 6, 980)
      for (let j = -400; j <= 440; j += 180) ctx.strokeRect(x, j, 25, 25)
    }
    for (let i = -2; i < 3; i++)
      for (let j = -2; j <= 2; j++) {
        ctx.save()
        ctx.translate(228 * i, 237 * j)
        const focus = i === 0 && j === 0
        ctx.strokeStyle = focus ? '#ff995d' : '#b6d8ea'
        ctx.lineWidth = focus ? 3 : 1.6
        if (focus) {
          ctx.fillStyle = '#de824133'
          ctx.fillRect(-76, -89, 152, 172)
        }
        for (const [x, y, w, h] of [
          [-76, -89, 152, 172],
          [-71, -84, 142, 163],
          [-64, -78, 74, 118],
          [-61, -75, 67, 111],
          [20, -78, 43, 67],
          [20, -7, 43, 50],
          [-63, 50, 105, 21],
          [47, 50, 18, 21],
          [-40, -50, 30, 63],
        ])
          ctx.strokeRect(x, y, w, h)
        for (let k = -69; k <= -17; k += 6) ctx.strokeRect(26, k, 29, 1)
        ctx.beginPath()
        ctx.arc(41, 17, 13, 0, 2 * PI)
        ctx.stroke()
        ctx.setLineDash([8, 6])
        ctx.strokeRect(-89, -102, 178, 198)
        ctx.restore()
      }
    ctx.lineWidth = 3
    ctx.strokeStyle = '#fc965e'
    ctx.beginPath()
    ctx.moveTo(-114, -530)
    ctx.lineTo(-114, 114)
    ctx.lineTo(344, 114)
    ctx.lineTo(344, 512)
    ctx.stroke()
  }
  return c
}
export function cover(kind: string) {
  if (kind === 'speech' || kind === 'layout') return lineArt(kind)
  const c = document.createElement('canvas')
  const { scene, resize, render, camera } = studio(c, kind === 'factory' ? 7.15 : 7.9, true)
  resize(1400, 720)
  const white = finish(0xebefec),
    gray = finish(0x6a818d, 0.43),
    black = finish(0x25333f, 0.6),
    orange = finish(0xff6626),
    glass = finish(0x28546b, 0.42)
  const floor = finish(kind === 'factory' ? 0xc2d4da : 0xa3c86e)
  box(scene, floor, 28, 0.22, 22, 0, -0.11, 0)
  if (kind === 'factory') {
    const panel = paint(256, 88, (c) => {
      c.fillStyle = '#193843'
      c.fillRect(0, 0, 256, 88)
      c.fillStyle = '#a2deed'
      for (let i = 0; i < 30; i++) c.fillRect(i * 8, 44, 4, -Math.sin(i / 6) * 24)
      c.fillRect(0, 62, 140, 9)
      c.fillRect(0, 76, 213, 6)
    })
    const screen = new T.MeshBasicMaterial({ map: panel })
    const green = new T.MeshBasicMaterial({ color: 0x73ffc5 })
    for (let i = -9; i < 10; i++) {
      box(scene, gray, 20, 0.004, 0.009, 0, 0, i, 0)
      box(scene, gray, 0.009, 0.004, 17, i, 0, 0, 0)
    }
    for (const lane of [-1, 0, 1]) {
      const line = group(scene, lane * 1.15, 0, lane * 2.6)
      for (const z of [-0.42, 0.42]) {
        box(line, black, 12, 0.16, 0.06, 0, 0.51, z)
        box(line, orange, 12, 0.045, 0.065, 0, 0.53, z + 0.005)
        box(line, white, 12, 0.012, 0.058, 0, 0, z * 2)
      }
      for (let i = -46; i <= 46; i++) {
        cyl(line, gray, 0.063, 0.8, i * 0.128, 0.52).rotation.x = PI / 2
        if (i % 6 === 0)
          for (const z of [-0.36, 0.36]) box(line, black, 0.058, 0.48, 0.056, i * 0.128, 0.23, z)
        if (i % 11 === 0) {
          box(line, orange, 0.49, 0.31, 0.51, i * 0.128, 0.746)
          box(line, white, 0.118, 0.081, 0.012, i * 0.128, 0.773, 0.255)
        }
      }
      for (let i = -2; i <= 2; i++) {
        const m = group(line, 2.77 * i)
        box(m, black, 1.39, 0.142, 1.18, 0, 0.071)
        box(m, white, 1.29, 0.42, 1.12, 0, 0.32)
        box(m, glass, 1.25, 0.73, 0.08, 0, 0.86, -0.55)
        for (const x of [-0.59, 0.59]) {
          box(m, white, 0.09, 1, 0.098, x, 0.92, 0.55)
          box(m, black, 0.11, 0.61, 0.09, x, 0.908, -0.5)
        }
        box(m, glass, 1.12, 0.58, 0.035, 0, 1, 0.54)
        box(m, white, 1.34, 0.328, 1.21, 0, 1.457, 0, 0.042)
        box(m, orange, 1.35, 0.069, 1.23, 0, 1.321)
        box(m, gray, 0.84, 0.049, 0.77, 0, 1.635)
        for (let j = 0; j < 9; j++) box(m, black, 0.56, 0.015, 0.027, 0, 1.662, 0.27 - 0.067 * j, 0)
        cyl(m, black, 0.049, 0.17, 0.51, 1.7, 0.46)
        cyl(m, green, 0.053, 0.112, 0.51, 1.83, 0.46)
        box(m, black, 0.48, 0.31, 0.14, 0.46, 1.061, 0.642)
        put(m, new T.PlaneGeometry(0.42, 0.21), screen, 0.46, 1.061, 0.72)
        box(m, gray, 1.19, 0.34, 0.031, 0, 0.34, 0.57)
        for (const s of [-1, 1]) box(m, white, 0.555, 0.31, 0.049, 0.29 * s, 0.34, 0.587)
      }
    }
  } else {
    const wall = finish(0xf6d194),
      roof = finish(0xb74530),
      wood = finish(0x964528),
      blue = finish(0x426b79)
    const leaves = [finish(0x268466), finish(0x579f45), finish(0xe48f35)]
    for (const x of [-2.35, 0, 2.35]) box(scene, wall, 1.02, 0.02, 11, x, 0, 0)
    for (const z of [-2, 0, 2]) box(scene, wall, 14, 0.021, 0.65, 0, 0, z)
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const h = group(scene, i * 2.35 + 1.175, 0, j * 2 - 0.995)
        const color = (i + j) % 2 === 0 ? roof : blue
        box(h, white, 1.06, 0.796, 0.78, 0, 0.399)
        const peak = box(h, wall, 0.748, 0.748, 0.767, 0, 0.793)
        peak.rotation.z = PI / 4
        for (const s of [-1, 1]) {
          box(h, color, 0.967, 0.115, 0.99, s * 0.339, 1.023).rotation.z = (-s * PI) / 4
          box(h, blue, 0.158, 0.21, 0.032, 0.319 * s, 0.428, 0.394)
        }
        box(h, wood, 0.247, 0.476, 0.054, 0, 0.256, 0.395)
        box(h, white, 0.13, 0.48, 0.13, 0.34, 1.13, -0.23)
        for (const s of [-1, 1]) {
          const tree = group(h, 0.665 * s, 0, 0.591 * s)
          cyl(tree, wood, 0.045, 0.6, 0, 0.3)
          put(
            tree,
            new T.IcosahedronGeometry(0.321, 1),
            leaves[Math.abs(i * 5 + j + s) % 3],
            0,
            0.72,
          ).scale.y = 1.36
        }
      }
    for (let i = 0; i < 7; i++) {
      const walker = group(scene, Math.sin(i * 3) * 0.37, 0, (i - 3) * 0.57)
      cyl(walker, i % 2 === 0 ? orange : blue, 0.075, 0.18, 0, 0.154, 0, 0.098)
      put(walker, new T.SphereGeometry(0.085), wall, 0, 0.304)
      cyl(walker, wood, 0.087, 0.054, 0, 0.35, 0, 0.095)
    }
  }
  camera.position.set(5, 6.2, 8)
  camera.lookAt(0, 0.71, 0)
  render()
  return c
}
