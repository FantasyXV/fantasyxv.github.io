import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import type { Lang } from '../content/profile'
import { root, url } from '../src/html'
import { work } from '../content/projects'
import { races } from '../src/tram/lab'
import { stops } from '../src/tram/route'
import { phrases } from '../content/mandarin'
import { journal } from '../src/town/memory'
import { replayAddress } from './example-browser'

export async function tryContinuity(p: Page, base: string, l: Lang) {
  const find = (s: string) => p.locator(s)
  const path = (i: number, lang = l) => base + url(lang, work[i].slug)
  const ride = base + root(l) + 'tram/?ticket=32111'
  const other = l === 'en' ? 'zh' : 'en'
  await p.setViewportSize(l === 'en' ? { width: 1370, height: 900 } : { width: 375, height: 810 })
  await p.goto(ride + '#speech')
  await find('[data-stamps]').filter({ hasText: '5/5' }).waitFor()
  const links = await find('.station .project-link').evaluateAll((nodes) =>
    nodes.map((el) => (el as HTMLAnchorElement).href),
  )
  const encoded = [
    '?phrase=reading',
    '?line=' + races[2].setup,
    '?block=corners',
    '?plan=clear',
    '?journal=28-2-0-2',
  ]
  assert.deepEqual(
    links,
    encoded.map((query, i) => path(i) + query + '#demo'),
  )
  for (let i = 0; i < stops.length; i++) {
    await p.goto(links[i])
    if (i === 0) {
      await find('[data-phrase="reading"][aria-pressed=true]').waitFor()
      assert.equal(await find('.phrase').innerText(), phrases[3].han)
      await find('[data-phrase="ticket"]').click()
    } else if (i === 1) {
      await find('.batch-pace:visible').waitFor()
      assert.equal(parseFloat(await find('[data-duration]').innerText()), 13)
    } else {
      const share = find('[data-copy-demo]')
      await share.waitFor()
      if (i === 2) {
        assert.equal(await find('#move-x').inputValue(), '14')
        assert.equal(await find('.verdict b.yes').count(), 2)
        await find('#move-angle').fill('-37')
      } else if (i === 3) {
        assert.equal(await find('#passage').inputValue(), '2.4')
        assert.equal(await find('#station').inputValue(), '2')
        assert.equal(await find('#station option').count(), 8)
        await find('[data-rotate-piece]').click()
        await find('.blueprint').press('ArrowRight')
      } else {
        const expected = journal(l, { day: 28, borrower: 2, returned: false }, 2)
        assert.equal(await find('blockquote').innerText(), expected.words)
        await find('[data-town-day="17"]').click()
        await find('[data-branch="0"]').click()
        await find('[data-person="0"]').click()
      }
      await p.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            async writeText(text: string) {
              if (document.body.dataset.copied) throw new DOMException('Refused', 'NotAllowedError')
              document.body.dataset.copied = text
            },
          },
        })
      })
      await share.click()
      const manual = find('[data-manual-link]')
      const href = await find('body').getAttribute('data-copied')
      assert.ok(href && href.endsWith('#demo'))
      const replay = replayAddress(p, href)
      assert.ok(replay.startsWith(path(i) + '?'))
      await share.click()
      await manual.waitFor()
      assert.equal(await manual.inputValue(), href)
      await manual.press('Escape')
      await manual.waitFor({ state: 'hidden' })
      const content = () =>
        find(i === 2 ? '.position input' : i === 3 ? '[data-machines]' : 'blockquote').evaluateAll((nodes) =>
          nodes.map((el) => (el instanceof HTMLInputElement ? el.value : el.innerHTML)),
        )
      const edited = await content()
      await p.goto(replay)
      await share.waitFor()
      assert.deepEqual(await content(), edited)
    }
    await find('.language').click()
    await p.waitForURL(path(i, other) + '?*#demo')
    if (i === 0) await find('[data-phrase="ticket"][aria-pressed=true]').waitFor()
    if (i === 1) await find('.batch-pace:visible').waitFor()
    if (i >= 2) await find('[data-copy-demo]').waitFor()
    if (i === 2) assert.equal(await find('#move-angle').inputValue(), '-37')
    if (i === 3) assert.equal(await find('#station').inputValue(), '2')
    if (i === 4)
      assert.equal(
        await find('blockquote').innerText(),
        journal(other, { day: 17, borrower: 2, returned: true }, 0).words,
      )
  }
  for (const [i, key] of [
    [0, 'phrase'],
    [2, 'block'],
    [3, 'plan'],
    [4, 'journal'],
  ] as const) {
    await p.goto(path(i) + '?' + key + '=bad#demo')
    await find('[data-link-to="demo"] [data-link-result]').waitFor()
    assert.ok(await find('[data-link-to="demo"] [data-link-result]').textContent())
  }
  console.log(
    l,
    'All five tram choices reached the demos. Copied and reopened drawing, placement and journal in both languages.',
  )
}
