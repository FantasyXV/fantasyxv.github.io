// Generate responsive covers from the same artwork used by the projects and tram.
import { readFileSync, writeFileSync } from 'node:fs'
import { browser } from './chromium'
import { journey } from '../src/onward'

const chrome = await browser()
try {
  const page = await chrome.newPage()
  for (const { project, view } of journey) {
    const isCover = 'art' in project
    const original = isCover ? `/images/${project.art}.webp` : view
    const source = readFileSync('public' + original).toString('base64')
    const copies = await page.evaluate(
      async ({ source, widths }) => {
        const img = new Image()
        img.src = 'data:image/webp;base64,' + source
        await img.decode()
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')!
        return widths.map((width) => {
          canvas.width = width
          canvas.height = Math.round((width * img.naturalHeight) / img.naturalWidth)
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(img, 0, 0, width, canvas.height)
          const data = canvas.toDataURL('image/webp', 0.85)
          if (!data.startsWith('data:image/webp;')) throw new Error('WebP encoder unavailable')
          return { width, data: data.split(',')[1] }
        })
      },
      { source, widths: isCover ? [486, 900] : [486] },
    )
    for (const { width, data } of copies) {
      const filename = `public/images/${project.slug}-${width}.webp`
      const bytes = Buffer.from(data, 'base64')
      writeFileSync(filename, bytes)
      console.log(filename, bytes.length)
    }
  }
} finally {
  await chrome.close()
}
