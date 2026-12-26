import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import type { Lang } from '../content/profile'
import { catalog, topics } from '../content/catalog'
import { sheetProjects } from '../content/sheet'
import { work } from '../content/projects'
import { projectPDF, root, url as projectPath } from '../src/html'
import { tours } from '../src/code/tours'
import { journey } from '../src/onward'

export async function tryRecovery(p: Page, url: string, l: Lang) {
  const missing = url + root(l) + 'projects/missing-preview/'
  assert.equal((await p.goto(missing + '?old=example#demo'))?.status(), 404)
  const map = p.locator('.recovery:visible')
  const other = l === 'en' ? 'zh' : 'en'
  assert.equal(await map.getAttribute('id'), l)
  assert.ok(await p.evaluate(() => [...document.images].every((img) => img.complete && img.naturalWidth)))
  assert.equal(await p.locator('h1:visible').count(), 1)
  assert.deepEqual(
    await map.locator('li a').evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href'))),
    Object.keys(catalog).map((key) => projectPath(l, key)),
  )
  await map.locator('.language').press('Enter')
  assert.equal(await map.getAttribute('id'), other)
  await map.locator('.language').click()
  assert.equal(await map.getAttribute('id'), l)
  await map.locator('.detour a').last().click()
  await p.waitForURL(url + root(l) + 'code/')
  assert.ok(await p.locator('main h1').isVisible())
  await p.goBack()
  assert.equal(await map.getAttribute('id'), l)
}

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
  await field.press('Enter')
  await p.locator('[data-widen]:focus').waitFor()
  await p.keyboard.press('Enter')
  await p.locator('#work-ai-town .project:focus').waitFor()
  assert.equal(await field.inputValue(), 'Unity')
  assert.equal(p.url(), home + '#index')
  assert.deepEqual(await visible(), ['ai-town'])
  await p.locator('[data-clear-find]').press('Enter')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  assert.equal(p.url(), home + '#index')
  for (const { project } of journey) {
    for (const title of [project.title.en, project.title.zh]) {
      await field.fill(title)
      assert.ok((await visible()).includes(project.slug), title)
    }
  }
  for (const [query, id] of [
    ['  sImPy   FIFO ', 'digital-twin-factory'],
    ['Ｍ０１', 'digits'],
    ['PyTorch', 'chinese-pronunciation-master'],
    ['日內瓦', 'chinese-pronunciation-master'],
    ['C#', 'ai-town'],
    ['LED', 'piguardian'],
    ['led', 'piguardian'],
    ['Raspberry Pi', 'piguardian'],
    ['I led our team', 'chinese-pronunciation-master'],
    ['M0 Neural', 'digits'],
    ['CNC', 'digital-twin-factory'],
    ['desk lamp', 'work-instructions'],
    ['voice', 'chinese-pronunciation-master'],
    ['OS', ''],
    ['VLM', 'research'],
    ['ＤＸＦ', 'factory-layout'],
    ['GitHub DXF', 'factory-layout'],
    ['原始碼 淨寬', 'factory-layout'],
    ['GitHub FIFO', 'digital-twin-factory'],
    ['code pinyin', 'chinese-pronunciation-master'],
    ['原始碼 手寫 NumPy', 'digits'],
    ['piào biao', 'chinese-pronunciation-master'],
    ['我要買票', 'chinese-pronunciation-master'],
    ['NTUST robot', 'research'],
    ['台科大 積木', 'research'],
    ['麵包店', 'ai-town'],
    ['bakery conversation', 'ai-town'],
    ['bigger buffer', 'digital-twin-factory'],
    ['10,000 NumPy', 'digits'],
    ['10000 NumPy', 'digits'],
    ['paired trials', 'relative-dpasa'],
    ['手機沒有這個專案<>', ''],
  ]) {
    await field.fill(query)
    assert.deepEqual(await visible(), id ? [id] : [], query)
    assert.equal(p.url(), home + '#index')
  }
  assert.ok(await p.locator('[data-widen]').isHidden())
  await field.fill('train')
  assert.deepEqual(await visible(), ['chinese-pronunciation-master', 'digits', 'piguardian'])
  await field.fill('台北小環線')
  assert.deepEqual(
    await visible(),
    work.map(({ slug }) => slug),
  )
  await field.fill('Harbor Line')
  assert.deepEqual(await visible(), all.slice(5, 10))
  await field.press('Enter')
  await p.locator('#work-work-instructions .project:focus').waitFor()
  assert.equal(p.url(), home + '#index')
  const withCode = all.filter((slug) => catalog[slug].topics.includes('code'))
  await field.fill('原始碼 NumPy')
  assert.deepEqual(await visible(), ['digits', 'relative-dpasa'])
  for (const query of ['Code', 'GitHub', '程式碼']) {
    await field.fill(query)
    assert.deepEqual(await visible(), withCode)
  }
  await p.locator('[data-topic=code]').click()
  for (const { id, slug } of tours) {
    const a = p.locator('#work-' + slug + ' .code-example')
    assert.equal(await a.getAttribute('href'), root(l) + 'code/#' + id)
  }
  // Returning from a different document restores only this tab's search.
  await field.fill('  模擬  ')
  assert.deepEqual(await visible(), ['digital-twin-factory'])
  await p.locator('.rows .project:visible').press('Enter')
  await p.waitForURL(home + 'projects/digital-twin-factory/?via=code')
  assert.equal(
    await p.locator('[data-back-index]').evaluate((a: HTMLAnchorElement) => a.href),
    home + '#topic-code',
  )
  assert.equal(await p.locator('.next').getAttribute('href'), projectPath(l, 'factory-layout') + '?via=code')
  await p.goBack()
  await field.waitFor()
  assert.equal(p.url(), home + '#topic-code')
  assert.equal(await field.inputValue(), '  模擬  ')
  assert.deepEqual(await visible(), ['digital-twin-factory'])
  await p.locator('[data-clear-find]').click()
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
  // Every finding leads to the specific experiment and its matching code section.
  await p.locator('[data-view=results]').press('Enter')
  await p.locator('.findings:visible').waitFor()
  assert.equal(p.url(), home + '#results')
  assert.deepEqual(await visible(), [])
  const destinations = {
    pinyin: '#decoder',
    line: '#compare-line',
    benchmark: '#scores',
    digits: '#impact',
    dpasa: '#trials',
  }
  for (const id of sheetProjects) {
    const record = tours.find((item) => item.id === id)!
    const row = p.locator('[data-finding=' + id + ']')
    assert.ok(await row.isVisible())
    const page = projectPath(l, record.slug)
    assert.equal(await row.locator('.work-field').getAttribute('href'), page)
    const experiment = await row.locator('.finding-links a').first().getAttribute('href')
    assert.ok(experiment?.startsWith(page) && experiment.endsWith(destinations[id]))
    assert.equal(
      await row.locator('.finding-links a').last().getAttribute('href'),
      root(l) + 'code/#' + record.id,
    )
  }
  await p.reload()
  await p.locator('[data-view=results][aria-pressed=true]').waitFor()
  await p.locator('.reading-line [data-other]').click()
  await p.waitForURL(alt + '#results')
  assert.equal(await p.locator('.findings article:visible').count(), sheetProjects.length)
  await p.goBack()
  await p.locator('.findings:visible').waitFor()
  // On phones scrolling to the sheet hides the reading line until the next upward scroll.
  const download = p.waitForEvent('download')
  await p.locator('.findings .project-download').click()
  const sheet = await download
  assert.equal(sheet.suggestedFilename(), projectPDF(l).split('/').at(-1))
  assert.equal(await sheet.failure(), null)
  const expand = p.locator('#examples summary')
  await expand.press('Enter')
  await p.waitForURL(home + '#examples')
  const rows = p.locator('.findings article:visible')
  const projects = await rows
    .locator('.work-field')
    .evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')))
  assert.deepEqual(projects.sort(), all.map((slug) => projectPath(l, slug)).sort())
  for (const { project, code } of journey) {
    const guide = tours.find((item) => item.slug === project.slug)
    if (sheetProjects.some((id) => id === guide?.id)) continue
    const links = p.locator(`[data-example="${code}"] .finding-links a`)
    assert.equal(await links.count(), guide ? 2 : 1)
    if (guide) assert.equal(await links.last().getAttribute('href'), root(l) + 'code/#' + guide.id)
    const to = new URL((await links.first().getAttribute('href'))!, home)
    assert.equal(to.pathname, projectPath(l, project.slug))
    assert.ok(to.search)
    assert.equal(to.hash, '#demo')
  }
  await p.locator('[data-example="T04"] .finding-links a').first().click()
  await p
    .locator('[data-plan]')
    .filter({ hasText: /M02.*1\.6 m/ })
    .waitFor()
  await p.locator('[data-cart]').click()
  await p
    .locator('[data-plan]')
    .filter({ hasText: /M02.*1\.6 m/ })
    .waitFor()
  await p.goBack()
  await p.locator('#examples[open]').waitFor()
  await p.locator('[data-example="M05"] .finding-links a').click()
  await p
    .locator('[data-tight]')
    .filter({ hasText: /47.*0\.78/ })
    .waitFor()
  await p.goBack()
  await p.locator('#examples[open]').waitFor()
  await expand.press('Space')
  await p.waitForURL(home + '#results')
  assert.equal(await rows.count(), sheetProjects.length)
  await p.goto(home + '#work-ledger')
  await p.locator('#work-ledger:visible').waitFor()
}

export async function tryPreviews(p: Page, url: string) {
  const requested = new Set<string>()
  p.on('request', (r) => requested.add(new URL(r.url()).pathname))
  // Direct links to the index are usable before the rest of the homepage arrives.
  let resume!: () => void
  const ready = new Promise<void>((resolve) => (resume = resolve))
  await p.route('**/home.js?*', async (route) => {
    await ready
    await route.continue()
  })
  try {
    await p.goto(url + '/#index', { waitUntil: 'commit' })
    const first = p.locator('.rows .speech-plate .plate-photo img')
    await first.locator('..').scrollIntoViewIfNeeded()
    await first.waitFor()
    await first.evaluate((image: HTMLImageElement) => image.decode())
    assert.match(await first.evaluate((image: HTMLImageElement) => image.currentSrc), /-486\.webp$/)
  } finally {
    resume()
  }
  await p.waitForLoadState()
  for (const id of Object.keys(catalog)) {
    const image = p.locator('#work-' + id + ' .plate-photo img')
    await image.locator('..').scrollIntoViewIfNeeded()
    await image.waitFor()
    await p.waitForFunction((id) => {
      const photo = document.querySelector<HTMLImageElement>('#work-' + id + ' .plate-photo img')!
      return photo.complete && photo.naturalWidth > 0 && !photo.classList.contains('waiting-for-art')
    }, id)
    assert.equal(
      await image.evaluate((i: HTMLImageElement) => i.currentSrc),
      url + '/images/' + id + '-486.webp',
    )
  }
  for (const { art, slug } of work) {
    assert.ok(!requested.has('/images/' + art + '.webp'))
    assert.ok(!requested.has('/images/' + slug + '-900.webp'))
  }
  // Switching out of the index must upgrade the same image on a high-density phone.
  await p.locator('[data-view=grid]').click()
  await p.waitForFunction((art) => {
    const img = document.querySelector<HTMLImageElement>('.speech-plate .plate-photo img')!
    return img.complete && img.naturalWidth > 0 && img.currentSrc.endsWith('/images/' + art + '.webp')
  }, work[0].art)
}

export async function tryChapters(p: Page, url: string, l: Lang) {
  const before = p.viewportSize()!
  await p.setViewportSize({ width: 360, height: 690 })
  const speech = url + projectPath(l, 'chinese-pronunciation-master')
  const menu = p.locator('.reading-line [data-guide]')
  const items = p.locator('.chapter-items')
  const dialog = p.locator('.directory')
  await p.goto(speech + '#decoder')
  await p.locator('.on-page [href="#decoder"][aria-current]').waitFor({ state: 'attached' })
  await menu.press('Enter')
  await items.waitFor()
  const targets = (selector: string) =>
    p.locator(selector).evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')))
  assert.deepEqual(await targets('.chapter-items a'), await targets('.on-page a[href^="#"]'))
  await p.keyboard.press('ArrowDown')
  assert.equal(await items.locator('a:focus').getAttribute('href'), '#decoder')
  await p.keyboard.press('ArrowRight')
  assert.equal(await items.locator('a:focus').getAttribute('href'), '#aspiration')
  await p.keyboard.press('Enter')
  await dialog.waitFor({ state: 'hidden' })
  await p.waitForURL(speech + '#aspiration')
  await p.locator('.on-page [href="#aspiration"][aria-current]').waitFor({ state: 'attached' })
  await menu.click()
  assert.equal(await items.locator('[aria-current]').getAttribute('href'), '#aspiration')
  await p.keyboard.press('Escape')
  await p.locator('.reading-line [data-guide]:focus').waitFor()
  await p.goto(url + root(l) + '#about')
  await menu.click()
  await dialog.locator('.folio-results').click()
  await p.locator('.findings:visible').waitFor()
  await menu.click()
  await dialog.locator('.chapter-menu a[href="#top"]').click()
  await p.waitForFunction(() => scrollY < 2)
  await p.setViewportSize(before)
}
