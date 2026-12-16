import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { trips } from '../content/route-map'
import { busLimit, busWidth } from '../src/sketchbook/lens'

export async function tryStudies(p: Page) {
  const tab = (key: string) => p.locator('label[for=show-' + key + ']')
  const top = () =>
    p.locator('#recognition').evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY))
  const start = await top()
  for (const key of ['traffic', 'camera', 'draft', 'routes']) {
    await tab(key).click()
    assert.equal(await p.locator('.study-plate:visible').count(), 1)
    assert.ok(await p.locator('#study-' + key).isVisible())
    assert.ok(Math.abs((await top()) - start) <= 1)
  }
  await tab('traffic').click()
  const range = p.locator('#car-position')
  const width = p.locator('[data-bus-width]')
  assert.equal(await width.innerText(), '100%')
  await range.press('End')
  assert.equal(await width.innerText(), busWidth(busLimit) + '%')
  await p.locator('.street').click()
  assert.equal(await width.innerText(), '100%')
  const path = await p.locator('[data-bus] path').first().getAttribute('d')
  await p.locator('.street').click({ position: { x: 25, y: 50 } })
  assert.notEqual(await p.locator('[data-bus] path').first().getAttribute('d'), path)
  await p.locator('#show-traffic').press('ArrowRight')
  assert.equal(await p.locator('#show-camera').isChecked(), true)
  for (const group of ['board', 'assembly']) {
    if (group === 'assembly') await tab('draft').click()
    for (let i = 0; i < 3; i++) {
      await p.locator('[data-' + group + '-part="' + i + '"]').click()
      assert.equal(
        await p
          .locator(group === 'board' ? '.wiring' : '.blueprint')
          .getAttribute(group === 'board' ? 'data-detail' : 'data-assembly'),
        i.toString(),
      )
      if (group === 'assembly') {
        assert.equal(await p.locator('[data-draft]:visible').count(), 1)
        assert.equal(await p.locator('[data-draft]:visible').getAttribute('data-draft'), String(i))
      }
    }
  }
  await tab('routes').click()
  const late = p.locator('.route-map .miss')
  const delay = p.locator('#dispatch')
  assert.equal(await late.count(), 0)
  await delay.press('ArrowRight')
  assert.equal(await late.count(), 1)
  assert.equal(await p.locator('.route-map dd.late').count(), 1)
  await delay.press('ArrowRight')
  assert.equal(await p.locator('.route-map dd.late').count(), 2)
  await delay.press('End')
  for (const [i, trip] of trips.entries()) {
    assert.equal(await p.locator('.route-map .selected').count(), 1)
    assert.ok((await p.locator('.choose-route strong').innerText()).includes(i + 1 + ' / 10'))
    assert.equal(await late.count(), trip.margin.filter((x) => x < 50).length)
    assert.equal(await p.locator('.route-map dd').nth(2).innerText(), trip.distance.toFixed(2))
    await p.locator('[data-step="1"]').click()
  }
  await p.locator('[data-step="-1"]').click()
  assert.ok((await p.locator('.choose-route strong').innerText()).includes('10 / 10'))
  await tab('camera').click()
}
