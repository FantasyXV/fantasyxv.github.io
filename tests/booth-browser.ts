import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { Browser } from 'playwright-core'

declare global {
  interface Window {
    practiceTest: {
      mode: 'deny' | 'late' | 'speech' | 'silence'
      calls: number
      tracks: MediaStreamTrack[]
    }
  }
}

// Exercise the capture, resampling and matching path with a virtual source.
// The microphone is stubbed before the page has a chance to run any JS.
export async function tryPractice(browser: Browser, url: string) {
  const p = await browser.newPage({ viewport: { width: 390, height: 840 } })
  p.setDefaultTimeout(9500)
  const errors: string[] = [],
    requests: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => requests.push(r.method() + ' ' + r.url()))
  await p.addInitScript((wav: string) => {
    const v: Window['practiceTest'] = { mode: 'deny', calls: 0, tracks: [] }
    window.practiceTest = v
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      async value(options: MediaStreamConstraints) {
        v.calls++
        const mode = v.mode
        if (!options.audio || options.video) throw Error('Expected audio only')
        if (mode === 'deny') throw new DOMException('Refused', 'NotAllowedError')
        if (mode === 'late') await new Promise((r) => setTimeout(r, 520))
        const ctx = new AudioContext()
        const dest = ctx.createMediaStreamDestination()
        const clip = ctx.createBufferSource()
        clip.buffer =
          mode === 'speech'
            ? await ctx.decodeAudioData(Uint8Array.from(atob(wav), (s) => s.charCodeAt(0)).buffer)
            : ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate)
        clip.connect(dest)
        await ctx.resume()
        clip.start(ctx.currentTime + 0.25)
        const track = dest.stream.getAudioTracks()[0]
        v.tracks.push(track)
        const done = setInterval(() => {
          if (track.readyState === 'ended') {
            clearInterval(done)
            void ctx.close()
          }
        }, 100)
        return dest.stream
      },
    })
  }, readFileSync('public/media/pinyin/booth-1.wav').toString('base64'))
  await p.goto(url + '?phrase=reading#practice')
  const mic = p.locator('[data-record]:enabled'),
    recording = p.locator('#practice[data-recording]'),
    example = p.locator('[data-surprise]')
  const read = p.locator('[data-matched]'),
    own = p.locator('[data-own]')
  await mic.waitFor()
  assert.deepEqual(errors, [])
  assert.equal(await p.evaluate(() => Object.hasOwn(navigator.mediaDevices, 'getUserMedia')), true)
  assert.equal(await p.evaluate(() => window.practiceTest.calls), 0)
  requests.length = 0
  await mic.click()
  await p.locator('[data-label]').filter({ hasText: 'permission declined' }).waitFor()
  await p.evaluate(() => (window.practiceTest.mode = 'late'))
  await mic.click()
  await p.waitForFunction(() => window.practiceTest.calls === 2)
  await p.keyboard.press('Escape')
  await p.waitForFunction(() => window.practiceTest.tracks[0]?.readyState === 'ended')
  await p.locator('.speak-now').click()
  await p.evaluate(() => (window.practiceTest.mode = 'speech'))
  // Listen to the lunch phrase. Read the Mandarin phrase into the virtual mic.
  await p.locator('[data-line-audio="2"]').click()
  await p.locator('[data-levels][d]').waitFor()
  await p.locator('.booth-script .saying').waitFor()
  await mic.click()
  await recording.waitFor()
  assert.ok(await example.isDisabled())
  await p.waitForTimeout(3000)
  await mic.click()
  await own.waitFor()
  assert.equal(await read.innerText(), '我想學中文')
  assert.equal(await p.evaluate(() => window.practiceTest.tracks[1].readyState), 'ended')
  await own.click()
  await p.locator('[data-own].on-air').waitFor()
  await p.locator('[data-pair]').click()
  await p.locator('#practice').waitFor({ state: 'hidden' })
  await p.locator('[data-phrase="mandarin"][aria-pressed=true]').waitFor()
  assert.ok(p.url().endsWith('#demo'), p.url())
  await p.locator('.speak-now').click()
  assert.equal(await read.innerText(), '')
  assert.equal(await p.locator('[data-levels]').getAttribute('d'), null)
  assert.ok(await own.isHidden())
  for (const why of ['visibilitychange', 'pagehide', 'close']) {
    await mic.click()
    await recording.waitFor()
    if (why === 'visibilitychange')
      await p.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true, configurable: true })
        document.dispatchEvent(new Event('visibilitychange'))
        Reflect.deleteProperty(document, 'hidden')
      })
    else if (why === 'pagehide') await p.evaluate(() => window.dispatchEvent(new Event('pagehide')))
    else await p.locator('#practice .dismiss').click()
    await p.waitForFunction(() => window.practiceTest.tracks.every((t) => t.readyState === 'ended'))
    assert.ok(await own.isHidden())
  }
  await p.locator('.speak-now').click()
  await p.evaluate(() => (window.practiceTest.mode = 'silence'))
  await mic.click()
  await recording.waitFor()
  await p.locator('[data-label]').filter({ hasText: 'Too little sound' }).waitFor()
  assert.ok(await p.locator('[data-pair]').isHidden())
  await example.click()
  await p.locator('[data-pair]').waitFor()
  assert.equal(await p.evaluate(() => window.practiceTest.calls), 7)
  assert.ok(
    await p.evaluate(
      () =>
        window.practiceTest.tracks.length === 6 &&
        window.practiceTest.tracks.every((t) => t.readyState === 'ended'),
    ),
  )
  assert.ok(
    requests.every(
      (r) => r.startsWith('GET ' + new URL(url).origin + '/') && /\.(?:js|wav|woff2|webp|jpg|svg)$/.test(r),
    ),
    requests.join(', '),
  )
  assert.deepEqual(errors, [])
  await p.close()
  console.log(
    'Phrase practice passed virtual capture, refusal, cancellation, timeout, blind matching, playback, clearing and no audio transfer.',
  )
}
