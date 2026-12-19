// A four-phrase rehearsal for this website. No speech API, transcription
// service, original model weights or recordings of participants.
import { rate } from './pcm'
export const features = 10
const stride = 320,
  windowLength = 400,
  fft = 512,
  bands = 36
const series = (n: number, fn: (i: number) => number) => Float64Array.from({ length: n }, (_, i) => fn(i))
const hann = series(windowLength, (i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (windowLength - 1)))
const edges = series(bands + 2, (i) => {
  const lo = Math.log1p(80 / 700),
    hi = Math.log1p(7300 / 700)
  return 700 * Math.expm1(lo + ((hi - lo) * i) / (bands + 1))
})
const bank = Array.from({ length: bands }, (_, k) => {
  const left = edges[k],
    center = edges[k + 1],
    right = edges[k + 2]
  const from = Math.ceil((left * fft) / rate),
    to = Math.floor((right * fft) / rate)
  const coeff = series(to - from + 1, (i) => {
    const f = ((from + i) * rate) / fft
    return Math.min((f - left) / (center - left), (right - f) / (right - center))
  })
  return { from, coeff }
})
const basis = Array.from({ length: features }, (_, k) =>
  series(bands, (j) => Math.sqrt(2 / bands) * Math.cos((Math.PI * (k + 1) * (j + 0.5)) / bands)),
)
const cosine = series(fft / 2, (i) => Math.cos((-2 * Math.PI * i) / fft))
const sine = series(fft / 2, (i) => Math.sin((-2 * Math.PI * i) / fft))

// Compute the energy in each band of the mel filter bank.
function spectrum(voice: Float32Array, at: number) {
  const re = new Float64Array(fft),
    im = new Float64Array(fft)
  let power = 0
  for (let i = 0, j = 0; i < windowLength; i++) {
    const v = voice[at + i]
    power += v * v
    re[j] = (v - 0.96 * (voice[at + i - 1] ?? 0)) * hann[i]
    let bit = fft >> 1
    while (j & bit) {
      j ^= bit
      bit >>= 1
    }
    j |= bit
  }
  for (let half = 1; half < fft; half *= 2) {
    const step = fft / (half * 2)
    for (let start = 0; start < fft; start += 2 * half)
      for (let k = 0; k < half; k++) {
        const i = start + k,
          j = i + half
        const c = cosine[k * step],
          s = sine[k * step]
        const a = re[j] * c - im[j] * s,
          b = re[j] * s + im[j] * c
        re[j] = re[i] - a
        im[j] = im[i] - b
        re[i] += a
        im[i] += b
      }
  }
  for (let i = 0; i <= fft / 2; i++) re[i] = re[i] ** 2 + im[i] ** 2
  const energy = bank.map(({ from, coeff }) => {
    let sum = 0
    for (let j = 0; j < coeff.length; j++) sum += coeff[j] * re[from + j]
    return sum
  })
  return { power: power / windowLength, energy }
}
function low(v: number[], fraction: number) {
  return v.sort((a, b) => a - b)[Math.floor((v.length - 1) * fraction)]
}

// Cepstral coefficients at 20 ms intervals. Estimate stationary room noise
// separately in each band. Keep a frame of air on either side of every onset.
export function encodeVoice(samples: Float32Array) {
  if (samples.length < rate * 0.38 || samples.length > rate * 8) return null
  const frames: ReturnType<typeof spectrum>[] = []
  for (let i = 0; i + windowLength <= samples.length; i += stride) frames.push(spectrum(samples, i))
  const levels = frames.map((f) => f.power)
  const peak = Math.max(...levels)
  if (!(peak > 1e-6)) return null
  const threshold = Math.max(peak * 10 ** -3.3, 3.5 * Math.min(peak / 80, low([...levels], 0.1)))
  const floor = bank.map((_, k) =>
    low(
      frames.map((f) => f.energy[k]),
      0.08,
    ),
  )
  let max = 0
  for (const { energy } of frames)
    for (let k = 0; k < bands; k++) {
      energy[k] = Math.max(0, energy[k] - floor[k])
      max = Math.max(max, energy[k])
    }
  const active = frames.filter(
    (_, i) => levels[i - 1] > threshold || levels[i] > threshold || levels[i + 1] > threshold,
  )
  if (active.length < 20 || active.length > 245) return null
  const clip = max * 10 ** -4.6
  const vectors = active.map(({ energy }) => {
    const logged = energy.map((x) => Math.log(Math.max(1e-10, x + clip)))
    return basis.map((b) => logged.reduce((sum, x, k) => sum + b[k] * x, 0))
  })
  const data = new Int8Array(vectors.length * features)
  for (let k = 0; k < features; k++) {
    const mean = vectors.reduce((sum, v) => sum + v[k], 0) / vectors.length
    const sd = Math.sqrt(vectors.reduce((sum, v) => sum + (v[k] - mean) ** 2, 0) / vectors.length)
    const scale = 24 / (1 + 0.2 * sd)
    for (const [i, v] of vectors.entries())
      data[i * features + k] = Math.max(-127, Math.min(127, Math.round((v[k] - mean * 0.94) * scale)))
  }
  return data
}

const width = features * 2
function motion(data: Int8Array) {
  const n = data.length / features
  const values = new Float32Array(n * width)
  for (let i = 0; i < n; i++)
    for (let k = 0; k < features; k++) {
      const read = (j: number) => data[Math.max(0, Math.min(n - 1, j)) * features + k] / 24
      values[i * width + k] = read(i)
      values[i * width + k + features] = (read(i + 1) - read(i - 1) + 2 * (read(i + 2) - read(i - 2))) * 0.125
    }
  return values
}

// Symmetric dynamic time warping permits naturally longer or shorter vowels.
// Two rolling rows suffice. Each cell can extend either sound or both.
function distance(a: Float32Array, b: Float32Array) {
  const m = a.length / width,
    n = b.length / width
  let previous = new Float64Array(n + 1).fill(Infinity),
    next = new Float64Array(n + 1)
  previous[0] = 0
  for (let i = 0; i < m; i++) {
    next[0] = Infinity
    for (let j = 0; j < n; j++) {
      let d = 0
      for (let k = 0; k < width; k++) d += (a[i * width + k] - b[j * width + k]) ** 2
      const cost = Math.sqrt(d)
      next[j + 1] = cost + Math.min(previous[j] + cost, previous[j + 1] + 0.12, next[j] + 0.12)
    }
    const temp = previous
    previous = next
    next = temp
  }
  return previous[n] / (m + n)
}

export function matcher(file: ArrayBuffer) {
  const source = new Int8Array(file)
  const references: Float32Array[] = []
  let cursor = 0
  for (let j = 0; j < 96; j++) {
    const count = source[cursor++] & 255
    if (count < 20 || count > 245 || cursor + count * features > source.length)
      throw Error('Invalid phrase reference')
    references.push(motion(source.subarray(cursor, cursor + count * features)))
    cursor += count * features
  }
  if (cursor !== source.length) throw Error('Invalid phrase file size')
  return (voice: Float32Array) => {
    const data = encodeVoice(voice)
    if (!data) return null
    const x = motion(data)
    const groups: number[][] = [[], [], [], []]
    references.forEach((v, i) => groups[i % 4].push(distance(x, v)))
    const ranked = groups
      .map((g, id) => ({
        id,
        distance:
          g
            .sort((a, b) => a - b)
            .slice(0, 4)
            .reduce((a, b) => a + b) / 4,
      }))
      .sort((a, b) => a.distance - b.distance)
    const gap = 1 - ranked[0].distance / ranked[1].distance
    // Both absolute fit and the gap to the runner-up matter. Neither value
    // measures proficiency or is a probability of correct pronunciation.
    return { ranked, clear: ranked[0].distance < 4.85 && gap > 0.075, gap }
  }
}

export type Match = ReturnType<ReturnType<typeof matcher>>
