import { copyFileSync, writeFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { work } from '../content/projects'
import { profile, type Lang } from '../content/profile'
import { research } from '../content/research'
import { esc, socialImage, switchLang } from '../src/html'
import { codeTitle } from '../src/code/page'
import { monitor } from '../src/code/monitor'

// Link previews are their own fixed-size pages. Use the same covers, type,
// real medal and bilingual text as the site, with no controls in the picture.
function cover(l: Lang, item?: (typeof work)[number]) {
  const t = switchLang(l)
  const key = item?.slug ?? ''
  const lab = key === 'research'
  const art = lab ? 'arm' : (item?.art ?? 'taipei')
  const title = lab ? research.question[l] : (item?.title[l] ?? profile.name[l])
  const speech = key === 'chinese-pronunciation-master'
  const note = speech
    ? t('Geneva Gold Medal · 2026', '日內瓦發明展金牌 · 2026')
    : (item?.area[l] ?? t('Speech AI, robotics & manufacturing', '語音辨識、機器人與智慧製造'))
  const signed = item ? profile.name[l] : profile.universityShort[l] + '  ·  ' + t(profile.city.en, '臺北')
  const badge = '<span class="medal-crop"><img alt="" src="/images/geneva-gold.jpg"></span>'
  const honor = t('Geneva Gold Medal · 2026', '日內瓦國際發明展金牌 · 2026')
  const project = t('Chinese Pronunciation Master · Team lead', '中文語音大師 · 專題組長')
  return `<!doctype html><html lang="${t('en', 'zh-Hant')}">
 <head><meta charset="utf-8"><link href="/site.css" rel="stylesheet">
 <style>
 body{width:1200px;height:630px;position:relative;isolation:isolate;background:var(--dusk);overflow:hidden;padding:55px 66px;display:grid;grid-template-rows:74px 1fr 74px}
 .scenery{position:absolute;right:0;top:0;width:69%;height:100%;object-fit:cover;z-index:-2;mask-image:linear-gradient(90deg,transparent 0%,var(--paper) 51%)}
 body:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--dusk) 15%,transparent 64%);z-index:-1}
 .by,.topic{display:flex;gap:22px;align-items:center;font-weight:600;font-size:29px;line-height:1.25;letter-spacing:-.014em}
 .by img{width:66px}
 .topic{color:var(--lamp);font-size:30px;letter-spacing:0}
 main{align-self:center;width:598px;padding-top:14px}
 h1{font-size:96px;line-height:1.01;letter-spacing:-.037em;text-wrap:balance}
 small{display:block;font-family:var(--book);font-weight:550;font-size:40px;letter-spacing:0;line-height:1.15;margin-bottom:28px}
 .taipei .scenery{width:100%;mask-image:none}
 .taipei:after{background:linear-gradient(90deg, var(--dusk) 0%,var(--scrim) 32%, var(--glass) 48%,transparent 65%),linear-gradient(0deg,var(--scrim) 0%,transparent 38%)}
 .taipei .by{color:var(--ink-2)}
 .taipei main{width:690px}
 .taipei main p{font-size:29px;letter-spacing:-.02em;margin-top:13px;color:var(--ink);font-weight:540}
 .taipei .medal-crop{width:88px;height:88px}
 .taipei .topic{font-weight:675}
 .taipei .topic span span{display:block;color:var(--ink-2);font-size:24px;font-weight:540;letter-spacing:-.016em;margin-top:6px}
 .taipei h1{font-size:107px;white-space:nowrap}
 .voice-room .scenery{object-position:0% center;width:62%}
 .voice-room h1{font-size:88px}
 .voice-room .topic{gap:19px;}
 .medal-crop img{position:absolute;max-width:none;width:542%;top:50%;left:50%;transform:translate(-87.95%,-42.58%)}
 .drawing-table h1{font-size:90px}
 .lantern-town h1{font-size:124px}
 .lantern-town .scenery{object-position:75% center}
 .arm{background:var(--flat)}
 .arm:after{display:none}
 .arm .scenery{width:58.6%;object-fit:cover;object-position:left center;mask-image:none}
 :lang(zh-Hant) h1{line-height:1.22;font-weight:560;font-size:84px;letter-spacing:-.018em}
 :lang(zh-Hant) .taipei h1{font-size:126px}
 :lang(zh-Hant) .taipei small{font-size:52px;letter-spacing:-.02em}
 :lang(zh-Hant) .lantern-town h1{font-size:119px}
 </style></head>
 <body class="${art}"><img class="scenery" alt="" src="/images/${art}.webp">
 <div class="by"><img src="/favicon.svg" alt="">${esc(signed)}</div>
 <main>${item ? '' : `<small>${esc(profile.name[l === 'zh' ? 'en' : 'zh'])}</small>`}<h1>${esc(title)}</h1>
 ${item ? '' : `<p>${esc(note)}</p>`}</main>
 <div class="topic">${speech || !item ? badge : ''}${item ? esc(note) : `<span>${honor}<span>${project}</span></span>`}</div>
 </body></html>`
}

export async function renderCards(page: Page, l: Lang) {
  await renderCodeCard(page, l)
  for (const item of [undefined, ...work]) {
    await page.setContent(cover(l, item))
    const image = socialImage(l, item?.slug)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((img) => img.decode()))
      const title = document.querySelector('main')!.getBoundingClientRect()
      if (
        title.top < 115 ||
        title.bottom > 515 ||
        document.body.scrollWidth > 1200 ||
        document.body.scrollHeight > 630
      )
        throw Error('Check preview for ' + document.body.className)
    })
    await page.screenshot({ path: 'public' + image, quality: 90 })
    copyFileSync('public' + image, 'dist' + image)
    console.log('Saved', image)
    // Cache a 3x rendering of the award badge. The full exhibition photo
    // stays in the album and is no longer needed for first paint.
    if (l === 'en' && item?.slug === 'chinese-pronunciation-master') {
      const badge = page.locator('.medal-crop')
      await badge.evaluate((el) => {
        el.style.cssText = 'position:fixed;inset:0 auto auto 0;width:174px;height:174px'
      })
      const preview = '/images/medal-preview.jpg'
      await badge.screenshot({ path: 'public' + preview, quality: 96 })
      copyFileSync('public' + preview, 'dist' + preview)
      console.log('Saved', preview)
    }
  }
}

export async function renderCodeCard(page: Page, l: Lang) {
  const t = switchLang(l)
  await page.setContent(`<!doctype html><html lang="${t('en', 'zh-Hant')}">
    <head><meta charset="utf-8"><link href="/site.css" rel="stylesheet"><link href="/code.css" rel="stylesheet">
    <style>
     body {width:1200px; height:630px; position:relative; padding:62px 0 62px 70px; display:grid; align-content:space-between; overflow:hidden}
     header, p {display:flex; gap:22px;align-items:center;font-size:30px;font-weight:600}
     header img {width:66px}
     h1 {font-size:100px; max-width:520px;line-height:1; letter-spacing:-.037em}
     :lang(zh-Hant) h1 {font-size:88px; line-height:1.2;letter-spacing:-.01em}
     p {color:var(--lamp)}
     .terminal {grid-area:auto;position:absolute;right:0;top:15px;width:720px}
    </style></head>
    <body>
     <header><img src="/favicon.svg" alt="">${esc(profile.name[l])}</header>
     <h1>${codeTitle[l]}</h1>
     <p>${t('Five projects on GitHub', '五個 GitHub 專案')}</p>
     ${monitor()}
    </body></html>`)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((img) => img.decode()))
    const monitor = document.querySelector('.terminal')!.getBoundingClientRect()
    if (monitor.top < 0 || monitor.bottom > 630 || monitor.right > 1200) throw Error('Code preview is cropped')
  })
  const preview = socialImage(l, 'code')
  await page.screenshot({ path: 'public' + preview, quality: 90 })
  copyFileSync('public' + preview, 'dist' + preview)
  console.log('Saved', preview)
}

// Capture the five backgrounds together. The mobile menu uses a single
// request and each link reveals one 5:2 strip in navigation.css.
export async function renderMenu(page: Page) {
  const links = [
    ['voice-room', '22% 47%'],
    ['placement', '60% 70%'],
    ['rail/mountain/view-digits', '52% 40%'],
    ['lake-geneva', '76% 48%'],
    ['go-table', '36% 53%'],
  ]
  await page.setViewportSize({ width: 600, height: links.length * 240 })
  await page.setContent(`<!doctype html><style>
    body {margin:0}
    img {display:block;width:600px;height:240px;object-fit:cover}
  </style>${links.map(([name, position]) => `<img style="object-position:${position}" src="/images/${name}.webp">`).join('')}`)
  await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())))
  const session = await page.context().newCDPSession(page)
  const { data } = await session.send('Page.captureScreenshot', { format: 'webp', quality: 74 })
  await session.detach()
  const preview = '/images/menu.webp'
  writeFileSync('public' + preview, Buffer.from(data, 'base64'))
  copyFileSync('public' + preview, 'dist' + preview)
  console.log('Saved', preview)
}
