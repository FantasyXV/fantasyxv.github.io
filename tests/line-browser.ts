import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import type { Page } from 'playwright-core'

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
  if (gl) {
    assert.equal(await p.locator('.part-tag').innerText(), 'U5')
    await press('orbit')
  }
  await press('example')
  await check(13)
  assert.equal((await p.locator('[data-output]').innerText()).replaceAll(' ', ''), '3/8')
  await press('undo')
  await check(29)
  await press('expand')
  assert.ok(await p.locator('dialog.line-zoom[open]').isVisible())
  await set('line-scenario', 'floor')
  await check(88.5)
  await press('example')
  await check(63.5)
  if (gl) await press('mode')
  await p.locator('.line-diagram button').nth(4).click()
  await p.locator('.line-report summary').click()
  await set('unit', '12')
  await p.locator('.line-log tbody button').nth(4).click()
  await p.locator('.line-settings summary').click()
  await set('part-count', '14')
  assert.ok((await p.locator('[data-delta]').innerText()).includes('58.5'))
  await set('feed-gap', '1.5')
  await press('later')
  await press('earlier')
  await press('remove')
  await set('machine-add', 'label')
  assert.equal(await p.locator('#station-kind option').count(), 12)
  await press('start')
  await p.locator('[data-speed]').selectOption('4')
  await press('play')
  await p.waitForFunction(() => Number(document.querySelector<HTMLInputElement>('[data-time]')?.value) > 0)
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
}
