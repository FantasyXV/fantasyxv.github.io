import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { nocturne, midiFile } from '../src/piano/score'

async function midi(p: Page) {
  return p
    .locator('[data-midi]')
    .evaluate(async (a: HTMLAnchorElement) => [...new Uint8Array(await (await fetch(a.href)).arrayBuffer())])
}
export async function tryPiano(p: Page, url: string) {
  const samples = new Set<string>()
  p.on('request', (r) => {
    if (r.url().includes('/media/keys/')) samples.add(r.url())
  })
  await p.goto(url)
  assert.equal(samples.size, 0)
  const play = p.locator('[data-score]')
  const record = p.locator('[data-record]')
  const replay = p.locator('[data-listen]')
  const clear = p.locator('[data-new-take]')
  const keys = p.locator('.keys .sounding')
  await p.locator('.piano-pin').click()
  const webAudio = await p.evaluate(() => !!window.AudioContext)
  await p.locator(webAudio ? '.piano[data-sound=grand]' : '.piano[data-sound=media]').waitFor()
  assert.equal(samples.size, webAudio ? 10 : 0)
  assert.equal(await play.getAttribute('aria-pressed'), 'false')
  assert.deepEqual(await midi(p), [...midiFile(nocturne)])
  await p.keyboard.down('a')
  await p.keyboard.down('d')
  await p.keyboard.down('g')
  assert.equal(await keys.count(), 3)
  assert.equal(await p.locator('.xinyi .lit').count(), 3)
  for (const key of ['a', 'd', 'g']) await p.keyboard.up(key)
  assert.equal(await keys.count(), 0)
  await p.locator('[data-transpose="1"]').click()
  assert.equal(await p.locator('[data-range]').textContent(), 'C4 – C6')
  await record.click()
  assert.ok(await play.isDisabled())
  await p.keyboard.press('a')
  const start = (await p.locator('.natural').first().boundingBox())!
  const y = start.y + start.height * 0.85
  await p.mouse.move(start.x + start.width / 2, y)
  await p.mouse.down()
  await p.mouse.move(start.x + start.width * 3.5, y, { steps: 15 })
  await p.mouse.up()
  assert.equal(await keys.count(), 0)
  await record.click()
  const take = await midi(p)
  assert.ok(take.length > 70 && take.length < 150)
  assert.equal(take[34], 72)
  await replay.click()
  await p.locator('[data-listen][aria-pressed=true]').waitFor()
  await p.locator('[data-listen][aria-pressed=false]').waitFor()
  await clear.click()
  assert.ok(await record.isVisible())
  assert.deepEqual(await midi(p), [...midiFile(nocturne)])
  await clear.click()
  assert.deepEqual(await midi(p), take)
  for (const shape of [0, 1, 2, 3]) {
    const phrase = p.locator('[data-phrase="' + shape + '"]')
    await phrase.click()
    await p.locator('.keys .sounding').first().waitFor()
    assert.equal(await phrase.getAttribute('aria-pressed'), 'true')
  }
  await play.click()
  await p.locator('[data-phrase="0"].following').waitFor()
  await p.locator('[data-phrase="1"].following').waitFor()
  const sheet = p.locator('[data-sheet]')
  await sheet.click()
  await p.waitForURL(url + '/#score')
  await p.locator('[data-tune="1"].now-reading .struck').first().waitFor()
  assert.equal(await p.locator('[data-tune]:visible').count(), 4)
  await p.locator('[data-later]').click()
  assert.equal(await play.getAttribute('aria-pressed'), 'false')
  assert.equal(await p.locator('[data-folio]').textContent(), '5–8 / 8')
  const last = p.locator('[data-tune="7"]')
  await last.click()
  await last.locator('[data-pitch="72"].struck').first().waitFor()
  assert.equal(await last.getAttribute('aria-pressed'), 'true')
  await p.locator('[data-earlier]').click()
  assert.equal(await keys.count(), 0)
  assert.equal(await p.locator('[data-earlier]').isDisabled(), true)
  await sheet.click()
  await p.waitForURL(url + '/#piano')
  await p.keyboard.press('Escape')
  await p.locator('.play-piano').click()
  assert.equal(await keys.count(), 0)
  assert.equal(await play.getAttribute('aria-pressed'), 'false')
  assert.deepEqual(await midi(p), take)
  await p.keyboard.press('Escape')
  await p.waitForURL(url + '/')
  await p.locator('dialog.piano').waitFor({ state: 'hidden' })
  await p.locator('.incipit').click()
  await p.waitForURL(url + '/#score')
  await p.locator('.manuscript [data-tune]:visible').first().waitFor()
  await p.keyboard.press('Escape')
  await p.waitForURL(url + '/')
  await p.locator('dialog.piano').waitFor({ state: 'hidden' })

  if (webAudio) {
    await p.route('**/media/keys/*.mp3', (route) => route.abort())
    await p.goto(url + '/zh/#score')
    await p.locator('.piano[data-sound=synth]').waitFor()
    await p.locator('.manuscript button[data-tune="0"]').waitFor()
    assert.equal(await p.evaluate(() => scrollY), 0)
    assert.match((await p.locator('[data-tune="1"]').getAttribute('aria-label'))!, /小節/)
    assert.equal(
      await p.locator('.manuscript [download]').getAttribute('href'),
      '/documents/Taipei-in-Four-Tones.pdf',
    )
    await play.click()
    await p.locator('.keys .sounding').first().waitFor()
    await play.click()
    assert.equal(await keys.count(), 0)
    await p.keyboard.press('Escape')
    await p.waitForURL(url + '/zh/#about')
    await p.unroute('**/media/keys/*.mp3')
    await p.addInitScript('window.AudioContext = undefined')
  } else await p.reload()
  await p.goto(url + '/#piano')
  await p.locator('.piano[data-sound=media]').waitFor()
  // Native playback may fetch samples outside the browser's network process.
  await p.evaluate(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this)
      if (this.src.endsWith('/media/keys/C3.mp3')) document.body.dataset.started = String(this.duration)
    }
  })
  await play.click()
  await p.waitForFunction(() => Number(document.body.dataset.started) > 4)
  await p.locator('.keys .sounding').first().waitFor()
  await play.click()
  await p.evaluate(() => {
    HTMLMediaElement.prototype.play = async () => {
      throw new DOMException('Muted', 'NotAllowedError')
    }
  })
  await play.click()
  await p
    .locator('.piano [role=status]')
    .filter({ hasText: /could not play/ })
    .waitFor()
  assert.match((await p.locator('.piano [role=status]').textContent()) || '', /could not play/)
  assert.equal(await play.getAttribute('aria-pressed'), 'false')
  assert.deepEqual(await midi(p), [...midiFile(nocturne)])
}

export async function tryTouchPiano(p: Page) {
  await p.locator('.piano-pin').tap()
  await p.locator('.piano[data-sound=grand]').waitFor()
  assert.equal(await p.locator('[data-note]:visible').count(), 13)
  await p.locator('[data-transpose="-1"]').tap()
  assert.equal(await p.locator('[data-range]').textContent(), 'C3 – C4')
  const chord = await p.locator('.natural:visible').evaluateAll((buttons) =>
    [0, 2, 4].map((i) => {
      const r = buttons[i].getBoundingClientRect()
      return { id: i + 1, x: r.x + r.width * 0.5, y: r.y + r.height * 0.84 }
    }),
  )
  const session = await p.context().newCDPSession(p)
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: chord })
  assert.equal(await p.locator('.sounding').count(), 3)
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await session.detach()
  assert.equal(await p.locator('.sounding').count(), 0)
  const sheet = p.locator('[data-sheet]')
  await sheet.tap()
  await p.locator('[data-tune="0"]').waitFor()
  assert.equal(await p.locator('[data-tune]:visible').count(), 1)
  await p.locator('[data-score]').tap()
  await p.locator('[data-tune="1"].now-reading').waitFor()
  assert.equal(await p.locator('[data-folio]').textContent(), '2 / 8')
  await p.locator('[data-score]').tap()
  await sheet.tap()
  await p.locator('.piano .dismiss').tap()
}
