import * as projectTests from './studies-browser'
import { lines, pathFor } from '../src/tram/lines'
import { schedule } from '../src/tram/route'
import { studios } from '../content/studios'
import { tryConnections } from './tram-browser'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { browser } from '../scripts/chromium'
import { preview } from '../scripts/preview.mjs'
import { tryReel } from './reel-browser'
import { tryLoop, tryStillLoop } from './tram-browser'
import { tryContinuity } from './continuity-browser'
import { tryPiano, tryTouchPiano } from './piano-browser'
import { tryGallery, tryPosters } from './gallery-browser'
import { tryGo } from './go-browser'
import { tryAlbum } from './photos-browser'
import { tryStudies } from './sketchbook-browser'
import { tryRecognizer } from './recognition-browser'
import { tryPractice } from './booth-browser'
import { tryDrawing, tryMicrophone, tryStalledOutput } from './voice-browser'
import { tryListening, tryListeningLink } from './ear-browser'
import { tryBench, tryMotion } from './reach-browser'
import { tryTown } from './town-browser'
import { tryCaseCover } from './case-browser'
import { tryCatalog, tryChapters, tryPreviews, tryRecovery } from './catalog-browser'
import { tryCode } from './code-browser'
import { tryResultLinks } from './example-browser'
import { tryPlan } from './plan-browser'
import { tryEditor, tryShift } from './line-browser'
import { work } from '../content/projects'
import { contactPrint, pdf, url as route, root } from '../src/html'
import { profile, type Lang } from '../content/profile'

const { server, url } = await preview()
const chrome = await browser()
const errors: string[] = []
const measure = process.env.MEASURE_JS ? readFileSync(process.env.MEASURE_JS, 'utf8') : ''
const paths = (l: Lang) => [root(l), ...[...work, ...studios].map((p) => route(l, p.slug))]
function watch(p: Page) {
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  p.on('request', (r) => {
    if (!r.url().startsWith(url) && r.url().startsWith('http'))
      errors.push('Unexpected external request ' + r.url())
  })
}
async function audit(p: Page, where: string) {
  if (measure) {
    const m = JSON.parse((await p.evaluate(measure)) as string)
    if (m.flags.length) errors.push(where + ' ' + JSON.stringify(m.flags))
  }
  await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const bad = await p.evaluate(async () => {
    const data = await (window as any).axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return data.violations.map((v: any) => [v.id, v.nodes.map((n: any) => n.target).slice(0, 3)])
  })
  if (bad.length) errors.push(where + ' ' + JSON.stringify(bad))
}
async function layout(p: Page, l: Lang) {
  const widths = [320, 360, 390, 430, 640, 760, 761, 768, 820, 1024, 1061, 1080, 1280, 1440, 1920]
  const code = root(l) + 'code/'
  const pages = [...paths(l), code]
  for (const path of pages) {
    await p.goto(url + path)
    await p.evaluate(() => document.fonts.ready)
    for (const width of widths) {
      await p.setViewportSize({ width, height: width <= 760 ? 844 : 970 })
      // Let the browser apply the studio's media query and the factory floor's
      // ResizeObserver. A synchronous driver read can catch the old column count.
      if (path === root(l) || path === route(l, 'digital-twin-factory'))
        await p.evaluate(
          () =>
            new Promise<void>((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            ),
        )
      // A studio pin has a 44px focus target and a larger, irregular hit area.
      // Check the visible marker, its label and the painted target separately.
      const spills = await p.evaluate(() =>
        [
          ...document.querySelectorAll(
            'header,main,footer,section,h1,h2,h3,p,button:not(.pin),.pin em,.pin span,.sunset,.lab,.goban,.desk,.project,table,.hero-links,.selector,summary,.byline,.lead',
          ),
        ]
          .filter(
            (e) =>
              e.getBoundingClientRect().right > window.innerWidth + 1 ||
              e.getBoundingClientRect().left < -1 ||
              e.scrollWidth > e.clientWidth + 2,
          )
          .map((e) => e.tagName + '.' + e.className + ' ' + (e.scrollWidth - e.clientWidth)),
      )
      if (spills.length) errors.push(path + ' @' + width + ' overflow ' + spills.join(','))
      const tiny = await p.locator('.reading-line :is(a,button)').evaluateAll((items) =>
        items
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.width && (Math.min(r.width, r.height) < 43.95 || r.right > innerWidth || r.left < 0)
          })
          .map((el) => el.className || el.textContent),
      )
      if (tiny.length) errors.push(path + ' @' + width + ' chapter controls ' + tiny.join(','))
      const collapsed = await p
        .locator('#demo h2,.decoder h2,[data-duration]')
        .evaluateAll((items) =>
          items.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 20).map((el) => el.textContent),
        )
      if (collapsed.length)
        errors.push(path + ' @' + width + ' collapsed headings or duration ' + collapsed.join(','))
      if (path === root(l)) {
        const smallestMove = await p
          .locator('.goban button')
          .evaluateAll((btns) => Math.min(...btns.flatMap((b) => [b.clientWidth, b.clientHeight])))
        if (smallestMove < 44) errors.push(path + ' @' + width + ' undersized Go move ' + smallestMove)
        const blocked = await p.locator('.pin, .scene-controls button').evaluateAll((controls) =>
          controls
            .filter((el) => {
              const r = el.getBoundingClientRect()
              const target = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
              return r.x < 0 || r.right > innerWidth || r.height < 44 || r.width < 44 || !el.contains(target)
            })
            .map((el) => el.getAttribute('aria-label') || el.textContent),
        )
        const painted = await p.locator('.panorama').evaluate((scene) => {
          const b = scene.getBoundingClientRect()
          const targets = [
            [604, 358, '.pin[data-studio=voice]'],
            [539, 519, '.pin[data-studio=factory]'],
            [789, 396, '.pin[data-studio=town]'],
            [1069, 309, '.pin[data-studio=robot]'],
            [894, 478, '.board-pin'],
            [862, 435, '.board-tram'],
            [839, 591, '.piano-pin'],
            [817, 215, '.sunset'],
          ] as const
          return targets.filter(([x, y, key]) => {
            const el = document.elementFromPoint(b.left + (x * b.width) / 1254, b.top + (y * b.height) / 627)
            return !el?.closest(key)
          })
        })
        if (painted.length) errors.push(path + ' @' + width + ' studio targets ' + painted.flat().join(' '))
        const visibleMedal = await p.locator('.photos .gold img').evaluate((img) => {
          img.scrollIntoView({ block: 'center', behavior: 'instant' })
          const r = img.getBoundingClientRect()
          const matrix = new DOMMatrix(getComputedStyle(img.closest('figure')!).transform)
          const w = img.clientWidth,
            h = img.clientHeight
          // Check the whole medal against the foreground print and its open control.
          for (let i = 0; i < 24; i++) {
            const a = (i * Math.PI) / 12
            const point = matrix.transformPoint(
              new DOMPoint(w * (0.3795 + 0.095 * Math.cos(a)), -0.0742 * h + 0.095 * w * Math.sin(a)),
            )
            if (
              !document
                .elementFromPoint(r.x + r.width / 2 + point.x, r.y + r.height / 2 + point.y)
                ?.closest('.gold')
            )
              return false
          }
          return true
        })
        if (!visibleMedal) errors.push(path + ' @' + width + ' medal covered')
        await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
        if (blocked.length) errors.push(path + ' @' + width + ' unreachable ' + blocked.join(','))
      }
      if (width === 390 || width === 1440) await audit(p, path + ':' + width)
    }
    if (path === root(l)) {
      for (const [width, height] of [
        [320, 568],
        [375, 667],
        [768, 1024],
        [1440, 800],
      ]) {
        await p.setViewportSize({ width, height })
        const featured = await p.locator('.honor').evaluate((a) => {
          const r = a.getBoundingClientRect()
          const mic = document.querySelector('.pin[data-studio=voice]')!.getBoundingClientRect()
          const separate = r.bottom < mic.top || r.top > mic.bottom || r.right < mic.left
          return (
            separate && r.bottom <= innerHeight && a.contains(document.elementFromPoint(r.x + 24, r.y + 24))
          )
        })
        assert.ok(featured, 'Geneva medal at ' + width + '×' + height)
      }
    }
    const dest = path.replace(/^\/(zh\/)?/, l === 'en' ? '/zh/' : '/')
    const study = studios.find((s) => route(l, s.slug) === path)
    let params = ''
    if (study) {
      await p.locator('fieldset.experiment:enabled').waitFor()
      params = await p.locator('.language').evaluate((el: HTMLAnchorElement) => el.search)
      const value = new URLSearchParams(params).get(study.parameter)
      assert.ok(
        study.values.some((k) => k === value),
        params,
      )
    }
    await p.locator('.language').click()
    if (study) {
      const next = new URL(p.url())
      assert.equal(next.pathname, dest)
      assert.equal(next.searchParams.get(study.parameter), new URLSearchParams(params).get(study.parameter))
      params = next.search
      await p.locator('fieldset.experiment:enabled').waitFor()
    }
    assert.equal(p.url(), url + dest + params)
    await p.locator('.language').click()
    assert.equal(p.url(), url + path + params)
    if (path !== root(l) && path !== code) {
      const list = [...work, ...studios].map((s) => route(l, s.slug))
      const [stop] = lines.flatMap((line) =>
        schedule(l, line)
          .filter((s) => route(l, s.slug) === path)
          .map((s) => pathFor(line) + '#' + s.id),
      )
      assert.equal(await p.locator('.way-back a').first().getAttribute('href'), root(l) + stop)
      assert.equal(await p.locator('.way-back a').last().getAttribute('href'), root(l) + '#index')
      if (!study) assert.equal(await p.locator('.back-projects').getAttribute('href'), root(l) + '#index')
      await p.locator('.next').click()
      assert.equal(p.url(), url + list[(list.indexOf(path) + 1) % list.length])
    }
  }
  console.log(l, pages.length, 'routes at', widths.length, 'widths and language matches checked.')
}
async function interactions(p: Page, l: Lang) {
  await p.setViewportSize({ width: l === 'en' ? 1440 : 390, height: 900 })
  const go = async (i: number) => {
    await p.goto(url + paths(l)[i])
  }
  await go(0)
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement?.className), 'skip')
  await p.keyboard.press('Enter')
  assert.ok(p.url().endsWith('#main'))
  if (l === 'zh') {
    await p.locator('.menu').click()
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('.menu').getAttribute('aria-expanded'), 'false')
    await p.locator('.menu').click()
  }
  await p.locator('.top .browse').press('Enter')
  await p.locator('.directory:visible').waitFor()
  assert.equal(await p.locator('.folio-demo').count(), work.length + studios.length)
  for (const [i, link] of (await p.locator('.folio-demo').all()).entries())
    assert.equal(await link.getAttribute('href'), paths(l)[i + 1] + '#demo')
  await p.keyboard.press('ArrowDown')
  assert.ok(
    await p
      .locator('.folio-name')
      .first()
      .evaluate((a) => a === document.activeElement),
  )
  if (l === 'en') await p.locator('.folio-art img[src$="voice-room.webp"]').waitFor()
  await audit(p, 'Project directory ' + l)
  for (const key of ['harbor', 'mountain']) {
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('.shelves :focus').getAttribute('data-section'), key)
    await p.keyboard.press('ArrowDown')
    assert.equal(await p.locator('.directory ol:visible').getAttribute('data-shelf'), key)
    assert.equal(await p.locator('.folio-name:focus').count(), 1)
    assert.equal(await p.locator('.folio-demo:visible').count(), 5)
    await audit(p, 'Project directory ' + key + ' ' + l)
  }
  await p.keyboard.press('Escape')
  await p.locator('.directory').waitFor({ state: 'hidden' })
  await p.locator(l === 'zh' ? '.menu:focus' : '.browse:focus').waitFor()
  // Pasting a chapter address while a menu is open shouldn't cover the chapter.
  await p.locator(l === 'zh' ? '.menu' : '.browse').click()
  await p.goto(url + root(l) + '#contact')
  await p.locator('.directory,.top.open').first().waitFor({ state: 'hidden' })
  await p.waitForFunction(
    () =>
      !document.querySelector('.top.open,.directory[open]') &&
      document.querySelector('.mailbox')!.getBoundingClientRect().top < innerHeight,
  )
  await p.goto(url + root(l))
  for (const to of ['#projects', '#recognition', '#about']) {
    if (l === 'zh') await p.locator('.menu').click()
    await p.locator('nav a[href$="' + to + '"]').click()
    assert.ok(p.url().endsWith(to))
  }
  await p.locator('.header-contact').click()
  assert.ok(p.url().endsWith('#contact'))
  await p.locator('time[data-taipei]:visible').waitFor()
  assert.match(await p.locator('time[data-taipei]').innerText(), /^\d{2}:\d{2}$/)
  // Stub clipboard access so this check cannot overwrite a developer's clipboard.
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(value: string) {
          if (document.body.dataset.denyCopy) throw new DOMException('Denied', 'NotAllowedError')
          document.body.dataset.copied = value
        },
      },
    })
  })
  for (const [i, address] of [profile.primary, profile.academic].entries()) {
    const box = p.locator('.mailbox').nth(i)
    assert.equal(await box.locator('a').getAttribute('href'), 'mailto:' + address)
    await box.locator('button').click()
    await box.locator('.copied').waitFor()
    assert.equal(await p.locator('body').getAttribute('data-copied'), address)
    assert.ok(await box.locator('[role=status]').innerText())
  }
  await p.evaluate(() => {
    document.body.dataset.denyCopy = '1'
  })
  await p.locator('.mailbox button').first().click()
  await p.waitForFunction((address) => window.getSelection()?.toString() === address, profile.primary)
  assert.equal(
    await p.locator('.copy-report').first().innerText(),
    l === 'en' ? 'Copy manually' : '請手動複製',
  )
  await p.locator('.card-launch').click()
  await p.waitForURL('**/#card')
  const card = p.locator('.name-card')
  await card.locator('img').evaluate((img: HTMLImageElement) => img.decode())
  for (const [i, file] of ['/documents/Kuan-Ting-Lu.vcf', contactPrint(l)].entries()) {
    const download = p.waitForEvent('download')
    await card.locator('a').nth(i).click()
    const saved = await download
    assert.equal('/documents/' + saved.suggestedFilename(), file)
    assert.ok(readFileSync(await saved.path()).equals(readFileSync('dist' + file)))
  }
  await p.keyboard.press('Escape')
  await p.waitForURL('**/#contact')
  await card.waitFor({ state: 'hidden' })
  await p.locator('.concert-link').click()
  await p.locator('dialog.piano:visible').waitFor()
  await p.keyboard.press('Escape')
  await p.waitForURL('**/#contact')
  await p.locator('a.back').click()
  assert.ok(p.url().endsWith('#top'))
  await tryReel(p, l, url, audit)
  const dl = p.waitForEvent('download')
  await p.locator('.hero-links a[download]').click()
  const file = await dl
  assert.equal('/documents/' + file.suggestedFilename(), pdf(l))
  const filename = await file.path()
  assert.ok(readFileSync(filename).equals(readFileSync('public' + pdf(l))))
  for (let i = 0; i < 4; i++) {
    await p.locator('[data-voice="' + i + '"]').click()
    await p.locator('.monitor:not([hidden])').waitFor()
    await p.waitForFunction(
      (han) => document.querySelector('[data-preview-han]')!.textContent === han,
      ['我', '要', '買', '票'][i],
    )
    assert.ok((await p.locator('[data-wave]').getAttribute('d'))!.length > 1500)
  }
  const all = p.locator('.play-all')
  await all.click()
  await p.locator('.play-all.playing').waitFor()
  await all.click()
  assert.equal(await p.locator('.tone-sampler .playing').count(), 0)
  await p.locator('[data-batch]').click()
  await p.locator('.bench-readout:visible').waitFor()
  assert.match(await p.locator('[data-preview-time]').innerText(), /29/)
  await p.locator('[data-rate="1"]').click()
  await p.waitForFunction(() => document.querySelector('[data-preview-time]')?.textContent?.includes('/ 13'))
  await p.waitForFunction(() =>
    document.querySelector('[data-preview-finished]')?.textContent?.startsWith('8 / 8'),
  )
  const handoff = await p.locator('.factory-plate .launch').getAttribute('href')
  assert.ok(handoff?.includes('?line=mill-8-1-3-5-8-model-'))
  assert.ok(handoff?.endsWith('#demo'))
  await p.locator('[data-find-part]').click()
  const scrub = p.locator('[data-when]')
  for (const rate of [3, 1]) {
    await p.locator('[data-rate="' + rate + '"]').click()
    assert.equal(await scrub.inputValue(), '8')
    const stage =
      l === 'en' ? (rate === 3 ? 'Belt stopped' : 'Milling') : rate === 3 ? '輸送帶停住' : '銑削中'
    assert.equal(await p.locator('.part-mark').innerText(), 'U5 · ' + stage)
  }
  await scrub.fill('9.5')
  assert.ok((await p.locator('.factory-plate .launch').getAttribute('href'))?.includes('-5-9.5-model-'))
  const checkLinks = async () => {
    for (const link of await p.locator('.plate-actions .launch:visible').all()) {
      await link.hover()
      const [text, background] = await link.evaluate((el) => {
        const css = getComputedStyle(el)
        return [css.color, css.backgroundColor]
      })
      assert.notEqual(text, background, await link.innerText())
    }
  }
  await checkLinks()
  await p.locator('[data-view="list"]').click()
  assert.ok(p.url().endsWith('#index'))
  assert.equal(await p.locator('.high-point:visible').count(), work.length + studios.length)
  await checkLinks()
  await audit(p, 'All projects ' + l)
  await p.locator('[data-view="results"]').click()
  await p.locator('.findings:visible').waitFor()
  await audit(p, 'Project results ' + l)
  await p.locator('[data-view="list"]').click()
  await p.locator('.finder:visible').waitFor()
  assert.deepEqual(
    await p.locator('.rows .project').evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href'))),
    paths(l).slice(1),
  )
  const thumbWidths = await p
    .locator('.plate-photo')
    .evaluateAll((elements) => elements.map((el) => el.clientWidth))
  assert.equal(new Set(thumbWidths).size, 1)
  assert.ok(thumbWidths[0] < 200)
  assert.equal(await p.locator('.collection.rows').count(), 1)
  await p.locator('[data-view="grid"]').click()
  assert.equal(await p.locator('.collection.rows').count(), 0)
  await tryStudies(p)
  for (const cls of ['.hardware .expand', '.expo .expand', '.gold .expand', '.honor']) {
    await p.locator(cls).click()
    const enlarged = p.locator('.lightbox img')
    await enlarged.waitFor()
    assert.ok(
      await enlarged.evaluate(async (img: HTMLImageElement) => {
        await img.decode()
        return img.naturalWidth > 0
      }),
    )
    if (cls.includes('gold') || cls === '.honor')
      assert.match((await enlarged.getAttribute('src'))!, /geneva-gold\.jpg$/)
    await tryAlbum(p)
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('dialog[open]').count(), 0)
    assert.ok(await p.locator(cls).evaluate((el) => el === document.activeElement))
  }
  await p.locator('.sunset').click()
  await p.locator('.night .night-art:visible').waitFor()
  assert.ok(await p.locator('.night-art').evaluate((el: HTMLImageElement) => el.naturalWidth > 0))
  await p.locator('.change-light').press('Enter')
  assert.equal(await p.locator('.studio.night').count(), 0)
  await p.locator('.pin[data-studio=voice]').hover()
  assert.equal(await p.locator('.tune').evaluate((el) => getComputedStyle(el).opacity), '1')
  assert.equal(
    await p
      .locator('.tune text')
      .allTextContents()
      .then((words) => words.join('')),
    '我要買票',
  )
  assert.equal(await p.locator('.carriage').evaluate((el) => el.getAnimations().length), 0)
  await p.locator('.piano-pin').click()
  await p.keyboard.press('a')
  await p.locator('[data-note="12"]').click()
  assert.equal(await p.locator('.piano [role=status]').innerText(), '')
  await p.locator('.piano .dismiss').click()
  await p.locator('.board-pin').click()
  assert.ok(p.url().endsWith('#go'))
  await p.waitForFunction(() => {
    const board = document.querySelector('.goban')!.getBoundingClientRect()
    return (
      board.top >= document.querySelector('.reading-line')!.getBoundingClientRect().bottom &&
      board.bottom <= innerHeight
    )
  })
  await p.locator('[data-move=A5]').click()
  assert.equal(await p.locator('.goban .wrong').count(), 1)
  await p.locator('[data-move=D3]').click()
  assert.equal(await p.locator('.stone.white').count(), 0)
  await p.locator('[data-go-reset]').click()
  assert.equal(await p.locator('.stone.white').count(), 2)
  await tryGo(p)
  await p.locator('.play-piano').click()
  await p.keyboard.press('Escape')
  for (const id of ['robot', 'factory', 'town', 'voice']) {
    await p.locator('[data-studio="' + id + '"]').click()
    await p.locator('.exhibit-play:enabled').waitFor()
    assert.equal(await p.locator('[data-story]:visible').getAttribute('data-story'), id)
    await p.locator('.workshop .dismiss').click()
  }
  await p.locator('[data-studio=overview]').click()
  await p.locator('[data-gallery] canvas:visible').waitFor()
  await audit(p, 'Interactive models ' + l)
  const current = await p.locator('[data-gallery]').boundingBox()
  assert.ok(current)
  for (const [id, x, y] of [
    ['voice', 0.251, 0.281],
    ['factory', 0.27, 0.707],
    ['town', 0.669, 0.731],
    ['robot', 0.742, 0.304],
  ] as const) {
    await p.locator('[data-gallery]').click({ position: { x: x * current.width, y: y * current.height } })
    await p.locator('.exhibit-play:enabled').waitFor()
    assert.equal(await p.locator('[data-piece][aria-pressed=true]').getAttribute('data-piece'), id)
    await p.locator('.exhibit-rotate').click()
    await p.locator('.exhibit-play').click()
    await p.locator('.exhibit-play:enabled').waitFor()
    assert.ok(await p.locator('.exhibit-link').getAttribute('href'))
    await p.locator('[data-piece="overview"]').click()
    await p.locator('[data-piece="overview"][aria-pressed=true]').waitFor()
  }
  await p.keyboard.press('Escape')
  for (let i = 0; i < work.length; i++) {
    await p.locator('.project').nth(i).click()
    assert.equal(p.url(), url + paths(l)[i + 1])
    await go(0)
  }
  await go(1)
  await tryCaseCover(p, 'tones')
  await p.locator('.jump').click()
  assert.ok(p.url().endsWith('#demo'))
  await p.locator('.report-image .expand').click()
  await tryAlbum(p)
  await p.locator('.lightbox [data-close]').click()
  await p.locator('.gold .expand').click()
  await p.locator('.lightbox [data-close]').click()
  for (let i = 0; i < 4; i++) {
    await p.locator('[data-tone]').nth(i).click()
    assert.equal(await p.locator('[data-han]').textContent(), ['媽', '麻', '馬', '罵'][i])
    await p.locator('[data-sound]').click()
  }
  await tryDrawing(p)
  await tryListening(p, l, audit)
  await go(2)
  await tryCaseCover(p, 'line')
  await tryEditor(p)
  await tryShift(p)
  await p.locator('[type=checkbox]').check()
  assert.equal(await p.locator('.chart b').last().textContent(), '7')
  await p.locator('[data-demo="line"] [type=range]').press('Home')
  assert.ok(Number(await p.locator('.chart b').last().textContent()) > 7)
  const video = p.locator('video')
  const movie = await video.evaluate(async (el: HTMLVideoElement) => {
    el.muted = true
    await el.play()
    await new Promise<void>((r) => {
      el.onseeked = () => r()
      el.currentTime = 10
    })
    el.pause()
    return [
      el.videoWidth,
      el.textTracks.length,
      el.textTracks[el.textTracks[0].mode === 'showing' ? 0 : 1].cues?.length,
    ]
  })
  assert.deepEqual(movie, [1440, 2, 6])
  await go(3)
  await p.locator('.run').click()
  await p.locator('.run:enabled').waitFor()
  await p.locator('[data-arm] canvas:visible').waitFor()
  await p.locator('.orbit').click()
  await p.locator('.reset').click()
  await p.locator('#move-x').press('End')
  assert.equal(await p.locator('.verdict .yes').count(), 0)
  await p.locator('.target').click()
  assert.equal(await p.locator('.verdict .yes').count(), 2)
  await tryBench(p)
  await tryMotion(p, l)
  await p.locator('.research-hero .read-on[href="#outputs"]').click()
  assert.ok(p.url().endsWith('#outputs'))
  if (l === 'en') {
    await p.locator('.on-page [href="#method"]').click()
    assert.ok(p.url().endsWith('#method'))
    await p.locator('.on-page [href="#outputs"]').click()
    assert.ok(p.url().endsWith('#outputs'))
  }
  assert.equal(await p.locator('.publication [download]').count(), 2)
  for (const cite of await p.locator('.publication [download]').all()) {
    const pending = p.waitForEvent('download')
    await cite.click()
    const file = await pending
    assert.ok(file.suggestedFilename().endsWith('.bib'))
    assert.equal(
      readFileSync(await file.path(), 'utf8'),
      readFileSync('dist' + (await cite.getAttribute('href')), 'utf8'),
    )
  }
  await go(4)
  await tryCaseCover(p, 'plan')
  await p.locator('[type=range]').press('End')
  assert.equal(await p.locator('[data-machines] g').count(), 6)
  await p.locator('[type=range]').press('Home')
  assert.equal(await p.locator('[data-machines] g').count(), 12)
  await tryPlan(p)
  await go(5)
  await tryCaseCover(p, 'memory')
  for (const i of [1, 2, 0]) {
    const before = await p.locator('blockquote').textContent()
    await p.locator('[data-person]').nth(i).click()
    assert.notEqual(before, await p.locator('blockquote').textContent())
  }
  await tryTown(p, l)
  console.log(l, 'interactions, navigation, video captions and CV checked.')
}
try {
  // These two requests deliberately return 404. Keep the regular watch strict.
  const missing = await chrome.newPage({ viewport: { width: 390, height: 844 } })
  for (const l of ['en', 'zh'] as const) {
    await tryRecovery(missing, url, l)
    await audit(missing, 'Missing page ' + l)
  }
  await missing.close()
  const index = await chrome.newPage({
    viewport: { width: 430, height: 932 },
    deviceScaleFactor: 3,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  watch(index)
  await tryPreviews(index, url)
  await index.close()
  for (const l of ['en', 'zh'] as const) {
    const p = await chrome.newPage({ reducedMotion: 'reduce' })
    watch(p)
    await layout(p, l)
    await interactions(p, l)
    await tryRecognizer(p, url + paths(l)[1], audit)
    await tryCatalog(p, url, l)
    await tryChapters(p, url, l)
    await tryCode(p, url, l)
    await tryResultLinks(p, url, l)
    await tryLoop(p, url, l, audit)
    await tryContinuity(p, url, l)
    await tryConnections(p, url, l, audit)
    await p.setViewportSize(l === 'en' ? { width: 1440, height: 900 } : { width: 390, height: 844 })
    for (const s of studios) {
      await p.goto(url + route(l, s.slug) + '?' + s.parameter + '=' + s.values[1] + '#demo')
      await p.locator('fieldset.experiment:enabled').waitFor()
      await p.evaluate(() => document.fonts.ready)
      await projectTests[s.id](p, l)
      await audit(p, 'Interactive project ' + l + ' ' + s.id)
    }
    console.log(l, 'all 10 tool and experiment pages exercised.')
    await p.close()
  }
  const music = await chrome.newPage()
  watch(music)
  await tryPiano(music, url)
  // Also exercise native audio-only playback without a Web Audio context.
  await music.addInitScript('window.AudioContext = undefined')
  await music.goto(url + paths('en')[1] + '#demo')
  await tryDrawing(music)
  await tryListening(music, 'en', audit)
  await music.close()
  const suspended = await chrome.newPage({ reducedMotion: 'reduce' })
  watch(suspended)
  await tryStalledOutput(suspended, url)
  await suspended.close()
  await tryListeningLink(chrome, url + paths('en')[1])
  await tryMicrophone(chrome, url + paths('en')[1] + '#demo')
  await tryPractice(chrome, url + paths('en')[1])
  const basic = await chrome.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 780 } })
  await tryRecovery(basic, url, 'en')
  await basic.goto(url)
  assert.ok(await basic.locator('nav').isVisible())
  const navRect = (await basic.locator('nav').boundingBox())!
  assert.ok(navRect.y + navRect.height <= (await basic.locator('.studio').boundingBox())!.y)
  assert.equal(await basic.locator('.plate-photo img:visible').count(), work.length)
  assert.equal(await basic.locator('footer [hidden]:visible').count(), 0)
  assert.equal(await basic.locator('footer a[href^="mailto:"]:visible').count(), 2)
  assert.equal(await basic.locator('.project:visible').count(), work.length)
  await basic.locator('.plain-index summary').click()
  assert.equal(await basic.locator('.plain-index a:visible').count(), work.length + studios.length)
  assert.deepEqual(
    await basic
      .locator('.station-strip h3 a:visible')
      .evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href'))),
    studios.map((s) => route('en', s.slug)),
  )
  await basic.locator('label[for=show-routes]').click()
  assert.ok(await basic.locator('.route-map').isVisible())
  assert.equal(await basic.locator('.sketch-controls:visible').count(), 0)
  await basic.goto(url + paths('en')[1])
  assert.equal(await basic.locator('.phrase').innerText(), '我要買票')
  assert.ok(await basic.locator('[data-compare]').isDisabled())
  assert.equal(await basic.locator('.asr-candidates li').count(), 10)
  await basic.goto(url + '/code/')
  await basic.locator('label[for="case-line-2"]').click()
  assert.equal(await basic.locator('#line samp:visible').textContent(), '8 parts in 13 s')
  assert.equal(await basic.locator('[data-copy]:visible').count(), 0)
  await basic.locator('#line summary').click()
  assert.ok(await basic.locator('#line .setup-steps').isVisible())
  await basic.goto(url + '/tram/')
  assert.equal(await basic.locator('.line-stops a:visible').count(), work.length)
  assert.ok(await basic.locator('[data-still]').isVisible())
  await basic.close()
  // A dropped entry module leaves scripts enabled, so noscript alone cannot rescue the menu.
  const interrupted = await chrome.newPage({ viewport: { width: 360, height: 780 }, reducedMotion: 'reduce' })
  watch(interrupted)
  const modules = /\/(home|app|tram)\.js(?:\?|$)/
  await interrupted.route(modules, (r) => r.abort())
  await interrupted.goto(url + '/#index')
  assert.ok(await interrupted.locator('.top nav').isVisible())
  assert.ok(await interrupted.locator('.menu').isHidden())
  assert.equal(await interrupted.locator('.project:visible').count(), work.length + studios.length)
  await interrupted.locator('[data-view=results]').click()
  assert.ok(await interrupted.locator('#findings').isVisible())
  await interrupted.goto(url + '/code/#setup-layout')
  assert.ok(await interrupted.locator('#setup-layout .setup-steps').isVisible())
  await interrupted.goto(url + '/tram/')
  assert.equal(await interrupted.locator('.line-stops a:visible').count(), work.length)
  await interrupted.goto(url + paths('zh')[2] + '#demo')
  assert.ok(await interrupted.locator('.line-standby').isVisible())
  assert.ok(await interrupted.locator('.line-editor').isHidden())
  assert.match(await interrupted.locator('#demo .retry-page').innerText(), /重新整理/)
  await interrupted.locator('.shift-notes summary').click()
  assert.equal(await interrupted.locator('.shift-notes li:visible').count(), 6)
  assert.ok(await interrupted.locator('.shift-notes [href="/media/shift-zh.vtt"][download]').isVisible())
  await interrupted.unroute(modules)
  await interrupted.locator('.retry-page').click()
  await interrupted.locator('.line-editor:not([inert])').waitFor()
  assert.ok(await interrupted.locator('.retry-page').isHidden())
  assert.equal(interrupted.url(), url + paths('zh')[2] + '#demo')
  await interrupted.close()
  const still = await chrome.newPage({ reducedMotion: 'reduce', viewport: { width: 360, height: 790 } })
  watch(still)
  await tryStillLoop(still, url)
  await still.close()
  const phone = await chrome.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 360, height: 800 },
    reducedMotion: 'reduce',
  })
  watch(phone)
  const artRequests: string[] = []
  phone.on('request', (r) => artRequests.push(new URL(r.url()).pathname))
  const placement = '**/images/{research-486,research-900,placement}.webp'
  await phone.route(placement, (r) => r.abort())
  const painting = '**/images/{taipei-1440,taipei}.webp'
  let failPainting!: () => void
  const delayed = new Promise<void>((resolve) => (failPainting = resolve))
  await phone.route(painting, async (route) => {
    await delayed
    await route.abort()
  })
  // Even on a slow connection the drawing is already a working desk.
  try {
    await phone.goto(url, { waitUntil: 'domcontentloaded' })
    await phone.locator('.dawn .pin[data-studio=factory]').waitFor()
    assert.deepEqual(
      artRequests.filter((path) => path.startsWith('/images/taipei')),
      ['/images/taipei-1440.webp'],
    )
    assert.ok(!artRequests.includes('/images/pi-guardian.jpg'))
    assert.ok(!artRequests.includes('/fonts/newsreader-italic.woff2'))
  } finally {
    failPainting()
  }
  await phone.locator('html:not(.dawn)').waitFor()
  assert.ok(await phone.locator('.dawn-print').isVisible())
  assert.ok(await phone.locator('.day-art').isHidden())
  assert.ok(artRequests.includes('/images/medal-preview.jpg'))
  assert.ok(!artRequests.some((s) => /voice-room|chinese-pronunciation-master-\d/.test(s)))
  await phone.locator('.plate-art').first().scrollIntoViewIfNeeded()
  await phone.locator('.plate-art.in-view').first().waitFor()
  await phone
    .locator('.plate-art')
    .first()
    .locator('img')
    .first()
    .evaluate((img: HTMLImageElement) => img.decode())
  assert.ok(artRequests.includes('/images/chinese-pronunciation-master-486.webp'))
  assert.ok(!artRequests.includes('/images/geneva-gold.jpg'))
  assert.ok(!artRequests.some((s) => /lantern-town|ai-town-\d/.test(s)))
  assert.ok(!artRequests.some((path) => path.startsWith('/media/studio')))
  await phone.locator('.edition').last().scrollIntoViewIfNeeded()
  await phone
    .locator('.edition:last-child img:visible')
    .first()
    .evaluate((img: HTMLImageElement) => img.decode())
  assert.ok(artRequests.includes('/images/ai-town-486.webp'))
  const scene = phone.locator('.edition').first()
  await scene.scrollIntoViewIfNeeded()
  await scene.locator('.underprint:visible').waitFor()
  await phone.waitForFunction(() => {
    const img = document.querySelector<HTMLImageElement>('.edition img')!
    return img.complete && !img.naturalWidth && getComputedStyle(img).opacity === '0'
  })
  await phone.unroute(placement)
  await phone.unroute(painting)
  await phone.reload()
  await phone.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  assert.ok(!artRequests.includes('/images/menu.webp'))
  const strip = phone.waitForResponse(url + '/images/menu.webp')
  await phone.locator('.menu').press('Enter')
  assert.ok((await (await strip).body()).length < 100_000)
  for (const [width, height] of [
    [640, 360],
    [360, 800],
  ]) {
    await phone.setViewportSize({ width, height })
    assert.ok(
      await phone.locator('nav').evaluate((el) => {
        const art = [...el.querySelectorAll(':scope > a')].map((a) => getComputedStyle(a, '::after'))
        return (
          el.scrollHeight <= el.clientHeight + 1 &&
          el.scrollWidth <= el.clientWidth + 1 &&
          art.every((side) => side.backgroundImage.includes('menu.webp')) &&
          new Set(art.map((side) => side.backgroundPositionY)).size === 5
        )
      }),
    )
  }
  assert.equal(await phone.locator('nav>a:focus').count(), 1)
  assert.ok(
    await phone
      .locator('.nav-tools a')
      .evaluateAll((els) => els.every((e) => e.clientHeight >= 44 && e.scrollWidth <= e.clientWidth + 1)),
  )
  await phone.locator('.nav-models').tap()
  await phone.locator('[data-piece=factory]').tap()
  await phone.waitForURL(url + '/#studio-factory')
  await phone.goBack()
  await phone.locator('.workshop').waitFor({ state: 'hidden' })
  assert.equal(phone.url(), url + '/')
  await phone.goForward()
  await phone.locator('[data-piece=factory][aria-pressed=true]').waitFor()
  await phone.locator('.workshop .dismiss').tap()
  await phone.waitForURL(url + '/')
  await phone.locator('.menu').tap()
  await phone.locator('.nav-piano').tap()
  await phone.waitForURL(url + '/#piano')
  await phone.locator('.piano .dismiss').tap()
  await phone.waitForURL(url + '/')
  await tryTouchPiano(phone)
  await phone.locator('[data-move=D3]').tap()
  assert.equal(await phone.locator('.stone.white').count(), 0)
  await phone.locator('.honor').tap()
  await phone.locator('.album-frame').tap()
  assert.equal(await phone.locator('[data-zoom]').getAttribute('aria-pressed'), 'true')
  await phone.locator('[data-turn="1"]').tap()
  assert.equal(await phone.locator('[data-zoom]').getAttribute('aria-pressed'), 'false')
  await phone.locator('[data-close]').tap()
  // Touch the road itself, below the lens switch.
  await phone.locator('.street').tap({ position: { x: 10, y: 96 } })
  assert.notEqual(await phone.locator('[data-bus-width]').innerText(), '100%')
  await phone.locator('[data-straighten]').tap()
  await phone.waitForFunction(() => document.querySelector('[data-bus-width]')!.textContent === '100%')
  await phone.locator('[data-straighten]').tap()
  await phone.locator('.street canvas').waitFor({ state: 'hidden' })
  assert.notEqual(await phone.locator('[data-bus-width]').innerText(), '100%')
  await phone.locator('label[for=show-routes]').tap()
  await phone.locator('[data-step="1"]').tap()
  assert.match(await phone.locator('.choose-route strong').innerText(), /2 \/ 10/)
  await phone.locator('[data-studio="robot"]').tap()
  await phone.locator('.exhibit-play:enabled').tap()
  await phone.locator('.exhibit-link').tap()
  await phone.waitForURL(url + '/research/')
  assert.equal(phone.url(), url + '/research/')
  await phone.locator('.run').tap()
  await phone.locator('.run:enabled').waitFor()
  await phone.goto(url + '/zh/projects/digital-twin-factory/#demo')
  await tryEditor(phone)
  await phone.locator('.chapters button').last().tap()
  await phone.locator('.chapters button:last-child[aria-current]').waitFor()
  // Simulate a slow module. The static machine shouldn't offer dragging or
  // move on the page when the inspector comes to life.
  let release!: () => void
  const pending = new Promise<void>((ready) => {
    release = ready
  })
  const controllers = '**/controller-*.js'
  await phone.route(controllers, async (route) => {
    await pending
    await route.continue()
  })
  // Wait for the render-blocking stylesheets before inspecting the static SVG.
  await phone.goto(url + '/zh/projects/factory-layout/#demo', { waitUntil: 'domcontentloaded' })
  const sheet = phone.locator('.floor-sheet')
  await sheet.waitFor()
  await phone.evaluate(() => document.fonts.ready)
  assert.equal(await sheet.evaluate((el) => getComputedStyle(el).pointerEvents), 'none')
  const sheetTop = () => sheet.evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
  const before = await sheetTop()
  release()
  await phone.locator('[data-machine="1"]').tap()
  await phone.unroute(controllers)
  assert.ok(Math.abs(before - (await sheetTop())) < 1)
  assert.equal(await phone.locator('#station').inputValue(), '1')
  await phone.locator('[data-plan-view=solid]').tap()
  await phone.locator('.floor-view').waitFor()
  await phone.locator('[data-rotate-piece]').tap()
  assert.match(await phone.locator('[data-coordinates]').innerText(), /90°/)
  await phone.goto(url + '/projects/ai-town/#demo')
  await phone.locator('[data-walk="1"]').tap()
  assert.equal(await phone.locator('[data-person="1"]').getAttribute('aria-pressed'), 'true')
  await phone.close()
  const fallback = await chrome.newPage({ reducedMotion: 'reduce' })
  watch(fallback)
  await fallback.addInitScript('HTMLCanvasElement.prototype.getContext = () => null')
  await fallback.goto(url)
  await tryPosters(fallback)
  await fallback.goto(url + '/research/')
  await fallback.locator('.run').click()
  await fallback.locator('.machine img[src$="placed.webp"]').waitFor()
  await tryBench(fallback, false)
  await tryMotion(fallback, 'en', false)
  await fallback.goto(url + '/projects/digital-twin-factory/#demo')
  await tryEditor(fallback, false)
  await fallback.goto(url + '/projects/factory-layout/#demo')
  await tryPlan(fallback, false)
  await fallback.goto(url + '/projects/ai-town/#demo')
  await tryTown(fallback, 'en', false)
  await fallback.close()
  const live = await chrome.newPage({ viewport: { width: 1280, height: 920 } })
  watch(live)
  await live.goto(url)
  await live.locator('.pin[data-studio=factory]').hover()
  assert.ok(await live.locator('.paper-carton').evaluate((el) => el.getAnimations().length))
  await live.locator('.sunset').click()
  await live.locator('.night .night-art:visible').waitFor()
  await live.locator('.night-art').evaluate(async (artwork) => {
    const transitions = artwork.getAnimations()
    await Promise.all(transitions.map((effect) => effect.finished))
  })
  await live.locator('.sunset').click()
  assert.equal(await live.locator('.studio.night').count(), 0)
  await tryGo(live, true)
  await tryGallery(live)
  await live.goto(url + '/research/')
  await live.locator('.run').click()
  await live.locator('.run:enabled').waitFor()
  assert.match(await live.locator('[data-phase]').innerText(), /second/)
  await live.locator('.run').click()
  await live.locator('.reset').click()
  assert.match(await live.locator('[data-phase]').innerText(), /start/)
  await live.locator('.run').click()
  await live.waitForFunction(() => document.querySelector<HTMLInputElement>('#pose')!.valueAsNumber > 0)
  await live.locator('#pose').fill('39')
  await live.waitForTimeout(250)
  assert.equal(await live.locator('#pose').inputValue(), '39')
  assert.equal(await live.locator('[data-stage]').textContent(), 'Carry')
  await live.locator('[data-trial="0"]').click()
  await live.waitForFunction(() =>
    document.querySelector('[data-trial-note]')?.textContent?.includes('28 mm'),
  )
  await live.locator('[data-trial="1"]').click()
  await live.locator('[data-recenter]').click()
  assert.equal(await live.locator('#move-x').inputValue(), '18')
  assert.equal(await live.locator('.verdict[aria-busy=true]').count(), 0)
  assert.deepEqual([...new Set(errors)], [])
  console.log('Animated and reduced motion, static fallback and axe accessibility tests passed.')
} finally {
  await chrome.close()
  server.close()
}
