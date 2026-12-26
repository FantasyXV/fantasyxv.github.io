import { switchLang } from '../html'
import type { Lang } from '../../content/profile'
import type { Study } from '../../content/studios'

export type StationOptions = {
  l: Lang
  root: HTMLElement
  initial: number
  select: (index: number, extra?: Record<string, string>) => string
  selection: () => string
}
type Load = () => Promise<{ start: (options: StationOptions) => void | Promise<void> }>
const loaders: Record<Study, Load> = {
  delivery: () => import('../delivery/controller'),
  dpasa: () => import('../search/controller'),
  benchmark: () => import('../benchmark/controller'),
  piguardian: () => import('../piguardian/controller'),
  hikari: () => import('../hikari/controller'),
  fieldnotes: () => import('../fieldnotes/controller'),
  ledger: () => import('../ledger/controller'),
  instructions: () => import('../instructions/controller'),
  studio: () => import('../cinema/controller'),
  digits: () => import('../digits/controller'),
}

export async function openStudy(root: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const key = root.dataset.key!
  const choices = root.dataset.values!.split(',')
  const raw = new URLSearchParams(location.search).get(key)
  const index = choices.indexOf(raw ?? '')
  const initial = index < 0 ? Number(root.dataset.start) : index
  const msg = root.querySelector<HTMLElement>('[data-boot]')!
  let query = ''
  function select(current: number, extra?: Record<string, string>) {
    query = new URLSearchParams({ [key]: choices[current], ...extra }).toString()
    for (const link of document.querySelectorAll<HTMLAnchorElement>('.language,[data-other]')) {
      link.search = query
    }
    return query
  }
  try {
    const load = loaders[root.dataset.study as Study]
    const page = await load()
    select(initial)
    await page.start({ l, root, initial, select, selection: () => query })
    root.querySelector('fieldset')!.disabled = false
    if (raw !== null && index < 0) {
      msg.hidden = false
      msg.textContent = t(
        'That example is unavailable. The starting example is open.',
        '找不到該範例，已開啟預設範例。',
      )
    }
  } catch (error) {
    console.warn('Project controls unavailable', error)
    msg.hidden = false
    msg.textContent = t(
      'Couldn’t load the interactive example. Reload the page to try again.',
      '無法載入互動範例，請重新整理頁面再試。',
    )
  }
}
