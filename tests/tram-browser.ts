import { lines, pathFor } from '../src/tram/lines'
import { schedule } from '../src/tram/route'
import { url as pagePath } from '../src/html'
import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import type { Lang } from '../content/profile'
import { root } from '../src/html'
import { itinerary, outcome, stops } from '../src/tram/route'
import { races } from '../src/tram/lab'
import { replayAddress } from './example-browser'

type Audit = (page: Page, where: string) => Promise<void>
async function checkTicketLink(p: Page, stamps: string) {
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(href: string) {
          document.body.dataset.ticketLink = href
        },
      },
    })
  })
  await p.locator('[data-share]').click()
  const href = await p.locator('body').getAttribute('data-ticket-link')
  assert.ok(href)
  const location = new URL(p.url())
  assert.equal(
    replayAddress(p, href),
    location.origin + location.pathname + '?ticket=' + stamps + location.hash,
  )
}
async function save(p: Page, selector: string, name: string) {
  const [file] = await Promise.all([p.waitForEvent('download'), p.locator(selector).click()])
  assert.equal(file.suggestedFilename(), name + '.png')
  const bytes = await file.createReadStream()
  const chunks = []
  for await (const chunk of bytes) chunks.push(chunk)
  const png = Buffer.concat(chunks)
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  assert.ok(png.readUInt32BE(16) >= 1500 && png.readUInt32BE(20) >= 750)
  await file.delete()
}

export async function tryLoop(p: Page, base: string, l: Lang, audit: Audit) {
  const route = itinerary(l)
  const url = base + root(l) + 'tram/'
  const audio: string[] = []
  p.on('request', (r) => {
    if (r.url().endsWith('/media/loop.mp3')) audio.push(r.url())
  })
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.goto(base + root(l) + '#crossing')
  await p.locator('.crossing .express:visible').waitFor()
  await p.locator('#crossing').scrollIntoViewIfNeeded()
  assert.ok(
    await p
      .locator('.night-train')
      .evaluate((el: HTMLImageElement) => el.decode().then(() => el.naturalWidth > 0)),
  )
  const train = (await p.locator('.night-train').boundingBox())!
  await p.mouse.click(train.x + train.width * 0.5, train.y + train.height * 0.55)
  await p.locator('.window-seat:visible').waitFor()
  assert.equal(p.url(), url + '#tour')
  assert.equal(await p.locator('.lap input').getAttribute('max'), '126')
  await p.keyboard.press('Escape')
  await p.locator('[data-play]:visible').waitFor()
  assert.equal(p.url(), url)
  await p.goto(url)
  await p.locator('.camera-tools:visible').waitFor()
  await audit(p, 'Tram map ' + l)
  await p.locator('[data-play]').click()
  await p.locator('[data-pause]').click()
  const seek = p.locator('.lap input')
  await seek.fill('12.6')
  assert.equal(await p.locator('.captions div:visible').count(), 1)
  assert.equal(audio.length, 0)
  await audit(p, 'Window seat ' + l)
  await p.keyboard.press('a')
  await p.locator('[data-align]').click()
  if (l === 'en') await save(p, '[data-photo]', 'Taipei-Loop')
  await p.locator('[data-music]').click()
  await seek.fill('3.2')
  assert.match(await p.locator('.radio-caption:visible').innerText(), /biao/)
  await seek.fill('5.2')
  assert.match(await p.locator('.radio-caption:visible').innerText(), /piào/)
  await Promise.all([p.waitForResponse('**/media/loop.mp3'), p.locator('[data-pause]').click()])
  await seek.fill('42')
  assert.ok(await p.locator('[data-next-stop]').isDisabled())
  await p.locator('[data-visit]').click()
  assert.equal(p.url(), url + '#town')
  assert.equal(await p.locator('[data-stamps]').textContent(), '0/5')
  await p.keyboard.press('Escape')
  await p.keyboard.press('ArrowRight')
  assert.equal(p.url(), url + '#speech')
  const dials = p.locator('#speech [data-dial]:visible')
  assert.deepEqual(await dials.allTextContents(), ['wǒ', 'yào', 'mǎi', 'piào'])
  await audit(p, 'Pinyin radio ' + l)
  // In the default 1440 × 900 view, 票 is on the right of the radio face.
  // A tooltip on hover and playback on click exercise the actual 3D surface.
  const face = p.locator('.model canvas')
  await face.waitFor()
  const box = (await face.boundingBox())!
  const point = { x: box.width * 0.67, y: box.height * 0.482 }
  await face.hover({ position: point })
  await p.locator('.model-tip:visible').waitFor()
  assert.ok((await p.locator('.model-tip').innerText()).includes('票'))
  await face.click({ position: point })
  await p.locator('[data-dial="3"].audible').waitFor()
  await p.locator('[data-dial="3"].audible').waitFor({ state: 'hidden' })
  await p.locator('#speech [data-choice="1"]').press('Enter')
  assert.deepEqual(await dials.allTextContents(), ['wǒ', 'xiǎng', 'xué', 'zhōng', 'wén'])
  await dials.last().press('Enter')
  await p.locator('[data-dial="4"].audible').waitFor()
  assert.ok(
    (await p.locator('#speech .project-link').getAttribute('href'))!.endsWith('?phrase=mandarin#demo'),
  )
  assert.equal(await p.locator('[data-stamps]').textContent(), '1/5')
  for (const [i, station] of route.entries()) {
    if (i) await p.locator('[data-stop="' + i + '"]').click()
    const panel = p.locator('.station:visible')
    assert.equal(await panel.locator('h1').innerText(), station.question)
    const j = station.options.length - 1
    await panel.locator('[data-choice]').nth(j).click()
    assert.equal(await panel.locator('.outcome strong').textContent(), outcome(l, i, j).mark)
    if (i === 0)
      assert.match((await panel.locator('.project-link').getAttribute('href'))!, /[?]phrase=reading#demo$/)
    if (i === 1)
      assert.ok(
        (await panel.locator('.project-link').getAttribute('href'))!.endsWith(
          '?line=' + races[j].setup + '#demo',
        ),
      )
  }
  assert.equal(await p.locator('[data-stamps]').textContent(), '5/5')
  await p.locator('[data-pass]').click()
  await p.locator('dialog canvas:visible').waitFor()
  assert.ok((await p.locator('dialog canvas:visible').getAttribute('aria-label'))!.includes('看書'))
  await audit(p, 'Stamped ticket ' + l)
  await checkTicketLink(p, '32111')
  await save(p, '[data-save]', 'Taipei-Loop-ticket')
  await p.keyboard.press('Escape')
  await p.locator('[data-light]').click()
  await p.locator('[data-wide]').click()
  await p.locator('[data-closer]').click()
  await p.keyboard.press('Escape')
  assert.equal(p.url(), url + '?night=1#town')
  assert.ok(await p.locator('.night .rail-mast').isVisible())
  await p.locator('.language').click()
  await p.waitForURL(base + root(l === 'en' ? 'zh' : 'en') + 'tram/?ticket=32111&night=1#town')
  await p.locator('[data-pass]').waitFor()
  assert.equal(await p.locator('[data-stamps]').innerText(), '5/5')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('[data-stop="-1"]').click()
  await p.locator('[data-play]').click()
  await p.locator('[data-pause]').click()
  await audit(p, 'Phone window seat ' + l)
  await p.locator('[data-alight]').click()
  assert.ok(await p.locator('[data-play]').evaluate((b) => document.activeElement === b))
}

export async function tryStillLoop(p: Page, base: string) {
  await p.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }))
  await p.goto(base + '/tram/?ticket=ERROR#plan')
  await p.locator('.render-note').waitFor()
  assert.equal(await p.locator('[data-stamps]').textContent(), '0/5')
  for (const [i, stop] of stops.entries()) {
    await p.locator('[data-stop="' + i + '"]').click()
    await p.locator('.station:visible [data-choice]').first().click()
    await p
      .locator('[data-still][src$="/' + stop + '-0.webp"]')
      .evaluate((img) => (img as HTMLImageElement).decode())
    if (i === 0) {
      await p.locator('[data-dial="3"]').press('Enter')
      await p.locator('[data-dial="3"].audible').waitFor()
      assert.equal(await p.locator('[data-dial].audible').innerText(), 'piào')
    }
  }
  await p.locator('[data-stop="-1"]').click()
  await p.locator('[data-play]').click()
  await p.locator('[data-pause]').click()
  await p.locator('[data-timetable]').click()
  await p.locator('[data-jump="2"]').click()
  assert.equal(await p.locator('.lap input').inputValue(), '21')
  await p
    .locator('[data-still][src$="/view-robot.webp"]')
    .evaluate((img) => (img as HTMLImageElement).decode())
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('[data-play]').isVisible())
}

// A transfer must reach the same station, even in a different language or
// without WebGL. Each ticket can be linked and restored independently.
export async function tryConnections(p: Page, base: string, l: Lang, audit: Audit) {
  const phone = l === 'zh'
  await p.setViewportSize(phone ? { width: 375, height: 812 } : { width: 1360, height: 880 })
  const linePath = (key: (typeof lines)[number]) => base + root(l) + pathFor(key)
  await p.goto(linePath('taipei') + '?night=1#tour')
  await p.locator('[data-pause]').click()
  const bar = p.locator('.lap input')
  const chapter = p.locator('[data-timetable]')
  await chapter.click()
  await p.locator('.timetable[open]').waitFor()
  assert.equal(await p.locator('[data-jump]').count(), 15)
  assert.equal(await p.locator('[data-jump][aria-current]').getAttribute('data-jump'), '0')
  await audit(p, l + ' timetable')
  await p.locator('[data-jump="6"]').click()
  assert.equal(await bar.inputValue(), '54.6')
  assert.equal(await p.locator('.captions [data-ride]:visible').getAttribute('data-station'), 'ledger')
  await chapter.press('Enter')
  assert.equal(await p.locator('[data-jump]:focus').getAttribute('data-jump'), '6')
  await p.keyboard.press('Escape')
  await p.locator('.timetable').waitFor({ state: 'hidden' })
  assert.ok(await chapter.evaluate((n) => n === document.activeElement))
  assert.equal(await bar.inputValue(), '54.6')
  for (const [k, key] of lines.entries()) {
    for (const [i, stop] of schedule(l, key).entries()) {
      await bar.fill(String(((k * 5 + i) * 8.4 + 4.2).toFixed(1)))
      const item = p.locator('.captions [data-ride]:visible')
      assert.equal(await item.getAttribute('data-ride'), key)
      assert.equal(await item.getAttribute('data-station'), stop.id)
      assert.ok((await item.locator('h2').textContent())!.includes(stop.title))
    }
    await audit(p, l + ' through service ' + key)
  }
  await bar.fill('126')
  assert.ok(await p.locator('[data-next-stop]').isDisabled())
  await p.locator('[data-visit]').click()
  await p.waitForURL(linePath('mountain') + '?night=1#delivery')
  await p.locator('.night .station:visible').waitFor()
  for (const line of lines.slice(1)) {
    const path = linePath(line)
    await p.goto(path)
    await p.locator('[data-board]').waitFor()
    await audit(p, l + ' map ' + line)
    await p.locator('[data-play]').click()
    await p.locator('[data-pause]').click()
    assert.equal(p.url(), path + '#ride')
    assert.equal(await bar.getAttribute('max'), '42')
    await bar.fill('42')
    await p.locator('[data-continue]').waitFor()
    await p.locator('[data-alight]').click()
    let code = ''
    for (const [i, stop] of schedule(l, line).entries()) {
      await p.locator('[data-stop="' + i + '"]').click()
      const panel = p.locator('.station:visible')
      assert.equal(await panel.getAttribute('id'), stop.id)
      if (stop.id === 'dpasa')
        assert.deepEqual(
          await panel
            .locator('[data-choice]')
            .evaluateAll((items) => items.map((b) => b.getAttribute('data-choice'))),
          ['2', '0', '1'],
        )
      for (const [j, choice] of stop.choices.entries()) {
        await panel.locator('[data-choice="' + j + '"]').click()
        assert.equal(await panel.locator('.outcome strong').textContent(), choice.mark)
        assert.equal(
          await panel.locator('.project-link').evaluate((a: HTMLAnchorElement) => a.href),
          base + pagePath(l, stop.slug) + choice.query + '#demo',
        )
      }
      code += stop.choices.length - 1
      assert.equal(await p.locator('[data-stamps]').innerText(), i + 1 + '/5')
      await audit(p, l + ' stop ' + stop.id)
    }
    assert.equal(
      await p.locator('.language').evaluate((a: HTMLAnchorElement) => a.href),
      base + root(l === 'zh' ? 'en' : 'zh') + pathFor(line) + '?ticket=' + code + new URL(p.url()).hash,
    )
    await p.locator('[data-pass]').click()
    await p.locator('dialog canvas:visible').waitFor()
    await audit(p, l + ' ticket ' + line)
    await checkTicketLink(p, code)
    if (line === 'mountain') {
      await p.locator('[data-souvenir]').waitFor()
      if (!phone) await save(p, '[data-souvenir]', 'Kuan-Ting-Lu-15-stops')
    }
    await p.keyboard.press('Escape')
    await p.goto(path)
    await p.locator('[data-stamps]').filter({ hasText: '5/5' }).waitFor()
  }
  console.log(l, 'All fifteen stops, both transfers and full ticket checked.')
}
