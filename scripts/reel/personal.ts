import * as T from 'three'
import { studio, box, finish } from '../../src/browser/studio'
import { play } from '../../src/go/rules'
import { street } from '../../src/town/street'
import { opening } from '../../src/town/memory'
import { spriteSheet, walker } from '../../src/town/sprites'
import { skyline } from '../../src/piano/skyline'
import { nocturne } from '../../src/piano/score'
import { profile } from '../../content/profile'

type Ink = CanvasRenderingContext2D
export async function asset(path: string) {
  const image = new Image()
  image.src = path
  await image.decode()
  return image
}

export async function neighbors() {
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = 270
  const quay = street(canvas, opening)!
  const drawing = canvas.getContext('2d')!
  const faces = spriteSheet().match(/<defs>.*<\/defs>/)![0]
  const group = await Promise.all(
    [0, 1, 2].map((i) =>
      Promise.all(
        [0, -1, 1].map((step) => {
          const shapes = walker(i)
            .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="37" ')
            .replace('aria-hidden="true">', 'aria-hidden="true">' + faces)
            .replace('class="basket"', i === opening.borrower ? '' : 'display="none"')
            .replace('class="left-step"', 'transform="translate(' + step + ' ' + Math.min(0, step) + ')"')
            .replace('class="right-step"', 'transform="translate(' + -step + ' ' + Math.min(0, -step) + ')"')
          return asset('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(shapes))
        }),
      ),
    ),
  )
  return (c: Ink, t: number) => {
    quay.draw(t * 2.3)
    const progress = Math.min(1, t * 1.38)
    const cast = [
      [112, 214],
      [267 - 98 * progress, 217],
      [383 - 22 * t, 204],
    ]
    for (const i of [2, 0, 1]) {
      const [x, y] = cast[i].map(Math.round)
      const step = i === 0 || (i === 1 && progress === 1) ? 0 : (Math.floor(t * 12 + i) % 2) + 1
      drawing.save()
      drawing.translate(x, y)
      drawing.fillStyle = '#2317328c'
      drawing.fillRect(-19, -2, 38, 4)
      if (i > 0) drawing.scale(-1, 1)
      drawing.imageSmoothingEnabled = false
      drawing.drawImage(group[i][step], -18, -49 + (step === 2 ? 1 : 0), 36, 51)
      drawing.restore()
    }
    c.imageSmoothingEnabled = false
    c.drawImage(canvas, 0, 0, 1440, 810)
  }
}

// Use a different position from the playable puzzles so the film gives
// away none of their solutions. Captures come from the same Go engine.
export async function goPosition() {
  const canvas = document.createElement('canvas')
  const { scene, camera, resize, render } = studio(canvas, 9.55, true)
  resize(1440, 810)
  const board = '..B..' + '.BWB.' + '.BWB.' + '.....' + '.....'
  const target = 17
  const answer = play(board, target, 'B')!
  if (answer.taken.length !== 2) throw new Error('Check the capture shown in the film')
  const texture = document.createElement('canvas')
  texture.width = texture.height = 1400
  const grain = texture.getContext('2d')!
  grain.drawImage(await asset('/images/kaya.svg'), 0, 0, 1400, 1400)
  grain.strokeStyle = '#62350f'
  grain.lineWidth = 5
  const origin = 200,
    cell = 250
  for (let i = 0; i < 5; i++) {
    const p = origin + cell * i
    grain.beginPath()
    grain.moveTo(origin, p)
    grain.lineTo(1200, p)
    grain.moveTo(p, origin)
    grain.lineTo(p, 1200)
    grain.stroke()
  }
  const top = new T.CanvasTexture(texture)
  top.colorSpace = T.SRGBColorSpace
  top.anisotropy = 8
  scene.environmentIntensity = 0.32
  for (const lamp of scene.children) {
    if (lamp instanceof T.DirectionalLight) {
      if (lamp.castShadow) lamp.position.set(-4, 8, 4)
      lamp.intensity *= lamp.castShadow ? 0.62 : 0.44
    }
  }
  const wood = finish(0xffc178, 0.06, 0.62)
  wood.map = top
  box(scene, finish(0xcc672b, 0, 0.65), 5.6, 0.42, 5.6, 0, -0.21, 0, 0.035)
  const face = new T.Mesh(new T.PlaneGeometry(5.56, 5.56), wood)
  face.rotation.x = -Math.PI / 2
  face.position.y = 0.002
  face.receiveShadow = true
  scene.add(face)
  const obsidian = finish(0x131723, 0.11, 0.39),
    shell = finish(0xf6ceb1, 0.05, 0.36)
  const stone = new T.SphereGeometry(0.465, 52, 36)
  const pieces = [...board].map((color, i) => {
    if (i !== target && color === '.') return
    const piece = new T.Mesh(stone, color === 'W' ? shell : obsidian)
    piece.castShadow = piece.receiveShadow = true
    piece.position.set((i % 5) - 2, 0.201, Math.floor(i / 5) - 2)
    piece.scale.y = 0.43
    scene.add(piece)
    return piece
  })
  const desk = finish(0x291213, 0, 0.77)
  box(scene, desk, 35, 0.08, 35, 0, -0.46, 0, 0)
  const profile = [
    [0.001, 0],
    [0.65, 0],
    [0.85, 0.12],
    [1.03, 0.35],
    [1.11, 0.57],
    [1.1, 0.61],
    [1.04, 0.62],
    [1, 0.56],
    [0.92, 0.36],
    [0.75, 0.22],
    [0.47, 0.15],
    [0.001, 0.15],
  ]
  const lathe = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    72,
  )
  const bowls = finish(0x5d2115, 0.04, 0.32)
  for (const sign of [-1, 1]) {
    const dish = new T.Mesh(lathe, bowls)
    dish.position.set(sign * 4.12, -0.42, sign * 0.45)
    dish.castShadow = dish.receiveShadow = true
    scene.add(dish)
  }
  for (let i = 0; i < 3; i++) {
    const stoneInBowl = new T.Mesh(stone, obsidian)
    stoneInBowl.castShadow = stoneInBowl.receiveShadow = true
    stoneInBowl.scale.y = 0.43
    stoneInBowl.rotation.z = i * 0.16
    const phi = (i * Math.PI * 2) / 3
    stoneInBowl.position.set(-4.12 + 0.54 * Math.cos(phi), -0.034 + i * 0.044, -0.45 + 0.53 * Math.sin(phi))
    scene.add(stoneInBowl)
  }
  return (c: Ink, t: number) => {
    const yaw = 0.16 - 0.27 * t
    const elevation = 0.72 + t * 0.31
    camera.position.set(
      10 * Math.cos(elevation) * Math.sin(yaw),
      10 * Math.sin(elevation),
      10 * Math.cos(elevation) * Math.cos(yaw),
    )
    camera.lookAt(0, 0.11, -0.12)
    const arrival = Math.max(0, Math.min(1, (t - 0.152) / 0.16))
    pieces[target]!.position.set(1.26 * (1 - arrival), 0.201 + 6.8 * (1 - arrival ** 2), 1)
    for (const [j, i] of answer.taken.entries()) {
      const u = Math.max(0, Math.min(1, (t - 0.36 - 0.15 * j) / 0.32))
      const x = 4.12 + (j - 0.5) * 0.88
      const z = 0.45 + (0.5 - j) * 0.57
      const turn = u * u * (3 - 2 * u)
      pieces[i]!.position.set(
        x * turn,
        0.201 - 0.21 * u + 5.35 * u * (1 - u),
        (Math.floor(i / 5) - 2) * (1 - turn) + turn * z,
      )
      pieces[i]!.rotation.x = Math.sin(Math.PI * u) * 0.48
    }
    render()
    c.drawImage(canvas, 0, 0)
  }
}

export async function lastChord() {
  const view = await asset('/images/taipei-nocturne.webp')
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const windows = skyline(svg)
  const logo = await asset('/favicon.svg')
  return (c: Ink, clock: number) => {
    c.fillStyle = '#050e1c'
    c.fillRect(0, 0, 1440, 810)
    c.drawImage(view, -458, -7, 2172, 724)
    const notes = nocturne.filter((n) => clock > n.time && clock < n.time + n.duration + 0.24)
    c.globalCompositeOperation = 'screen'
    for (const n of notes) {
      const spot = windows[n.midi - 48].transform.baseVal.getItem(0).matrix
      const x = spot.e - 458,
        y = spot.f - 7
      const light = c.createRadialGradient(x, y, 2, x, y, 89)
      light.addColorStop(0, '#fff9b9')
      light.addColorStop(0.27, '#ff9d45aa')
      light.addColorStop(1, '#dd573100')
      c.globalAlpha = Math.min(1, (n.time + n.duration + 0.24 - clock) / 0.24) * n.strength
      c.fillStyle = light
      c.fillRect(x - 90, y - 90, 180, 180)
    }
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-over'
    const shade = c.createLinearGradient(0, 0, 1200, 0)
    shade.addColorStop(0, '#06101eff')
    shade.addColorStop(0.32, '#06101ec9')
    shade.addColorStop(0.82, '#06101e00')
    c.fillStyle = shade
    c.fillRect(0, 0, 1440, 720)
    c.drawImage(logo, 91, 155, 90, 68)
    c.fillStyle = '#fffbf4'
    c.font = '500 127px Newsreader'
    c.letterSpacing = '-4px'
    c.fillText(profile.name.en, 85, 376)
    c.letterSpacing = '1px'
    c.font = '500 44px "TC Ming"'
    c.fillText(profile.name.zh, 93, 462)
    c.font = '500 37px Manrope'
    c.letterSpacing = '0px'
    c.fillText(new URL(profile.site).host, 92, 555)
    // Nineteen natural keys across the front of the piano. The chromatic
    // black keys sit over the transitions between the white keys.
    const active = (i: number) => notes.some((n) => n.midi === 48 + i)
    let white = 0
    c.fillStyle = '#17131a'
    c.fillRect(0, 693, 1440, 117)
    for (let i = 0; i < 32; i++) {
      if ([1, 3, 6, 8, 10].includes(i % 12)) continue
      c.fillStyle = active(i) ? '#ffac65' : '#efe7dc'
      c.fillRect(white++ * 76 + 1, 700, 74, 110)
    }
    white = 0
    for (let i = 0; i < 32; i++) {
      if (![1, 3, 6, 8, 10].includes(i % 12)) {
        white++
        continue
      }
      c.fillStyle = active(i) ? '#da6837' : '#10141b'
      c.fillRect(white * 76 - 22, 698, 44, 72)
    }
  }
}
