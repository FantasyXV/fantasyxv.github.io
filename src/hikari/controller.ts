import type { StationOptions } from '../studies/boot'
import { shareLink } from '../browser/demo-link'
import { run, authorize, deliver } from './run'
import { mailroom } from './desk'

export function start({ l, root, initial, select, selection }: StationOptions) {
  const options = [...root.querySelectorAll<HTMLButtonElement>('[data-scenario]')]
  const machine = root.querySelector<HTMLElement>('[data-gate]')!
  const button = root.querySelector<HTMLButtonElement>('[data-post]')!
  let index = initial
  let state = run(initial)
  const phase = new URLSearchParams(location.search).get('step')
  if (phase === 'confirmed' || phase === 'retried') state = state.receipt ? deliver(state) : authorize(state)
  if (phase === 'retried') state = deliver(state)
  function refresh() {
    const { label, reason, action, summary, stamp, letter } = mailroom(l, state)
    for (const b of options) b.setAttribute('aria-pressed', String(Number(b.dataset.scenario) === index))
    machine.dataset.gate = state.confirmed ? 'clear' : state.receipt ? 'paused' : 'held'
    root.querySelector('[data-postmark]')!.textContent = stamp
    root.querySelector('[data-destination]')!.textContent = letter
    root.querySelector('[data-gate-h]')!.textContent = label
    root.querySelector('[data-gate-p]')!.textContent = reason
    root.querySelector('.post-audit')!.innerHTML = summary
    button.querySelector('span')!.textContent = action
    const step = state.event === 'already' ? 'retried' : state.confirmed ? 'confirmed' : 'ready'
    select(index, state.event === run(index).event ? {} : { step })
  }
  function open(i: number) {
    index = i
    state = run(i)
    refresh()
  }
  options.forEach((b) => (b.onclick = () => open(Number(b.dataset.scenario))))
  button.onclick = () => {
    if (state.event === 'already') {
      open(4)
      return
    }
    state = state.receipt ? deliver(state) : authorize(state)
    refresh()
  }
  root.querySelector<HTMLButtonElement>('[data-rewind-mail]')!.onclick = () => open(initial)
  refresh()
  shareLink(l, 'demo', selection)
}
