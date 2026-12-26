import type { StationOptions } from '../studies/boot'
import { switchLang } from '../html'
import { lampSteps } from '../../content/experiments'
import { copy, draft, statement, settled, readReview, reviewSettings, type State } from './review'
import { shareLink } from '../browser/demo-link'

export function start({ l, root, initial, select, selection }: StationOptions) {
  const t = switchLang(l)
  const c = copy(l)
  const get = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
  const list = (q: string) => [...root.querySelectorAll<HTMLButtonElement>(q)]
  const tabs = list('[data-section]'),
    pins = list('[data-callout]')
  const ok = get('[data-accept]'),
    ask = get('[data-ask]'),
    note = get('[data-note]'),
    confirm = get('[data-apply]'),
    next = get('[data-follow]')
  const reply = get('.verdict-line'),
    drawing = get('.pin-section'),
    review = get('[data-report]'),
    print = get('[data-print-draft]')
  const board = get('.drawing-board')
  const states = readReview(new URLSearchParams(location.search))
  let i = initial
  function refresh() {
    select(i, reviewSettings(states))
    board.dataset.printPart = String(i)
    const state = states[i]
    for (const [j, tab] of tabs.entries()) {
      pins[j].setAttribute('aria-pressed', String(i === j))
      tab.setAttribute('aria-pressed', String(i === j))
      tab.querySelector<HTMLElement>('[data-pass]')!.hidden = !settled(states[j])
    }
    get('[data-bom-id]').textContent = 'B-0' + (i + 1)
    get('[data-process-id]').textContent = 'P-0' + (i + 1)
    get('[data-bom]').textContent = lampSteps[i].material[l]
    get('[data-process]').textContent = lampSteps[i].process[l]
    get('[data-wording]').textContent = statement(l, i, state)
    ok.hidden = ask.hidden = state !== 'pending'
    note.hidden = state !== 'asked'
    confirm.hidden = state !== 'drawing'
    drawing.hidden = state !== 'drawing' && state !== 'revised'
    next.hidden = !settled(state)
    const count = states.filter(settled).length
    get('[data-count]').textContent = get('[data-completion]').textContent = count + ' / 3'
    get('[data-follow] span').textContent =
      count === 3 ? t('See finished sheet', '查看完成的檢查表') : t('Next open step', '核對下一步')
    get('[data-issued]').textContent = states[1] === 'revised' ? c.note : ''
    get('[data-issued-plate]').hidden = states[1] !== 'revised'
    review.innerHTML = draft(l, states)
    reply.textContent =
      state === 'pending'
        ? ''
        : state === 'checked'
          ? c.reasons[i]
          : state === 'asked'
            ? t('Good catch. ', '發現問題了。') + c.reasons[i]
            : c.note
  }
  function show(j: number) {
    i = j
    refresh()
  }
  tabs.forEach((tab, j) => {
    tab.onclick = pins[j].onclick = () => show(j)
  })
  function advance(state: State, button: HTMLElement) {
    const keyboard = document.activeElement?.matches(':focus-visible')
    states[i] = state
    refresh()
    if (keyboard) button.focus({ preventScroll: true })
  }
  ok.onclick = () => {
    if (i === 1) {
      reply.textContent = c.reasons[i] + t(' Ask for the drawing.', '請向工程師確認。')
      return
    }
    advance('checked', next)
  }
  ask.onclick = () => {
    if (i !== 1) {
      reply.textContent = c.reasons[i] + t(' You can accept this step.', '可以通過這一步。')
      return
    }
    advance('asked', note)
  }
  note.onclick = () => advance('drawing', confirm)
  confirm.onclick = () => advance('revised', next)
  next.onclick = () => {
    const j = states.findIndex((s) => !settled(s))
    if (j < 0) {
      location.hash = 'review'
      print.focus({ preventScroll: true })
      return
    }
    show(j)
    tabs[j].focus({ preventScroll: true })
  }
  get('[data-lamp-reset]').onclick = () => {
    states.fill('pending')
    show(initial)
  }
  get('[data-issued-plate]').append(drawing.querySelector('svg')!.cloneNode(true))
  print.hidden = false
  print.onclick = () => window.print()
  shareLink(l, 'demo', selection)
  shareLink(l, 'review', selection)
  refresh()
}
