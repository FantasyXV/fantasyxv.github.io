import { work } from '../content/projects'
import { harborProjects, mountainProjects } from '../content/studios'
import type { Lang } from '../content/profile'
import { esc, icon, root, switchLang, url } from './html'
import { coverDrawing } from './prints'
import { lines, routes, pathFor, stillsFor } from './tram/lines'
import { stops } from './tram/route'

const projects = { taipei: work, harbor: harborProjects, mountain: mountainProjects }
const journey = lines.flatMap((line) =>
  projects[line].map((project, i) => {
    const id = 'id' in project ? project.id : stops[i]
    const route = routes[line]
    return {
      project,
      route,
      line,
      code: route.code + String(i + 1).padStart(2, '0'),
      view: stillsFor(line) + 'view-' + id + '.webp',
      href: pathFor(line) + '#' + id,
    }
  }),
)
const position = (slug: string) => journey.findIndex((entry) => entry.project.slug === slug)
export function station({ slug }: { slug: string }) {
  const spot = journey[position(slug)]
  if (!spot) throw new Error('Missing project stop for ' + slug)
  return spot
}

export function next(l: Lang, slug: string) {
  const t = switchLang(l)
  // A standalone essay can lead into the first project without claiming a stop.
  const i = position(slug)
  const here = journey[i]
  const to = journey[(i + 1) % journey.length]
  const p = to.project
  const image =
    'art' in p
      ? `${coverDrawing(p)}<img src="/images/${p.art}.webp" width="1774" height="887" loading="lazy" alt="">`
      : `<img src="${to.view}" width="1296" height="944" loading="lazy" alt="">`
  return `<div class="wrap next-wrap">
   <a class="next" href="${url(l, p.slug)}">
    <span class="next-picture">${image}</span>
    <div><span class="field">${t('Next project', '下一個作品')} · ${to.code}</span><h2>${esc(p.title[l])}</h2></div>
    ${icon('arrow')}
   </a>
   <div class="way-back">
    ${here ? `<a href="${root(l) + here.href}">${icon('tram')} ${here.route.name[l]} · ${here.code}</a>` : ''}
    <a href="${root(l)}#index">${icon('list')} ${t('Project index', '作品索引')}</a>
   </div>
  </div>`
}
