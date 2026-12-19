import { isLine } from './lines'

// These values are part of the statically generated HTML. Bookmarks,
// storage and history state are validated separately in the controller.
const id = document.querySelector('main')?.dataset.line
if (!isLine(id)) throw Error('Missing route')
export const line = id
export const panels = Array.from(document.querySelectorAll<HTMLElement>('.station'))
export const stops = panels.map((panel) => panel.id)
export const choices = panels.map((panel) =>
  Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-choice]')).sort(
    (a, b) => Number(a.dataset.choice) - Number(b.dataset.choice),
  ),
)
export const captions = Array.from(document.querySelectorAll<HTMLElement>('.captions > div'))
export const trainStops = (route: string) => captions.filter((node) => node.dataset.ride === route)
