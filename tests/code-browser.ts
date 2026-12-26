import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import type { Lang } from '../content/profile'
import { readme, repository } from '../content/repositories'
import { nodeRuntime, tours } from '../src/code/tours'
import { projectPDF, root, url } from '../src/html'
import { station } from '../src/onward'

export async function tryCode(p: Page, origin: string, l: Lang) {
  const page = origin + root(l) + 'code/'
  await p.setViewportSize(l === 'en' ? { width: 1440, height: 900 } : { width: 390, height: 844 })
  await p.goto(page + '?digits=invalid&pinyin=-1')
  assert.equal(await p.locator('.code-cover .project-download[download]').getAttribute('href'), projectPDF(l))
  assert.equal(await p.locator('.run-switch input:checked[value="0"]').count(), tours.length)
  // Intercept this page's write without touching the system clipboard.
  await p.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(text: string) {
          document.body.dataset.copied = text
        },
      },
    }),
  )
  for (const item of tours) {
    const section = p.locator('#' + item.id)
    const path = url(l, item.slug)
    const row = p.locator('.code-contents a[href="#' + item.id + '"]')
    const stop = station(item)
    assert.equal(await row.locator('strong').innerText(), stop.project.title[l])
    assert.equal(await row.locator('.mono').innerText(), stop.code)
    assert.equal(
      await row.locator('span:not(.mono)').textContent(),
      item.needs === nodeRuntime ? 'TypeScript' : 'Python',
    )
    assert.ok(await row.locator('.icon').isVisible())
    if (l === 'en') {
      await row.hover()
      const screens = p.locator('.terminal g[class^="screen-"]:visible')
      assert.equal(await screens.count(), 1)
      assert.equal(await screens.getAttribute('class'), 'screen-' + item.id)
    }
    assert.equal(await section.locator('.run-origin span').innerText(), stop.project.title[l])
    assert.equal(await section.locator('.run-origin').getAttribute('href'), path)
    assert.deepEqual(
      await section.locator('.run-links a').evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
      [readme(l, item.id), repository[item.id] + '/blob/main/' + item.file],
    )
    for (const [i, example] of item.cases.entries()) {
      await section.locator('label').nth(i).click()
      const current = section.locator('.run-example:visible')
      assert.equal(await current.locator('samp').textContent(), example.result)
      assert.equal(await current.locator('.run-demo').getAttribute('href'), path + example.route)
      await current.locator('[data-copy]').click()
      assert.equal(await p.locator('body').getAttribute('data-copied'), example.command)
    }
    await section.locator('summary').click()
    if (item.needs === nodeRuntime) {
      assert.equal(await section.locator('.setup-steps .run-command code').nth(1).textContent(), 'npm ci')
    }
    assert.equal(await section.locator('.setup-steps code:visible').last().textContent(), item.test)
  }
  // Open the link in the other language. Each project remembers its own example.
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await p.locator('.language').click()
  await p.waitForLoadState('load')
  assert.equal(new URL(p.url()).pathname, root(l === 'en' ? 'zh' : 'en') + 'code/')
  assert.equal(await p.locator('.run-switch input:checked[value="2"]').count(), tours.length)
  await p.goto(page + '#setup-layout')
  await p.locator('#setup-layout[open] .setup-steps').waitFor()
  await p.locator('.reading-line.in-reading [data-other]').click()
  await p.waitForURL(origin + root(l === 'en' ? 'zh' : 'en') + 'code/#setup-layout')
  await p.locator('#setup-layout[open] .setup-steps').waitFor()
  console.log(l, 'All project commands, results, setup steps and matching demo links checked.')
}
