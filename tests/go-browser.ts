import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { problems } from '../content/problems'
import { coord } from '../src/go/rules'

export async function tryGo(page: Page, withMotion = false) {
  const move = (i: number) => page.locator('[data-move="' + coord(i) + '"]')
  const hint = page.locator('[data-go-hint]')
  const next = page.locator('[data-position="1"]')
  const reset = page.locator('[data-go-reset]')
  await move(0).focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-move')), 'B4')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('.goban .wrong').count(), 0)
  for (const [index, p] of problems.entries()) {
    assert.equal(await page.locator('[data-go-index]').innerText(), index + 1 + ' / 4')
    assert.equal(await page.locator('.goban [tabindex="0"]').count(), 1)
    await hint.click()
    assert.ok(await move(p.line[0]).evaluate((e) => e.classList.contains('clue')))
    await hint.click()
    assert.equal(await page.locator('.clue').count(), 0)
    await move(p.line[0]).click()
    if (p.line.length === 3) {
      if (withMotion && index === 2) {
        await reset.click()
        await page.waitForTimeout(640)
        assert.equal(await page.locator('.goban .played').count(), 0)
        await move(p.line[0]).click()
      }
      await page.locator('.goban .played.white').waitFor()
      if (index === 3) assert.equal(await move(0).getAttribute('aria-disabled'), 'false')
      await hint.click()
      assert.ok(await move(p.line[2]).evaluate((e) => e.classList.contains('clue')))
      await move(p.line[2]).press('Enter')
    }
    assert.equal(await page.locator('.goban .white').count(), 0)
    assert.equal(await page.locator('.goban [aria-disabled=false]').count(), 0)
    assert.ok(await hint.isDisabled())
    await next.click()
  }
  assert.equal(await page.locator('[data-go-index]').innerText(), '1 / 4')
  await page.locator('[data-position="-1"]').click()
  assert.equal(await page.locator('[data-go-index]').innerText(), '4 / 4')
  await next.click()
}
