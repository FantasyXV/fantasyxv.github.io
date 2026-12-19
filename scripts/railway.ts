import { build } from 'esbuild'
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs'
import { browser } from './chromium.ts'
import { preview } from './preview.mjs'
import type { districtFor } from '../src/tram/district'
import type { railway } from '../src/tram/world.ts'
import type * as lenses from '../src/tram/camera.ts'
import { title, schedule } from '../src/tram/route.ts'
import { lines, routes, stillsFor } from '../src/tram/lines.ts'
import { socialImage, switchLang } from '../src/html.ts'
import { profile } from '../content/profile.ts'

// Render the same geometry, cameras and final choices for the no-WebGL path.
// These are drawings of the example simulations, never captures of customer data.
const { url, server } = await preview()
const chrome = await browser()

try {
  const page = await chrome.newPage()
  page.on('pageerror', (error) => {
    throw error
  })
  const bundle = await build({
    stdin: {
      contents:
        "export {districtFor} from './src/tram/district';export {railway} from './src/tram/world.ts';export * from './src/tram/camera.ts'",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    globalName: 'Miniature',
  })
  await page.goto(url + '/robots.txt')
  await page.setContent('<link rel="stylesheet" href="/site.css">')
  await page.addScriptTag({ content: 'window.__name=(x)=>x;' + bundle.outputFiles[0].text })
  for (const line of lines) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(line)) continue
    const root = 'public' + stillsFor(line)
    mkdirSync(root, { recursive: true })
    const stations = schedule('en', line)
    const captures = await page.evaluate(
      async ({ stops, examples, count, line }) => {
        const art = (window as any).Miniature as typeof lenses & {
          railway: typeof railway
          districtFor: typeof districtFor
        }
        await Promise.all([
          document.fonts.load('bold 36px Manrope'),
          document.fonts.load('bold 36px "TC Pinyin"', 'ǎ聲音電臺機器視覺'),
        ])
        const canvas = document.createElement('canvas')
        const view = art.railway(canvas, await art.districtFor(line), true)
        const captures: Record<string, string> = {}
        function take(name: string, lens: lenses.Frame, w: number, h: number, quality = 0.865) {
          view.resize(w, h)
          view.frame(art.fit(lens, w / h))
          captures[name] = canvas.toDataURL('image/webp', quality).split(',')[1]
        }
        const map = art.frameAt(-1, line)
        take(line, map, 1480, 1200, 0.912)
        take('guide', map, 416, 338, 0.89)
        view.lighting(1)
        take('midnight', map, 1280, 1038)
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
        if (line === 'taipei') take('street', nearBakery, 890, 1274, 0.906)
        const keys = stops
        for (const [k, name] of keys.entries()) take(name, art.frameAt(k, line), 982, 895)
        for (const [k, name] of keys.entries()) {
          for (let j = 0; j < count[k]; j++) {
            view.acts[k](j, 1)
            take(name + '-' + j, art.frameAt(k, line), 874, 797, 0.836)
          }
        }
        view.restore(new Map())
        view.resize(1296, 944)
        for (const [k, name] of keys.entries()) {
          // Read the receipt after all five shares have been matched.
          view.ride(k, 0, false, examples, name === 'ledger' || name === 'speech' ? 1 : undefined)
          captures['view-' + name] = canvas.toDataURL('image/webp', 0.857).split(',')[1]
        }
        view.lighting(1)
        for (const [k, name] of keys.entries()) {
          view.ride(k, 0, true, examples, name === 'ledger' || name === 'speech' ? 1 : undefined)
          captures['night-' + name] = canvas.toDataURL('image/webp', 0.84).split(',')[1]
        }
        view.dispose()
        return captures
      },
      {
        stops: stations.map((s) => s.id),
        examples: routes[line].examples,
        count: stations.map((s) => s.choices.length),
        line,
      },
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
      const path = socialImage(l, line === 'taipei' ? 'tram' : line)
      const heading = title('en', line).replace(' ', '<br><em>') + '</em>'
      const location = title('zh', line)
      await page.setContent(`<!doctype html><html lang="${t('en', 'zh-Hant')}"><link rel="stylesheet" href="/site.css"><style>
    body{position:relative;isolation:isolate;overflow:hidden;height:630px;padding:54px 64px;background:radial-gradient(ellipse at 70% 53%,#ae604c,#26314b 44%,#081627 73%)}
    body:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--dusk),var(--scrim) 19%,transparent 72%),url('/images/rail/evening.svg') center/cover;z-index:-2}
    .city{position:absolute;z-index:-1;right:-9px;width:752px;bottom:9px}
    header{display:flex;align-items:center;gap:18px;font-size:26px;font-weight:620}
    p{font:550 35px/1 var(--book);color:var(--lamp);margin-block:64px 28px}
    h1{font-size:${line === 'mountain' ? 108 : 119}px;line-height:.96;font-weight:450;letter-spacing:-.024em}
    h1:lang(zh-Hant){font-size:103px;line-height:1.17;letter-spacing:0}
    em{color:${line === 'taipei' ? '#ffe2ac' : line === 'harbor' ? '#93f4df' : '#ddf3a7'};font-style:italic}
    footer{position:absolute;bottom:56px;color:var(--ink-2);font-size:29px}
    </style><img class="city" alt="" src="data:image/webp;base64,${captures[line]}">
    <header><img width="61" height="45" alt="" src="/favicon.svg">${profile.name[l]}</header>
    <p>${title(l === 'en' ? 'zh' : 'en', line)}</p><h1>${t(heading, location.slice(0, 2) + '<br>' + location.slice(2))}</h1>
    <footer>${t('Five projects. One tram ride.', '搭電車看我的五件作品。')}</footer></html>`)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].map((im) => im.decode()))
      })
      await page.screenshot({ path: 'public' + path, quality: 92 })
      copyFileSync('public' + path, 'dist' + path)
    }
  }
} finally {
  await chrome.close()
  server.close()
}
