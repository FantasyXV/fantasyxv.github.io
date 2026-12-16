import { mkdirSync, readFileSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { browser } from './chromium.ts'
import { preview } from './preview.mjs'
import { profile as p, education, type Lang } from '../content/profile'
import { projects } from '../content/projects'
import { research } from '../content/research'
import { awards } from '../content/recognition'
import { pdf, root, switchLang, url, icon } from '../src/html'

const webFaces = readFileSync('src/styles/fonts.css', 'utf8')
const printFaces = process.argv.includes('--compact')
  ? execFileSync(process.env.PYTHON ?? 'python', ['scripts/print_fonts.py'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
  : webFaces
const { server, url: origin } = await preview()
const chrome = await browser()
const theme = `${readFileSync('src/styles/tokens.css', 'utf8')}
*{box-sizing:border-box}
body{font-family:var(--text)}
h1,h2,h3,p,body{margin:0}`
function cv(l: Lang) {
  const t = switchLang(l)
  function project(slug: string, name: string, action: string | undefined, text: string) {
    const link = p.site + url(l, slug)
    return `<article>
      <div class="line"><h3><a href="${link}">${name}</a></h3>
      ${action ? `<a class="open" href="${link}#demo">${action}${icon('external')}</a>` : ''}</div>
      <p>${text}</p></article>`
  }
  return `<!doctype html><html lang="${t('en', 'zh-Hant')}">
 <head><meta charset="utf-8"><title>${p.name[l]} · ${t('Curriculum Vitae', '學術履歷')}</title>
 <style>${printFaces}${theme}
 @page { size:A4; margin:0 }
 html{color-scheme:light; background:white}
 body { width:210mm; padding:13mm 14mm; color:var(--print); font-size:10.1pt; line-height:1.49; font-weight:475; -webkit-print-color-adjust:exact; font-variant-numeric:tabular-nums }
 a { color:inherit; text-decoration:none }
 header,.line { display:flex; align-items:baseline; justify-content:space-between; gap:3mm }
 header { border-top:1.3pt solid var(--print); padding-top:5.4mm; align-items:center; padding-bottom:1mm }
 h1,h2 { font-family:var(--book); font-weight:var(--book-weight); line-height:1.06; letter-spacing:var(--book-heading) }
 h1 { font-size:34pt; font-weight:535 }
 h1 span { font-size:15pt; margin-left:1.7mm; font-weight:515; letter-spacing:0 }
 header p { font-size:10pt; font-weight:480; margin-top:1.1mm }
 header aside { text-align:right; font-size:9.5pt; line-height:1.56; font-weight:480; color:var(--graphite) }
 aside .website { color:var(--copper); font-weight:660 }
 h2 { font-size:16pt; display:flex; align-items:center; gap:3.4mm; margin:5.2mm 0 2.7mm; font-weight:550 }
 h2:after { content:""; flex:1; height:.55pt; background:var(--hairline) }
 h3 { font-size:10.8pt; font-weight:765; margin-bottom:.4mm; letter-spacing:-.014em }
 .line span,.date { font-size:9.35pt; font-weight:480; color:var(--pencil) }
 article+article { margin-top:2.7mm }
 article p { color:var(--graphite); text-wrap:balance }
 .open { display:inline-flex; align-items:baseline; gap:1mm; font-size:9.2pt; font-weight:650; color:var(--copper) }
 .open svg { height:8pt; width:8pt; align-self:center }
 .award { display:flex; align-items:baseline; gap:3mm; line-height:1.52; margin-top:.7mm }
 .date { min-width:8mm }
 .award strong { font-weight:720; margin-right:1.85mm }
 .tag { color:var(--graphite); font-size:9.25pt }
 .skills { display:grid; gap:.8mm }
 html:lang(zh-Hant) body { line-height:1.62; font-size:10.75pt; font-weight:440 }
 html:lang(zh-Hant) h1 { font-size:29pt; font-weight:620 }
 html:lang(zh-Hant) h1 span { font-size:18pt }
 html:lang(zh-Hant) h2 { font-size:14.2pt; margin:5.5mm 0 2.8mm; font-weight:620 }
 html:lang(zh-Hant) h3 { font-weight:675 }
 html:lang(zh-Hant) .award { margin-top:1.2mm }
 </style></head><body><main>
  <header><div><h1>${p.name[l]} <span lang="${t('zh-Hant', 'en')}">${p.name[l === 'en' ? 'zh' : 'en']}</span></h1>
  <p>${t('Speech AI, robotics and intelligent manufacturing', '語音辨識、機器人與智慧製造')}</p></div>
  <aside><a href="mailto:${p.primary}">${p.primary}</a><br><a href="mailto:${p.academic}">${p.academic}</a><br>
  <a class="website" href="${p.site + root(l)}">${p.site.replace('https://', '')}</a> · <a href="${p.github}">GitHub</a></aside></header>
  <h2>${t('Education', '學歷')}</h2>
  ${education.map((e) => `<article><div class="line"><h3>${e.school[l]}</h3><span>${e.years[l]}</span></div><p>${e.degree[l]}${t('<br>', ' · ')}${e.detail[l]}</p></article>`).join('')}
  <h2>${t('Research & engineering', '研究與工程專案')}</h2>
  ${project('research', t('Robot task completion', '機器人任務完成判斷'), t('Test a placement', '試放積木'), research.cv[l])}
  ${projects.map((p) => project(p.slug, p.title[l], p.preview?.action[l], p.cv[l])).join('')}
  <h2>${t('Recognition & patent', '獲獎、專利與研究補助')}</h2>
  ${awards.map((a) => `<div class="award"><span class="date">${a.date}</span><div><strong>${a.href ? `<a href="${a.href}">${a.title[l]}</a>` : a.title[l]}</strong><span class="tag">${a.note[l]}</span></div></div>`).join('')}
  <h2>${t('Skills & interests', '技術與興趣')}</h2>
  <div class="skills"><p>${p.tools}</p><p>${t('Mandarin and English', '中文及英文')} · ${p.english[l]} · ${p.interests[l]}</p></div>
 </main></body></html>`
}
function social(l: Lang) {
  const t = switchLang(l)
  return `<!doctype html><html lang="${t('en', 'zh-Hant')}"><style>${webFaces}${theme}
 body{width:1200px; height:630px;background:#071220 url("${origin}/images/taipei.webp") center / cover no-repeat;color:#fffaf1;padding:68px;overflow:hidden;position:relative}
 body:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,13,24,.82) 10%,rgba(4,13,24,.76) 37%,transparent 58%),linear-gradient(0deg,rgba(4,13,24,.75),transparent 30%)}
 main{position:relative;width:540px}h1{font-size:80px;font-weight:650;letter-spacing:-.055em;word-spacing:.065em;line-height:1.1;margin-bottom:28px}p{font-size:25px;font-weight:530;max-width:410px;line-height:1.5;text-wrap:balance}
 .tag{font-size:22px;color:#ffb388;letter-spacing:.08em;margin:89px 0 16px}
 .url{position:absolute;bottom:58px;left:68px;color:#d4dbe4;font-size:20px}</style>
 <body><main><img width="56" src="${origin}/favicon.svg">
 <div class="tag">${t(p.name.zh, p.name.en)}</div><h1>${p.name[l]}</h1><p>${t('Speech AI, robotics, factory simulation and virtual worlds', '語音 AI、機器人、工廠模擬與虛擬世界')}</p></main>
 <span class="url">${p.site.replace('https://', '')}</span></body></html>`
}
try {
  const page = await chrome.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(origin + '/robots.txt')
  for (const l of ['en', 'zh'] as Lang[]) {
    if (!process.argv.includes('--social-only')) {
      const path = pdf(l)
      await page.setContent(cv(l))
      await page.evaluate(() => document.fonts.ready)
      const bottom = await page.locator('main').evaluate((el) => el.getBoundingClientRect().bottom)
      if (bottom > 1091) throw new Error('CV exceeds print area: ' + bottom)
      console.log('Content ends at', bottom, 'of 1122 px')
      mkdirSync('dist/documents', { recursive: true })
      await page.pdf({ path: 'public' + path, preferCSSPageSize: true, printBackground: true, tagged: true })
      copyFileSync('public' + path, 'dist' + path)
    }
    if (process.argv.includes('--cv-only')) continue
    await page.setContent(social(l))
    await page.evaluate(() => document.fonts.ready)
    const og = '/images/social-' + l + '.jpg'
    await page.screenshot({ path: 'public' + og, quality: 93 })
    copyFileSync('public' + og, 'dist' + og)
  }
} finally {
  await chrome.close()
  server.close()
}
