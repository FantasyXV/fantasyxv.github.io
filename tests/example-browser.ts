import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { url } from '../src/html'
import { profile, type Lang } from '../content/profile'

// Check the audience address before replaying it locally, even without Wi-Fi.
export function replayAddress(p: Page, href: string) {
  const shared = new URL(href)
  const page = new URL(p.url())
  assert.equal(shared.origin, process.argv.includes('--presentation') ? profile.site : page.origin)
  assert.equal(shared.pathname, page.pathname)
  return page.origin + shared.pathname + shared.search + shared.hash
}

// Never read or replace the visitor's clipboard. The second attempt exercises
// the manual copy field when clipboard permissions are unavailable.
export async function copiedLink(p: Page, chapter: string, fallback = false) {
  const group = p.locator(`[data-link-to="${chapter}"]`)
  const copy = group.locator('button')
  await p.evaluate(() => {
    delete document.body.dataset.copied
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
  await copy.click()
  await p.locator('body[data-copied]').waitFor()
  const href = await p.locator('body').getAttribute('data-copied')
  assert.ok(href)
  assert.equal(new URL(href).hash, '#' + chapter)
  if (fallback) {
    await copy.click()
    const field = group.locator('input')
    await field.waitFor()
    assert.equal(await field.inputValue(), href)
    assert.equal(
      await field.evaluate((el: HTMLInputElement) => el.selectionEnd! - el.selectionStart!),
      href.length,
    )
    await field.press('Escape')
    await field.waitFor({ state: 'hidden' })
    assert.ok(await copy.evaluate((el) => document.activeElement === el))
  }
  return replayAddress(p, href)
}

export async function tryResultLinks(p: Page, origin: string, l: Lang) {
  const results = [
    [
      'chinese-pronunciation-master',
      'decoder',
      'phrase=ticket&letters=2&syllables=1',
      '[data-use-syllables]',
      '2',
    ],
    ['digital-twin-factory', 'compare-line', 'follow=5', '[data-compare-part]', '8'],
    ['digits', 'impact', 'digit=4&label=9', '[data-lesson-label]', '3'],
    ['memory-benchmark', 'scores', 'question=E&language=zh&model=M4', '[data-ask-model]', 'M1'],
    ['relative-dpasa', 'trials', 'd=30&f=24&run=2&axis=linear', '[data-seed-pair]', '17'],
  ]
  for (const [slug, chapter, params, selector, choice] of results) {
    const here = origin + url(l, slug)
    await p.goto(here + '?' + params + '&extra=omitted#' + chapter)
    const control = p.locator(selector)
    await p.locator(`[data-link-to="${chapter}"] button`).waitFor()
    const expected = new URLSearchParams(params)
    const first = new URL(await copiedLink(p, chapter))
    assert.equal(first.origin + first.pathname, here)
    assert.deepEqual(Object.fromEntries(first.searchParams), Object.fromEntries(expected))
    if (chapter === 'trials') await control.fill(choice)
    else await control.selectOption(choice)
    const changed = await copiedLink(p, chapter, true)
    assert.notEqual(changed, first.href)
    assert.doesNotMatch(changed, /extra=/)
    await p.goto('about:blank')
    await p.goto(changed)
    await p.locator(`[data-link-to="${chapter}"] button`).waitFor()
    assert.equal(await control.inputValue(), choice)
    assert.equal(await copiedLink(p, chapter), changed)
  }
  console.log(l, 'Five result links restored the selected controls and passed manual copying.')
}
