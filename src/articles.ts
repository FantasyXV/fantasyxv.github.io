import { townEssay } from './cases/town'
import { layoutEssay } from './cases/layout'
import { speechEssay } from './cases/speech'
import type { Lang } from '../content/profile'
import type { Project } from '../content/projects'
import { factoryEssay } from './cases/factory'
import { voiceLab } from './voice/markup'
import { willowTown } from './town/markup'
import { planEditor } from './plan/markup'
import { lineEditor } from './line/markup'

import { next, cover } from './cases/cover'
export { researchPage } from './cases/research'

export function article(l: Lang, p: Project) {
  const demo = { line: lineEditor, tones: voiceLab, plan: planEditor, memory: willowTown }[p.demo]
  const story = { line: factoryEssay, tones: speechEssay, plan: layoutEssay, memory: townEssay }[p.demo]
  return `<article class="article">${cover(l, p)}
  <div class="wrap">${demo(l)}</div>
  <div id="making" class="paper"><div class="wrap">${story(l, p)}</div></div>
  ${next(l, p.slug)}</article>`
}
