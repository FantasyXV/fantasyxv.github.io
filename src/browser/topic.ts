// A visitor can follow a subject from the index, including across a language
// change. A copied example remains independent of the visitor's route.
export function followTopic() {
  const from = new URLSearchParams(location.search).get('via') ?? history.state?.via
  if (!from) return
  const options = document.querySelectorAll<HTMLTemplateElement>('template[data-via]')
  const selected = [...options].find((option) => option.dataset.via === from)
  if (!selected) return

  const back = selected.content.querySelector('a')!
  const index = document.querySelector<HTMLAnchorElement>('[data-back-index]')!
  index.href = back.href
  index.querySelector('span')!.textContent = selected.dataset.subject!
  document.querySelector('.back-projects, [data-topic-label]')!.replaceWith(back)
  document.querySelector('.next')!.replaceWith(selected.content)
  history.replaceState({ ...history.state, via: from }, '')

  // Individual demos finish building their language links on activation.
  // Preserve the subject after those settings have been written.
  document.addEventListener('click', (event) => {
    const a = (event.target as Element).closest<HTMLAnchorElement>('a.language, a[data-other]')
    if (!a) return
    const target = new URL(a.href)
    target.searchParams.set('via', from)
    a.search = target.search
  })
}
