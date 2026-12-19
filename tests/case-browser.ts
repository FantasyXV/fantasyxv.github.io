import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'

export async function tryCaseCover(page: Page, kind: 'tones' | 'line' | 'memory' | 'plan') {
  const trigger = page.locator('.cue')
  assert.equal(await trigger.getAttribute('data-cue'), kind)
  await trigger.click()
  await page.locator('.playing-scene').waitFor()
  const focus = page.locator('.light-pass')
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  if (kind === 'tones') {
    for (const sound of ['biao', 'piao']) {
      await focus.locator('[data-pronunciation]').filter({ hasText: sound }).waitFor()
      assert.equal(await focus.locator('[data-character]').textContent(), '我要買票')
      assert.equal(await focus.locator('[data-syllable].speaking').count(), 1)
      assert.ok(((await focus.locator('[data-ink]').getAttribute('d')) || '').length > 700)
    }
    await page.locator('.playing-scene').waitFor({ state: 'detached' })
    await trigger.click()
    await page.locator('.playing-scene').waitFor()
  } else {
    const feature = kind === 'line' ? '[data-watch-part]' : kind === 'plan' ? '.cad-callout text' : '.vow'
    const value = kind === 'line' ? 'U5' : kind === 'plan' ? '1.8 m' : '約定'
    assert.equal((await focus.locator(feature).textContent())?.trim(), value)
    assert.ok((await page.locator('[data-report-cue]').textContent())!.includes(value))
  }
  if (reduced) {
    const running = await focus.evaluate(
      (svg) => svg.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
    )
    assert.equal(running, 0)
  }
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.playing-scene').count(), 0)
  assert.equal(await trigger.isVisible(), true)
}
