import { drivers } from './delivery'
import type { Lang } from '../../content/profile'
import { traffic } from './camera'

export function connectStudies(section: HTMLElement, l: Lang) {
  traffic(section, l)
  const board = section.querySelector<HTMLElement>('.wiring')!
  const paper = section.querySelector<HTMLElement>('.blueprint')!
  const parts = section.querySelectorAll<HTMLButtonElement>('[data-board-part]')
  const steps = section.querySelectorAll<HTMLButtonElement>('[data-assembly-part]')
  for (const part of parts) {
    part.onclick = () => {
      board.dataset.detail = part.dataset.boardPart
      parts.forEach((other) => other.setAttribute('aria-pressed', String(other === part)))
    }
  }
  for (const step of steps) {
    step.onclick = () => {
      paper.dataset.assembly = step.dataset.assemblyPart
      paper
        .querySelectorAll<HTMLElement>('[data-draft]')
        .forEach((el) => (el.hidden = el.dataset.draft !== step.dataset.assemblyPart))
      steps.forEach((other) => other.setAttribute('aria-pressed', String(other === step)))
    }
  }

  drivers(section, l)
  // One anchor per spread, all at the same height. A bookmark should
  // open the selected subject without jumping past the tabs.
  const tabs = [...section.querySelectorAll<HTMLInputElement>('[name=sketch]')]
  function openSpread() {
    const tab = tabs.find((input) => location.hash === '#' + input.value)
    if (!tab || tab.checked) return
    tab.checked = true
    tab.dispatchEvent(new Event('change', { bubbles: true }))
  }
  for (const tab of tabs)
    tab.onchange = () => {
      const hash = '#' + tab.value
      if (tab.checked && location.hash !== hash) history.replaceState(history.state, '', hash)
    }
  window.addEventListener('hashchange', openSpread)
  window.addEventListener('pageshow', openSpread)
  openSpread()
  section.classList.add('connected')
}
