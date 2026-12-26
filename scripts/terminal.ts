// Run after a build. Bake the tram stop once, keeping WebGL off the code page.
import { writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { browser } from './chromium'
import { preview } from './preview.mjs'
import type { computer } from './terminal-model'
import { projection } from '../src/code/monitor'

const { server, url } = await preview()
const chrome = await browser()
try {
  const page = await chrome.newPage()
  const bundle = await build({
    entryPoints: ['scripts/terminal-model.ts'],
    bundle: true,
    write: false,
    globalName: 'Room',
  })
  await page.goto(url + '/robots.txt')
  await page.addStyleTag({ url: url + '/site.css' })
  await page.evaluate(() => document.fonts.load('800 61px "TC Pinyin"', '電算室').then(() => {}))
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const { image, matrix } = await page.evaluate(() =>
    (window as unknown as { Room: { computer: typeof computer } }).Room.computer(),
  )
  if (matrix !== projection) throw Error('Update the monitor projection for this camera to ' + matrix)
  if (!image.startsWith('data:image/webp;')) throw Error('Could not render the computer')
  const content = Buffer.from(image.split(',')[1], 'base64')
  writeFileSync('public/images/code-room.webp', content)
  console.log('Saved code-room.webp', content.length, 'bytes')
} finally {
  await chrome.close()
  server.close()
}
