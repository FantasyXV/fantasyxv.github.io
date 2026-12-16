import { mkdirSync, copyFileSync } from 'node:fs'
import { browser } from './chromium.ts'
import { preview } from './preview.mjs'
import { profile as p, education, type Lang } from '../content/profile'
import { projects } from '../content/projects'
import { awards } from '../content/recognition'
import { pdf, root, switchLang, url } from '../src/html'

const { server, url: origin } = await preview()
const chrome = await browser()
const font = `@font-face{font-family:Manrope;src:url("${origin}/fonts/manrope.woff2");font-weight:200 800}
body{font-family:Manrope,"Noto Sans TC","Microsoft JhengHei",sans-serif}
*{box-sizing:border-box}
h1,h2,h3,p,body{margin:0}`
function cv(l: Lang) {
  const t = switchLang(l)
  return `<!doctype html><html lang="${t('en', 'zh-Hant')}">
 <head><meta charset="utf-8"><title>${p.name[l]} · ${t('Curriculum Vitae', '學術履歷')}</title>
 <style>${font}
 @page{size:A4;margin:0}
 body{width:210mm;padding:14mm 15mm;color:#1b2025;font-size:10pt;line-height:1.4;font-weight:480;-webkit-print-color-adjust:exact}
 a{color:inherit;text-decoration:none}
 header,.line{display:flex;align-items:baseline;justify-content:space-between;gap:4mm}
 header{border-top:3pt solid #20242b;padding-top:5mm;align-items:center;padding-bottom:2mm}
 h1{font-size:27pt;font-weight:750;letter-spacing:-.04em}
 h1 span{font-size:15pt;font-weight:550;margin-left:3mm;letter-spacing:0}
 header p{font-size:10.5pt}
 header aside{text-align:right;font-size:9.3pt;line-height:1.55}
 aside a,.tag{color:#4a515b}
 h2{font-weight:750;font-size:10pt;text-transform:uppercase;color:#a43e13;letter-spacing:.09em;border-top:.6pt solid #b6bdc5;padding-top:3.1mm;margin:4.4mm 0 2.2mm}
 h3{font-size:11pt;font-weight:750;margin-bottom:.4mm}
 .line span,.date{font-size:9.3pt;font-weight:540;color:#515962}
 article+article{margin-top:2.7mm} article p{text-wrap:balance}
 .award{display:flex;align-items:baseline;gap:3mm;line-height:1.5;margin-top:.65mm}
 .date{min-width:8mm;font-variant-numeric:tabular-nums}
 .award strong{font-weight:700;margin-right:1.8mm}
 .tag{font-size:9pt}
 .skills{display:grid;gap:.6mm}
 :lang(zh-Hant) body{line-height:1.5;font-size:10.5pt}
 :lang(zh-Hant) h2{margin-top:5mm}
 </style></head><body><main>
  <header><div><h1>${p.name[l]}<span>${p.name[l === 'en' ? 'zh' : 'en']}</span></h1>
  <p>${t('Robotics, speech AI and intelligent manufacturing', '機器人、語音辨識與智慧製造')}</p></div>
  <aside><a href="mailto:${p.primary}">${p.primary}</a><br><a href="mailto:${p.academic}">${p.academic}</a><br>
  <a href="${p.site + root(l)}">${p.site.replace('https://', '')}</a> · <a href="${p.github}">GitHub</a></aside></header>
  <h2>${t('Education', '學歷')}</h2>
  ${education.map((e) => `<article><div class="line"><h3>${e.school[l]}</h3><span>${e.years[l]}</span></div><p>${e.degree[l]}${t('<br>', ' · ')}${e.detail[l]}</p></article>`).join('')}
  <h2>${t('Research & engineering', '研究與工程專案')}</h2>
  <article><h3><a href="${p.site + url(l, 'research')}">${t('Robot task completion', '機器人任務完成判斷')}</a></h3>
  <p>${t('I study how vision-language models decide when a robot has finished a step, and how those judgments affect the next action in simulated manipulation tasks.', '研究視覺語言模型如何判斷機器人是否已完成一個步驟，並在模擬操作任務中分析這些判斷對下一步動作的影響。')}</p></article>
  ${projects.map((proj) => `<article><h3><a href="${p.site + url(l, proj.slug)}">${proj.title[l]}</a></h3><p>${proj.cv[l]}</p></article>`).join('')}
  <h2>${t('Recognition & patent', '獲獎、專利與研究補助')}</h2>
  ${awards.map((a) => `<div class="award"><span class="date">${a.date}</span><div><strong>${a.href ? `<a href="${a.href}">${a.title[l]}</a>` : a.title[l]}</strong><span class="tag">${a.note[l]}</span></div></div>`).join('')}
  <h2>${t('Skills & interests', '技術與興趣')}</h2>
  <div class="skills"><p>${p.tools}</p><p>${t('Mandarin and English', '中文及英文')} · ${p.english[l]} · ${p.interests[l]}</p></div>
 </main></body></html>`
}
function social(l: Lang) {
  const t = switchLang(l)
  return `<!doctype html><html lang="${t('en', 'zh-Hant')}"><style>${font}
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
