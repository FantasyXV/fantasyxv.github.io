import { lines, routes } from '../src/tram/lines'
import { execFileSync } from 'node:child_process'
import { build } from 'esbuild'
import { browser } from './chromium'
import { preview } from './preview.mjs'

const { server, url } = await preview()
const chrome = await browser()
try {
  const page = await chrome.newPage()
  const bundle = await build({
    entryPoints: ['scripts/window-music.ts'],
    bundle: true,
    write: false,
    globalName: 'Seat',
  })
  await page.goto(url + '/robots.txt')
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  for (const line of lines) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(line)) continue
    const pcm = Buffer.from(
      await page.evaluate((key) => (window as any).Seat.windowMusic(key), line),
      'base64',
    )
    if (pcm.length !== 42 * 44100 * 2 * 4) throw Error('Incomplete stereo mix')
    execFileSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-nostdin',
        '-y',
        '-f',
        'f32le',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-i',
        'pipe:0',
        '-map_metadata',
        '-1',
        '-af',
        'alimiter=limit=0.92:level=0:latency=1',
        '-codec:a',
        'libmp3lame',
        '-q:a',
        '4',
        '-threads',
        '1',
        'public/media/' + routes[line].track + '.mp3',
      ],
      { input: pcm, windowsHide: true },
    )
  }
} finally {
  await chrome.close()
  server.close()
}
