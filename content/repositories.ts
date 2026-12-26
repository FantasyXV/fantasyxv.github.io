import { profile, type Lang } from './profile'
import { repo } from './ranks'

export const repository = {
  benchmark: profile.github + '/memory-evidence-bench',
  line: profile.github + '/factory-flow-simulator',
  layout: profile.github + '/factory-layout-checker',
  pinyin: profile.github + '/pinyin-decoder-lab',
  digits: profile.github + '/numpy-digit-reader',
  dpasa: repo,
}

export function readme(l: Lang, id: keyof typeof repository) {
  const page = repository[id]
  return l === 'zh' && id !== 'dpasa' ? page + '/blob/main/README.zh-Hant.md' : page
}
