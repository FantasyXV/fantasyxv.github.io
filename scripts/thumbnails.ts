// Generate responsive covers from the same artwork used by the projects and tram.
import { readFileSync, writeFileSync } from 'node:fs'
import { browser } from './chromium'
import { journey } from '../src/onward'

const chrome = await browser()
try {
  const page = await chrome.newPage()
  const previews = journey.map(({ project, view }) => {
    const isCover = 'art' in project
    return {
      slug: project.slug,
      original: isCover ? `/images/${project.art}.webp` : view,
      widths: isCover ? [486, 900] : [486],
      quality: 0.85,
    }
  })
  previews.push({ slug: 'taipei', original: '/images/taipei.webp', widths: [1440], quality: 0.92 })
  for (const { slug, original, widths, quality } of previews) {
    const source = readFileSync('public' + original).toString('base64')
    const copies = await page.evaluate(
      async ({ source, widths, quality }) => {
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
          const data = canvas.toDataURL('image/webp', quality)
          if (!data.startsWith('data:image/webp;')) throw new Error('WebP encoder unavailable')
          return { width, data: data.split(',')[1] }
        })
      },
      { source, widths, quality },
    )
    for (const { width, data } of copies) {
      const filename = `public/images/${slug}-${width}.webp`
      const bytes = Buffer.from(data, 'base64')
      writeFileSync(filename, bytes)
      console.log(filename, bytes.length)
    }
  }
} finally {
  await chrome.close()
}
