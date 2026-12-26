import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { Browser, Page } from 'playwright-core'

export async function tryStalledOutput(p: Page, home: string) {
  await p.clock.install()
  await p.addInitScript(`{
    Object.defineProperty(AudioContext.prototype, 'state', { value: 'suspended' })
    AudioContext.prototype.resume = () => new Promise(() => {})
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      HTMLMediaElement.prototype.play = play
      return new Promise(() => {})
    }
  }`)
  const clips: string[] = []
  p.on('request', (r) => {
    if (r.url().endsWith('/pinyin/ticket.wav')) clips.push(r.url())
  })
  await p.goto(home + '/#studio-voice')
  const button = p.locator('.exhibit-play:enabled')
  const alert = p.locator('.desk-alert')
  // Stop during startup. A late fallback must not play over the next choice.
  await button.press('Enter')
  await button.press('Enter')
  await p.clock.fastForward(1500)
  assert.deepEqual(clips, [])
  await button.click()
  await p.clock.fastForward(1500)
  await p.clock.fastForward(8500)
  await alert.waitFor()
  assert.match(await alert.innerText(), /unavailable/)
  assert.match((await p.locator('.exhibit-link').getAttribute('href'))!, /#demo$/)
  assert.match(await button.innerText(), /Compare audio/)
  // The retry uses the real recording in a native player.
  await button.click()
  await p.clock.fastForward(1500)
  await p.locator('.model-syllables .current').first().waitFor()
  assert.ok(await alert.isHidden())
  await button.click()
}

export async function tryDrawing(p: Page) {
  await p.locator('[data-listen]').click()
  if (await p.evaluate(() => !!window.AudioContext))
    await p.locator('[data-live-wave][d]').waitFor({ state: 'attached' })
  else {
    assert.ok(await p.locator('[data-mic]').isHidden())
    await p.locator('[data-listen].sounding').waitFor()
  }
  await p.locator('[data-sketch-mode]').click()
  const field = p.locator('.pitch-input')
  await field.press('ArrowRight')
  await field.press('ArrowUp')
  assert.equal(await field.getAttribute('aria-valuetext'), '5% · 180 Hz')
  const box = (await field.boundingBox())!
  const { x, y, width, height } = box
  await p.mouse.move(x + width * 0.01, y + height * 0.2)
  await p.mouse.down()
  await p.mouse.move(x + width * 0.5, y + height * 0.75, { steps: 7 })
  await p.mouse.move(x + width * 0.99, y + height * 0.42, { steps: 8 })
  await p.mouse.up()
  await p.locator('[data-sketch-mode]').click()
  assert.equal(await field.isVisible(), false)
  const path = (await p.locator('[data-sketch]').getAttribute('d'))!
  const points = path
    .split(/[LM]/)
    .slice(1)
    .map((part) => Number(part.split(' ')[1]))
  assert.equal(points.length, 101)
  assert.ok(points[0] < points[50] && points[50] > points[100])
  if (await p.evaluate(() => !!window.AudioContext)) {
    await p.locator('[data-sound]').click()
    await p.locator('[data-sound].sounding').waitFor()
  } else {
    const offer = p.waitForEvent('download')
    await p.locator('[data-sound]').click()
    const file = await offer
    assert.equal(file.suggestedFilename(), 'My-pitch.wav')
    const data = readFileSync(await file.path())
    assert.equal(data.toString('ascii', 0, 4), 'RIFF')
    assert.equal(data.readUInt32LE(40), data.length - 44)
  }
  await p.locator('[data-clear]').click()
  assert.equal(await p.locator('[data-sketch]').getAttribute('d'), null)
  assert.ok(await p.locator('[data-clear]').isDisabled())
  const phrase = p.locator('.phrase [lang="zh-Hant"]')
  assert.equal(await phrase.textContent(), '我要買票')
  await p.locator('[data-keep="1"]').click()
  assert.equal(await phrase.textContent(), '我要買？')
  await p.locator('[data-keep="2"]').click()
  assert.equal(await phrase.textContent(), '我要買票')
}

// Browser-generated tones on a virtual MediaStream only. Never request a real device.
type MicMode = 'deny' | 'late' | 'sing' | 'silent'
declare global {
  interface Window {
    virtualInput: { mode: MicMode; calls: number; tracks: MediaStreamTrack[] }
  }
}
export async function tryMicrophone(browser: Browser, url: string) {
  const p = await browser.newPage({ viewport: { width: 390, height: 850 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(8500)
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    const mock = (window.virtualInput = { mode: 'deny', calls: 0, tracks: [] } as Window['virtualInput'])
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      async value(options: MediaStreamConstraints) {
        mock.calls++
        if (options.video || !options.audio) throw Error('Only test audio can be requested')
        if (mock.mode === 'deny') throw new DOMException('Test refusal', 'NotAllowedError')
        if (mock.mode === 'late') await new Promise((r) => setTimeout(r, 500))
        const ctx = new AudioContext()
        const destination = ctx.createMediaStreamDestination()
        const osc = ctx.createOscillator()
        const volume = ctx.createGain()
        volume.gain.value = mock.mode === 'silent' ? 0 : 0.2
        osc.frequency.setValueAtTime(190, ctx.currentTime)
        osc.frequency.linearRampToValueAtTime(128, ctx.currentTime + 1.2)
        osc.frequency.linearRampToValueAtTime(233, ctx.currentTime + 2.8)
        osc.connect(volume).connect(destination)
        osc.start()
        osc.stop(ctx.currentTime + 4)
        osc.onended = () => {
          void ctx.close()
        }
        mock.tracks.push(destination.stream.getAudioTracks()[0])
        return destination.stream
      },
    })
  })
  await p.goto(url)
  const mic = p.locator('[data-mic]')
  await mic.waitFor()
  assert.equal(await p.evaluate(() => window.virtualInput.calls), 0)
  assert.deepEqual(errors, [])
  assert.equal(await p.evaluate(() => Object.hasOwn(navigator.mediaDevices, 'getUserMedia')), true)
  const requests: string[] = []
  p.on('request', (r) => requests.push(r.method() + ' ' + r.url()))
  await mic.click()
  await p.locator('.listen-result').filter({ hasText: 'permission declined' }).waitFor()
  await p.evaluate(() => (window.virtualInput.mode = 'late'))
  await mic.click()
  await p.waitForFunction(() => window.virtualInput.calls === 2)
  await mic.click()
  await p.waitForFunction(() => window.virtualInput.tracks[0]?.readyState === 'ended')
  await p.evaluate(() => (window.virtualInput.mode = 'sing'))
  await mic.click()
  await p.locator('.mic-timer').waitFor()
  await p.locator('.listen-result').filter({ hasText: 'Hz' }).waitFor()
  assert.equal(await p.evaluate(() => window.virtualInput.tracks[1].readyState), 'ended')
  assert.ok((await p.locator('[data-sketch]').getAttribute('d'))!.length > 150)
  await mic.click()
  await p.locator('.mic-timer').waitFor()
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
  })
  assert.equal(await p.evaluate(() => window.virtualInput.tracks[2].readyState), 'ended')
  assert.equal(await mic.getAttribute('aria-pressed'), 'false')
  await mic.click()
  await p.locator('.mic-timer').waitFor()
  await p.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  assert.equal(await p.evaluate(() => window.virtualInput.tracks[3].readyState), 'ended')
  await p.evaluate(() => (window.virtualInput.mode = 'silent'))
  await mic.click()
  await p.locator('.listen-result').filter({ hasText: 'clear pitch' }).waitFor()
  assert.equal(await p.locator('[data-sketch]').getAttribute('d'), null)
  assert.ok(await p.evaluate(() => window.virtualInput.tracks.every((t) => t.readyState === 'ended')))
  assert.ok(
    requests.every(
      (r) => r.startsWith('GET ') && r.includes(new URL(url).origin + '/') && /\.(?:woff2|webp|jpg)$/.test(r),
    ),
    requests.join(', '),
  )
  assert.deepEqual(errors, [])
  await p.close()
  console.log(
    'Virtual input passed refusal, late permission, pitch, early stop, silence and no audio transfer.',
  )
}
