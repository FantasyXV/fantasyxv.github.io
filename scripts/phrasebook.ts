import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { encodeVoice, matcher, features } from '../src/voice/match'
import { samples } from '../src/voice/pcm'
const directory = process.env.PHRASE_SAMPLES ?? '.review/phrases'
const styles = [
  'zf_001',
  'zm_009',
  'zf_002',
  'zm_010',
  'zf_003',
  'zm_011',
  'zf_004',
  'zm_012',
  'zf_005',
  'zm_013',
  'zf_006',
  'zm_014',
]
const words = ['ticket', 'mandarin', 'lunch', 'book']
const file = (voice: string, key: string) => join(directory, voice + '-' + key + '.wav')
const load = (path: string) => samples(new Uint8Array(readFileSync(path)).buffer)
const blocks: Uint8Array[] = []
for (const style of styles)
  for (const key of [...words, 'biao', 'china', 'fun', 'su']) {
    const v = encodeVoice(load(file(style, key)))
    if (!v) throw Error('Missing phrase ' + style + ' ' + key)
    blocks.push(Uint8Array.of(v.length / features), new Uint8Array(v.buffer))
  }
const book = Buffer.concat(blocks)
const run = matcher(new Uint8Array(book).buffer)
const path = 'public/media/pinyin/booth-'
for (const [index, key] of words.entries()) {
  const voice = ['zm_025', 'zf_017', 'zm_020', 'zf_018'][index]
  if (styles.includes(voice)) throw Error('Sample already in dictionary')
  const filename = file(voice, key)
  const match = run(load(filename))
  if (!match?.clear || match.ranked[0].id !== index)
    throw Error('Sample mismatch ' + key + ' ' + JSON.stringify(match))
  copyFileSync(filename, path + index + '.wav')
}
writeFileSync(path + '96.bin', book)
console.log('Recognized all four recordings by separate synthetic speakers.', book.length, 'reference bytes.')
