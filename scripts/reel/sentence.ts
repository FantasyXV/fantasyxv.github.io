// One sentence, followed from its acoustic evidence to written Chinese.
// This canvas is only used by the offline film renderer.
import { profile } from '../../content/profile'
import { phrases } from '../../content/mandarin'
import { alignment } from '../../content/ctc'
import { runs } from '../../content/recognition-runs'
import { shortlist } from '../../src/voice/search'
import { score, cues } from './sentence-score'

const w = 1920,
  h = 1080,
  canvas = document.createElement('canvas')
canvas.width = w
canvas.height = h
const c = canvas.getContext('2d', { alpha: false })!
const navy = '#081523',
  sea = '#072336',
  white = '#fff5e4',
  muted = '#bfcedb',
  jade = '#87e6d4',
  gold = '#ffd095',
  red = '#ff9767'
const paper = '#f2f0e6',
  rust = '#aa411c',
  black = '#102339',
  blue = '#006878'
const record = runs.mandarin,
  source = phrases[1],
  options = shortlist(source)
const timings = alignment.mandarin
const files = {
  room: '/images/voice-room.webp',
  spectra: '/images/pinyin/mandarin.webp',
  gold: '/images/geneva-gold.jpg',
  booth: '/images/geneva.jpg',
  mark: '/favicon.svg',
}
const images = {} as Record<keyof typeof files, HTMLImageElement>
const pin = source.pinyin.split(' '),
  heard = record.syllables[0].split(' ')
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3
const chars = Array.from(source.han)
const book = "Newsreader,'TC Ming','TC Titles','PMingLiU',serif",
  face = "Manrope,'TC Pinyin','TC Text','Microsoft JhengHei',sans-serif"
function rect(x: number, y: number, width: number, height: number, color: string) {
  c.fillStyle = color
  c.fillRect(x, y, width, height)
}
function line(x: number, y: number, x2: number, y2: number, color: string, width = 2) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x2, y2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function dot(x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
function type(
  s: string,
  x: number,
  y: number,
  size: number,
  color = white,
  font = face,
  weight = 580,
  align: CanvasTextAlign = 'center',
  limit = 1710,
) {
  c.font = weight + ' ' + size + 'px ' + font
  c.fillStyle = color
  c.letterSpacing = (font === book ? -size * 0.028 : 0) + 'px'
  c.textAlign = align
  c.fillText(s, x, y, limit)
  c.letterSpacing = '0px'
}
function reveal(u: number, x: number, y: number, draw: () => void) {
  const k = ease(u)
  if (k === 0) return
  c.save()
  c.globalAlpha *= k
  c.translate((1 - k) * x, (1 - k) * y)
  draw()
  c.restore()
}
function bar(en: string, zh: string, light = false) {
  const ink = light ? black : white,
    label = light ? blue : gold
  type(en, 960, 914, 57, ink, face, 600)
  type(zh, 960, 998, 46, label, face, 520)
}
function plate(title: string, subtitle: string, light = false) {
  if (light) rect(79, 50, 84, 80, navy)
  c.drawImage(images.mark, 86, 65, 70, 52)
  type(profile.name.en, 177, 106, 34, light ? black : white, face, 700, 'left')
  type(title, 1830, 105, 35, light ? black : white, face, 700, 'right')
  type(subtitle, 1830, 161, 30, light ? blue : jade, face, 530, 'right')
}
function wave(
  shape: string,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  progress = -1,
) {
  const chart = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
  const step = width / shape.length
  for (let k = 0; k < shape.length; k++) {
    const value = chart.indexOf(shape[k]),
      radius = Math.max(2, (value * height) / 127)
    line(
      x + (k + 0.5) * step,
      y - radius,
      x + (k + 0.5) * step,
      y + radius,
      k / shape.length < progress ? gold : color,
      Math.min(step * 0.65, 5),
    )
  }
}
function rule(t: number, x: number, y: number, width: number, color: string) {
  line(x, y, x + width * ease(t), y, color, 4)
}
const xFor = (i: number) => 300 + i * 330
function title(t: number) {
  // Preserve the original microphone still. The score drives its annotations.
  c.drawImage(images.room, 530, 0, 2160, 1080)
  const shade = c.createLinearGradient(490, 0, 1620, 0)
  shade.addColorStop(0, navy)
  shade.addColorStop(0.27, '#081523ed')
  shade.addColorStop(0.7, '#0815234a')
  shade.addColorStop(1, '#08152314')
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
  c.drawImage(images.mark, 112, 102, 87, 66)
  type(profile.name.en, 233, 154, 44, white, face, 660, 'left')
  type(profile.name.zh, 582, 154, 41, gold, face, 560, 'left')
  reveal((t + 0.28) / 0.77, -85, 0, () => {
    type('A first', 112, 458, 187, white, book, 480, 'left')
    type('sentence', 112, 627, 190, gold, book, 480, 'left')
  })
  rule((t - 0.32) / 0.6, 119, 709, 205, red)
  reveal((t - 0.42) / 0.74, 0, 35, () => {
    type('Can a tutor understand someone', 116, 815, 51, white, face, 540, 'left', 917)
    type('reading pinyin for the first time?', 116, 881, 51, white, face, 540, 'left', 917)
    type('第一次照拼音念，語音家教聽得懂嗎？', 116, 978, 42, gold, face, 560, 'left', 876)
  })
}
function roman(t: number) {
  plate('A first reading', '第一次試讀')
  reveal(t / 0.48, 0, 40, () => type('“I want to learn Chinese.”', 960, 325, 120, white, book, 490))
  const ms = (t + 4 - cues[0][0]) * 1000 + cues[0][1]
  for (let i = 0; i < 5; i++) {
    const x = xFor(i),
      cuts = record.cuts[0]
    const progress = (ms - cuts[i]) / (cuts[i + 1] - cuts[i])
    reveal((t - i * 0.12) / 0.5, 0, 26, () => {
      type(pin[i], x, 486, 75, i === 3 ? gold : white, face, 680)
      wave(record.waves[0][i], x - 145, 646, 290, 194, '#4697aa', progress)
      if (progress >= 0 && progress <= 1) dot(x, 538, 7, gold)
    })
  }
  reveal((t - 2.13) / 0.28, 0, 22, () => type('zong', xFor(3), 816, 63, red, face, 720))
  bar('Listen to the fourth syllable.', '注意第四個音。這是合成語音。')
  type('Synthetic voice', 99, 163, 27, muted, face, 530, 'left')
}
function read(t: number) {
  plate('Two CTC recognizers', '兩套語音辨識模型')
  const letters = record.letters[0].replaceAll(' ', '')
  const start = cues[1][0] - 8
  const progress = Math.min(1, Math.max(0, ((t - start) * 1000 + cues[1][1]) / (timings.samples / 16)))
  const frame = progress * timings.frames
  const l = 210,
    r = 1710
  type('Letters', l, 255, 45, gold, face, 690, 'left')
  type('字母', r, 255, 37, gold, face, 540, 'right')
  type('Syllables', l, 809, 45, jade, face, 690, 'left')
  type('音節', r, 809, 37, jade, face, 540, 'right')
  c.drawImage(images.spectra, l, 358, r - l, 348)
  rect(l + (r - l) * progress, 358, (r - l) * (1 - progress), 348, '#0310229e')
  for (const [j, at] of timings.letters.entries()) {
    const x = l + (at / timings.frames) * (r - l)
    line(x, 358, x, 380, frame >= at ? gold : '#687b8b', 2)
    if (t > start && frame >= at) type(letters[j], x, 332, 46, gold, face, 660)
  }
  for (const [j, at] of timings.syllables.entries()) {
    const x = l + (at / timings.frames) * (r - l)
    line(x, 684, x, 706, frame >= at ? jade : '#687b8b')
    if (frame >= at) type(heard[j], x, 765, 46, jade, face, 660)
  }
  const x = l + (r - l) * progress
  line(x, 356, x, 708, white, 4)
  dot(x, 356, 7, white)
  bar(
    'I trained one model on letters and one on whole syllables.',
    '我訓練兩套模型，一套拼字母，另一套辨認整個音節。',
  )
}
function guesses(t: number) {
  plate('Acoustic candidates', '語音辨識候選', true)
  const sections = [record.letters, record.syllables]
  line(960, 250, 960, 791, '#b9c6bd')
  for (const [side, items] of sections.entries()) {
    const x = side ? 1370 : 555
    type(side ? 'Syllables' : 'Letters', x, 319, 90, black, book, 470)
    for (const [j, s] of items.entries()) {
      const reading = s.split(' ')[3],
        right = reading === 'zhong'
      reveal((t - j * 0.62 - 0.14) / 0.53, 0, 38, () => {
        const y = 470 + 131 * j,
          ink = right ? blue : j === 0 ? rust : black
        type('0' + (j + 1), x - 257, y - 7, 33, ink, face, 640)
        type(reading, x, y, right ? 95 : 82, ink, face, right ? 780 : 630)
        if (right) {
          rule((t - 1.92) / 0.58, x - 162, y + 37, 324, blue)
          const k = smooth((t - 2.2) / 0.42)
          c.save()
          c.globalAlpha *= k
          type('中', x + 252, y + 3, 83, blue, book, 580)
          c.restore()
        }
      })
    }
  }
  bar(
    'Both heard zong. Only one kept zhong in second place.',
    '兩套都先聽成 zong，只有音節模型把 zhong 留在第二名。',
    true,
  )
}
function fork(t: number) {
  plate('Beam search', '束搜尋', true)
  const k = ease(t / 0.78)
  const x = 916
  type('wo  xiang  xue', 390, 555, 78, black, face, 620)
  type('wen', 1445, 555, 78, black, face, 620)
  const order = ['zong', 'zhong', 'song']
  const finish = smooth((t - 3.58) / 0.88)
  for (const [i, text] of order.entries()) {
    const row = options.find((r) => r.seq.split(' ')[3] === text)!
    const best = row === options[0]
    const color = best ? blue : '#7b817c'
    const y = 528 + (i - 1) * 172 * k
    c.save()
    c.globalAlpha *= best ? 1 : Math.max(0.6, 1 - finish)
    c.strokeStyle = color
    c.lineWidth = best ? 5 : 2
    c.beginPath()
    c.moveTo(679, 528)
    c.bezierCurveTo(714, 528, 699, y, 767, y)
    c.stroke()
    c.beginPath()
    c.moveTo(1083, y)
    c.bezierCurveTo(1194, y, 1205, 528, 1312, 528)
    c.stroke()
    reveal((t - 0.1 - i * 0.09) / 0.44, 0, 12, () => {
      type(text, x, y + 26, 74, best ? blue : black, face, best ? 750 : 565)
    })
    c.restore()
    const exposed = smooth((t - 1.32 - i * 0.28) / 0.42)
    if (exposed) {
      c.save()
      c.globalAlpha *= exposed
      type(
        row.score.toFixed(2).replace('-', '−'),
        1705,
        y + 19,
        51,
        best ? blue : black,
        face,
        best ? 780 : 540,
      )
      c.restore()
    }
  }
  type('Trigram score', 1705, 236, 33, black, face, 680)
  reveal((t - 3.2) / 0.66, 0, 20, () => type('zhong wen', 994, 235, 64, blue, book, 560))
  rule((t - 3.52) / 0.56, 820, 275, 348, blue)
  bar(
    'I score each syllable using the two before it.',
    '束搜尋保留不同讀法，再依前兩個音節替下一個音節評分。',
    true,
  )
}
function hanzi(t: number) {
  plate('Pinyin to characters', '拼音轉漢字', true)
  for (const [i, char] of chars.entries()) {
    const x = xFor(i)
    reveal((t - 0.11 * i) / 0.48, 0, 30, () => {
      type(i === 3 ? source.target : heard[i], x, 330, 62, i === 3 ? blue : black, face, 670)
      const a = x - 134,
        y = 391
      rect(a, y, 268, 268, i === 3 ? '#dceae0' : '#f9f8ee')
      c.strokeStyle = i === 3 ? blue : '#afbaae'
      c.lineWidth = i === 3 ? 4 : 2
      c.strokeRect(a, y, 268, 268)
      c.setLineDash([8, 10])
      line(x, y, x, y + 268, '#a5bbb184')
      line(x - 134, y + 134, x + 134, y + 134, '#a5bbb184')
      c.setLineDash([])
      reveal((t - 0.48 - i * 0.23) / 0.43, 0, 35, () =>
        type(char, x, 591, 177, i === 3 ? blue : black, book, 580),
      )
    })
  }
  reveal((t - 1.9) / 0.62, 0, 25, () => type('“I want to learn Chinese.”', 960, 813, 84, blue, book, 495))
  bar(
    'A hidden Markov model turned pinyin into Chinese characters.',
    '這次，隱藏馬可夫模型從拼音推回了原句。',
    true,
  )
}
function comparison(t: number) {
  plate('Back to the sound', '比較原音')
  type('中', 960, 359, 197, white, book, 530)
  const accent = [red, jade]
  for (const [j, take] of record.cuts.entries()) {
    const x = j ? 1372 : 548
    const now = t + 30
    const cue = cues[2 + j],
      solo = cues[4 + j]
    const elapsed = (now - cue[0]) * 1000 + cue[1]
    const pulse = (now - solo[0]) * 1000
    const isolated = pulse >= 0 && pulse < solo[2] - solo[1]
    const at = isolated ? pulse + solo[1] : elapsed
    const active = take[3] <= at && at < take[4]
    const k = active ? 1 : 0.64
    type(j ? 'Reference' : 'Edited take', x, 355, 41, muted, face, 620)
    type(j ? 'zhong' : 'zong', x, 521, 128, accent[j], face, 740)
    c.save()
    c.globalAlpha *= k
    wave(
      record.waves[j][3],
      x - 324,
      668,
      648,
      182,
      accent[j],
      active ? (at - take[3]) / (take[4] - take[3]) : -1,
    )
    c.restore()
    if (active) rule(1, x - 185, 555, 370, white)
    const words = j ? pin : heard
    for (let i = 0; i < 5; i++) {
      const highlight = take[i] <= at && at < take[i + 1]
      type(
        words[i],
        x + (i - 2) * 142,
        814,
        39,
        highlight ? gold : i === 3 ? accent[j] : muted,
        face,
        highlight ? 820 : 540,
      )
    }
  }
  bar(
    'I kept the original sound so you can hear what to practice.',
    '我保留原本聽到的音，讓你直接比較 zong 和 zhong。',
  )
}
function study(t: number) {
  // The original booth photograph was rotated on the camera.
  c.save()
  c.translate(740, 140)
  c.rotate(Math.PI / 2)
  c.drawImage(images.booth, 0, 0, 800, 600)
  c.restore()
  const x = 902
  type('Testing with beginners', x, 211, 79, white, book, 500, 'left', 915)
  type('初學者實測', x, 275, 42, gold, face, 580, 'left')
  const items = [
    ['30', 'non-native speakers', '中文非母語者'],
    ['≈2,000', 'recordings', '筆錄音'],
  ]
  for (const [i, [n, word, zh]] of items.entries()) {
    const y = 476 + i * 196
    reveal((t - 0.12 - i * 0.41) / 0.62, 0, 37, () => {
      type(n, x, y, 118, gold, book, 530, 'left', 377)
      type(word, x + 437, y - 46, 43, white, face, 650, 'left', 452)
      type(zh, x + 437, y + 19, 38, muted, face, 540, 'left')
    })
  }
  rule((t - 0.4) / 0.89, x, 735, 875, '#395164')
  reveal((t - 0.75) / 0.6, 0, 19, () => {
    type('Some read directly from pinyin.', x, 838, 52, white, face, 620, 'left', 875)
    type('有人只看著拼音，就念出了中文。', x, 915, 43, muted, face, 540, 'left', 870)
  })
}
function credit(t: number) {
  c.drawImage(images.gold, 1141, 91, 657, 876)
  c.drawImage(images.mark, 117, 133, 85, 64)
  type(profile.name.en, 237, 184, 45, white, face, 640, 'left')
  type(profile.name.zh, 580, 184, 40, gold, face, 540, 'left')
  type('Chinese Pronunciation', 110, 425, 110, white, book, 485, 'left', 946)
  type('Master', 110, 542, 128, white, book, 485, 'left')
  type('中文語音大師', 119, 627, 56, gold, face, 540, 'left')
  rule((t + 0.02) / 0.7, 118, 715, 911, '#455770')
  reveal((t - 0.05) / 0.5, 0, 24, () => {
    type('Geneva Gold Medal  ·  2026', 114, 826, 70, gold, book, 510, 'left', 946)
    type('Team lead   /   Co-inventor, Taiwan patent I928950', 118, 903, 37, white, face, 555, 'left', 941)
    type('日內瓦發明展金牌    專題組長、專利共同發明人', 118, 969, 34, muted, face, 540, 'left', 936)
  })
}
const cuts = [
  [0, title],
  [4, roman],
  [8, read],
  [14, guesses],
  [19, fork],
  [25, hanzi],
  [30, comparison],
  [36, study],
  [40.5, credit],
] as const

export async function prepare() {
  const words =
    JSON.stringify(source) + JSON.stringify(profile) + '賣掉語音初學者拼音中文輸入辨識束搜尋候選學習者'
  await Promise.all([
    document.fonts.load('550 52px ' + face, words),
    document.fonts.load('500 60px ' + book, words),
  ])
  await Promise.all(
    Object.entries(files).map(async ([key, path]) => {
      const img = new Image()
      img.src = path
      await img.decode()
      images[key as keyof typeof files] = img
    }),
  )
  return score()
}
function scene(index: number, t: number) {
  const paint = cuts[index][1]
  const base = index >= 3 && index <= 5 ? paper : navy
  c.save()
  rect(0, 0, w, h, base)
  if (index === 1 || index === 2 || index === 6) {
    const color = c.createRadialGradient(1010, 555, 50, 1010, 555, 950)
    color.addColorStop(0, sea)
    color.addColorStop(1, navy)
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
  }
  paint(t)
  c.restore()
}
function draw(s: number) {
  let index = 0
  for (let i = 0; i < cuts.length; i++) if (s >= cuts[i][0]) index = i
  const t = s - cuts[index][0]
  c.save()
  if (index > 0 && t < 0.36) {
    const x = w * smooth(t / 0.36)
    scene(index - 1, cuts[index][0] - cuts[index - 1][0])
    c.save()
    c.beginPath()
    c.rect(0, 0, x, h)
    c.clip()
    scene(index, t)
    c.restore()
    rect(x - 12, 0, 12, h, red)
  } else scene(index, t)
  if (s > 44.54) {
    c.globalAlpha = smooth((s - 44.54) / 0.48)
    rect(0, 0, w, h, navy)
  }
  c.restore()
}
export function render(clock: number, proof: boolean) {
  draw(clock)
  return canvas.toDataURL('image/jpeg', proof ? 0.92 : 0.972).split(',')[1]
}
export function poster() {
  draw(2.8)
  const still = document.createElement('canvas')
  still.width = 960
  still.height = 540
  still.getContext('2d')!.drawImage(canvas, 0, 0, 960, 540)
  return still.toDataURL('image/jpeg', 0.89).split(',')[1]
}
