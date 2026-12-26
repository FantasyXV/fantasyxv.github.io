import { catalog, topics } from '../content/catalog'
import { work } from '../content/projects'
import { harborProjects, mountainProjects } from '../content/studios'
import type { Lang } from '../content/profile'
import { esc, icon, root, switchLang, url } from './html'
import { coverDrawing, coverPhoto } from './prints'
import { lines, routes, pathFor, stillsFor } from './tram/lines'
import { stops } from './tram/route'

const projects = { taipei: work, harbor: harborProjects, mountain: mountainProjects }
export const journey = lines.flatMap((line) =>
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

function preview(l: Lang, to: (typeof journey)[number], label: string, query = '') {
  const p = to.project
  const image =
    'art' in p
      ? (query ? '' : coverDrawing(p)) + coverPhoto(p, '(max-width: 760px) 94vw, clamp(15rem, 26vw, 26rem)')
      : `<img src="${to.view}" width="1296" height="944" loading="lazy" alt=""
          srcset="/images/${p.slug}-486.webp 486w, ${to.view} 1296w" sizes="(max-width: 760px) 94vw, clamp(12rem, 21vw, 21rem)">`
  return `<a class="next" href="${url(l, p.slug) + query}">
    <span class="next-picture">${image}</span>
    <div><span class="field">${esc(label)}</span><h2>${esc(p.title[l])}</h2>
     <p>${esc(catalog[p.slug].prompt[l])}</p>
    </div>
    ${icon('arrow')}
   </a>`
}

export function next(l: Lang, slug: string) {
  const t = switchLang(l)
  const i = position(slug)
  const here = journey[i]
  const to = journey[(i + 1) % journey.length]
  // Static links follow the tram. Only the named filters for this project
  // get alternate stops. Inert templates leave their illustrations unloaded.
  const alternatives = (catalog[slug]?.topics ?? [])
    .map((topic) => {
      const name = topics[topic].title[l]
      const list = journey.filter(({ project }) => catalog[project.slug].topics.includes(topic))
      const current = list.indexOf(here)
      const j = (current + 1) % list.length
      const count = (index: number) => name + ' · ' + (index + 1) + ' / ' + list.length
      const label = (j ? t('Next', '下一個') : t('First', '第一個')) + ' · ' + count(j)
      return `<template data-via="${topic}" data-subject="${esc(name)}">
      <a class="back-projects" href="${root(l)}#topic-${topic}" aria-label="${esc(count(current))}">${icon('left')} <span>${esc(name)}<span class="topic-progress"> · ${current + 1} / ${list.length}</span></span></a>
      ${preview(l, list[j], label, '?via=' + topic)}
    </template>`
    })
    .join('')
  return `<div class="wrap next-wrap">
   ${preview(l, to, t('Next project', '下一個作品') + ' · ' + to.code)}
   <div class="way-back">
    ${here ? `<a href="${root(l) + here.href}">${icon('tram')} ${here.route.name[l]} · ${here.code}</a>` : ''}
    <a data-back-index href="${root(l)}#index">${icon('list')} <span>${t('Project index', '作品索引')}</span></a>
   </div>
   ${alternatives}
  </div>`
}
