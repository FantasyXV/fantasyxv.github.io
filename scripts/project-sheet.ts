import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { browser } from './chromium'
import { profile, type Lang } from '../content/profile'
import { readme } from '../content/repositories'
import { sheetNotes } from '../content/sheet'
import { tours } from '../src/code/tours'
import { resultCard } from '../src/findings'
import { esc, icon, projectPDF, root, switchLang } from '../src/html'
import { qr } from './qr'
import { runs } from '../src/search/archive'
import { defaultProblem, trialSummary } from '../src/search/trials'

const fonts = execFileSync(process.env.PYTHON ?? 'python', ['scripts/print_fonts.py'], {
  encoding: 'utf8',
  maxBuffer: 16 * 1024 * 1024,
})
const css = ['src/styles/tokens.css', 'scripts/project-sheet.css']
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n')
const [original, latest] = trialSummary(runs[0][defaultProblem]).stats.map((s) => Number(s.mean.toFixed(2)))
function report(l: Lang) {
  const t = switchLang(l)
  const title = t('Selected projects', '精選作品')
  const home = profile.site + root(l)
  const results = home + '#results'
  const projects = tours
    .map(({ id }) => {
      const { code, name, page, chart, target } = resultCard(l, id)
      const text = sheetNotes[id]
      return `<article>
     <section>
       <div class="meta"><b>${code}</b>${esc(text.area[l])}</div>
       <h2><a href="${esc(profile.site + page)}">${esc(name)}</a></h2>
       <p>${esc(text.note[l])}</p>
       <aside>
         <a href="${esc(profile.site + target)}">${esc(text.open[l])} ${icon('external')}</a>
         <a href="${esc(readme(l, id))}" aria-label="GitHub · ${esc(name)}">${icon('code')} GitHub</a>
       </aside>
     </section>
     <figure>${chart}<figcaption>${esc(text.caption[l])}${id === 'dpasa' ? `<span class="key"><span class="old">${t('Original', '初版')} ${original}</span> · ${t('Ours', '新版')} ${latest}</span>` : ''}</figcaption></figure>
   </article>`
    })
    .join('')
  return `<!doctype html>
 <html lang="${t('en', 'zh-Hant')}">
 <head><meta charset="utf-8"><title>${profile.name[l]} · ${title}</title>
 <style>${fonts}${css}</style></head>
 <body><main>
  <header>
    <div>
      <div class="eyebrow">${icon('tram')} ${title}</div>
      <h1>${profile.name[l]}<span lang="${t('zh-Hant', 'en')}">${profile.name[l === 'zh' ? 'en' : 'zh']}</span></h1>
      <p>${t(profile.degree.en + ' · ' + profile.universityShort.en, profile.university.zh + ' ' + profile.degree.zh)}</p>
    </div>
    <a class="scan" href="${results}">${qr(results)}${t('Try all five', '試玩五個專案')}</a>
  </header>
  ${projects}
  <footer>
   <a href="${home}">${home.replace('https://', '').replace(/\/$/, '')}</a>
   <a href="${home}code/">${t('Run the examples', '執行程式範例')}</a>
   <a href="mailto:${profile.primary}">${profile.primary}</a>
  </footer>
 </main></body></html>`
}
// Use the same fixed font weights and paper size as the CV. Check both
// editions before replacing either public document.
const chrome = await browser()
try {
  const p = await chrome.newPage({ viewport: { width: 794, height: 1123 }, javaScriptEnabled: false })
  await p.emulateMedia({ media: 'print' })
  const files = new Map<string, Buffer>()
  for (const l of ['en', 'zh'] as const) {
    await p.setContent(report(l))
    await p.evaluate(() => document.fonts.ready)
    const height = await p.locator('main').evaluate((el) => el.getBoundingClientRect().height)
    if (height > 1120) throw new Error(`Check the ${l} project sheet. Content reaches ${height}px.`)
    files.set(projectPDF(l), await p.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true }))
  }
  for (const [file, bytes] of files) {
    writeFileSync('public' + file, bytes)
    writeFileSync('dist' + file, bytes)
    console.log(file, bytes.length, 'bytes')
  }
} finally {
  await chrome.close()
}
