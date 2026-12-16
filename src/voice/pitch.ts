// Short-frame fundamental frequency, inspired by YIN (de Cheveigné & Kawahara, 2002).
// A browser teaching aid. The original project's trained classifier stays offline.
export function pitchFrame(samples: Float32Array, sampleRate: number) {
  // Average neighbouring samples first. A 48 kHz microphone does not need
  // 48,000 lags per second to follow a single sustained syllable.
  const stride = Math.max(1, Math.floor(sampleRate / 9000))
  const rate = sampleRate / stride
  const data = new Float32Array(Math.floor(samples.length / stride))
  let power = 0
  for (let i = 0; i < data.length; i++) {
    let sum = 0
    for (let j = 0; j < stride; j++) sum += samples[stride * i + j]
    data[i] = sum / stride
    power += data[i] * data[i]
  }
  // Reduce high harmonics before matching periods. Hard onsets and creaky
  // speech may still have no reliable period, which becomes a gap below.
  const alpha = 1 - Math.exp((-2 * Math.PI * 620) / rate)
  for (let pass = 0; pass < 2; pass++)
    for (let i = 1; i < data.length; i++) data[i] = data[i - 1] + alpha * (data[i] - data[i - 1])
  const low = Math.floor(rate / 460)
  const high = Math.ceil(rate / 65)
  if (data.length < high * 2 || power / data.length < 0.000065) return 0
  const length = data.length - high - 1
  const scores = new Float32Array(high + 2)
  let total = 0
  for (let lag = 1; lag <= high + 1; lag++) {
    let diff = 0
    for (let i = 0; i < length; i++) {
      const d = data[i] - data[i + lag]
      diff += d * d
    }
    total += diff
    scores[lag] = total ? (diff * lag) / total : 1
    // The first convincing valley, refined between bins. Return no pitch for
    // silence or noisy transitions instead of inventing a low note.
    if (lag > low && scores[lag - 1] < 0.27 && scores[lag] >= scores[lag - 1]) {
      const a = scores[lag - 2],
        b = scores[lag - 1],
        c = scores[lag]
      if (a <= b) continue
      const offset = (0.5 * (a - c)) / (a - 2 * b + c)
      const hz = rate / (lag - 1 + offset)
      if (hz >= 65 && hz <= 460) return hz
    }
  }
  return 0
}

export interface Reading {
  ms: number
  hz: number
}

// Express pitch relative to a speaker's own middle register. Keep silent
// sections as gaps, even when they fall in the middle of a syllable.
export function trace(points: Reading[], target: number[]) {
  const usable = points.filter((p) => p.hz)
  if (usable.length < 6) return
  const start = usable[0].ms
  const span = usable[usable.length - 1].ms - start
  if (span < 95) return
  const sorted = usable.map((p) => p.hz).sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]
  const reference = [...target].sort((a, b) => a - b)[Math.floor(target.length / 2)]
  const segments: { x: number; hz: number }[][] = []
  let latest = -Infinity
  for (let i = 0; i < usable.length; i++) {
    const { ms, hz } = usable[i]
    if (ms - latest > 75) segments.push([])
    const a = usable[i - 1],
      b = usable[i + 1]
    const smoothed = a && b && b.ms - a.ms < 85 ? [a.hz, hz, b.hz].sort((x, y) => x - y)[1] : hz
    segments[segments.length - 1].push({ x: (ms - start) / span, hz: (smoothed * reference) / median })
    latest = ms
  }
  const lines = segments.filter((s) => s.length >= 2)
  if (!lines.some((s) => s.length >= 4)) return
  return { lines, low: Math.round(sorted[0]), high: Math.round(sorted[sorted.length - 1]) }
}
