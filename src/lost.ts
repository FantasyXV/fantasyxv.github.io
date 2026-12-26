import { profile, type Lang } from '../content/profile'
import { esc, icon, root, switchLang, url } from './html'
import { journey } from './onward'
import { lines, pathFor, routes } from './tram/lines'

function destinations(l: Lang) {
  const home = root(l)
  const t = switchLang(l)
  const lang = t('en', 'zh-Hant')
  const other = t('zh', 'en')
  const map = lines
    .map((line) => {
      const stops = journey
        .filter((entry) => entry.line === line)
        .map(
          ({ project, code }) =>
            `<li><a href="${url(l, project.slug)}"><span class="mono">${code}</span> ${esc(project.title[l])}</a></li>`,
        )
        .join('')
      return `<section><h2><a href="${home + pathFor(line)}">${routes[line].name[l]} ${icon('arrow')}</a></h2><ol>${stops}</ol></section>`
    })
    .join('')
  return `<div class="recovery wrap" id="${l}" lang="${lang}">
    <header class="top">
      <a class="brand signed-brand" href="${home}" aria-label="${profile.name[l]} · ${t('Home', '首頁')}"><img src="/favicon.svg" alt="" width="54" height="40"><span>${profile.name[l]}</span></a>
      <a class="language" href="#${other}" lang="${t('zh-Hant', 'en')}">${icon('globe')} ${t('繁中', 'English')}</a>
    </header>
    <div class="diversion">
      <div>
        <p class="mono">${icon('ticket')} 404</p>
        <h1>${t('Page not found', '找不到這個頁面')}</h1>
        <p>${t('This link may be out of date. Pick a project below or take a ride through my work.', '連結可能已經失效。從下方挑一件作品，或搭電車逛逛吧。')}</p>
        <div class="detour">
          <a class="btn primary" href="${home}#index">${icon('search')} ${t('Find a project', '搜尋作品')}</a>
          <a class="btn" href="${home}code/">${icon('code')} ${t('Browse code', '看程式碼')}</a>
        </div>
      </div>
      <a class="return-tram" href="${home}tram/">
        <img src="/images/rail/midnight.webp" width="1280" height="1038" alt="">
        <span>${icon('tram')} ${t('Ride the tram', '搭上電車')} ${icon('arrow')}</span>
      </a>
    </div>
    <div class="connections">${map}</div>
  </div>`
}

// One document serves any unmatched path. Both maps and the language switch
// work without scripts. Use the path only to select the initial map.
export function lost(version: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="referrer" content="no-referrer">
  <title>404 · Page not found · 找不到這個頁面 · ${profile.name.en}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/lost.css?v=${version}">
  <script>if(location.pathname.startsWith('/zh/'))document.documentElement.lang='zh-Hant'</script>
</head>
<body>
  <main>${destinations('en')}${destinations('zh')}</main>
</body>
</html>`
}
