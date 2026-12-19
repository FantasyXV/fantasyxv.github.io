// Regenerate the plots from the public PCM files with tsx scripts/spectra.ts.
// A 25 ms Hann window and a 5 ms hop. Each column is a short-time power
// spectrum resampled on a log frequency scale, with 76 dB of dynamic range.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { phrases, phraseAudio } from '../content/mandarin'
import { alignment, repair } from '../content/ctc'
import { browser } from './chromium'

const size = 400,
  hop = 80,
  bins = size / 2
const cos = new Float64Array(size * bins),
  sin = new Float64Array(cos.length)
for (let k = 0; k < bins; k++) {
  for (let i = 0; i < size; i++) {
    const scale = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1))
    const a = (2 * Math.PI * k * i) / size
    cos[k * size + i] = Math.cos(a) * scale
    sin[k * size + i] = Math.sin(a) * scale
  }
}
const chrome = await browser()
mkdirSync('public/images/pinyin', { recursive: true })
try {
  const page = await chrome.newPage()
  async function plot(key: string, w: number, h: number, levels: number[], tileSize?: [number, number]) {
    if (levels.length !== w * h) throw new Error('Invalid spectrogram for ' + key)
    const colors = [
      [5, 19, 36],
      [7, 25, 47],
      [17, 49, 78],
      [24, 96, 121],
      [60, 175, 182],
      [150, 232, 216],
      [255, 222, 129],
      [255, 253, 226],
    ]
    const jpg = await page.evaluate(
      ({ w, h, levels, colors, tileSize }) => {
        const s = document.createElement('canvas')
        s.width = w
        s.height = h
        const ctx = s.getContext('2d')!
        const pixels = ctx.createImageData(w, h)
        for (const [i, v] of levels.entries()) {
          const k = v * (colors.length - 1)
          const lo = Math.min(Math.floor(k), colors.length - 2)
          for (let c = 0; c < 3; c++)
            pixels.data[i * 4 + c] = colors[lo][c] + (colors[lo + 1][c] - colors[lo][c]) * (k - lo)
          pixels.data[i * 4 + 3] = 255
        }
        ctx.putImageData(pixels, 0, 0)
        if (tileSize) {
          // Display each 26-frame mel slice at the same scale.
          const tile = document.createElement('canvas')
          tile.width = tileSize[0]
          tile.height = tileSize[1]
          const larger = tile.getContext('2d')!
          larger.imageSmoothingQuality = 'high'
          larger.drawImage(s, 0, 0, tile.width, tile.height)
          return tile.toDataURL('image/webp', 0.96).split(',')[1]
        }
        return s.toDataURL('image/webp', 0.96).split(',')[1]
      },
      { w, h, levels, colors, tileSize },
    )
    const file = Buffer.from(jpg, 'base64')
    writeFileSync('public/images/pinyin/' + key + '.webp', file)
    console.log(key, w, h, file.length)
  }
  if (process.argv.includes('--books')) {
    const mels: number[][] = JSON.parse(
      execFileSync('python', ['scripts/book-mels.py'], { encoding: 'utf8' }),
    )
    await plot('buy', 26, 128, mels[0], [390, 384])
    await plot('sell', 26, 128, mels[1], [390, 384])
  }
  for (const phrase of [...phrases, repair]) {
    const pcm = readFileSync('public' + phraseAudio(phrase))
    const n = alignment[phrase.key].samples
    const samples = new Float64Array(n + size)
    for (let i = 0; i < n; i++) samples[i + size / 2] = pcm.readInt16LE(44 + i * 2) / 32768
    const w = Math.floor(n / hop),
      h = 200,
      data = new Float32Array(w * h)
    let peak = 0
    for (let x = 0; x < w; x++) {
      const column = new Float64Array(bins)
      for (let k = 0; k < bins; k++) {
        let re = 0,
          im = 0
        for (let j = 0; j < size; j++) {
          const v = samples[x * hop + j]
          re += v * cos[k * size + j]
          im += v * sin[k * size + j]
        }
        column[k] = re * re + im * im
        peak = Math.max(peak, column[k])
      }
      for (let y = 0; y < h; y++) {
        const f = 2 * Math.pow(100, (h - 1 - y) / (h - 1))
        const j = Math.min(Math.floor(f), bins - 2),
          d = Math.min(1, f - j)
        data[y * w + x] = (1 - d) * column[j] + d * column[j + 1]
      }
    }
    const levels = Array.from(data, (p) => Math.max(0, Math.min(1, 1 + (10 * Math.log10(p / peak)) / 76)))
    await plot(phrase.key, w, h, levels)
  }
} finally {
  await chrome.close()
}
