// Optional, after "npm run build". The Pages build uses committed WOFF2
// subsets. Use Python with fonttools and brotli to refresh them locally.
import { execFileSync } from 'node:child_process'
import { copyFileSync, readFileSync, readdirSync, statSync } from 'node:fs'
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
      '--layout-features=kern,liga,locl,ccmp,tnum,pnum',
    ],
    { stdio: 'inherit' },
  )
  console.log(dest, characters.length + ' characters', statSync(dest).size + ' bytes')
}

// Header titles use Ming type. Collect even the headings in closed dialogs.
const { server, url } = await preview()
const chrome = await browser()
let titles = '一二三四聲約定感謝等待臺北小環線山城港灣全紀念票暮色臺北我要買票我想學中文我想吃飯我想看書'
let shared = titles
let sharedText = '繁中媽麻馬罵呂冠廷山城港灣全線紀念票我要買票我想學中文我想吃飯我想看書'
// All the signs drawn into WebGL textures use the same compact font
// as the English pages. Load them before rendering the miniature.
for (const key of readdirSync('src/tram', { recursive: true, encoding: 'utf8' })) {
  if (
    key.endsWith('.ts') &&
    !['markup.ts', 'exhibits.ts', 'route.ts', 'controller.ts', 'ticket.ts', 'view.ts', 'window.ts'].includes(
      key,
    )
  )
    sharedText += chinese(readFileSync(join('src/tram', key), 'utf8'))
}
let all = ''
let latin = ''
try {
  const page = await chrome.newPage({ javaScriptEnabled: false })
  const routes = readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)
  const paths = [...routes].map(([, link]) => new URL(link).pathname)
  for (const path of [...paths, '/404.html']) {
    await page.goto(url + path)
    const { words, body } = await page.evaluate(() => {
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let words = [...document.querySelectorAll<HTMLElement>('[data-title]')]
        .map((el) => el.dataset.title)
        .join('')
      while (walk.nextNode()) {
        const node = walk.currentNode
        const style = getComputedStyle(node.parentElement!)
        if (style.fontFamily.startsWith('Newsreader') || node.parentElement!.matches('nav > a'))
          words += node.textContent
      }
      return { words, body: document.body.textContent ?? '' }
    })
    titles += chinese(words)
    latin += body.replace(/[^\u00a0-\u00ff\u2010-\u203a]/gu, '')
    if (path !== '/404.html' && !path.startsWith('/zh/')) {
      shared += chinese(words)
      sharedText += chinese(body)
    }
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
make(sans, 'tc-sans-small', sharedText + abc + abc.toUpperCase())
make(serif, 'tc-serif-small', shared + abc + abc.toUpperCase())
make(serif, 'tc-headings', titles)
make(sans, 'tc-reading', all + titles)

// Retain both weight and optical size, including italic titles and score
// markings. Keep all ASCII letters available for new names and projects.
const book = 'node_modules/@fontsource-variable/newsreader/'
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCodePoint(i + 32)).join('')
const punctuation = ' –—“”‘’·…°'
make(
  book + 'files/newsreader-latin-standard-normal.woff2',
  'newsreader',
  ascii + punctuation + latin + abc + abc.toUpperCase(),
)
make(
  book + 'files/newsreader-latin-standard-italic.woff2',
  'newsreader-italic',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,?!-' + punctuation,
)
copyFileSync(book + 'LICENSE', 'public/fonts/newsreader-LICENSE.txt')
