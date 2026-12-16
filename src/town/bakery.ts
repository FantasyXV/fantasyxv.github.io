import type { Day } from './memory'
import { type Brush, W } from './quay'

export function bakery(c: CanvasRenderingContext2D, b: Brush, day: Day) {
  const { r, rand, oval, glow, line } = b
  const dark = '#211e38',
    wood = '#562e37',
    plank = '#884139',
    light = '#d07142'
  const amber = '#ffae4d',
    cream = '#fff2bc',
    rose = '#da4d50',
    red = '#8d3044'
  const noon = day === 17
  const glass = noon ? '#725463' : '#fe923c'
  const metal = day === 28 ? '#28203e' : '#33304a'
  // A street lamp, its cable and a little ferry sign.
  for (let x = 180; x <= 480; x++) {
    const lift = Math.sin(((x - 187) / 272) * Math.PI) * 31
    r(x, 35 + lift - x * 0.021, 1, 1, metal)
    r(x, 25 + lift * 0.7 - x * 0.022, 1, 1, metal + 'a6')
  }
  const lantern = (x: number, y: number) => {
    r(x - 4, y - 10, 9, 2, dark)
    oval(x, y, 7, 9, red)
    oval(x, y - 1, 6, 8, '#ff653b')
    r(x - 2, y - 8, 5, 15, '#ffb842')
    for (let j = -6; j <= 5; j += 4) r(x - 5, y + j, 11, 1, '#df4536')
    r(x - 4, y + 7, 9, 2, wood)
    r(x - 1, y + 9, 3, 5, rose)
    r(x - 1, y - 6, 2, 8, cream)
    if (!noon) glow(x, y, 28, '#ff692dab')
  }
  function lamppost(x: number, y: number) {
    r(x - 3, y + 12, 6, 62, dark)
    r(x - 1, y + 14, 1, 52, '#be7752')
    r(x - 5, y + 61, 10, 14, dark)
    r(x - 7, y + 72, 14, 4, dark)
    r(x - 5, y + 14, 10, 6, dark)
    r(x - 8, y - 3, 16, 18, dark)
    r(x - 6, y - 1, 12, 13, noon ? '#f4ba6f' : amber)
    r(x - 4, y + 1, 8, 9, cream)
    r(x - 5, y - 1, 1, 14, wood)
    r(x + 4, y - 1, 1, 14, wood)
    r(x - 11, y - 4, 22, 3, metal)
    for (let j = 0; j < 5; j++) r(x - 10 + j * 2, y - 5 - j, 20 - j * 4, 1, dark)
    r(x - 2, y - 13, 4, 6, dark)
    r(x - 1, y - 14, 2, 3, light)
    if (!noon) glow(x, y + 4, 40, '#ffa141ad')
  }
  lamppost(408, 110)
  r(385, 136, 40, 2, dark)
  r(385, 138, 37, 10, plank)
  r(387, 138, 34, 1, light)
  // Tiny white ferry on the pier sign.
  r(394, 143, 14, 2, cream)
  r(396, 145, 9, 1, cream)
  r(398, 140, 6, 3, cream)
  r(400, 141, 3, 1, wood)
  line(411, 140, 414, 143, cream)
  line(414, 143, 411, 146, cream)
  // The shop front is drawn from the back wall outwards.
  r(-1, 42, 185, 141, dark)
  r(0, 45, 180, 128, '#bb6845')
  for (let x = 1; x < 180; x += 7) {
    r(x, 45, 1, 129, plank)
    r(x + 1, 45, 2, 129, '#da8b52')
    for (let i = 0; i < 8; i++) r(x + rand(4) + 1, 52 + rand(93), 1, rand(13) + 2, plank + '85')
  }
  const beam = (x: number, y: number, w: number, h: number) => {
    r(x, y, w, h, dark)
    r(x + 1, y + 1, w - 3, h - 2, wood)
    r(x + 2, y + 1, w - 4, 2, light)
    r(x + 1, y + 3, 2, h - 4, plank)
    if (w > 20) r(x + 4, y + 4, w / 2, 1, plank)
  }
  const pane = (x: number, y: number, w: number, h: number) => {
    r(x, y, w, h, wood)
    r(x + 2, y + 2, w - 4, h - 4, dark)
    r(x + 3, y + 3, w - 6, h - 6, glass)
    r(x + 4, y + 4, w - 8, 4, noon ? '#ce9977' : '#ba4832')
    if (noon) {
      r(x + 3, y + 8, w - 6, h - 11, '#515065')
      for (let i = 0; i < 4; i++) line(x + 4, y + 10 + i, x + w - 6, y + 17 + i, '#8f8d8e')
    } else {
      r(x + 5, y + h / 2, w - 10, h / 2 - 4, amber)
      r(x + 5, y + h / 2 + 3, w - 10, 4, cream)
    }
    for (let i = 12; i < w - 6; i += 12) {
      r(x + i, y, 2, h, dark)
      r(x + i + 2, y, 1, h, plank)
    }
    r(x + 1, y + h * 0.48, w - 2, 2, wood)
    r(x + 2, y + 1, w - 4, 1, light)
  }
  pane(12, 49, 67, 28)
  pane(102, 49, 63, 28)
  for (const x of [0, 83, 170]) beam(x, 35, 11, 142)
  beam(0, 76, 183, 11)
  // Vent, chimney, a tiled roof and curving eaves.
  r(14, 5, 23, 35, dark)
  r(15, 8, 20, 28, plank)
  for (let j = 0; j < 5; j++) {
    r(15, 9 + j * 5, 20, 1, wood)
    r(17 + (j % 2) * 9, 9 + j * 5, 1, 6, wood)
    r(32, 10 + j * 5, 3, 4, light)
  }
  r(11, 4, 28, 5, dark)
  r(12, 4, 26, 2, light)
  function tiles(x: number, y: number, w: number, height: number) {
    const shade = day === 28 ? '#414364' : '#355061'
    for (let i = 0; i < height; i++) {
      const end = Math.floor(i * 1.12)
      r(x - end, y + i, w + 2 * end, 1, i % 7 === 0 ? dark : shade)
      r(x + w + end - 4, y + i, 5, 1, i % 2 ? light : '#eba359')
      for (let j = 0; j < 18; j++) {
        const k = x - end + Math.round((j * (w + 2 * end - 9)) / 18)
        r(k, y + i, 3, 1, metal)
        r(k + 3, y + i, 1, 1, i % 7 ? '#738080' : light)
        if (!rand(12)) r(k + 4, y + i, 2, 1, '#a3a179')
      }
    }
    beam(x - height - 4, y + height, w + height * 2 + 11, 7)
    for (let j = x - height - 2; j < x + w + height + 5; j += 10) {
      r(j, y + height, 5, 5, metal)
      r(j + 2, y + height + 2, 2, 2, light)
      r(j + 1, y + height + 5, 4, 4, dark)
    }
    for (let j = 0; j < 9; j++) {
      r(x + w + height + j, y + height - j, 7, 5, dark)
      r(x + w + height + j, y + height - j, 6, 2, light)
    }
  }
  tiles(8, 14, 141, 25)
  for (let i = 0; i < 4; i++) {
    const x = 7 + i * 42
    beam(x, 71, 39, 7)
    for (let j = 0; j < 29; j++)
      r(x + rand(36), 64 + rand(8), 3, 3, ['#234540', '#437550', '#8ea25b', rose, '#ffbd87'][rand(5)])
  }
  // Door and display window.
  beam(122, 88, 47, 95)
  pane(128, 100, 35, 48)
  beam(129, 150, 33, 24)
  r(132, 154, 25, 16, plank)
  r(134, 155, 22, 1, light)
  r(134, 144, 3, 3, cream)
  r(4, 96, 114, 68, dark)
  r(7, 101, 108, 58, '#703434')
  const lightbox = c.createLinearGradient(0, 101, 0, 159)
  lightbox.addColorStop(0, wood)
  lightbox.addColorStop(0.65, '#cf6337')
  lightbox.addColorStop(1, '#9e4431')
  r(8, 103, 106, 53, lightbox)
  for (const x of [20, 52, 91]) {
    r(x, 103, 1, 13, wood)
    for (let j = 0; j < 4; j++) r(x - j, 115 + j, j * 2 + 1, 1, wood)
    r(x - 2, 119, 5, 2, cream)
    glow(x, 121, 20, '#ffae44b3')
  }
  const loaf = (x: number, y: number) => {
    oval(x, y, 6, 3, wood)
    oval(x, y - 1, 6, 3, '#cb5930')
    r(x - 5, y - 2, 11, 3, '#ff9d38')
    r(x - 4, y - 4, 9, 2, '#ffc85d')
    for (const d of [-3, 0, 3]) {
      r(x + d, y - 4, 1, 2, cream)
      r(x + d - 1, y - 3, 1, 2, '#fced9d')
    }
  }
  for (let row = 0; row < 2; row++) {
    const y = 133 + row * 16
    r(8, y, 108, 5, wood)
    r(8, y, 106, 1, amber)
    for (let i = 0; i < 7; i++) loaf(15 + 15 * i, y - 4)
    for (const j of [21, 50, 82]) r(j, y, 6, 3, '#f1bd78')
  }
  for (const x of [8, 40, 78, 111]) beam(x, 102, 5, 56)
  beam(0, 154, 120, 10)
  for (let i = 0; i < 7; i++) {
    r(10 + i * 15, 164, 13, 11, '#386062')
    r(11 + i * 15, 165, 10, 9, '#304352')
  }
  tiles(5, 81, 159, 10)
  // A weathered striped canvas awning.
  for (let n = 0; n < 13; n++) {
    const x = n * 13 + 3
    const col = n % 2 ? '#f9d590' : rose
    r(x, 98, 13, 8, col)
    r(x, 98, 13, 3, n % 2 ? '#cf9160' : red)
    r(x, 106, 13, 4, n % 2 ? '#f7b873' : '#b33442')
    r(x + 1, 110, 11, 2, wood)
    r(x + 1, 108, 11, 3, n % 2 ? '#f7b873' : '#b33442')
    r(x + 2, 102, 2, 4, n % 2 ? cream : '#ff9267')
  }
  // Hanging bread sign with a scalloped border.
  beam(53, 79, 63, 25)
  r(55, 81, 58, 20, '#294047')
  r(56, 82, 56, 18, '#ffc97d')
  r(57, 83, 54, 16, '#284047')
  for (let side of [-1, 1]) {
    for (let j = 0; j < 4; j++) r(83 + side * (12 + 3 * j), 88 + j, 2, 3, '#ffc578')
    line(83 + side * 10, 95, 83 + side * 22, 92, '#ffbf6a')
  }
  oval(84, 92, 10, 5, plank)
  oval(84, 91, 10, 5, amber)
  r(77, 86, 15, 2, cream)
  for (let i = 0; i < 3; i++) line(80 + i * 4, 87, 78 + i * 4, 90, '#a9522e', 2)
  beam(120, 174, 58, 7)
  r(116, 181, 66, 6, dark)
  r(116, 181, 66, 3, light)
  r(115, 187, 69, 2, wood)
  r(193, 95, 2, 20, dark)
  lantern(194, 120)
  lantern(11, 116)
  if (!noon) {
    glow(74, 148, 91, '#ff872536')
    glow(146, 136, 40, '#ffc64c55')
    glow(51, 61, 23, '#ffad4a66')
    glow(139, 60, 28, '#ff9e3a66')
    glow(82, 183, 54, '#ffa23446')
  }
  // Potted herbs, a chalkboard menu and an old crate.
  r(17, 155, 29, 32, dark)
  r(19, 157, 25, 24, light)
  r(20, 158, 23, 22, '#294347')
  for (let j = 0; j < 4; j++) {
    r(23, 162 + j * 4, rand(8) + 6, 1, '#ffdead')
    r(37, 162 + j * 4, 3, 1, cream)
  }
  r(24, 181, 16, 6, '#72433e')
  r(161, 166, 29, 21, dark)
  for (let j = 0; j < 3; j++) {
    r(162, 167 + j * 6, 27, 5, plank)
    r(162, 167 + j * 6, 27, 1, light)
  }
  line(164, 183, 184, 167, wood, 3)
  function pot(x: number, y: number) {
    r(x - 6, y - 12, 13, 12, wood)
    r(x - 5, y - 9, 10, 8, '#a35442')
    r(x - 8, y - 14, 17, 5, dark)
    r(x - 7, y - 14, 15, 3, light)
    for (let j = 0; j < 72; j++) {
      const d = rand(19) - 9,
        h = Math.floor(Math.sqrt(94 - d * d))
      r(x + d, y - 14 - rand(h) - 3, 3, 4, ['#184342', '#35735a', '#7d9d51', '#a7bb65', '#ff7774'][rand(5)])
    }
  }
  pot(8, 193)
  pot(51, 182)
  pot(186, 193)
  pot(421, 184)
  // Flowering cherry with leaves gathered in clumps on the edge of the pier.
  for (const [x, y, u, v, t] of [
    [440, 189, 451, 130, 16],
    [449, 132, 451, 55, 13],
    [451, 71, 471, 19, 10],
    [451, 105, 405, 74, 9],
    [410, 77, 394, 42, 5],
    [451, 124, 477, 89, 10],
    [451, 95, 490, 56, 4],
    [405, 70, 367, 70, 4],
    [394, 49, 361, 20, 3],
  ]) {
    line(x, y, u, v, dark, t)
    line(x, y, u, v, wood, Math.ceil(t * 0.57))
    line(x, y, u, v, plank, Math.ceil(t * 0.21))
  }
  for (const [x, y, w] of [
    [351, 22, 23],
    [387, 9, 36],
    [413, 35, 42],
    [446, 9, 44],
    [477, 31, 43],
    [462, 74, 22],
    [381, 50, 29],
    [356, 43, 18],
    [407, 67, 17],
    [478, 84, 26],
  ]) {
    const blooms = noon
      ? ['#823c58', '#cc5676', '#ed8494', '#ffd1ae', '#ffe6c0']
      : ['#532649', '#9a2d5e', '#cd4165', '#f56977', '#ffa884']
    oval(x, y, w, Math.round(w * 0.59), blooms[0])
    for (let j = 0; j < 120; j++) {
      const d = rand(2 * w) - w
      const h = Math.sqrt(w * w - d * d) * 0.76
      const k = rand(h * 2) - h
      oval(x + d, y + k, rand(7) + 2, rand(5) + 2, blooms[Math.min(3, Math.floor((h - k) * 0.075) + rand(2))])
    }
    for (let j = 0; j < w * 9; j++) {
      const a = rand(w * 2) - w,
        h = Math.sqrt(w * w - a * a) * 0.84
      r(x + a, y + rand(h * 2) - h, rand(3) + 1, rand(2) + 1, blooms[1 + rand(4)])
    }
  }
  for (let x = 178; x <= 458; x++) {
    const y = Math.floor(34 + Math.sin(((x - 178) / 280) * Math.PI) * 48)
    r(x, y, 1, 1, metal)
    if ((x - 180) % 22 === 0) {
      r(x, y, 1, 7, dark)
      r(x - 2, y + 6, 5, 4, '#b6433c')
      r(x - 1, y + 6, 3, 4, noon ? '#fcce89' : '#ffde6c')
      r(x, y + 7, 1, 2, cream)
      if (!noon) glow(x, y + 8, 12, '#ff9642a6')
    }
  }
  // Dark foreground branches frame the view without obscuring the actors.
  for (let i = 0; i < 320; i++) {
    const x = rand(W)
    const edge = Math.min(x, W - x)
    if (edge > 102) continue
    const y = Math.floor(224 + edge * 0.5 + rand(39))
    oval(x, y, rand(7) + 4, rand(5) + 4, [dark, '#19323e', '#244441', '#275553'][rand(4)])
    r(x, y - 7, 3, 3, ['#ec6872', '#7c4777', '#f2b874', '#e98fa1'][rand(4)])
  }
  if (day === 28) r(0, 0, W, 270, '#31265a29')
}
