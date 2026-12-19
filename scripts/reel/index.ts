import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { join } from 'node:path'
import { build } from 'esbuild'
import { browser } from '../chromium'
import { preview } from '../preview.mjs'
import { length as studioLength } from '../../content/film'

declare global {
  interface Window {
    Cut: typeof import('./stage')
  }
}

const sentence = process.argv.includes('--sentence')
const length = sentence ? 45 : studioLength
const file = sentence ? 'sentence' : 'studio'
const dir = process.env.REEL_DIR || (sentence ? '.review/sentence' : '.review/film')
mkdirSync(dir, { recursive: true })
const proof = !process.argv.includes('--render')
if (!proof) execFileSync('ffmpeg', ['-version'], { stdio: 'ignore', windowsHide: true })
const { server, url } = await preview()
const chrome = await browser()
try {
  const page = await chrome.newPage()
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall'))
      console.warn(m.text().slice(0, 190))
  })
  const bundle = await build({
    entryPoints: [sentence ? 'scripts/reel/sentence.ts' : 'scripts/reel/stage.ts'],
    bundle: true,
    write: false,
    globalName: 'Cut',
  })
  await page.route('**/reel.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><link rel="icon" href="/favicon.svg"><title>Studio</title>',
    }),
  )
  const errors: string[] = []
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto(url + '/reel.html')
  await page.setContent('<!doctype html><meta charset="utf-8"><link href="/site.css" rel="stylesheet">')
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const mix = Buffer.from(await page.evaluate(() => window.Cut.prepare()), 'base64')
  if (errors.length) throw new Error('Missing artwork: ' + errors.join(', '))
  const pcm = join(dir, 'sound.f32')
  writeFileSync(pcm, mix)
  const frame = async (t: number) =>
    Buffer.from(await page.evaluate(([s, p]) => window.Cut.render(s, p), [t, proof] as const), 'base64')
  writeFileSync(
    join(dir, file + '.jpg'),
    Buffer.from(await page.evaluate(() => window.Cut.poster()), 'base64'),
  )
  if (!sentence)
    writeFileSync(
      join(dir, 'chapters.jpg'),
      Buffer.from(await page.evaluate(() => window.Cut.strip()), 'base64'),
    )
  if (proof) {
    for (const ms of sentence
      ? [
          0, 480, 1950, 3790, 4200, 4500, 5800, 6450, 7300, 9100, 10500, 12000, 13700, 14900, 16500, 18100,
          20100, 21900, 24200, 25900, 28300, 31300, 33500, 35200, 36800, 39600, 40670, 41500, 43400, 44600,
        ]
      : [
          0, 700, 1350, 2480, 3570, 4470, 6250, 8320, 8990, 9730, 10600, 10850, 11580, 12650, 12900, 13950,
          14900, 15100, 15560, 15740, 15820, 16480, 16900, 17250, 17450, 18220, 19410,
        ]) {
      writeFileSync(join(dir, ms + '.jpg'), await frame(ms / 1000))
    }
    console.log('Review the frames in', dir)
  } else {
    const rate = 30
    const cmd = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-nostdin',
        '-y',
        '-threads',
        '2',
        '-f',
        'image2pipe',
        '-framerate',
        String(rate),
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-f',
        'f32le',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-i',
        pcm,
        '-map_metadata',
        '-1',
        '-c:v',
        'libx264',
        '-threads',
        '3',
        '-preset',
        'slow',
        '-crf',
        sentence ? '20' : '23',
        '-g',
        '45',
        '-pix_fmt',
        'yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-vf',
        'scale=' +
          (sentence && process.argv.includes('--full') ? '1920:1080' : '1280:720') +
          ':flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-movflags',
        '+faststart',
        join(dir, file + '.mp4'),
      ],
      { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true },
    )
    const exit = once(cmd, 'close')
    let error: Error | undefined
    cmd.stdin.on('error', (e) => {
      error = e
    })
    try {
      for (let i = 0; i < length * rate; i++) {
        const bytes = await frame(i / rate)
        if (error) throw error
        if (!cmd.stdin.write(bytes)) await once(cmd.stdin, 'drain')
        if (i % 60 === 0) console.log(i, '/', length * rate)
      }
    } finally {
      cmd.stdin.end()
    }
    const [code] = await exit
    if (code !== 0) throw Error('FFmpeg exited with code ' + code)
    console.log('Review', join(dir, file + '.mp4'), 'before copying it to public/media/.')
  }
} finally {
  await chrome.close()
  server.close()
}
