import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'
import { replayAddress } from './example-browser'
import { profile } from '../content/profile'

export async function tryEditor(p: Page, gl = true) {
  const press = (id: string) => p.locator('[data-line-' + id + ']').click()
  const set = (id: string, value: string) => p.locator('#' + id).selectOption(value)
  const check = async (value: number) =>
    assert.equal(parseFloat(await p.locator('[data-duration]').innerText()), value)
  await p.locator('.line-editor').scrollIntoViewIfNeeded()
  await p
    .locator(gl ? '.line-stage canvas:visible' : '.line-diagram button:visible')
    .first()
    .waitFor()
  await check(29)
  // A short phone scrolls the expanded editor to reach the camera buttons.
  // Measure inside that editor so this check catches actual layout shifts.
  const transportTop = () =>
    p
      .locator('.line-editor')
      .evaluate(
        (editor) =>
          editor.querySelector('.line-transport')!.getBoundingClientRect().top -
          editor.getBoundingClientRect().top,
      )
  const initialTop = await transportTop()
  if (gl) await press('mode')
  const flow = p.locator('.line-diagram')
  assert.equal(await flow.locator('.carrier[visibility=visible]').count(), 7)
  assert.equal(await flow.locator('.track').innerText(), 'U5')
  assert.equal(await flow.locator('.flow-stop').first().getAttribute('data-flow'), 'right')
  assert.ok(
    await flow
      .locator('button')
      .evaluateAll((els) => els.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  )
  assert.ok(Math.abs(initialTop - (await transportTop())) < 1)
  if (gl) {
    await press('mode')
    assert.equal(await p.locator('.part-tag').innerText(), 'U5')
    await press('orbit')
  }
  await press('pace')
  assert.ok(await p.locator('.batch-pace').isVisible())
  assert.ok(await p.locator('.line-stage').isHidden())
  const n = async (s: string) => parseFloat(await p.locator(s).innerText())
  assert.equal(await n('[data-pace-active]'), 8)
  assert.equal(await n('[data-pace-wait]'), 8)
  const watch = async (active: number, wait: number, id: string) => {
    assert.equal(parseFloat((await p.locator('[data-active-time]').textContent())!), active)
    assert.equal(parseFloat((await p.locator('[data-waiting-time]').textContent())!), wait)
    assert.equal(await p.locator('[data-watch-part]').textContent(), id)
    const arc = await p
      .locator('[data-elapsed-arc] .clock-idle')
      .evaluateAll((spans) => spans.reduce((a, s) => a + parseFloat(s.getAttribute('stroke-dasharray')!), 0))
    assert.ok(Math.abs(arc - wait / (active + wait)) < 0.00001)
  }
  await watch(8, 8, 'U5')
  assert.equal(await p.locator('.pace-lane .held').count(), 1)
  assert.ok(await p.locator('[data-original-count]').isHidden())
  await press('example')
  await check(13)
  await press('sheet')
  const sheet = p.locator('.run-sheet')
  assert.equal(await sheet.locator('.part-row').count(), 8)
  assert.equal(await sheet.locator('.time-ruler .idle').count(), 0)
  assert.equal(await sheet.locator('.time-ruler .original-exit').count(), 8)
  assert.equal(parseFloat(await sheet.locator('strong').innerText()), 13)
  assert.ok((await sheet.locator('.sheet-credit a').getAttribute('href'))?.includes('mill-8-1-3-5-8-timing-'))
  await p.keyboard.press('Escape')
  await sheet.waitFor({ state: 'detached' })
  assert.equal(await n('[data-pace-active]'), 6)
  assert.equal(await n('[data-pace-wait]'), 0)
  await watch(6, 0, 'U5')
  assert.ok((await p.locator('[data-before-wait]').innerText()).includes('8'))
  assert.equal(await n('[data-pace-count]'), 3)
  assert.equal(await n('[data-original-count]'), 1)
  const scrub = p.locator('.pace-scrub')
  await scrub.press('End')
  assert.equal(await scrub.inputValue(), '29')
  assert.equal(await n('[data-original-count]'), 8)
  await set('pace-unit', '1')
  await watch(6, 0, 'U1')
  assert.equal(await p.locator('#unit').inputValue(), '1')
  assert.equal(await scrub.inputValue(), '0')
  await press('play')
  await p.waitForFunction(() => Number(document.querySelector<HTMLInputElement>('.pace-scrub')?.value) > 0)
  await press('end')
  await press('pace')
  assert.equal(await p.locator('input[data-time]').inputValue(), '13')
  await press('undo')
  await check(29)
  await press('example')
  await check(13)
  assert.equal((await p.locator('[data-output]').innerText()).replaceAll(' ', ''), '3/8')
  await press('undo')
  await check(29)
  await press('expand')
  assert.ok(await p.locator('dialog.line-zoom[open]').isVisible())
  await set('line-scenario', 'floor')
  await check(88.5)
  await press('sheet')
  assert.equal(await sheet.locator('.part-row').count(), 24)
  assert.equal(await sheet.locator('.elevation').count(), 12)
  await sheet.locator('[data-close]').click()
  await sheet.waitFor({ state: 'detached' })
  assert.ok(await p.locator('dialog.line-zoom[open]').isVisible())
  await press('example')
  await check(63.5)
  const floorTop = await transportTop()
  if (gl) await press('mode')
  assert.equal(await flow.locator('button').count(), 12)
  assert.ok(Math.abs(floorTop - (await transportTop())) < 1)
  assert.ok(
    await flow
      .locator('button')
      .evaluateAll((els) =>
        els.every((el) => el.getBoundingClientRect().height >= 44 && el.scrollWidth <= el.clientWidth + 1),
      ),
  )
  await p.locator('.line-diagram button').nth(4).click()
  await p.locator('.line-report summary').click()
  await set('unit', '12')
  await p.locator('.line-log tbody button').nth(4).click()
  await p.locator('.line-settings summary').click()
  await set('part-count', '14')
  assert.ok((await p.locator('[data-delta]').innerText()).includes('58.5'))
  await press('pace')
  assert.equal(await p.locator('.pace-scrub').getAttribute('max'), '58.5')
  assert.equal(await p.locator('#pace-unit').inputValue(), '12')
  // Simulate a permitted copy followed by clipboard refusal.
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(value: string) {
          if (document.body.dataset.copy) throw new DOMException('Denied', 'NotAllowedError')
          document.body.dataset.copy = value
        },
      },
    })
  })
  await press('link')
  const link = await p.locator('body').getAttribute('data-copy')
  assert.ok(link && link.endsWith('#demo'))
  const href = replayAddress(p, link)
  assert.ok(new URL(href).search.startsWith('?line=floor-14-'))
  await press('link')
  const backup = p.locator('.line-share input')
  await backup.waitFor()
  assert.equal(await backup.inputValue(), link)
  await press('dismiss')
  await press('sheet')
  assert.equal(await sheet.locator('.sheet-credit a').getAttribute('href'), link)
  const runAddress = new URL(link)
  assert.equal(
    await sheet.locator('[data-rerun=line] code').textContent(),
    `node tools/flow.mjs --from "${profile.site}${runAddress.pathname}${runAddress.search}#demo"`,
  )
  assert.equal(await sheet.locator('.part-row').count(), 14)
  await p.keyboard.press('Escape')
  await sheet.waitFor({ state: 'detached' })
  const snapshot = (page: Page) =>
    page.locator('.line-editor').evaluate((el) => ({
      times: [...el.querySelectorAll('input,select')]
        .filter((e) => !e.closest('.line-share'))
        .map((e) => (e as HTMLInputElement).value),
      trace: el.querySelector('[data-pace-path]')?.getAttribute('d'),
      result: el.querySelector('[data-duration]')?.textContent,
    }))
  const replay = await p.context().browser()!.newPage({ viewport: p.viewportSize(), reducedMotion: 'reduce' })
  await replay.goto(href)
  await replay.locator('.batch-pace:visible').waitFor()
  assert.deepEqual(await snapshot(replay), await snapshot(p))
  await replay.goto(href.replace('floor-14', 'floor-99'))
  await replay.locator('.line-share:visible').waitFor()
  assert.equal(parseFloat(await replay.locator('[data-duration]').innerText()), 29)
  await replay.close()
  await press('pace')
  await set('feed-gap', '1.5')
  await press('later')
  await press('earlier')
  await press('remove')
  await set('machine-add', 'label')
  assert.equal(await p.locator('#station-kind option').count(), 12)
  await press('start')
  await p.locator('[data-speed]').selectOption('4')
  await press('play')
  await p.waitForFunction(
    () => Number(document.querySelector<HTMLInputElement>('input[data-time]')?.value) > 0,
  )
  await press('play')
  await press('end')
  assert.equal((await p.locator('[data-output]').innerText()).replaceAll(' ', ''), '14/14')
  const downloaded = p.waitForEvent('download')
  await press('csv')
  const file = await downloaded
  assert.equal(file.suggestedFilename(), 'simulated-line-visits.csv')
  const csv = readFileSync(await file.path(), 'utf8')
  assert.ok(
    csv.startsWith('part,station,kind,slot,entry_s,work_end_s,departure_s') && csv.includes('U14,12,inspect'),
  )
  await p.keyboard.press('Escape')
  await press('reset')
  await check(88.5)
  await set('line-scenario', 'mill')
  await check(29)
  await press('sheet')
  const part = sheet.locator('[data-follow="5"]')
  assert.equal(await part.locator('.idle').count(), 1)
  assert.equal(await part.locator('b').last().innerText(), '20')
  assert.equal(await sheet.getByRole('button', { name: /U5.*8.*20/ }).count(), 1)
  await part.click()
  assert.equal(await p.locator('input[data-time]').inputValue(), '8')
  assert.equal(await p.locator('#station-kind').inputValue(), '0')
  await press('pace')
  await press('sheet')
  await sheet.locator('[data-follow="2"]').press('Enter')
  assert.equal(await p.locator('#pace-unit').inputValue(), '2')
  assert.equal(await p.locator('.pace-scrub').inputValue(), '5')
  assert.equal(await p.locator('#station-kind').inputValue(), '1')
  await press('pace')
  await press('reset')
  await set('line-scenario', 'floor')
  await press('example')
  await check(63.5)
  const compare = p.locator('[data-compare-part]')
  assert.equal(await compare.inputValue(), '5')
  await compare.selectOption('8')
  assert.equal(new URL(p.url()).searchParams.get('follow'), '8')
  assert.ok((await p.locator('[data-insight]').innerText()).includes('U8'))
  assert.equal(await p.locator('.trace-out', { hasText: 'U8' }).count(), 3)
  const fast = p.locator('[data-try-run="2"]')
  const target = await fast.getAttribute('href')
  await fast.press('Enter')
  assert.ok(target && p.url().endsWith(target))
  await check(13)
  assert.equal(await p.locator('#pace-unit').inputValue(), '8')
  assert.equal(await p.locator('.pace-scrub').inputValue(), '8')
  assert.ok(await p.locator('.pace-scrub:focus').isVisible())
  await press('undo')
  await check(63.5)
  assert.equal(await p.locator('#line-scenario').inputValue(), 'floor')
  assert.ok(await p.locator('.line-stage').isVisible())
  await press('pace')
  const before = await snapshot(p)
  await p.locator('[data-try-run="1"]').click()
  await check(29)
  assert.equal(await p.locator('#station-kind').inputValue(), '1')
  assert.equal(await p.locator('[data-cycle-value]').innerText(), '4')
  await press('undo')
  assert.deepEqual(await snapshot(p), before)
  assert.ok(await p.locator('.batch-pace').isVisible())
  await press('pace')
  await set('line-scenario', 'mill')
}

export async function tryShift(p: Page) {
  const video = p.locator('video')
  assert.ok(await video.evaluate((el: HTMLVideoElement) => el.paused))
  const half = p.locator('.half-time')
  await half.click()
  assert.equal(await video.evaluate((el: HTMLVideoElement) => el.playbackRate), 0.5)
  await p.locator('.read-on').click()
  await p.waitForFunction(() => !document.querySelector('video')?.paused)
  assert.ok(p.url().endsWith('#film'))
  const frame = await video.boundingBox()
  assert.ok(frame && frame.y >= -1 && frame.y + frame.height <= p.viewportSize()!.height + 1)
  await half.press('Enter')
  assert.equal(await video.evaluate((el: HTMLVideoElement) => el.playbackRate), 1)
  const buttons = p.locator('.chapters button')
  assert.equal(await buttons.count(), 6)
  for (const i of [4, 1, 3, 0, 5, 2]) {
    const button = buttons.nth(i)
    const start = Number(await button.getAttribute('data-time'))
    await button.click()
    await p.waitForFunction(
      ([i]) => {
        const video = document.querySelector('video')!
        return (
          !video.seeking &&
          !video.paused &&
          document.querySelectorAll('.chapters button')[i].matches('[aria-current=step]')
        )
      },
      [i],
    )
    const elapsed = await video.evaluate((el: HTMLVideoElement) => el.currentTime)
    assert.ok(elapsed >= start - 0.1 && elapsed < start + 2)
  }
  await video.evaluate((el: HTMLVideoElement) => {
    el.pause()
    el.currentTime = 23
  })
  await p.locator('.chapters button:nth-child(5)[aria-current]').waitFor()
  assert.equal(await p.locator('.chapters [aria-current]').count(), 1)
  assert.equal(await p.locator('.dispatch figure:first-child .arrived').count(), 14)
  assert.equal(await p.locator('.dispatch figure:last-child .arrived').count(), 4)
  for (const [row, chapter] of [1, 4].entries()) {
    const link = p.locator('.dispatch [data-replay-at]').nth(row)
    const cue = await link.getAttribute('data-replay-at')
    assert.equal(cue, await buttons.nth(chapter).getAttribute('data-time'))
    await link.click()
    await p.waitForFunction((i) => {
      const clip = document.querySelector('video')!
      return (
        !clip.paused &&
        !clip.seeking &&
        document.querySelectorAll('.chapters button')[i].hasAttribute('aria-current')
      )
    }, chapter)
    await video.evaluate((el: HTMLVideoElement) => el.pause())
  }
}
