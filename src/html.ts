import { profile, type Lang } from '../content/profile'

const paths = {
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-2 4.5 6 6',
  code: 'm7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  locate: 'M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 2v5m0 10v5M2 12h5m10 0h5M12 12h.01',
  stones: 'M6 3V8M3 12h6M6 16v5m8-9h7M17 3v9M12 6h9M3 6h6m8 9a3 3 0 1 1-.01 0M6 9a3 3 0 1 1-.01 0',
  ticket: 'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6zm13 1v2m0 3v2m0 3v2M7 10h4m-4 4h2',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  tram: 'M5 18V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11H5zm0-6h14M12 5v7M8 18l-3 4m11-4 3 4M8 15h.01M16 15h.01M9 2h6m-3 0v3',
  belt: 'M5 11h14a4 4 0 1 1 0 8H5a4 4 0 1 1 0-8Zm0 4h.1M12 15h.1M19 15h.1M7 11V4h9v7m-4-7v2',
  joint:
    'M3 21h11m-9 0v-3a4 4 0 1 1 8 0v3M6 14V7m4 7V9m1.5-4 6.3 3M10 8l6 3m2.5.5v1.8l-2.1 2.2v2.2m2.1-4.4 2.3 2.2v2.2M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 10a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z',
  houses: 'm2 11 8-7 8 7M4 9v11h12V9m-8 11v-6h4v6m1-13 2-2 7 6m-2-1v10h-4',
  layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  link: 'm10 14 4-4M9 7l2-2a5.6 5.6 0 0 1 8 8l-2 2M15 17l-2 2a5.6 5.6 0 0 1-8-8l2-2',
  copy: 'M9 8h11v13H9zM15 5V3H4v13h2',
  check: 'M4 12l5 5L20 6',
  moon: 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  cube: 'm12 2 9 5v10l-9 5-9-5V7zm0 10 9-5m-9 5L3 7m9 5v10',
  music:
    'M9 18V5l11-2v13M9 8l11-2M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0m11-2a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  up: 'M12 19V5m-6 6 6-6 6 6',
  down: 'M12 4v16m-7-7 7 7 7-7',
  external: 'M5 19 19 5M6 5h13v13',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  print: 'M6 8V3h12v5M6 18H2V8h20v10h-4M6 14h12v7H6zM17 11h1',
  qr: 'M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm9-12v6M3 12h3m3 0h3v3h3v-3h6M12 18h3v3h-3zm6-3h3v3m-3 0v3h3',
  person: 'M3 21a7 7 0 0 1 14 0M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM19 6v6m-3-3h6',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
  cap: 'm2 9 10-5 10 5-10 5L2 9m4 2.5V17q6 4 12 0v-5.5m4-2.5v6',
  menu: 'M3 8h18M3 16h18',
  close: 'M5 5l14 14M19 5 5 19',
  play: 'M7 4 20 12 7 20z',
  stop: 'M6 6h12v12H6z',
  pause: 'M8 5v14m8-14v14',
  reset: 'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  orbit: 'M4 9c-5 4 0 8 8 8s13-4 8-8M9 14l3 3-3 3M7 6l5-3 5 3v6l-5 3-5-3zM7 6l5 3 5-3M12 9v6',
  expand: 'M8 3H3v5m13-5h5v5m0 8v5h-5M8 21H3v-5',
  zoom: 'M17 17l4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M7 10.5h7m-3.5-3.5v7',
  shrink: 'M17 17l4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M7 10.5h7',
  clear: 'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7',
  hint: 'M9 17h6M10 21h4M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9m-3-4V9',
  plus: 'M4 12h16m-8-8v16',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  list: 'M3 5h18M3 12h18M3 19h18',
  audio: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  lantern:
    'M5 4Q12 1 19 4L18 14 15 19H9L6 14ZM5 4Q12 7 19 4M6 14Q12 16 18 14M9 5 10 15 11 19M15 5 14 15 13 19M12 19v3',
  left: 'M19 12H5m6-6-6 6 6 6',
  redo: 'M20 11H10a5 5 0 0 0 0 10h3M14 5l6 6-6 6',
  turn: 'M20 10A8 8 0 1 0 18 18M20 4v6h-6',
  undo: 'M4 11h10a5 5 0 0 1 0 10h-3M10 5l-6 6 6 6',
  minus: 'M5 12h14',
  restart: 'M5 5v14M19 5 9 12l10 7z',
  forward: 'M19 5v14M5 5l10 7-10 7z',
  plan: 'm2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15',
  collapse: 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',
  edit: 'm15 5 4 4M4 20l4.5-1L21 6.5 17.5 3 5 15.5Z',
  trace: 'M3 17h4V7h5v10h5v-6h4',
  telescope: 'M19 2L22 9L9 12L7 8ZM7 9L3 11L4 13L9 12M12 12V21M6 21L12 12L18 21M15 4L17 10',
  steps: 'M3 4v16h18M3 16h5v-4h5V8h5V4h3',
  chevron: 'm6 9 6 6 6-6',
  sound: 'M3 10v4M7 6v12m5-15v18m5-14v10m4-7v4',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.3',
  mic: 'M8 11V6a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6',
  pages: 'M3 4h18v16H3zm8 0v16m4-11h3m-3 4h3',
}
export function icon(id: keyof typeof paths) {
  return `<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="${id === 'play' || id === 'stop' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
}
export const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export const root = (l: Lang) => (l === 'zh' ? '/zh/' : '/')
export const url = (l: Lang, slug: string) =>
  root(l) + (slug === 'research' ? 'research/' : 'projects/' + slug + '/')
export const socialImage = (l: Lang, slug = '') => '/images/social-' + l + (slug ? '-' + slug : '') + '.jpg'
// Keep the preload and the rendered desk on the same image, including the mobile crop.
export const skyline = {
  srcset: '/images/taipei-1440.webp 1440w, /images/taipei.webp 1774w',
  sizes: '(max-width: 760px) min(162vw, 56rem), 1774px',
}
export const pdf = (l: Lang) => '/documents/Kuan-Ting-Lu-CV' + (l === 'zh' ? '-zh' : '') + '.pdf'
export const projectPDF = (l: Lang) => '/documents/Kuan-Ting-Lu-Projects' + (l === 'zh' ? '-zh' : '') + '.pdf'
export function projectDownload(l: Lang) {
  const t = switchLang(l)
  return `<a class="project-download" href="${projectPDF(l)}" download>${icon('download')}${t('Download project sheet (PDF)', '下載作品摘要（PDF）')}</a>`
}
export const contactPrint = (l: Lang) => '/documents/Kuan-Ting-Lu-card' + (l === 'zh' ? '-zh' : '') + '.jpg'
export const switchLang = (l: Lang) => (en: string, zh: string) => (l === 'en' ? en : zh)
export function studyLink(l: Lang, title: string, chapter = 'demo') {
  const t = switchLang(l)
  return `<div class="study-link" data-link-to="${chapter}">
    <button type="button" data-copy-demo hidden>${icon('link')}<span>${title}</span></button>
    <input data-manual-link type="text" readonly hidden aria-label="${t('Copy this link', '請複製連結')}">
    <span role="status" data-link-result></span>
  </div>`
}
export const outside = (link: string, label: string) =>
  `<a class="out" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${label} ${icon('external')}</a>`
export function header(l: Lang, path: string) {
  const t = switchLang(l),
    home = root(l),
    other = l === 'en' ? 'zh' : 'en'
  return `<a class="skip" href="#main">${t('Skip to content', '跳至主要內容')}</a>
  <header class="top wrap" id="top">
    <a class="brand${path ? ' signed-brand' : ''}" href="${home}" aria-label="${profile.name[l]} · ${t('Home', '首頁')}"><img src="/favicon.svg" alt="" width="54" height="40">${path ? `<span>${profile.name[l]}</span>` : ''}</a>
    <nav id="nav" aria-label="${t('Main', '主選單')}">
      <a href="${home}#projects">${t('Projects', '作品')}</a>
      <button class="browse" hidden data-guide aria-haspopup="dialog" aria-label="${t('Browse projects', '瀏覽作品')}" title="${t('Browse projects', '瀏覽作品')}">${icon('chevron')}</button>
      <a href="${home}research/" ${path === 'research/' ? 'aria-current="page"' : ''}>${t('Research', '研究')}</a>
      <a href="${home}code/" ${path === 'code/' ? 'aria-current="page"' : ''}>${t('Code', '程式碼')}</a>
      <a href="${home}#recognition">${t('Recognition', '獲獎')}</a>
      <a href="${home}#about">${t('About', '關於我')}</a>
      <div class="nav-tools">
        <a href="${home}#studio" class="nav-models">${icon('cube')}${t('3D studio', '3D 工作室')}</a>
        <a href="${home}#piano" class="nav-piano">${icon('music')}${t('Play piano', '彈鋼琴')}</a>
        <a href="${pdf(l)}" download aria-label="${t('Download CV', '下載履歷')}">${icon('download')}${t('CV', '履歷')}</a>
      </div>
    </nav>
    <div class="actions">
      <a class="language" href="${root(other) + path}" hreflang="${t('zh-Hant', 'en')}" lang="${t('zh-Hant', 'en')}">${icon('globe')}${t('繁中', 'EN')}</a>
      <a class="header-contact" href="#contact">${t('Contact', '聯絡')} ${icon('external')}</a>
      <button type="button" class="menu" aria-label="${t('Menu', '導覽選單')}" aria-expanded="false" aria-controls="nav">${icon('menu')}${icon('close')}</button>
    </div>
  </header>`
}
function addresses(l: Lang) {
  const t = switchLang(l)
  return [
    [t('Primary email', '常用信箱'), profile.primary],
    [t('Academic email', '學術信箱'), profile.academic],
  ]
    .map(
      ([label, address]) => `<div class="mailbox">
      <span>${label}</span>
      <div><a href="mailto:${address}" aria-label="${t('Email ', '寫信至 ')}${address}">${address}</a>
      <button data-copy aria-label="${t('Copy ', '複製 ')}${address}" title="${t('Copy address', '複製信箱')}" hidden>${icon('copy')}${icon('check')}</button>
      <span class="copy-report" role="status"></span></div>
    </div>`,
    )
    .join('')
}

export function footer(l: Lang) {
  const t = switchLang(l)
  return `<footer id="contact">
    <div class="skyline">
      <div class="closing-art"><img loading="lazy" width="2172" height="724" src="/images/taipei-nocturne.webp" alt=""></div>
      <div class="invitation wrap">
       <div class="letterhead"><time data-taipei hidden><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 12V7"/><path d="M12 12V4.8"/></svg><span></span></time>${profile.city[l]}</div>
       <h2>${profile.invitation[l]}</h2>
       ${addresses(l)}
       <a class="card-launch" href="${contactPrint(l)}">${icon('qr')}${t('Contact card', '電子名片')}${icon('arrow')}</a>
       <a class="concert-link" href="${root(l)}#piano" hidden>
        <span class="mini-piano" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7, 8].map(() => '<i></i>').join('')}</span>
        <span><strong>${t('Taipei at Dusk', '暮色臺北')}</strong>
        ${t('Play the piano', '彈鋼琴')} ${icon('arrow')}</span>
       </a>
      </div>
    </div>
    <div class="base wrap"><span>© ${new Date().getUTCFullYear()} ${profile.name[l]}</span>${outside(profile.github, 'GitHub')}
    <a href="${pdf(l)}" download>${t('Download CV', '下載履歷')} ${icon('download')}</a>
    <a class="back" href="#top" aria-label="${t('Back to top', '回到頁首')}">${t('Top', '頁首')} ${icon('up')}</a></div>
  </footer>
  <dialog class="name-card" id="card" aria-label="${profile.name[l]} · ${t('Contact card', '電子名片')}">
    <button type="button" class="dismiss" autofocus aria-label="${t('Close contact card', '關閉電子名片')}">${icon('close')}</button>
    <img width="1080" height="1440" loading="lazy" src="${contactPrint(l)}" alt="${profile.name.en} · ${profile.name.zh} · ${profile.university[l]} · ${profile.primary} · ${profile.academic} · ${t('QR code for my homepage', '個人網站 QR Code')}">
    <div>
      <a href="/documents/Kuan-Ting-Lu.vcf" download>${icon('person')}${t('Save contact', '儲存聯絡人')}</a>
      <a href="${contactPrint(l)}" download>${icon('download')}${t('Save image', '儲存圖片')}</a>
    </div>
  </dialog>`
}
export function page(
  l: Lang,
  path: string,
  title: string,
  summary: string,
  body: string,
  version: string,
  opening: string,
  modules: string[],
  styles: string[],
  directory = '',
) {
  const t = switchLang(l)
  const canonical = profile.site + root(l) + path
  const rail = path.startsWith('tram/')
  const card = profile.site + socialImage(l, path.split('/').at(-2))
  const documentTitle = title
    ? title + ' — ' + profile.name[l]
    : profile.name[l] + ' · ' + t('AI, Robotics & Intelligent Manufacturing', '人工智慧、機器人與智慧製造')
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name.en,
    alternateName: profile.name.zh,
    url: profile.site + '/',
    email: profile.academic,
    sameAs: [profile.github],
    affiliation: { '@type': 'CollegeOrUniversity', name: profile.university.en },
  }
  return `<!doctype html>
<html lang="${t('en', 'zh-Hant')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}</style>
<title>${esc(documentTitle)}</title>
<meta name="author" content="${esc(profile.name[l])}">
<meta name="description" content="${esc(summary)}">
<meta name="theme-color" content="#09111e">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${profile.site}/${path}">
<link rel="alternate" hreflang="zh-Hant" href="${profile.site}/zh/${path}">
<link rel="alternate" hreflang="x-default" href="${profile.site}/${path}">
<meta property="og:type" content="${path ? 'article' : 'website'}"><meta property="og:locale" content="${t('en_US', 'zh_TW')}">
<meta property="og:title" content="${esc(documentTitle)}"><meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="${esc(profile.name[l])}"><meta property="og:locale:alternate" content="${t('zh_TW', 'en_US')}">
<meta property="og:description" content="${esc(summary)}"><meta property="og:image" content="${card}">
<meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="${esc(documentTitle)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${card}"><meta name="twitter:image:alt" content="${esc(documentTitle)}">
${path ? '' : '<script>' + opening + '</script>'}
${styles.map((sheet) => `<link rel="stylesheet" href="/${sheet}.css?v=${version}">`).join('\n')}
<link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
${path ? '' : `<link rel="preload" as="image" imagesrcset="${skyline.srcset}" imagesizes="${skyline.sizes}" fetchpriority="high">`}
${path ? '' : '<script type="application/ld+json">' + JSON.stringify(data) + '</script>'}
${modules.map((file) => '<link rel="modulepreload" href="' + file + '">').join('')}
<style id="basic-layout">
.menu,.opening-links .jump,.collection:not(.rows) .plate-actions .launch{display:none}
.viewport{cursor:default}
#demo [inert],.line-lab .lab-credit,.decoder .path-controls,.decoder [data-rank-help],.robot-transport[hidden]{display:none!important}
#demo .draft{grid-template-columns:1fr}
.projects:has(#results:target,#examples:target) .findings{display:block}
.projects:has(#results:target,#examples:target) .collection{display:none}
.retry-page{display:block;margin:var(--s4) auto;padding:var(--s3);text-align:center;color:var(--accent);text-decoration:underline;text-underline-offset:var(--s1)}
@media(max-width:760px){
  .top,.home .top{position:relative;height:auto;flex-wrap:wrap;padding-block:var(--s3) 0;row-gap:0;background:var(--paper)}
  .top nav{display:flex;width:100%;order:3;position:static;justify-content:space-between;gap:var(--s1);flex-wrap:wrap}
  .studio{height:var(--studio)}
  .studio:after{content:none}
  .panorama{top:0}
}
</style>
<script type="module" id="entry" src="/${rail ? 'tram' : path ? 'app' : 'home'}.js?v=${version}"></script>
<script>
// Keep the native navigation if scripts are disabled or the module download fails.
document.getElementById('basic-layout').media = 'not all'
document.getElementById('entry').onerror = () => {
  document.getElementById('basic-layout').media = 'all'
  const target = document.getElementById(location.hash.slice(1))
  if (target?.matches('details.run-setup')) target.open = true
  const retry = document.createElement('button')
  retry.className = 'retry-page'
  retry.textContent = ${JSON.stringify(t('Some controls didn’t load. Reload page', '部分互動功能載入失敗，點此重新整理'))}
  retry.onclick = () => location.reload()
  document.querySelector('#demo, .loop-opening, .code-page, #projects .wrap')?.prepend(retry)
}
</script>
</head><body class="${rail ? 'railway' : path ? 'case' : 'home'}">${rail ? body : header(l, path) + directory + '<main id="main">' + body + '</main>' + footer(l)}</body></html>`
}
