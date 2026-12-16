// A drawn curve is only 870 ms. Make a small in-memory WAVE for browsers
// with a media player but no Web Audio. No input audio is used here.
export function pitchWave(line: number[]) {
  const rate = 16000
  const n = Math.round(rate * 0.87)
  const file = new ArrayBuffer(44 + n * 2)
  const view = new DataView(file)
  const text = (offset: number, name: string) =>
    new Uint8Array(file, offset, name.length).set(new TextEncoder().encode(name))
  text(0, 'RIFF')
  view.setUint32(4, file.byteLength - 8, true)
  text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, n * 2, true)
  let phase = 0
  for (let i = 0; i < n; i++) {
    const x = (i * (line.length - 1)) / n,
      j = Math.floor(x)
    const hz = line[j] + (line[j + 1] - line[j]) * (x - j)
    phase += (2 * Math.PI * hz) / rate
    const level = Math.min(1, i / (rate * 0.04), (n - 1 - i) / (rate * 0.08))
    view.setInt16(44 + 2 * i, Math.round(3400 * level * (Math.sin(phase) + 0.22 * Math.sin(phase * 2))), true)
  }
  return file
}
