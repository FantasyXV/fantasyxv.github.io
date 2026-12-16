import { writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { browser } from './chromium.ts'

const browserInstance = await browser()
try {
  const page = await browserInstance.newPage()
  page.on('pageerror', (e) => {
    throw e
  })
  const bundle = await build({
    stdin: {
      contents:
        "export * from './src/browser/arm.ts';export * from './scripts/covers.ts';export * from './src/browser/exhibit.ts'",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    globalName: 'Art',
  })
  await page.addScriptTag({ content: 'window.__name = fn => fn;' + bundle.outputFiles[0].text })
  const renders = await page.evaluate((modelsOnly) => {
    const canvas = document.createElement('canvas')
    const bake = (art: HTMLCanvasElement) => {
      const out = document.createElement('canvas')
      out.width = art.width
      out.height = art.height
      const ctx = out.getContext('2d')!
      ctx.fillStyle = '#101113'
      ctx.fillRect(0, 0, out.width, out.height)
      ctx.drawImage(art, 0, 0)
      return out.toDataURL('image/webp', 0.923)
    }
    const stage = (window as any).Art.exhibit(canvas, true)
    stage.resize(1440, 1160)
    const pieces = (window as any).Art.exhibits.map((key: string) => {
      stage.pose(key)
      return bake(canvas)
    })
    if (modelsOnly) return pieces
    const model = (window as any).Art.robot(canvas, true)
    model.resize(1440, 1160)
    return [
      ...pieces,
      ...[0, 0.5, 1].map((t) => {
        model.pose(t)
        return bake(canvas)
      }),
      ...['speech', 'layout', 'factory', 'town'].map((key) => bake((window as any).Art.cover(key))),
    ]
  }, process.argv.includes('--models'))
  for (const [i, key] of [
    'overview',
    'voice-studio',
    'factory-studio',
    'robot-studio',
    'town-studio',
    'arm',
    'carry',
    'placed',
    'speech',
    'layout',
    'factory',
    'town',
  ].entries()) {
    if (i === renders.length) break
    writeFileSync('public/images/' + key + '.webp', Buffer.from(renders[i].split(',')[1], 'base64'))
  }
} finally {
  await browserInstance.close()
}
