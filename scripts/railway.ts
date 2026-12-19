import { build } from 'esbuild'
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs'
import { browser } from './chromium.ts'
import { preview } from './preview.mjs'
import type { railway } from '../src/tram/world.ts'
import type * as lenses from '../src/tram/camera.ts'
import { title, examples, stops, count } from '../src/tram/route.ts'
import { socialImage, switchLang } from '../src/html.ts'
import { profile } from '../content/profile.ts'

// Render the same geometry, cameras and final choices for the no-WebGL path.
// These are drawings of the example simulations, never captures of customer data.
const { url, server } = await preview()
const chrome = await browser()
const root = 'public/images/rail/'
mkdirSync(root, { recursive: true })
try {
  const page = await chrome.newPage()
  page.on('pageerror', (error) => {
    throw error
  })
  const bundle = await build({
    stdin: {
      contents: "export {railway} from './src/tram/world.ts';export * from './src/tram/camera.ts'",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    globalName: 'Miniature',
  })
  await page.goto(url + '/robots.txt')
  await page.setContent('<link rel="stylesheet" href="/site.css">')
  await page.addScriptTag({ content: 'window.__name=(x)=>x;' + bundle.outputFiles[0].text })
  const captures = await page.evaluate(
    async ({ stops, examples, count }) => {
      const art = (window as any).Miniature as typeof lenses & { railway: typeof railway }
      await Promise.all([
        document.fonts.load('bold 36px Manrope'),
        document.fonts.load('bold 36px "TC Pinyin"', 'ǎ聲音電臺機器視覺'),
      ])
      const canvas = document.createElement('canvas')
      const view = art.railway(canvas, true)
      const captures: Record<string, string> = {}
      function take(name: string, lens: lenses.Frame, w: number, h: number, quality = 0.865) {
        view.resize(w, h)
        view.frame(art.fit(lens, w / h))
        captures[name] = canvas.toDataURL('image/webp', quality).split(',')[1]
      }
      take('taipei', art.skyline, 1480, 1200, 0.912)
      view.lighting(1)
      take('midnight', art.skyline, 1280, 1038)
      view.lighting(0)
      const nearBakery = {
        angle: -1.15,
        depth: 5.92,
        train: -0.994,
        span: 7.4,
        focus: 0.452,
        tilt: 0.265,
        yaw: 0.55,
      }
      take('street', nearBakery, 890, 1274, 0.906)
      const keys = stops
      for (const [k, name] of keys.entries()) take(name, art.views[k], 982, 895)
      for (const [k, name] of keys.entries()) {
        for (let j = 0; j < count[k]; j++) {
          view.acts[k](j, 1)
          take(name + '-' + j, art.views[k], 874, 797, 0.836)
        }
      }
      view.restore(new Map())
      view.resize(1296, 944)
      for (const [k, name] of keys.entries()) {
        view.ride(k, 0, false, examples)
        captures['view-' + name] = canvas.toDataURL('image/webp', 0.857).split(',')[1]
      }
      view.dispose()
      return captures
    },
    { stops, examples, count },
  )
  for (const [name, body] of Object.entries(captures)) {
    const picture = Buffer.from(body, 'base64')
    if (picture.subarray(8, 12).toString() !== 'WEBP') throw Error('WebP encoding unavailable')
    writeFileSync(root + name + '.webp', picture)
    console.log(name, Math.round(picture.length / 1024) + ' KiB')
  }
  await page.setViewportSize({ width: 1200, height: 630 })
  for (const l of ['en', 'zh'] as const) {
    const t = switchLang(l)
    const path = socialImage(l, 'tram')
    await page.setContent(`<!doctype html><html lang="${t('en', 'zh-Hant')}"><link rel="stylesheet" href="/site.css"><style>
    body{position:relative;isolation:isolate;overflow:hidden;height:630px;padding:54px 64px;background:radial-gradient(ellipse at 70% 53%,#ae604c,#26314b 44%,#081627 73%)}
    body:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--dusk),var(--scrim) 19%,transparent 72%),url('/images/rail/evening.svg') center/cover;z-index:-2}
    .city{position:absolute;z-index:-1;right:-9px;width:752px;bottom:9px}
    header{display:flex;align-items:center;gap:18px;font-size:26px;font-weight:620}
    p{font:550 35px/1 var(--book);color:var(--lamp);margin-block:64px 28px}
    h1{font-size:119px;line-height:.96;font-weight:450;letter-spacing:-.024em}
    h1:lang(zh-Hant){font-size:103px;line-height:1.17;letter-spacing:0}
    em{color:var(--board,var(--beacon));font-style:italic}
    footer{position:absolute;bottom:56px;color:var(--ink-2);font-size:29px}
    </style><img class="city" alt="" src="data:image/webp;base64,${captures.taipei}">
    <header><img width="61" height="45" alt="" src="/favicon.svg">${profile.name[l]}</header>
    <p>${title(l === 'en' ? 'zh' : 'en')}</p><h1>${t('Taipei<br><em>Loop</em>', '臺北<br>小環線')}</h1>
    <footer>${t('Five projects. One tram ride.', '搭電車看我的五件作品。')}</footer></html>`)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((im) => im.decode()))
    })
    await page.screenshot({ path: 'public' + path, quality: 92 })
    copyFileSync('public' + path, 'dist' + path)
  }
} finally {
  await chrome.close()
  server.close()
}
