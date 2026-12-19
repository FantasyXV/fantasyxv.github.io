// Share each stop as a complete 1200 × 630 image. No runtime screenshot service.
import { copyFileSync } from 'node:fs'
import { browser } from './chromium'
import { preview } from './preview.mjs'
import { studios } from '../content/studios'
import { profile } from '../content/profile'
import { station } from '../src/onward'
import { esc, socialImage, switchLang } from '../src/html'

const { url, server } = await preview()
const chrome = await browser()
try {
  const page = await chrome.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(url + '/robots.txt')
  for (const p of studios)
    for (const l of ['en', 'zh'] as const) {
      const { view, code, line, route } = station(p)
      const file = socialImage(l, p.slug)
      const t = switchLang(l)
      await page.setContent(`<!doctype html><html lang="${t('en', 'zh-Hant')}"><link rel="stylesheet" href="/site.css"><style>
     body{position:relative;isolation:isolate;height:630px;padding:67px 69px;color:var(--lit);--rail:${line === 'harbor' ? '#83e5d0' : '#ffcc7c'}}
     .landscape{position:absolute;right:-78px;top:0;width:865px;height:100%;object-fit:cover;z-index:-2}
     body:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--dusk) 0%,var(--dusk) 33%,var(--scrim) 42%,transparent 67%)}
     header,footer,.field{display:flex;align-items:center;font-size:28px;gap:24px;font-weight:650}
     .field{font-size:25px;color:var(--rail);margin-bottom:22px}
     h1{font:480 100px/.99 var(--book);letter-spacing:-.045em;text-wrap:balance;width:525px;overflow-wrap:normal;word-break:normal}
     h1:lang(zh-Hant){font-size:84px;letter-spacing:-.025em;line-height:1.15}
     main{height:370px;display:flex;flex-direction:column;justify-content:center}
     footer{position:absolute;bottom:64px;font-size:25px;font-weight:560;gap:18px}
     b{line-height:41px;padding:0 14px;background:var(--rail);color:var(--midnight);font-weight:700;border-radius:3px}
     .sign{display:flex;align-items:center;gap:0}
     i{display:block;width:13px;height:13px;background:var(--dusk);border:3px solid var(--rail);border-radius:50%;position:relative}
     i:not(:last-child){margin-right:15px}
     i:not(:last-child):after{position:absolute;content:"";width:15px;height:3px;top:2px;left:10px;background:var(--rail)}
     i:nth-child(${Number(code[2])}){background:var(--rail);outline:2px solid var(--rail);outline-offset:3px}
    </style>
     <img class="landscape" src="${view}" alt="">
     <header><img width="60" height="45" alt="" src="/favicon.svg">${profile.name[l]}</header>
     <main><div class="field">${esc(p.field[l])}</div><h1>${esc(p.title[l])}</h1></main>
     <footer><b>${code}</b>${route.name[l]}<span class="sign">${'<i></i>'.repeat(5)}</span></footer></html>`)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(Array.from(document.images, (im) => im.decode()))
        const name = document.querySelector('h1')!
        let px = parseInt(getComputedStyle(name).fontSize)
        while ((name.scrollWidth > name.clientWidth || name.clientHeight > 228) && px > 64) {
          name.style.fontSize = --px + 'px'
        }
        if (name.scrollWidth > name.clientWidth || name.clientHeight > 228)
          throw Error('Title exceeds the printing area')
      })
      await page.screenshot({ path: 'public' + file, quality: 92 })
      copyFileSync('public' + file, 'dist' + file)
    }
  console.log('Rendered ' + studios.length * 2 + ' project posters.')
} finally {
  await chrome.close()
  server.close()
}
