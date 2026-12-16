// Optional, after "npm run build". The Pages build uses committed WOFF2
// subsets. Use Python with fonttools and brotli to refresh them locally.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { browser } from './chromium'
import { preview } from './preview.mjs'

const fontRoot = process.env.NOTO_TC_DIR ?? 'C:/Windows/Fonts'
const chinese = (text: string) => text.replace(/[^\u3000-\u9fff\uff00-\uffef]/gu, '')
const abc = 'aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜabcdefghijklmnopqrstuvwxyz'
const [sans, serif] = ['Sans', 'Serif'].map((k) => join(fontRoot, 'Noto' + k + 'TC-VF.ttf'))
for (const font of [sans, serif]) statSync(font)
function make(source: string, file: string, letters: string) {
  const characters = [...new Set(letters)].sort()
  const dest = 'public/fonts/' + file + '.woff2'
  execFileSync(
    process.env.PYTHON ?? 'python',
    [
      '-m',
      'fontTools.subset',
      source,
      '--output-file=' + dest,
      '--unicodes=' + characters.map((c) => c.codePointAt(0)!.toString(16)).join(','),
      '--name-IDs=0,1,2,3,4,5,6,13,14,25',
      '--flavor=woff2',
      '--no-hinting',
      '--no-recalc-timestamp',
      '--layout-features=kern,liga',
    ],
    { stdio: 'inherit' },
  )
  console.log(dest, characters.length + ' characters', statSync(dest).size + ' bytes')
}

// Header titles use Ming type. Collect even the headings in closed dialogs.
const { server, url } = await preview()
const chrome = await browser()
let titles = '一二三四聲'
let shared = '一二三四聲'
let all = ''
try {
  const page = await chrome.newPage({ javaScriptEnabled: false })
  const routes = readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)
  for (const [, link] of routes) {
    const path = new URL(link).pathname
    await page.goto(url + path)
    const text = await page.evaluate(() => {
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let words = ''
      while (walk.nextNode()) {
        const node = walk.currentNode
        const style = getComputedStyle(node.parentElement!)
        if (style.fontFamily.startsWith('Newsreader') || node.parentElement!.matches('nav > a'))
          words += node.textContent
      }
      return words
    })
    titles += chinese(text)
    if (!path.startsWith('/zh/')) shared += chinese(text)
  }
} finally {
  await chrome.close()
  server.close()
}
// Include the text of the interactive states in the body font.
for (const dir of ['content', 'src']) {
  for (const path of readdirSync(dir, { recursive: true, encoding: 'utf8' }))
    if (path.endsWith('.ts')) all += chinese(readFileSync(join(dir, path), 'utf8'))
}
// Printed headings in the CV use the same Ming type as the site.
titles += chinese(readFileSync('scripts/cv.ts', 'utf8'))
make(sans, 'tc-sans-small', '繁中' + abc + abc.toUpperCase())
make(serif, 'tc-serif-small', shared + abc + abc.toUpperCase())
make(serif, 'tc-headings', titles)
make(sans, 'tc-reading', all + titles)
