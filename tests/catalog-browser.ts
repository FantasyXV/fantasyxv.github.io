import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import type { Lang } from '../content/profile'
import { catalog, topics } from '../content/catalog'
import { root } from '../src/html'

export async function tryCatalog(p: Page, url: string, l: Lang) {
  const home = url + root(l)
  const alt = url + root(l === 'en' ? 'zh' : 'en')
  await p.goto(home + '#index')
  const field = p.locator('.finder input')
  const count = p.locator('.finder [role=status]')
  const all = Object.keys(catalog)
  const visible = () =>
    p.locator('.plate:visible').evaluateAll((nodes) => nodes.map((el) => el.id.replace('work-', '')))
  await field.waitFor()
  assert.deepEqual(await visible(), all)
  for (const key of Object.keys(topics) as (keyof typeof topics)[]) {
    const topic = p.locator('[data-topic="' + key + '"]')
    await topic.click()
    assert.equal(await topic.getAttribute('aria-pressed'), 'true')
    assert.equal(p.url(), home + '#topic-' + key)
    const matches = all.filter((id) => catalog[id].topics.includes(key))
    assert.deepEqual(await visible(), matches)
    assert.match(await count.innerText(), new RegExp('\\b' + matches.length + '\\b'))
  }
  await field.fill('Unity')
  assert.deepEqual(await visible(), [])
  assert.ok(await p.locator('.no-projects').isVisible())
  await p.locator('[data-clear-find]').press('Enter')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  assert.equal(p.url(), home + '#index')
  for (const [query, id] of [
    ['  sImPy   FIFO ', 'digital-twin-factory'],
    ['Ｍ０１', 'digits'],
    ['PyTorch', 'chinese-pronunciation-master'],
    ['日內瓦', 'chinese-pronunciation-master'],
    ['C#', 'ai-town'],
    ['VLM', 'research'],
    ['ＤＸＦ', 'factory-layout'],
    ['手機沒有這個專案<>', ''],
  ]) {
    await field.fill(query)
    assert.deepEqual(await visible(), id ? [id] : [], query)
    assert.equal(p.url(), home + '#index')
  }
  await field.fill('Unity')
  await p.locator('[data-view=list]').click()
  assert.deepEqual(await visible(), all)
  await p.locator('[data-topic=factory]').click()
  await p.reload()
  await p.locator('[data-topic=factory][aria-pressed=true]').waitFor()
  await p.locator('.reading-line [data-other]').click()
  await p.waitForURL(alt + '#topic-factory')
  await p.locator('[data-topic=factory][aria-pressed=true]').waitFor()
  assert.deepEqual(
    await visible(),
    all.filter((id) => catalog[id].topics.includes('factory')),
  )
  await p.goBack()
  await p.locator('[data-topic=factory][aria-pressed=true]').waitFor()
  await p.locator('[data-view=grid]').click()
  await p.locator('.collection:not(.rows)').waitFor()
  assert.equal(p.url(), home + '#projects')
  assert.equal(await p.locator('.finder:visible').count(), 0)
  assert.equal((await visible()).length, 5)
  await p.goto(home + '#work-ledger')
  await p.locator('#work-ledger:visible').waitFor()
}
