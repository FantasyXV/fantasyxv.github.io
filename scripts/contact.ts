import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { profile } from '../content/profile'
import { contactPrint, esc, root, switchLang } from '../src/html'
import { preview } from './preview.mjs'
import { browser } from './chromium'

// Called only when contact details or the address of the website change.
// No contact details reach a QR provider. Both codes contain plain homepage URLs.
const python = process.env.PYTHON ?? 'python'
const encoder = 'scripts/card_code.py'
function qr(address: string) {
  const grid = execFileSync(python, [encoder, address], { encoding: 'utf8' }).trim().split(/\r?\n/)
  const size = grid.length + 4
  const path = grid
    .map((line, y) => [...line].map((bit, x) => (bit === '1' ? `M${x} ${y}h1v1h-1z` : '')).join(''))
    .join('')
  return `<svg width="${size * 11.5}" viewBox="-2 -2 ${size} ${size}" shape-rendering="crispEdges">
    <path fill="var(--print)" d="${path}"/></svg>`
}

const { server, url } = await preview()
const chrome = await browser()
try {
  const page = await chrome.newPage({ viewport: { width: 1080, height: 1440 } })
  await page.goto(url + '/robots.txt')
  for (const l of ['en', 'zh'] as const) {
    const t = switchLang(l)
    const address = profile.site + root(l)
    const print = contactPrint(l)
    await page.setContent(`<!doctype html><html lang="${t('en', 'zh-Hant')}">
      <meta charset="utf-8"><link rel="stylesheet" href="/site.css">
      <style>
        body{min-height:1440px;background:var(--sheet);color:var(--print);font-size:38px;line-height:1.32;letter-spacing:-.025em}
        header{position:relative;height:559px;overflow:hidden;background:var(--dusk)}
        .scene{width:1680px;position:absolute;inset:0 auto 0 -549px}
        .scene img{position:absolute;width:100%;inset:0}
        .scene .train{width:36.6%;top:58.142857%;left:46%}
        .brand-line{position:absolute;display:flex;gap:25px;align-items:center;color:var(--ink);top:42px;left:53px;font-size:33px;font-weight:640}
        main{padding:51px 58px 0}
        h1{font-size:118px;display:flex;align-items:baseline;gap:41px;line-height:1.06;margin-bottom:19px;letter-spacing:-.046em}
        h1 small{font-size:62px;letter-spacing:-.013em;color:var(--copper)}
        :lang(zh-Hant) h1{font-size:107px;letter-spacing:-.02em;margin-bottom:26px}
        :lang(zh-Hant) h1 small{font-size:69px;letter-spacing:-.03em}
        p{color:var(--graphite);font-size:37px;letter-spacing:-.026em}
        .honor-line{display:flex;gap:29px;align-items:center;font-size:43px;line-height:1.26;font-weight:660;margin:36px 0 33px;color:var(--copper)}
        .honor-line img{border-radius:50%}
        .honor-line span span{display:block;font-size:35px;color:var(--graphite);font-weight:520;margin-top:5px}
        .reach{border-top:2px solid var(--pen);display:flex;align-items:center;justify-content:space-between;gap:14px;padding-top:10px}
        .reach p{color:var(--print);font-weight:630;font-size:38px}
        .reach span{display:block;color:var(--pencil);font-size:29px;letter-spacing:0;margin-bottom:4px}
        .reach p+p{margin-top:21px}
        .reach div{flex:none}
        .reach svg{display:block;flex:none;margin-right:-29px}
        .reach b{display:block;margin-top:28px;font-weight:650;color:var(--copper);font-size:34px}
      </style>
      <header>
        <div class="scene"><img src="/images/rail/river.webp"><img class="train" src="/images/rail/express.webp"><img src="/images/rail/banks.webp"></div>
        <div class="brand-line"><img width="91" src="/favicon.svg">${profile.city[l]}</div>
      </header>
      <main>
        <h1>${esc(profile.name[l])}<small>${esc(profile.name[l === 'en' ? 'zh' : 'en'])}</small></h1>
        <p>${esc(profile.degree[l])}</p><p>${esc(profile.university[l])}</p>
        <div class="honor-line">
          <img width="108" height="108" src="/images/medal-preview.jpg">
          <span>${t('Geneva Gold Medal · 2026', '日內瓦國際發明展金牌 · 2026')}
          <span>${t('Chinese Pronunciation Master · Team lead', '中文語音大師 · 專題組長')}</span></span>
        </div>
        <div class="reach">
          <div><p><span>${t('Primary', '主要信箱')}</span>${profile.primary}</p>
          <p><span>${t('Academic', '學術信箱')}</span>${profile.academic}</p>
          <b>${address.slice(8, -1)}</b></div>
          ${qr(address)}
        </div>
      </main></html>`)
    await page.evaluate(async () => {
      await Promise.all([...document.images].map((img) => img.decode()))
      await document.fonts.ready
      for (const el of document.querySelectorAll('h1, main > p, .reach p, .reach svg, .reach b')) {
        const rect = el.getBoundingClientRect()
        if (rect.bottom > 1429 || rect.right > 1080 || (el.matches('main > p') && rect.height > 80))
          throw new Error('Check print layout at ' + el.tagName + ', ' + rect.bottom)
      }
    })
    const jpg = await page.screenshot({ type: 'jpeg', quality: 94 })
    // Read back the saved image and the image as a mobile browser displays it.
    await page.setContent(
      `<body style="margin:0"><img src="data:image/jpeg;base64,${jpg.toString('base64')}">`,
    )
    const image = page.locator('img')
    for (const size of [1080, 390, 320, 292]) {
      await image.evaluate((img: HTMLImageElement, w) => {
        img.width = w
      }, size)
      const input = size === 1080 ? jpg : await image.screenshot()
      console.log(execFileSync(python, [encoder, address, 'check'], { input, encoding: 'utf8' }).trim())
    }
    writeFileSync('public' + print, jpg)
    writeFileSync('dist' + print, jpg)
  }
} finally {
  await chrome.close()
  server.close()
}
