import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'
import { days, opening, journal, storyControl, type Choice } from './memory'
import { connectMail } from './postcard'
import { street } from './street'

export function startTown(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const read = (s: string) => el.querySelector<HTMLElement>(s)!
  const buttons = (s: string) => [...el.querySelectorAll<HTMLButtonElement>(s)]
  const actors = buttons('[data-walk]'),
    people = buttons('[data-person]'),
    mornings = buttons('[data-town-day]'),
    paths = buttons('[data-branch]')
  const views = ['.day-tabs', '.entries', '.town-actions']
  let state: Choice = { ...opening },
    who = 0
  const canvas = el.querySelector('canvas')!
  const art = street(canvas, state)
  const motion = read('.town-motion')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reduced.matches,
    visible = false,
    frame = 0,
    elapsed = 0,
    last = 0
  function animate(now: number) {
    frame = requestAnimationFrame(animate)
    if (now - last < 1000 / 16) return
    elapsed += Math.min(80, now - last)
    last = now
    art!.draw(elapsed / 1000)
  }
  function clock() {
    cancelAnimationFrame(frame)
    const play = !paused && visible && !document.hidden && art
    if (play) {
      last = performance.now()
      frame = requestAnimationFrame(animate)
    }
    el.classList.toggle('quiet', paused)
    if (paused) for (const actor of actors) actor.classList.remove('walking')
    motion.innerHTML = icon(paused ? 'play' : 'pause')
    const desc = paused ? t('Animate the street', '播放街景') : t('Pause the street', '暫停街景')
    motion.setAttribute('aria-label', desc)
    motion.title = desc
  }
  if (art) {
    views.push('.quay', '.town-motion')
    motion.onclick = () => {
      paused = !paused
      clock()
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      clock()
    }).observe(canvas)
    document.addEventListener('visibilitychange', clock)
    reduced.addEventListener('change', () => {
      paused = reduced.matches
      clock()
    })
    clock()
  }
  function choose(set: HTMLButtonElement[], selected: number) {
    set.forEach((b, i) => b.setAttribute('aria-pressed', String(selected === i)))
  }
  function viewpoint(index: number) {
    who = index
    choose(people, index)
    choose(actors, index)
    const p = journal(l, state, index)
    read('[data-folio]').textContent = p.name + ' · ' + p.slot
    read('blockquote').textContent = p.words
    read('[data-choice]').textContent = p.note
    read('[data-moment]').textContent = p.label
  }
  function cast() {
    const { borrower, returned, day } = state
    const coords =
      day === 16
        ? [
            [115, 209],
            [201, 216],
            [344, 214],
          ]
        : day === 28
          ? [
              [96, 215],
              [237, 197],
              [388, 218],
            ]
          : returned
            ? [
                [139, 206],
                [221, 213],
                [346, 214],
              ]
            : [
                [111, 203],
                [365, 204],
                [241, 225],
              ]
    const basket = day === 17 && returned ? 0 : day === 28 ? -1 : borrower
    actors.forEach((actor, i) => {
      const [x, y] = coords[i === 0 ? 0 : i === borrower ? 1 : 2]
      actor.style.left = (x / 480) * 100 + '%'
      actor.style.top = (y / 270) * 100 + '%'
      actor.style.zIndex = String(y)
      actor.classList.toggle('backwards', i !== 0 && !(day === 17 && !returned && i === borrower))
      actor.classList.toggle('carrying', basket === i)
    })
  }
  const deliver = connectMail(l)
  function apply(next: Choice, focus: number) {
    state = next
    const question = storyControl(l, state)
    read('#plan-question').textContent = question.question
    read('.options').hidden = !question.options.length
    paths.forEach((button, i) => (button.textContent = question.options[i] || ''))
    choose(paths, question.index)
    choose(mornings, days.indexOf(state.day))
    read('[data-tomorrow]').innerHTML =
      '<span>' + question.next + '</span>' + icon(state.day === 28 ? 'reset' : 'arrow')
    cast()
    deliver(state.borrower)
    art?.paint(state, elapsed / 1000)
    viewpoint(focus)
  }
  mornings.forEach((btn, i) => (btn.onclick = () => apply({ ...state, day: days[i] }, who)))
  paths.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        if (state.day === 16) apply({ ...state, borrower: i === 0 ? 1 : 2 }, i + 1)
        else apply({ ...state, returned: i === 0 }, state.borrower)
      }),
  )
  people.forEach((btn, i) => {
    const actor = actors[i]
    actor.ontransitionstart = (e) => {
      if (e.propertyName === 'left') actor.classList.add('walking')
    }
    actor.ontransitionend = actor.ontransitioncancel = (e) => {
      if (e.propertyName === 'left') actor.classList.remove('walking')
    }
    btn.onclick = actors[i].onclick = () => viewpoint(i)
  })
  read('[data-tomorrow]').onclick = () => {
    if (state.day === 28) apply({ ...opening }, 0)
    else if (state.day === 16) apply({ ...state, day: 17 }, state.borrower)
    else apply({ ...state, day: 28 }, who)
  }
  apply(state, 0)
  for (const selector of views) read(selector).hidden = false
}
