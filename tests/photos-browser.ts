import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'

export async function tryAlbum(p: Page) {
  const view = p.locator('.album-scroll'),
    page = p.locator('.album-frame')
  const image = page.locator('img')
  const caption = p.locator('.album-bar')
  const zoom = p.locator('[data-zoom]')
  const next = p.locator('[data-turn="1"]')
  const inside = async () => {
    await image.evaluate(async (img: HTMLImageElement) => img.decode())
    const r = await image.boundingBox(),
      bounds = await view.boundingBox(),
      label = await caption.boundingBox()
    assert.ok(r && bounds && label)
    assert.ok(r.y >= bounds.y - 1 && r.y + r.height <= label.y + 1)
    assert.ok(r.x >= bounds.x - 1 && r.x + r.width <= bounds.x + bounds.width + 1)
    return r
  }
  const first = await inside()
  if (!(await next.isVisible())) {
    await zoom.click()
    assert.ok((await image.boundingBox())!.width >= first.width * 2.4)
    await p.keyboard.press('-')
    await inside()
    return
  }
  const src = await image.getAttribute('src')
  assert.ok(first.width < first.height)
  await p.locator('.lightbox [data-detail]').click()
  assert.equal(await zoom.getAttribute('aria-pressed'), 'true')
  assert.ok((await view.evaluate((v) => v.scrollTop)) > 0)
  await p.locator('.lightbox [data-detail]').click()
  await inside()
  if (await p.locator('.glass').isVisible()) {
    const lens = p.locator('.glass-sample')
    const center = await lens.evaluate((g) => g.getAttribute('style'))
    await page.hover({ position: { x: 45, y: 56 } })
    assert.notEqual(await lens.evaluate((g) => g.getAttribute('style')), center)
    await p.mouse.move(3, 3)
    assert.equal(await lens.evaluate((g) => g.getAttribute('style')), center)
  }
  await p.keyboard.press('ArrowRight')
  assert.notEqual(await image.getAttribute('src'), src)
  const other = await inside()
  assert.ok(other.width < other.height)
  await next.click()
  assert.equal(await image.getAttribute('src'), src)
  await page.click({ position: { x: first.width * 0.8, y: first.height * 0.4 } })
  assert.equal(await zoom.getAttribute('aria-pressed'), 'true')
  const zoomed = await image.boundingBox()
  assert.ok(zoomed && zoomed.width >= first.width * 2.4)
  const rect = await view.boundingBox()
  assert.ok(rect)
  const top = await view.evaluate((el) => el.scrollTop)
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x, y - 60, { steps: 6 })
  await p.mouse.up()
  assert.ok((await view.evaluate((el) => el.scrollTop)) > top)
  await zoom.click()
  await inside()
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x - 90, y, { steps: 5 })
  await p.mouse.up()
  assert.notEqual(await image.getAttribute('src'), src)
  await p.keyboard.press('ArrowLeft')
  assert.equal(await image.getAttribute('src'), src)
}
