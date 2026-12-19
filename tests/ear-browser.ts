import assert from 'node:assert/strict'
import type { Browser, Page } from 'playwright-core'
import type { Lang } from '../content/profile'

export async function tryListening(p: Page, l: Lang, audit?: (p: Page, title: string) => Promise<void>) {
  const sketch = await p.locator('[data-sketch]').getAttribute('d')
  const from = p.url()
  await p.locator('.ear-link').click()
  const hear = p.locator('[data-hear-clip]')
  const next = p.locator('[data-next-clip]')
  const track = p.locator('[data-track][aria-current]')
  const clip = p.locator('[data-answer]:enabled').first()
  assert.ok(p.url().endsWith('#listen'))
  assert.ok(await hear.isVisible())
  assert.equal(await p.locator('[data-answer]:enabled').count(), 0)
  assert.equal(await p.locator('[data-track]:enabled').count(), 1)
  await p.keyboard.press('2')
  assert.equal(await next.isVisible(), false)
  await hear.click()
  let compared = false
  const played = new Set<string>()
  for (let i = 0; i < 4; i++) {
    if (i) await next.click()
    await clip.waitFor()
    assert.equal(await track.getAttribute('data-track'), String(i))
    assert.equal(await p.locator('.answer-key').count(), 0)
    // Repeating one answer over a shuffled set must yield exactly one point.
    await p.keyboard.press('2')
    const correct = p.locator('.answer-key')
    await correct.waitFor()
    played.add((await correct.getAttribute('data-answer'))!)
    const missed = p.locator('[data-answer].missed')
    if (!compared && (await missed.count())) {
      compared = true
      await hear.click()
      await p.locator('[data-answer].missed.comparing').waitFor()
      await p.locator('.answer-key.comparing').waitFor()
      await p.locator('[data-answer].comparing').waitFor({ state: 'hidden' })
      assert.equal(await next.isVisible(), true)
      await correct.click()
      await p.locator('.answer-key.comparing').waitFor()
    }
  }
  assert.equal(played.size, 4)
  assert.ok(compared)
  const score = l === 'en' ? '1 of 4 correct' : '答對 1／4 題'
  assert.equal(await p.locator('#ear-question').textContent(), score)
  await audit?.(p, 'Listening test ' + l)
  await p.locator('[data-track="1"]').click()
  await p.locator('[data-answer]').first().click()
  assert.equal(await p.locator('#ear-question').textContent(), score)
  await p.locator('[data-track="3"]').click()
  await next.click()
  await clip.waitFor()
  assert.equal(await track.getAttribute('data-track'), '0')
  assert.equal(await p.locator('[data-track]:enabled').count(), 1)
  await p.keyboard.press('Escape')
  await p.locator('#listen').waitFor({ state: 'hidden' })
  assert.equal(p.url(), from)
  assert.equal(await p.locator('[data-sketch]').getAttribute('d'), sketch)
}

export async function tryListeningLink(browser: Browser, url: string) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  p.setDefaultTimeout(6000)
  const failures: string[] = []
  p.on('pageerror', (e) => failures.push(e.message))
  // A predictable shuffle and an unavailable first fetch exercise scoring
  // and recovery without embedding answers in the document.
  await p.addInitScript(() => {
    Math.random = () => 0.999
  })
  let reads = 0
  p.on('request', (r) => {
    if (r.url().endsWith('ma.mp3')) reads++
  })
  // Native playback can bypass request interception on WebKit. Simulate
  // the browser refusing the first play in that branch only.
  const webAudio = await p.evaluate(() => !!window.AudioContext)
  if (webAudio) await p.route('**/media/ma.mp3', (r) => r.abort(), { times: 1 })
  else
    await p.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () {
        HTMLMediaElement.prototype.play = play
        return Promise.reject(new DOMException('Unavailable', 'NotSupportedError'))
      }
    })
  await p.goto(url + '#listen')
  const hear = p.locator('[data-hear-clip]')
  await hear.waitFor()
  assert.equal(reads, 0)
  await hear.tap()
  await p.locator('#ear-feedback').filter({ hasText: 'retry' }).waitFor()
  assert.equal(await p.locator('[data-answer]:enabled').count(), 0)
  await hear.tap()
  if (webAudio) await p.locator('[data-meter].lit').first().waitFor()
  else await p.locator('[data-answer]:enabled').first().waitFor()
  for (let i = 0; i < 4; i++) {
    if (i) await p.locator('[data-next-clip]').tap()
    await p.locator('[data-answer]').nth(i).tap()
  }
  assert.equal(await p.locator('#ear-question').textContent(), '4 of 4 correct')
  if (webAudio) assert.equal(reads, 2)
  await p.locator('#listen .dismiss').tap()
  await p.waitForURL(url + '#pitch')
  assert.ok(await p.locator('.ear-link').evaluate((e) => e === document.activeElement))
  assert.deepEqual(failures, [])
  await p.close()
}
