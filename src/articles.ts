import { esc } from './html'
import { townEssay } from './cases/town'
import { layoutEssay } from './cases/layout'
import { speechEssay } from './cases/speech'
import type { Lang } from '../content/profile'
import type { Project } from '../content/projects'
import { factoryEssay } from './cases/factory'
import { voiceLab } from './voice/markup'
import { recognition } from './voice/recognition'
import { willowTown } from './town/markup'
import { planEditor } from './plan/markup'
import { lineEditor } from './line/markup'

import { next } from './onward'
import { cover } from './cases/cover'
export { researchPage } from './cases/research'

function writtenStory(l: Lang, p: Project) {
  return p.story
    .map(({ heading, text, image }) => {
      const headingText = `<h2>${esc(heading[l])}</h2>`
      const body = `<p>${esc(text[l])}</p>`
      if (!image)
        return `<section class="spread"><div class="reading">${headingText}</div><div class="reading">${body}</div></section>`
      return `<section class="spread">
      <div class="reading">${headingText}${body}</div>
      <img loading="lazy" width="${image.width}" height="${image.height}" src="/images/${esc(image.file)}" alt="${esc(image.alt[l])}">
    </section>`
    })
    .join('')
}

export function article(l: Lang, p: Project) {
  const demo =
    p.demo && { line: lineEditor, tones: recognition, plan: planEditor, memory: willowTown }[p.demo]
  const story =
    p.demo && { line: factoryEssay, tones: speechEssay, plan: layoutEssay, memory: townEssay }[p.demo]
  return `<article class="article">${cover(l, p)}
  ${demo ? `<div class="wrap">${demo(l)}</div>` : ''}
  <div id="making" class="paper"><div class="wrap">${story ? story(l, p) : writtenStory(l, p)}</div></div>
  ${p.demo === 'tones' ? `<div class="wrap">${voiceLab(l)}</div>` : ''}
  ${next(l, p.slug)}</article>`
}
