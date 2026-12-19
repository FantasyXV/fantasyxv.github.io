// The fixed format shared by the synthetic samples and the reference build.
// Decode to the same rate even when the device runs at 44.1 or 48 kHz.
export const rate = 16000
export function samples(file: ArrayBuffer) {
  const a = new DataView(file)
  const tag = (i: number, n: number) => String.fromCharCode(...new Uint8Array(file, i, n))
  if (
    file.byteLength < 44 ||
    file.byteLength % 2 ||
    tag(0, 4) !== 'RIFF' ||
    tag(8, 8) !== 'WAVEfmt ' ||
    a.getUint16(20, true) !== 1 ||
    a.getUint16(22, true) !== 1 ||
    a.getUint32(24, true) !== rate ||
    a.getUint16(34, true) !== 16 ||
    tag(36, 4) !== 'data' ||
    a.getUint32(40, true) !== file.byteLength - 44
  )
    throw Error('Expected a 16 kHz mono PCM16 WAV file')
  return Float32Array.from(
    { length: (file.byteLength - 44) / 2 },
    (_, i) => a.getInt16(44 + i * 2, true) / 32768,
  )
}
