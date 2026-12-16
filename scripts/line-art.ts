import { writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { browser } from './chromium.ts'

const chrome = await browser()
try {
  const page = await chrome.newPage()
  const bundle = await build({
    stdin: {
      contents: "export * from './src/line/model';export * from './src/line/miniature'",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    globalName: 'Showroom',
  })
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const data = await page.evaluate(() => {
    const { lineModel, moment, schedule, workshop } = (window as any).Showroom
    const canvas = document.createElement('canvas')
    const model = lineModel(canvas, true)
    model.layout(workshop)
    model.resize(1600, 800)
    model.pose(moment(schedule(workshop), 7.25), -1, 0, 0.38, 0.5)
    const image = canvas.toDataURL('image/webp', 0.93)
    model.dispose()
    return image
  })
  writeFileSync('public/images/workbench.webp', Buffer.from(data.split(',')[1], 'base64'))
} finally {
  await chrome.close()
}
