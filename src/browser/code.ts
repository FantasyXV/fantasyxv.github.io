// Use one parameter per experiment, so changing languages and returning to a
// second project doesn't reset the reader’s other choices. Only accept known
// radio values. Native radio buttons and CSS still work without this script.
export function codeExamples(page: HTMLElement) {
  const language = document.querySelector<HTMLAnchorElement>('.language')!
  const groups = [...page.querySelectorAll<HTMLFieldSetElement>('[data-run-options]')]
  function selected() {
    const query = new URLSearchParams()
    for (const group of groups) {
      const input = group.querySelector<HTMLInputElement>('input:checked')!
      if (!input.defaultChecked) query.set(group.dataset.runOptions!, input.value)
    }
    return query.toString()
  }
  function restore() {
    const query = new URLSearchParams(location.search)
    for (const group of groups) {
      const inputs = [...group.querySelectorAll<HTMLInputElement>('input')]
      const choice = inputs.find((radio) => radio.value === query.get(group.dataset.runOptions!)) ?? inputs[0]
      choice.checked = true
    }
    language.search = selected()
  }
  // A link from an experiment opens the matching setup instructions.
  function openSetup() {
    const target = document.getElementById(location.hash.slice(1))
    if (target instanceof HTMLDetailsElement && target.classList.contains('run-setup')) target.open = true
  }
  openSetup()
  window.addEventListener('hashchange', openSetup)
  restore()
  window.addEventListener('popstate', restore)
  window.addEventListener('pageshow', restore)
  for (const group of groups)
    group.addEventListener('change', () => {
      const url = new URL(location.href)
      language.search = url.search = selected()
      url.hash = group.dataset.runOptions!
      history.replaceState(history.state, '', url)
    })
}
