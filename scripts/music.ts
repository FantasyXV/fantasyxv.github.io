import { copyFileSync } from 'node:fs'
import { browser } from './chromium'
import { preview } from './preview.mjs'
import { clefs, height, measureInk } from '../src/piano/engraving'
import { contours } from '../src/piano/score'
import { profile } from '../content/profile'

// Reprint the actual browser notation as four two-bar systems on A4.
const address = profile.site + '/#score'
const names = ['Level', 'Rising', 'Dipping', 'Falling']
function system(n: number) {
  const width = n === 0 ? 426 : 440
  const start = n === 0 ? 92 : 64
  function bar(i: number, side: number) {
    const symbol = `<g transform="translate(${width * 0.5 - 10} 13)">
     <text class="tone" text-anchor="end" x="-5" y="10">${contours[i % 4][0]}</text><path transform="translate(2 -5)" stroke="currentColor" stroke-linecap="round" d="${contours[i % 4][1]}" fill="none" stroke-width="2.4"/>
   </g>`
    const expression = i === 7 ? '<text x="42" y="22" class="style">rit.</text>' : ''
    return `<g transform="translate(${start + width * side} 0)">
       ${measureInk(i, width)}
       <g class="accent"><text x="6" y="22" class="number">${i + 1}</text>${symbol}</g>
       ${expression}
       ${i === 0 || i === 4 ? `<text x="10" y="133" class="loud">${i === 0 ? 'p' : 'mp'}</text>` : ''}
   </g>`
  }
  return `<svg class="staff" viewBox="0 0 945 ${height + 6}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bars ${n + 1} and ${n + 2}">
    ${clefs(n === 0)}${bar(n, 0)}${bar(n + 1, 1)}</svg>`
}

const music = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Taipei in Four Tones · Piano score</title>
<link rel="stylesheet" href="/site.css">
<style>
@page{margin:0;size:A4;}
html,body{background:white;color:var(--print);color-scheme:light;print-color-adjust:exact}
body{width:210mm;margin:0; font-family:var(--text);font-size:10pt}
main{height:296.5mm;padding:13mm 15.5mm 12.5mm;display:flex;flex-direction:column}
header,.brow,.tempo,footer,ul,li{display:flex;align-items:center;justify-content:space-between}
.brow{padding-bottom:3mm;border-bottom:.28mm solid var(--print);font-size:9pt;font-weight:680;letter-spacing:.14em}
.brow span:lang(zh-Hant){font:600 12pt var(--book);letter-spacing:.36em}
header{margin:5mm 0 3.7mm}
h1{font:470 34pt/1.13 var(--book);letter-spacing:-.038em;white-space:nowrap}
h1 em{font-weight:430;color:var(--copper)}
p{color:var(--graphite);line-height:1.38;max-width:100%}
h1+p{font-size:10.3pt;margin-top:1.8mm;letter-spacing:-.02em}
ul{list-style:none;padding:0;margin:0;gap:4.5mm;justify-content:start}
li{gap:1.8mm;font-size:9.5pt;color:var(--graphite)}
li strong{color:var(--copper);font-weight:690}
.tempo {margin-top:5.8mm;font:500 12pt/1.16 var(--book)}
.tempo span{display:flex;align-items:center;gap:.8mm}
.tempo svg{width:4mm;height:6.2mm;margin-left:1.2mm}
.tempo i{font-size:11.5pt}
.clef-book{display:flex;flex-direction:column;justify-content:space-between;flex:1;margin:2mm 0 7mm}
.staff{width:100%;height:auto;overflow:visible;}
.staff text{fill:currentColor;font-size:17px;font-weight:550;font-family:var(--text)}
.staff .accent{color:var(--copper)}
.staff .tone{font-size:23px;font-weight:700}
.staff .style,.staff .loud{font-size:22px;font-style:italic;font-weight:500;font-family:var(--book)}
.staff .loud{font-size:25px;font-weight:670}
footer{border-top:.26mm solid var(--print);padding-top:3.1mm;gap:6mm;color:var(--graphite);font-size:8.4pt;background:white}
a{color:var(--copper);font-weight:670;white-space:nowrap}
.sigil{width:35mm;height:19mm;color:var(--copper)}
</style></head><body><main>
<div class="brow"><span>SOLO PIANO</span><span lang="zh-Hant">臺北四聲</span></div>
<header><div><h1>Taipei in <em>Four Tones</em></h1>
<p>The right hand traces the four tones of Mandarin twice.</p></div>
<svg class="sigil" viewBox="0 0 166 90" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true">
<path d="M1 63L29 38L39 45L56 32L94 62M18 63L43 45L51 50L65 41L91 64L105 50M9 70L13 70M18 70H45M50 70H78M84 70H133M139 70H165M32 75H107M119 75H149M78 80H112"/>
<path d="M3 67H34V62H42V55H46V65H52V59H61V50H68V67H82V56H88V61H95V46H98V53H104L106 46H117L119 61H128V51H135V42H140V48H145V63H156V58H162V67"/>
<path d="M111 3V12M109 18V12H113V18M107 23V18H115V23"/>
${Array.from({ length: 8 }, (_, i) => `<path d="M104 ${22 + 3 * i}h14l-1 3h-12Z"/>`).join('')}
<path d="M71 11a9 9 0 1 0 12 10A12 12 0 0 1 71 11Z"/>
</svg>
</header>
<ul>${names.map((label, i) => `<li><strong>${contours[i][0]}</strong> ${label}</li>`).join('')}</ul>
<div class="tempo"><span>Andante <svg viewBox="0 0 20 32" aria-label="Dotted quarter">
<ellipse cx="6" cy="24" rx="5.8" ry="3.95" transform="rotate(-19 6 24)" fill="currentColor"/>
<path d="M11 23V1" stroke="currentColor" stroke-width="1.4"/><circle cx="17" cy="23" r="2" fill="currentColor"/></svg> = 56</span><i>dolce, con pedale</i></div>
<div class="clef-book">${[0, 2, 4, 6].map(system).join('')}</div>
<footer><span>A piano study made for Kuan-Ting Lu’s portfolio.</span><a href="${address}">${address.slice(8)}</a></footer>
</main></body></html>`

const { server, url } = await preview()
const chrome = await browser()
try {
  const page = await chrome.newPage()
  await page.goto(url + '/robots.txt')
  await page.emulateMedia({ media: 'print' })
  await page.setContent(music)
  await page.evaluate(() => document.fonts.ready)
  if ((await page.locator('[data-head]').count()) !== 79) throw Error('Incomplete score')
  const overflow = await page.evaluate(
    () =>
      document.querySelector('footer')!.getBoundingClientRect().bottom >
      document.querySelector('main')!.getBoundingClientRect().bottom - 32,
  )
  if (overflow) throw Error('Score extends beyond the printable page')
  const path = '/documents/Taipei-in-Four-Tones.pdf'
  await page.pdf({ path: 'public' + path, preferCSSPageSize: true, printBackground: true, tagged: true })
  copyFileSync('public' + path, 'dist' + path)
} finally {
  await chrome.close()
  server.close()
}
