import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import { browser } from './chromium'
import type { project } from '../src/cinema/shots'
const chrome = await browser()
try {
  const page = await chrome.newPage()
  const bundle = await build({
    entryPoints: ['src/cinema/shots.ts'],
    bundle: true,
    write: false,
    globalName: 'Negatives',
  })
  await page.addScriptTag({ content: 'window.__name=(x)=>x;' + bundle.outputFiles[0].text })
  const shots = await page.evaluate(() => {
    const draw = ((window as any).Negatives.project as typeof project)(1280)
    const photos: Record<string, string> = {}
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { alpha: false })!
    for (let id = 0; id < 3; id++) {
      for (const close of [false, true]) {
        canvas.width = close ? 480 : 960
        canvas.height = (canvas.width * 9) / 16
        draw.draw(ctx, { id, close, start: 0, end: 42 }, 0.52)
        photos[String(id) + (close ? 'b' : 'a')] = canvas.toDataURL('image/webp', 0.89).split(',')[1]
      }
    }
    return photos
  })
  mkdirSync('public/images/cinema', { recursive: true })
  for (const [id, data] of Object.entries(shots)) {
    const bytes = Buffer.from(data, 'base64')
    writeFileSync('public/images/cinema/' + id + '.webp', bytes)
    console.log(id, bytes.length)
  }
} finally {
  await chrome.close()
}
