import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import type { Lang } from '../content/profile'
import { root } from '../src/html'
import { itinerary, outcome, stops } from '../src/tram/route'
import { races } from '../src/tram/lab'

type Audit = (page: Page, where: string) => Promise<void>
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
  assert.equal(p.url(), url + '#ride')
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
  await Promise.all([p.waitForResponse('**/media/loop.mp3'), p.locator('[data-pause]').click()])
  await seek.fill('42')
  assert.ok(await p.locator('[data-next-stop]').isDisabled())
  await p.locator('[data-visit]').click()
  assert.equal(p.url(), url + '#town')
  assert.equal(await p.locator('[data-stamps]').textContent(), '0/5')
  await p.keyboard.press('Escape')
  await p.keyboard.press('ArrowRight')
  assert.equal(p.url(), url + '#speech')
  for (const [i, station] of route.entries()) {
    if (i) await p.locator('[data-stop="' + i + '"]').click()
    const panel = p.locator('.station:visible')
    assert.equal(await panel.locator('h1').innerText(), station.question)
    const j = station.options.length - 1
    await panel.locator('[data-choice]').nth(j).click()
    assert.equal(await panel.locator('.outcome strong').textContent(), outcome(l, i, j).mark)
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
  await audit(p, 'Stamped ticket ' + l)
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
  }
  await p.locator('[data-stop="-1"]').click()
  await p.locator('[data-play]').click()
  await p.locator('[data-pause]').click()
  await p.locator('.lap input').fill('21')
  await p
    .locator('[data-still][src$="/view-robot.webp"]')
    .evaluate((img) => (img as HTMLImageElement).decode())
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('[data-play]').isVisible())
}
