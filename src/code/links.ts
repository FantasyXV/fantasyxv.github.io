import { readme, type repository } from '../../content/repositories'
import { type Lang } from '../../content/profile'
import { icon, outside, root, switchLang } from '../html'
import { tours } from './tours'

// Name the public component explicitly for projects that also involve team
// models, student data or a larger simulator.
export function codeLinks(l: Lang, slug: string) {
  const t = switchLang(l)
  const entry = tours.find((project) => project.slug === slug)
  if (!entry) return ''
  const names: Record<keyof typeof repository, string> = {
    pinyin: t('Decoder', '解碼器'),
    line: t('Simulator', '模擬器'),
    layout: t('Layout checker', '配置檢查器'),
    benchmark: t('Scorer', '評分工具'),
    dpasa: t('Optimizer', '最佳化演算法'),
    digits: t('Model', '模型'),
  }
  const name = names[entry.id]
  return `<div class="project-code">
    <a href="${root(l)}code/#${entry.id}">${icon('code')}${t('Run examples', '執行範例')}</a>
    ${outside(readme(l, entry.id), t(name + ' on GitHub', 'GitHub ' + name))}
  </div>`
}
