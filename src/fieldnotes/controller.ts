import type { StationOptions } from '../studies/boot'
import { shareLink } from '../browser/demo-link'
import { switchLang } from '../html'
import { dispatch, finding, quoted, rewrite } from './edition'

export function start({ l, root, initial, select, selection }: StationOptions) {
  const t = switchLang(l)
  const { claims } = dispatch(l)
  const choose = [...root.querySelectorAll<HTMLButtonElement>('[data-claim]')]
  const toggle = [...root.querySelectorAll<HTMLButtonElement>('[data-wire]')]
  const proof = root.querySelector<HTMLElement>('[data-proof]')!
  const open = root.querySelector<HTMLButtonElement>('[data-redline]')!
  const copy = root.querySelector<HTMLElement>('#revised-news')!
  let claim = initial
  const params = new URLSearchParams(location.search)
  let late = params.get('source') !== 'morning'
  function refresh() {
    const { v, label, reason } = finding(l, claim, late)
    choose.forEach((b, i) => b.setAttribute('aria-pressed', String(i === claim)))
    toggle.forEach((b, i) => b.setAttribute('aria-pressed', String(Boolean(i) === late)))
    root.querySelector('[data-quote]')!.innerHTML = quoted(l, claim, late)
    proof.dataset.proof = String(v)
    proof.textContent = label
    root.querySelector('[data-why]')!.textContent = reason
    root.querySelector('[data-subject]')!.textContent = claims[claim]
    root.querySelector('[data-issue]')!.textContent = late ? '12:00' : '08:00'
    root.querySelector('[data-rewrite]')!.textContent = rewrite(l, late)
    select(claim, { source: late ? 'noon' : 'morning', draft: copy.hidden ? 'closed' : 'open' })
  }
  choose.forEach(
    (b, i) =>
      (b.onclick = () => {
        claim = i
        refresh()
      }),
  )
  toggle.forEach(
    (b, i) =>
      (b.onclick = () => {
        late = Boolean(i)
        refresh()
      }),
  )
  function revise(show: boolean) {
    copy.hidden = !show
    open.setAttribute('aria-expanded', String(!copy.hidden))
    open.querySelector('span')!.textContent = copy.hidden
      ? t('Read the revision', '看修訂後的稿件')
      : t('Close revision', '收起修訂稿')
    refresh()
  }
  open.onclick = () => {
    revise(copy.hidden)
    if (!copy.hidden) copy.scrollIntoView({ block: 'nearest' })
  }
  revise(params.get('draft') === 'open')
  shareLink(l, 'demo', selection)
}
