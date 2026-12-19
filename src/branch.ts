import type { Lang } from '../content/profile'
import { harborProjects, mountainProjects } from '../content/studios'
import { root, icon, esc, switchLang, url } from './html'
import { pathFor, stillsFor, routes } from './tram/lines'

// A stop is also a normal project link. No model, video or WebGL needed.
export function branches(l: Lang) {
  const t = switchLang(l)
  return (
    '<div class="junction" id="lines">' +
    (['harbor', 'mountain'] as const)
      .map((line) => {
        const path = root(l) + pathFor(line),
          images = stillsFor(line)
        const { name, code } = routes[line]
        const projects = line === 'harbor' ? harborProjects : mountainProjects
        return `<section class="spur ${line}-spur" id="${line}" aria-labelledby="${line}-title">
    <div class="station-pan">
     <header class="wrap">
       <h2 id="${line}-title"><a href="${path}" data-tram>${name[l]}${icon('external')}</a></h2>
       <span class="running-head" lang="${t('zh-Hant', 'en')}">${name[l === 'zh' ? 'en' : 'zh']}</span>
       <a class="short-ride" href="${path}#ride" data-tram>${icon('play')} ${t('Ride this line', '搭這班車')} <span>0:42</span><span class="sr"> ${name[l]}</span></a>
     </header>
     <div class="wrap station-strip">
       <img class="far-bank" src="/images/rail/${line}-bank.svg" width="1680" height="300" loading="lazy" fetchpriority="low" alt="">
       <ol>${projects
         .map(
           ({ id, slug, title, action }, i) => `
         <li>
           <h3><a href="${url(l, slug)}">
            <img class="shopfront" src="${images}mini-${id}.webp" loading="lazy" fetchpriority="low" width="448" height="408" alt="">
            <span class="platform-code" aria-hidden="true">${code}0${i + 1}</span>
            <span class="platform-name">${id === 'benchmark' ? t('LLM memory', '模型記憶評測') : esc(title[l])}</span>
           </a></h3>
           <a class="platform-try" href="${url(l, slug)}#demo">${esc(action[l])} ${icon('arrow')}</a>
         </li>`,
         )
         .join('')}</ol>
       <div class="spur-rails" aria-hidden="true"><img src="${images}mini-car.webp" loading="lazy" fetchpriority="low" width="448" height="344" alt=""></div>
     </div>
    </div>
   </section>`
      })
      .join('') +
    '</div>'
  )
}
