import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { phrases } from '../content/mandarin'
import { alignment } from '../content/ctc'
import { air } from '../content/recognition-runs'

export async function tryRecognizer(p: Page, url: string, audit?: (p: Page, part: string) => Promise<void>) {
  const find = (selector: string) => p.locator(selector)
  await p.goto(url + '?tone=4#demo')
  await p.waitForURL(url + '?tone=4#pitch')
  assert.equal(await find('[data-han]').innerText(), '罵')
  await p.goto(url + '?phrase=reading#demo')
  await find('[data-phrase=reading][aria-pressed=true]').waitFor()
  for (const [i, phrase] of phrases.entries()) {
    await find('[data-phrase]').nth(i).click()
    const count = phrase.han.length
    assert.equal(await find('[data-isolate]').count(), count)
    assert.equal((await find('.asr-glyph').allTextContents()).map((x) => x.trim()).join(''), phrase.han)
    await find('[data-difference]').click()
    await find('[data-difference].sounding').waitFor()
    await p.keyboard.press('Escape')
    assert.equal(await find('[data-difference].sounding').count(), 0)
    const frames = find('[data-frame]')
    await frames.press('Home')
    assert.equal(await find('.ctc-stream [data-emit]:not(.upcoming)').count(), 1)
    await frames.press('End')
    assert.equal(await find('.ctc-stream .upcoming').count(), 0)
    assert.equal(await frames.inputValue(), String(alignment[phrase.key].frames - 1))
    await find('[data-ctc]').click()
    await find('[data-ctc].sounding').waitFor()
    await find('[data-ctc].sounding').waitFor({ state: 'hidden' })
    assert.equal(await find('[data-align-status]').textContent(), '')
    assert.equal(await frames.inputValue(), String(alignment[phrase.key].frames - 1))
    await find('[data-keep="1"]').click()
    assert.equal(await find('.phrase').innerText(), phrase.han.replace(phrase.seal, '？'))
    await find('[data-keep="2"]').click()
    assert.equal(await find('.phrase').innerText(), phrase.han)
    await find('[data-keep="3"]').click()
    assert.equal(await find('.asr-rank tbody tr').count(), [7, 3, 2, 6][i])
    assert.equal(await find('.asr-rank tbody tr.matched').count(), 1)
    if (!i) {
      const letters = find('[data-use-letters]')
      const syllables = find('[data-use-syllables]')
      const choice = find('.rank-decision b')
      assert.equal(await choice.innerText(), 'diao')
      if (audit) await audit(p, 'Decoder ' + url)
      await letters.selectOption('2')
      await syllables.selectOption('1')
      assert.equal(await choice.innerText(), 'piao')
      await syllables.selectOption('2')
      assert.equal(await choice.innerText(), 'gao')
      assert.ok(p.url().endsWith('?phrase=ticket&letters=2&syllables=2#decoder'))
      assert.equal(
        await find('[data-rerun=pinyin] code').textContent(),
        'python -m pinyin_lab rank ticket --letters 2 --syllables 2',
      )
      await letters.selectOption('0')
      assert.ok(await syllables.locator('option[value="0"]').isDisabled())
      await letters.selectOption('5')
      await syllables.selectOption('5')
      const example = find('#decoder [data-example]')
      await example.selectOption('mandarin')
      assert.equal(await choice.innerText(), 'zhong')
      assert.equal(await find('[data-phrase=mandarin]').getAttribute('aria-pressed'), 'true')
      assert.equal(await find('.asr-glyph').count(), 5)
      await syllables.selectOption('0')
      assert.ok(await letters.locator('option[value="0"]').isDisabled())
      assert.equal(await choice.innerText(), 'zong')
      await syllables.selectOption('3')
      await example.selectOption('ticket')
      assert.equal(await choice.innerText(), 'diao')
      assert.equal(await letters.inputValue(), '5')
      assert.equal(await syllables.inputValue(), '5')
    }
  }
  await find('[data-disagree]').click()
  await find('[data-ctc].sounding').waitFor()
  assert.ok(p.url().endsWith('#repair'), p.url())
  assert.deepEqual(await find('.ctc-stream .variant').allTextContents(), ['g', 'yao'])
  const chart = find('[data-frame]')
  await chart.press('Home')
  await chart.press('ArrowRight')
  assert.equal(await find('.ctc-stream .variant.upcoming').count(), 2)
  await chart.evaluate((el: HTMLInputElement) => {
    el.value = '31'
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  assert.deepEqual(await find('.ctc-stream .variant.upcoming').allTextContents(), ['g'])
  await chart.press('ArrowRight')
  assert.equal(await find('.ctc-stream .variant.upcoming').count(), 0)
  assert.equal(await find('.ctc-bar output').innerText(), '33')
  await chart.press('End')
  for (const [key, sum] of [
    ['yao', '−37.56'],
    ['yang', '−50.46'],
    ['yaog', ''],
  ]) {
    await find('[data-fix=' + key + ']').click()
    assert.deepEqual(await find('.repair-seq .total small').allTextContents(), sum ? [sum] : [])
    assert.equal(await find('.score-guide').isVisible(), !!sum)
  }
  if (audit) await audit(p, 'One extra letter ' + url)
  await find('[data-return]').click()
  await find('[data-regular]:visible').waitFor()
  assert.equal(await find('.ctc-stream .variant').count(), 0)
  assert.equal(await find('.spectrum img').getAttribute('src'), '/images/pinyin/reading.webp')
  const meter = find('#air-control')
  await meter.press('Home')
  for (const [i, [syllables, letters]] of air.entries()) {
    if (i) await meter.press('ArrowRight')
    assert.equal(await meter.inputValue(), String(i * 8))
    assert.deepEqual(await find('.air-marks b').allTextContents(), [letters, syllables])
  }
  await find('[data-air-listen]').click()
  await find('[data-air-listen].sounding').waitFor({ state: 'hidden' })
  assert.equal(await find('[data-air-status]').textContent(), '')
  for (const ms of [64, 72, 80]) {
    const sample = find(`[data-air-clip="${ms}"]`)
    const [syllables, letters] = air[ms / 8]
    await sample.click()
    assert.equal(await sample.getAttribute('aria-pressed'), 'true')
    assert.equal(await meter.inputValue(), String(ms))
    assert.deepEqual(await find('.air-marks b').allTextContents(), [letters, syllables])
    await find('.air-examples .sounding').waitFor({ state: 'hidden' })
    assert.equal(await find('[data-air-status]').textContent(), '')
  }
  await find('[data-compare]').click()
  await find('[data-compare].sounding').waitFor()
  await p.keyboard.press('Escape')
  await find('[data-phrase=mandarin]').click()
  await find('[data-keep="2"]').click()
  assert.equal(await find('.phrase').innerText(), '我想學中文')
  await find('.decoder .asr-log summary').click()
  assert.equal(await find('[data-acoustic] .matched').count(), 1)
  assert.equal(await find('.asr-status').textContent(), '我想學中文 · zong → zhong')
  for (const control of [
    '[data-book="0"]',
    '[data-book="1"]',
    '[data-book=pair]',
    '[data-alone="0"]',
    '[data-alone="1"]',
  ]) {
    await find(control).click()
    await find(control + '.sounding').waitFor({ state: 'hidden' })
    assert.equal(await find('[data-book-status]').textContent(), '')
  }
  await find('.book-log summary').click()
  assert.equal(await find('.book-log[open]').count(), 1)
  assert.ok((await find('.book-log').innerText()).includes('我要賣掉'))
  if (audit) await audit(p, 'Two readings of mai ' + url)
  const video = find('#story video')
  assert.equal(await video.count(), 0)
  const from = p.url()
  await find('.run-reel').press('Enter')
  await find('#story[open] video').waitFor()
  await p.waitForFunction(() => document.querySelector<HTMLVideoElement>('#story video')!.currentTime > 0)
  const info = await video.evaluate((v: HTMLVideoElement) => {
    v.pause()
    for (const track of v.textTracks) track.mode = 'hidden'
    return [v.duration, ...[...v.textTracks].map((t) => t.language)]
  })
  assert.deepEqual(info, url.includes('/zh/') ? [45, 'zh-Hant', 'en'] : [45, 'en', 'zh-Hant'])
  await p.waitForFunction(() =>
    [...document.querySelector<HTMLVideoElement>('#story video')!.textTracks].every(
      (t) => t.cues?.length === 9,
    ),
  )
  await find('#story summary').click()
  const apart = find('#story button[data-at="30"]')
  assert.equal(await find('#story button[data-at]').count(), 9)
  await apart.click()
  await find('#story button[data-at="30"][aria-current="step"]').waitFor()
  assert.ok(await video.evaluate((v: HTMLVideoElement) => v.currentTime >= 30 && !v.paused))
  if (audit) await audit(p, 'Speech film ' + url)
  await p.keyboard.press('Escape')
  await p.waitForURL(from)
  await p.waitForFunction(() => document.querySelector<HTMLVideoElement>('#story video')!.paused)
  await find('.run-reel').click()
  await find('[data-sentence-link]').click()
  await p.waitForURL(url + '?phrase=mandarin#demo')
  await find('[data-phrase="mandarin"][aria-pressed="true"]').waitFor()
  assert.equal(await find('.asr-status').textContent(), '我想學中文 · zong → zhong')
  console.log(
    'Speech film, pinyin replays, buy and sell comparison, one-letter repairs, frame and air controls, rankings and legacy pitch link passed.',
  )
}
