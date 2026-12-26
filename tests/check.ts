import assert from 'node:assert/strict'
import './line'
import './voice'
import './match'
import './plan'
import './town'
import './reach'
import './sketchbook'
import './go'
import './piano'
import './tram'
import './ledger'
import './studies'
import { studios } from '../content/studios'
import { catalog, topics } from '../content/catalog'
import { tours } from '../src/code/tours'
import { commandMarkup } from '../src/code/command'
import { sheetProjects } from '../content/sheet'
import { lines, pathFor } from '../src/tram/lines'
import './continuity'
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { bi, profile } from '../content/profile'
import { article } from '../src/articles'
import { projects, work } from '../content/projects'
import { shiftChapters } from '../content/projects/factory'
import { esc, root, url, pdf, projectPDF } from '../src/html'
import { inspect } from '../src/reach/geometry'
import { simulate, floorPlan, pitch } from '../src/models'
import { trips } from '../content/route-map'
import { tones, comparison } from '../content/demos'

// A new written project can be added without a demo, bespoke layout or CV entry.
for (const l of ['en', 'zh'] as const) {
  const item = bi('Test & inspect', '檢查')
  const html = article(l, {
    slug: 'sample',
    art: 'voice-room',
    title: item,
    area: item,
    short: item,
    intro: item,
    role: item,
    tools: 'Test',
    story: [
      { heading: item, text: item },
      { heading: item, text: item, image: { file: 'example.jpg', alt: item, width: 100, height: 60 } },
    ],
  })
  assert.doesNotMatch(html, /undefined|href="#demo"|tram\/#/)
  assert.ok(html.includes('class="next" href="' + url(l, work[0].slug) + '"'))
  assert.equal(html.match(/class="spread"/g)?.length, 2)
  assert.ok(
    html.includes('src="/images/example.jpg" alt="' + (l === 'en' ? 'Test &amp; inspect' : '檢查') + '"'),
  )
}

assert.deepEqual(Object.keys(catalog).sort(), [...work, ...studios].map((p) => p.slug).sort())
assert.equal(new Set(sheetProjects).size, 5)
for (const id of sheetProjects) assert.ok(tours.some((project) => project.id === id))
assert.equal(
  commandMarkup('node "<tag>&" --move=-10,0'),
  'node &quot;&lt;tag&gt;&amp;&quot; <span>--move=-10,0</span>',
)
assert.deepEqual(
  Object.keys(catalog)
    .filter((slug) => catalog[slug].topics.includes('code'))
    .sort(),
  tours.map((project) => project.slug).sort(),
)
for (const entry of Object.values(catalog)) {
  assert.ok(entry.topics.length && entry.topics.every((id) => Object.hasOwn(topics, id)))
  assert.equal(new Set(entry.topics).size, entry.topics.length)
}
const files = readdirSync('dist', { recursive: true, encoding: 'utf8' })
const contact = readFileSync('dist/documents/Kuan-Ting-Lu.vcf', 'utf8')
assert.ok(contact.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'))
assert.ok(contact.includes('FN:' + profile.name.en + ' (' + profile.name.zh + ')\r\n'))
assert.ok(contact.includes('URL:' + profile.site + '/\r\n'))
assert.deepEqual(
  contact.split('\r\n').filter((field) => field.startsWith('EMAIL')),
  ['EMAIL;TYPE=INTERNET,PREF:' + profile.primary, 'EMAIL;TYPE=INTERNET,WORK:' + profile.academic],
)
assert.doesNotMatch(contact, /^TEL|^ADR/m)
assert.ok(contact.split('\r\n').every((line) => Buffer.byteLength(line) <= 75))
assert.ok(contact.endsWith('END:VCARD\r\n'))
const pages = files.filter((f) => f.endsWith('.html'))
assert.equal(pages.length, (projects.length + studios.length + lines.length + 3) * 2 + 1)
assert.ok(pages.includes('404.html'))
assert.doesNotMatch(readFileSync('dist/sitemap.xml', 'utf8'), /404\.html/)
for (const locale of ['en', 'zh'] as const) {
  const html = readFileSync('dist' + root(locale) + 'index.html', 'utf8')
  for (const term of [
    profile.name.en,
    profile.name.zh,
    profile.university[locale],
    profile.academic,
    profile.primary,
    profile.github,
    locale === 'en' ? 'New Taipei City Government Commendation' : '新北市政府獎狀',
    'I928950',
    '/images/geneva-gold.jpg',
    '/images/medal-preview.jpg',
    '/images/geneva.jpg',
    '/images/taipei.webp',
    ...work.map((p) => url(locale, p.slug)),
    ...studios.map((p) => url(locale, p.slug)),
    ...studios.map((p) => url(locale, p.slug) + '#demo'),
    ...lines.map((k) => root(locale) + pathFor(k)),
  ])
    assert.ok(html.includes(term), term)
  assert.match(readFileSync('dist' + pdf(locale), 'latin1').slice(0, 8), /^%PDF-1\./)
  assert.match(readFileSync('dist' + projectPDF(locale), 'latin1').slice(0, 8), /^%PDF-1\./)
  const sheetLink = 'href="' + projectPDF(locale) + '" download'
  assert.ok(html.includes(sheetLink))
  assert.ok(readFileSync('dist' + root(locale) + 'code/index.html', 'utf8').includes(sheetLink))
  const shift = readFileSync('dist/media/shift-' + locale + '.vtt', 'utf8')
  const cues = Array.from(shift.matchAll(/^00:(\d+\.\d+) -->/gm), (match) => Number(match[1]))
  assert.equal(cues.length, shiftChapters.length)
  const factory = readFileSync('dist' + url(locale, work[1].slug) + 'index.html', 'utf8')
  const notes = [...factory.matchAll(/<\/time>(.*?)<\/li>/g)].map((m) => m[1])
  const captions = shift
    .trim()
    .split(/\r?\n\r?\n/)
    .slice(1)
  assert.deepEqual(
    notes,
    captions.map((block) => esc(block.split(/\r?\n/).slice(1).join(' '))),
  )
  assert.ok(factory.includes('href="/media/shift-' + locale + '.vtt" download'))
  assert.deepEqual(
    cues.slice(1),
    shiftChapters.slice(1).map((c) => c.start),
  )
  const speech = readFileSync('dist' + url(locale, work[0].slug) + 'index.html', 'utf8')
  assert.ok(speech.includes('/images/geneva-gold.jpg') && speech.includes('/images/medal-preview.jpg'))
  for (const asset of ['sentence.mp4', 'sentence.jpg', 'sentence-en.vtt', 'sentence-zh.vtt']) {
    assert.ok(speech.includes('/media/' + asset) && existsSync('dist/media/' + asset), asset)
  }
  const subtitles = readFileSync('dist/media/sentence-' + locale + '.vtt', 'utf8')
  assert.match(subtitles, /^WEBVTT/)
  assert.match(subtitles, /wǒ xiǎng xué zōng wén/)
  assert.match(subtitles, /wǒ xiǎng xué zhōng wén/)
  assert.equal(comparison[0].region[locale], locale === 'en' ? 'Control group' : '國人對照組')
  for (const group of comparison) {
    assert.ok(speech.includes(group.region[locale]))
    for (const score of group.values) assert.ok(speech.includes(score.toFixed(2)))
  }
}
assert.deepEqual(
  comparison.map(({ values }) => values),
  [
    [0.9, 0.57, 0.56],
    [0.79, 0.4, 0.42],
    [0.91, 0.61, 0.61],
    [0.67, 0.27, 0.22],
  ],
)
assert.ok(existsSync('dist/images/taipei-night.webp'))
const previews = new Set<string>()
// Standalone numbers still fail the check. Decimal parts of numeric scores
// can start with 09 and have exactly ten digits in the run table.
const mobile = /\+886 |(?<!\d\.)\b09\d{8}\b/
assert.match('tel:0900000000', mobile)
assert.match('call +886 900', mobile)
assert.doesNotMatch('123.0900000000', mobile)
let checked = 0
for (const name of pages) {
  const html = readFileSync('dist/' + name, 'utf8')
  const preloads = [...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1])
  const editor =
    /class="(voice-lab|line-lab|inspection|plan-lab|town-lab)"/.test(html) || html.includes(' data-study=')
  assert.equal(preloads.filter((file) => file.startsWith('/controller-')).length, Number(editor), name)
  assert.equal(preloads.length, new Set(preloads).size)
  assert.ok(
    preloads.every((file) => statSync('dist' + file).size < 50000),
    name,
  )
  if (name === '404.html') {
    assert.match(html, /<meta name="robots" content="noindex">/)
    assert.doesNotMatch(html, /rel="canonical"|<base\b/)
    assert.equal(html.match(/<h1>/g)?.length, 2)
    for (const l of ['en', 'zh'] as const) {
      for (const item of [...work, ...studios]) assert.ok(html.includes('href="' + url(l, item.slug) + '"'))
      for (const path of ['#index', 'code/', ...lines.map(pathFor)])
        assert.ok(html.includes('href="' + root(l) + path + '"'))
    }
  } else {
    assert.equal(html.match(/<h1>/g)?.length, 1, name)
    assert.ok(html.includes('hreflang="zh-Hant"') && html.includes('rel="canonical"'), name)
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
    assert.ok(image?.startsWith(profile.site + '/images/social-') && image.endsWith('.jpg'), name)
    assert.ok(image && !previews.has(image), 'Missing or repeated social preview for ' + name)
    previews.add(image)
    assert.equal(html.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1], image)
    const file = readFileSync('dist' + new URL(image).pathname)
    assert.equal(file.readUInt16BE(0), 0xffd8)
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  assert.equal(ids.length, new Set(ids).size, name)
  assert.doesNotMatch(html, /undefined|FIXME|localhost|127\.0\.0\.1|file:\/\/|[A-Z]:\\/i)
  assert.doesNotMatch(html, mobile)
  for (const [, sources] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const entry of sources.split(',')) {
      const [path, width] = entry.trim().split(/\s+/)
      assert.match(path, /^\/images\/[\w/-]+\.webp$/)
      assert.match(width, /^\d+w$/)
      assert.ok(existsSync('dist' + path), name + ' ' + path)
      if (width === '486w') assert.ok(statSync('dist' + path).size < 64000, path)
    }
  }
  for (const [, attribute, value] of html.matchAll(/(href|src|data-href)="([^"]+)"/g)) {
    if (name === '404.html') assert.match(value, /^(?:\/(?!\/)|#(?:en|zh)$)/, 'Deep 404 link ' + value)
    if (value.startsWith('mailto:')) {
      assert.ok([profile.primary, profile.academic].includes(value.slice(7)))
      continue
    }
    const target = new URL(value, profile.site + '/' + name.replaceAll('\\', '/'))
    assert.equal(target.protocol, 'https:')
    if (target.origin !== profile.site) continue
    const dest = resolve('dist', '.' + target.pathname + (target.pathname.endsWith('/') ? 'index.html' : ''))
    assert.ok(
      dest.startsWith(resolve('dist') + sep) && existsSync(dest),
      name + ' ' + attribute + ' ' + value,
    )
    if (target.hash)
      assert.ok(readFileSync(dest, 'utf8').includes('id="' + target.hash.slice(1) + '"'), value)
    checked++
  }
}
assert.equal(
  trips.reduce((s, t) => s + t.points.split(' ').length - 2, 0),
  100,
)
assert.ok(trips.every((t) => t.load <= 200))
assert.deepEqual(inspect({ x: 0, y: 0, angle: 0 }).inside, [true, true])
assert.deepEqual(inspect({ x: 14, y: 0, angle: 0 }).inside, [true, true])
assert.deepEqual(inspect({ x: -28, y: 0, angle: 0 }).inside, [true, false])
assert.deepEqual(inspect({ x: 29, y: 0, angle: 0 }).inside, [false, false])
assert.equal(floorPlan(1.7).pass, false)
assert.deepEqual(floorPlan(1.8), { pass: true, banks: 2, count: 12 })
assert.equal(floorPlan(4.1).count, 6)
assert.deepEqual(simulate(11, false).completed, [20, 10, 9])
assert.deepEqual(simulate(3, false).completed, [20, 19, 13])
for (let sec = 3; sec <= 15; sec++) {
  const base = simulate(sec, false),
    paused = simulate(sec, true)
  assert.ok(paused.completed[2] <= base.completed[2])
  for (const [start, end] of paused.spans[1]) assert.ok(end <= 48 || start >= 68)
  for (const run of [base, paused]) {
    const [n, m, k] = run.completed
    assert.ok(n >= m && m >= k)
    for (const spans of run.spans)
      for (const [i, [start, end]] of spans.entries()) {
        assert.ok(start < end && end <= 120 && start >= (i === 0 ? 0 : spans[i - 1][1]))
      }
  }
}
for (const { hz } of tones)
  assert.deepEqual(
    [0, 0.5, 1].map((x) => pitch(hz, x)),
    hz,
  )
console.log(
  `${pages.length - 1} pages and 404 map, ${checked} internal references, profile, files and demo calculations passed.`,
)
