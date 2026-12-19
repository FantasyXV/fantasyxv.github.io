import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { journal, opening, type Choice } from '../src/town/memory'
import type { Lang } from '../content/profile'

export async function tryTown(p: Page, l: Lang, art = true) {
  const click = (id: string) => p.locator('[data-' + id + ']').click()
  const selected = async (who: number, scene: Choice) => {
    const page = journal(l, scene, who)
    const written = (await p.locator('.vow tspan').allTextContents()).join('')
    assert.equal(written, scene.day === 16 ? '約定' : scene.returned ? '感謝' : '等待')
    assert.equal(await p.locator('[data-epilogue]').isVisible(), scene.day === 28)
    assert.equal(await p.locator('blockquote').innerText(), page.words)
    assert.equal(await p.locator('[data-choice]').innerText(), page.note)
    assert.equal(await p.locator('[data-person][aria-pressed=true]').getAttribute('data-person'), String(who))
    assert.equal(
      await p.locator('[data-town-day][aria-pressed=true]').getAttribute('data-town-day'),
      String(scene.day),
    )
  }
  await p.locator('.town-actions').waitFor()
  assert.equal(await p.locator('.quay').isVisible(), art)
  await selected(0, opening)
  if (art) {
    const image = () => p.locator('.quay canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL())
    const before = await image()
    assert.ok(before.length > 15000)
    await p.locator('.town-motion').click()
    await p.waitForFunction(
      (s) => document.querySelector<HTMLCanvasElement>('.quay canvas')!.toDataURL() !== s,
      before,
    )
    await p.locator('.town-motion').click()
    const after = await image()
    await p.waitForTimeout(120)
    assert.equal(await image(), after)
    await click('walk="2"')
    await selected(2, opening)
  }
  for (const borrower of [2, 1] as const) {
    const scene: Choice = { ...opening, borrower }
    await click('branch="' + (borrower - 1) + '"')
    await selected(borrower, scene)
    const readers = p.locator('.readers > div')
    assert.equal(await readers.nth(borrower).getAttribute('class'), 'addressee')
    assert.equal(await readers.nth(3 - borrower).getAttribute('class'), 'unknown')
    assert.match(await p.locator('.letter p').innerText(), new RegExp(journal(l, scene, borrower).name))
    await p.locator('.mail-switch button').last().click()
    assert.equal(await readers.nth(3 - borrower).getAttribute('class'), 'mistake')
    await p.locator('.mail-switch button').first().click()
    assert.equal(await readers.nth(3 - borrower).getAttribute('class'), 'unknown')
    await selected(borrower, scene)
    await click('tomorrow')
    for (const returned of [false, true]) {
      await click('branch="' + (returned ? 0 : 1) + '"')
      await selected(borrower, { ...scene, returned, day: 17 })
      await click('tomorrow')
      for (const who of [borrower, 0, 3 - borrower]) {
        await click('person="' + who + '"')
        await selected(who, { ...scene, returned, day: 28 })
      }
      await click('epilogue')
      await p.locator('.playing-scene .near-lantern').waitFor()
      assert.equal(await p.evaluate(() => scrollY), 0)
      assert.ok((await p.locator('[data-report-cue]').textContent())!.includes(returned ? '感謝' : '等待'))
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('.playing-scene').count(), 0)
      if (!returned) await click('town-day="17"')
    }
    await click('tomorrow')
    await selected(0, opening)
  }
}
