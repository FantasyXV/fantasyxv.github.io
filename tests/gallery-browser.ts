import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'

export async function tryGallery(p: Page) {
  const choose = (key: string) => p.locator('[data-piece="' + key + '"]')
  const play = p.locator('.exhibit-play:enabled')
  const spread = p.locator('.model-parts input')
  const toggle = p.locator('[data-apart]:enabled')
  const rotate = p.locator('.exhibit-rotate:enabled')

  await p.locator('[data-studio=overview]').click()
  await toggle.press('Enter')
  await toggle.waitFor()
  assert.equal(await spread.inputValue(), '100')
  assert.equal(await p.locator('[data-apart]:focus').count(), 1)
  await spread.press('ArrowLeft')
  assert.match((await spread.getAttribute('aria-valuetext'))!, /99%/)
  await play.click()
  await play.waitFor()
  assert.equal(await spread.inputValue(), '0')
  assert.match((await play.textContent()) ?? '', /backwards/)

  await choose('voice').press('Enter')
  await play.waitFor()
  assert.equal(await p.locator('.exhibit-play:focus').count(), 1)
  await rotate.press('Space')
  await rotate.waitFor()
  assert.equal(await p.locator('.exhibit-rotate:focus').count(), 1)
  const rect = (await p.locator('[data-gallery]').boundingBox())!
  const art = p.locator('[data-gallery] canvas')
  const before = await art.screenshot()
  await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await p.mouse.down()
  await p.mouse.move(rect.x + rect.width / 3, rect.y + rect.height / 2, { steps: 3 })
  await p.mouse.up()
  assert.ok(!before.equals(await art.screenshot()))
  await p.locator('[data-word="2"]').click()
  await p.locator('[data-word="2"].current').waitFor()
  await play.click()
  assert.equal(await p.locator('[data-word].current').count(), 0)
  await play.click()
  await p.locator('[data-word="3"].current').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('.workshop').waitFor({ state: 'hidden' })
  await p.locator('[data-studio=voice]').click()
  await play.waitFor()
  assert.equal(await p.locator('[data-word].current').count(), 0)
  assert.match(await play.innerText(), /both readings/)

  // Switch projects before the first one finishes pulling apart.
  await toggle.click()
  await choose('town').click()
  await choose('factory').click()
  for (const [id, label] of [
    ['factory', 'Rewind line'],
    ['town', 'Walk home'],
    ['robot', 'Place back'],
  ]) {
    if (id !== 'factory') await choose(id).click()
    await play.waitFor()
    assert.equal(await choose(id).getAttribute('aria-pressed'), 'true')
    await spread.press('End')
    await play.click()
    await play.waitFor()
    assert.equal(await spread.inputValue(), '0')
    assert.equal(await play.innerText(), label)
  }
  await p.keyboard.press('Escape')
  await p.locator('.workshop').waitFor({ state: 'hidden' })
}

export async function tryPosters(p: Page) {
  await p.locator('[data-studio=voice]').click()
  await p.locator('.desk img[src$="voice-studio.webp"]').waitFor()
  assert.ok(await p.locator('.exhibit-link').isVisible())
  assert.ok(await p.locator('.model-parts').isHidden())
  await p.locator('.exhibit-play').click()
  await p.locator('[data-word].current').first().waitFor()
  for (const id of ['factory', 'town', 'robot', 'overview']) {
    await p.locator('[data-piece="' + id + '"]').press('Enter')
    const key = id === 'overview' ? id : id + '-studio'
    const poster = p.locator('.desk img[src$="' + key + '.webp"]')
    await poster.waitFor()
    await poster.evaluate((img: HTMLImageElement) => img.decode())
    assert.ok(await p.locator('.exhibit-play').isHidden())
    assert.equal(await p.locator('.exhibit-link').isVisible(), id !== 'overview')
    assert.equal(await p.locator('[data-still]:visible:focus').count(), id === 'overview' ? 0 : 1)
  }
  const stage = p.locator('[data-gallery]')
  const box = (await stage.boundingBox())!
  const point = (x: number, y: number) => ({ x: x * box.width, y: y * box.height })
  await stage.click({ position: point(0.02, 0.02) })
  await p.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.3)
  await p.mouse.down()
  await p.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3)
  await p.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.3)
  await p.mouse.up()
  assert.equal(await p.locator('[data-piece=overview]').getAttribute('aria-pressed'), 'true')
  for (const [id, x, y, path] of [
    ['voice', 0.25, 0.28, ''],
    ['factory', 0.27, 0.71, '/projects/digital-twin-factory/#compare-line'],
    ['robot', 0.74, 0.3, '/research/#demo'],
    ['town', 0.67, 0.73, '/projects/ai-town/#demo'],
  ] as const) {
    await stage.locator('img').evaluate((img: HTMLImageElement) => img.decode())
    await stage.click({ position: point(x, y) })
    await p.locator('[data-piece="' + id + '"][aria-pressed=true]').waitFor()
    if (path) {
      const demo = p.locator('[data-still]:visible')
      assert.equal(await demo.getAttribute('href'), path)
      const target = new URL(path, p.url()).href
      await demo.click()
      await p.waitForURL(target)
      await p.goBack()
      await p.locator('[data-still="' + id + '"]:visible').waitFor()
    } else assert.ok(await p.locator('.exhibit-play:enabled').isVisible())
    await p.locator('[data-piece=overview]').click()
  }
  await p.keyboard.press('Escape')
  await p.locator('.workshop').waitFor({ state: 'hidden' })
}
