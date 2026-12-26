import { bank } from './branches'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, cpSync, rmSync } from 'node:fs'
import { build, transform } from 'esbuild'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { profile, type Lang } from '../content/profile'
import { page, root } from '../src/html'
import { junction } from '../src/sketchbook/junction'
import { sweepCSV } from '../src/reach/sweep'
import { landscape } from './dusk'
import { captions } from '../src/reel'
import { home } from '../src/home'
import { lost } from '../src/lost'
import { codeIntro, codePage, codeTitle } from '../src/code/page'
import { guide } from '../src/guide'
import { article, researchPage } from '../src/articles'
import { research } from '../content/research'
import { studios } from '../content/studios'
import { chapters } from '../src/studies/registry'
import { studyPage } from '../src/studies/page'
import { projects } from '../content/projects'
import { tram } from '../src/tram/markup'
import { lines, pathFor } from '../src/tram/lines'
import { title as tramTitle, description as tramSummary } from '../src/tram/route'

function write(file: string, body: string) {
  mkdirSync(dirname('dist/' + file), { recursive: true })
  writeFileSync('dist/' + file, body)
}
rmSync('dist', { recursive: true, force: true })
cpSync('public', 'dist', { recursive: true })
// Keep the previously published score link working.
copyFileSync('public/documents/Taipei-at-Dusk.pdf', 'dist/documents/Taipei-in-Four-Tones.pdf')
const manrope = 'node_modules/@fontsource-variable/manrope'
copyFileSync(manrope + '/files/manrope-latin-wght-normal.woff2', 'dist/fonts/manrope.woff2')
copyFileSync(manrope + '/LICENSE', 'dist/fonts/manrope-LICENSE.txt')
copyFileSync('node_modules/three/LICENSE', 'dist/three-LICENSE.txt')
write(
  'mediabunny-LICENSE.txt',
  'Mediabunny 1.66.8 · MPL 2.0\nUnmodified source at https://www.npmjs.com/package/mediabunny/v/1.66.8\n\n' +
    readFileSync('node_modules/mediabunny/LICENSE', 'utf8'),
)
write('images/junction.svg', junction())
write('documents/stop-positions.csv', sweepCSV())
write(
  'documents/Kuan-Ting-Lu.vcf',
  [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Lu;Kuan-Ting;;;',
    `FN:${profile.name.en} (${profile.name.zh})`,
    'ORG:' + profile.university.en,
    'TITLE:' + profile.degree.en,
    'EMAIL;TYPE=INTERNET,PREF:' + profile.primary,
    'EMAIL;TYPE=INTERNET,WORK:' + profile.academic,
    'URL:' + profile.site + '/',
    'END:VCARD',
    '',
  ].join('\r\n'),
)
write('images/rail/evening.svg', landscape())
write('images/rail/harbor-bank.svg', bank(true))
write('images/rail/mountain-bank.svg', bank(false))
// The shell stays warm across chapters. Each project brings just its own
// diagrams and controls, and the ride has its own full-page composition.
const base = ['fonts', 'tokens', 'site']
const sheets: Record<string, string[]> = {
  site: [...base, 'navigation', 'guide', 'articles', 'extras', 'contact'],
  home: [
    'window',
    'tableau',
    'boarding',
    'fare',
    'river',
    'branches',
    'gallery',
    'work',
    'finder',
    'findings',
    'cinema',
    'reel',
    'sketchbook',
    'awards',
    'about',
    'piano',
  ],
  chapter: ['instruments', 'command', 'cover', 'posters', 'chapters'],
  voice: ['cinema', 'voice', 'listening', 'recognition', 'booth'],
  line: ['line', 'timing', 'sheet', 'film', 'comparison'],
  town: ['town', 'postcard'],
  plan: ['plan', 'proposal'],
  reach: ['reach', 'research'],
  code: ['command', 'code'],
  lost: [...base, 'lost'],
  tram: [...base, 'fare', 'tram', 'interchange', 'timetable'],
}
for (const id of Object.keys(chapters)) sheets[id] = [id]
sheets.study = ['study']
const revision = createHash('sha256')
for (const [name, files] of Object.entries(sheets)) {
  const input = files.map((file) => readFileSync('src/styles/' + file + '.css', 'utf8')).join('\n')
  const { code } = await transform(input, { loader: 'css', minify: true })
  write(name + '.css', code)
  revision.update(code)
}
function pageStyles(path: string, controller?: string) {
  if (controller === 'tram') return ['tram']
  if (!path) return ['site', 'home']
  if (path === 'code/') return ['site', 'code']
  if (controller && controller in chapters) return ['site', 'chapter', 'study', controller]
  return controller ? ['site', 'chapter', controller] : ['site', 'chapter']
}
// One worker, loaded only on an explicit request to solve the routing case.
const {
  outputFiles: [program],
} = await build({
  entryPoints: ['src/delivery/worker.ts'],
  bundle: true,
  write: false,
  minify: true,
  target: 'es2020',
})
const workerName = 'swarm-' + createHash('sha256').update(program.contents).digest('hex').slice(0, 10) + '.js'
write(workerName, program.text)
const { metafile } = await build({
  define: {
    SWARM_WORKER: JSON.stringify('/' + workerName),
    SHARE_ORIGIN: JSON.stringify(process.argv.includes('--presentation') ? profile.site : ''),
  },
  metafile: true,
  entryPoints: { home: 'src/browser/home.ts', app: 'src/browser/app.ts', tram: 'src/tram/controller.ts' },
  bundle: true,
  outdir: 'dist',
  splitting: true,
  minify: true,
  format: 'esm',
  target: 'es2020',
  legalComments: 'linked',
})
// One page has at most one demo. Fetch its controls with the markup, without
// pulling in the other projects, WebGL or audio before they are requested.
const controllers = { tones: 'voice', line: 'line', plan: 'plan', memory: 'town' }
function preload(path: string, controller?: string) {
  const main = controller === 'tram' ? 'dist/tram.js' : path ? 'dist/app.js' : 'dist/home.js'
  const files = new Set([main])
  if (controller && controller !== 'tram') {
    const folder = controller === 'studio' ? 'cinema' : controller === 'dpasa' ? 'search' : controller
    const entry = Object.keys(metafile.outputs).find(
      (key) => metafile.outputs[key].entryPoint === 'src/' + folder + '/controller.ts',
    )
    if (!entry) throw new Error('Missing demo module for ' + controller)
    files.add(entry)
  }
  for (const file of files) {
    for (const dep of metafile.outputs[file].imports) if (dep.kind === 'import-statement') files.add(dep.path)
  }
  files.delete(main)
  return [...files].map((name) => name.slice('dist'.length))
}
const opening = (
  await build({
    entryPoints: ['src/browser/opening.ts'],
    write: false,
    bundle: true,
    format: 'iife',
    target: 'es2020',
    minify: true,
  })
).outputFiles[0].text
const links: string[] = []
const version = revision
  .update(readFileSync('dist/app.js'))
  .update(readFileSync('dist/home.js'))
  .update(readFileSync('dist/tram.js'))
  .digest('hex')
  .slice(0, 10)
write('404.html', lost(version))
for (const l of ['en', 'zh'] as Lang[]) {
  write('media/studio-' + l + '.vtt', captions(l))
  function add(path: string, title: string, desc: string, markup: string, controller?: string) {
    const location = root(l) + path
    links.push(profile.site + location)
    write(
      location.slice(1) + 'index.html',
      page(
        l,
        path,
        title,
        desc,
        markup,
        version,
        opening,
        preload(path, controller),
        pageStyles(path, controller),
        controller === 'tram' ? '' : guide(l, path, markup),
      ),
    )
  }
  add('', '', profile.intro[l] + ' ' + profile.degree[l] + ' · ' + profile.university[l], home(l))
  add('research/', research.title[l], research.overview[l], researchPage(l), 'reach')
  add('code/', codeTitle[l], codeIntro[l], codePage(l))
  for (const line of lines)
    add(pathFor(line), tramTitle(l, line), tramSummary(l, line), tram(l, line), 'tram')
  for (const p of studios) {
    const render = chapters[p.id]
    add('projects/' + p.slug + '/', p.title[l], p.short[l], studyPage(l, p, render(l)), p.id)
  }
  for (const p of projects)
    add('projects/' + p.slug + '/', p.title[l], p.short[l], article(l, p), p.demo && controllers[p.demo])
}
write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    links.map((link) => '<url><loc>' + link + '</loc></url>').join('') +
    '</urlset>',
)
write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + profile.site + '/sitemap.xml\n')
console.log(links.length + ' static pages built.')
