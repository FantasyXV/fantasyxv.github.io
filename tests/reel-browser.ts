import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { length, scenes } from '../content/film'
import { root } from '../src/html'
import type { Lang } from '../content/profile'

export async function tryReel(
  page: Page,
  l: Lang,
  base: string,
  audit: (p: Page, name: string) => Promise<void>,
) {
  const from = page.url()
  const tour = base + root(l) + '#tour'
  const video = page.locator('.reel video')
  const links = page.locator('.filmstrip a')
  assert.equal(await video.count(), 0)
  await page.locator('.run-reel').press('Enter')
  await page.waitForURL(tour)
  await page.waitForFunction(() => document.querySelector<HTMLVideoElement>('.reel video')!.currentTime > 0)
  const info = await video.evaluate((v: HTMLVideoElement) => {
    v.pause()
    for (const track of v.textTracks) track.mode = 'hidden'
    return {
      size: [v.videoWidth, v.videoHeight],
      box: [v.clientWidth, v.clientHeight],
      duration: v.duration,
      language: v.textTracks[0].language,
      count: v.textTracks.length,
    }
  })
  // Windows WebKit reports the scaled output size. Other engines return the stream size.
  assert.ok(Math.abs(info.size[0] - (16 / 9) * info.size[1]) < 2 && info.size[1] > 0)
  if (info.size[0] !== 1280) assert.ok(info.size.every((n, i) => Math.abs(n - info.box[i]) <= 1))
  else assert.equal(info.size[1], 720)
  assert.equal(info.duration, length)
  assert.equal(info.language, l === 'en' ? 'en' : 'zh-Hant')
  assert.equal(info.count, 2)
  await page.waitForFunction(() =>
    [...document.querySelector<HTMLVideoElement>('.reel video')!.textTracks].every((t) => t.cues?.length),
  )
  const cues = await video.evaluate((v: HTMLVideoElement) =>
    [...v.textTracks].map((t) => [...t.cues!].map((c) => [c.startTime, c.endTime, (c as VTTCue).text])),
  )
  for (const row of cues) {
    assert.equal(row.length, scenes.length)
    for (const [i, [start, end, text]] of row.entries()) {
      assert.equal(start, scenes[i].at)
      assert.equal(end, scenes[i + 1]?.at ?? length)
      assert.ok(text)
    }
  }
  for (const [i, scene] of scenes.entries()) {
    assert.equal(await links.nth(i).getAttribute('href'), root(l) + scene.link)
    await video.evaluate(
      (v: HTMLVideoElement, at) =>
        new Promise<void>((done) => {
          v.onseeked = () => done()
          v.currentTime = at
        }),
      scene.still,
    )
    await links.nth(i).and(page.locator('[aria-current=step]')).waitFor()
  }
  assert.equal(
    await page
      .locator('.reel')
      .evaluate((d) => d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight),
    true,
  )
  await audit(page, 'Short film ' + l)
  await links.last().click()
  await page.locator('.piano[open]').waitFor()
  await page.goBack()
  await page.locator('.reel[open]').waitFor()
  assert.equal(await video.evaluate((v: HTMLVideoElement) => v.paused), true)
  await page.keyboard.press('Escape')
  await page.waitForURL(from)
}
