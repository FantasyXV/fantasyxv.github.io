import type { Lang } from '../../content/profile'
import { problems } from '../../content/problems'
import { switchLang } from '../html'
import { coord, play, whiteLiberties } from './rules'

function trace(points: Map<number, number[]>) {
  const xy = (i: number) => [50 + (i % 5) * 100, 50 + Math.floor(i / 5) * 100]
  let ink = ''
  for (const [i, links] of points) {
    const [x, y] = xy(i)
    const d = links.map((n) => 'M' + xy(n).join(' ') + 'L' + x + ' ' + y).join('')
    ink += `<path class="silk" d="${d}"/><path class="thread" d="${d}"/>
      <circle class="liberty" cx="${x}" cy="${y}" r="20"/>`
  }
  return ink
}

export function setupGo(panel: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const cells = [...panel.querySelectorAll<HTMLButtonElement>('[data-move]')]
  const status = panel.querySelector<HTMLElement>('[data-go-status]')!
  const title = panel.querySelector('[data-go-turn]')!
  const page = panel.querySelector('[data-go-index]')!
  const hint = panel.querySelector<HTMLButtonElement>('[data-go-hint]')!
  const learn = panel.querySelector<HTMLButtonElement>('[data-go-learn]')!
  const reset = panel.querySelector<HTMLButtonElement>('[data-go-reset]')!
  const marks = panel.querySelector<SVGSVGElement>('.liberties')!
  const review = panel.querySelector<HTMLElement>('.moves')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let current = 0,
    step = 0,
    active = 0,
    miss = -1,
    pending = 0
  let teaching = false
  let problem: (typeof problems)[number] = problems[0]
  // Each entry is a real position after captures. Review only becomes
  // available when the visitor has played through the whole problem.
  let positions: string[] = []
  const complete = () => positions.length > problem.line.length
  panel.querySelectorAll<HTMLElement>('.go-actions,.go-pages').forEach((el) => (el.hidden = false))
  function instruction() {
    if (step === problem.line.length) return problem.end[l]
    if (step === 2 && 'reply' in problem) return problem.reply[l]
    if (step === 1 && 'defense' in problem) return problem.defense[l]
    return teaching || complete() ? problem.lesson[l] : problem.prompt[l]
  }

  function update(msg = instruction()) {
    const board = positions[step]
    const solved = complete()
    const final = step === problem.line.length
    const help = hint.getAttribute('aria-pressed') === 'true'
    const liberties = teaching || solved ? whiteLiberties(board) : new Map<number, number[]>()
    marks.innerHTML = trace(liberties)
    learn.hidden = hint.hidden = solved
    review.hidden = !solved
    learn.setAttribute('aria-pressed', String(teaching))
    hint.disabled = solved || !!pending
    for (const [i, item] of [...review.children].entries())
      item.setAttribute('aria-pressed', String(i === step))
    title.classList.toggle('captured', final)
    title.textContent = final
      ? t('Captured', '提子成功')
      : solved
        ? step === 0
          ? t('Opening', '原題')
          : (step % 2 ? t('Black', '黑棋') : t('White', '白棋')) + ' · ' + coord(problem.line[step - 1])
        : pending
          ? t('White replies', '白棋應手')
          : t('Black to play', '黑先')
    page.textContent = current + 1 + ' / ' + problems.length
    status.textContent = msg
    for (const [i, cell] of cells.entries()) {
      const stone = board[i] !== '.'
      const here = problem.line[step] === i && help
      const recent = problem.line[step - 1] === i
      cell.className =
        (board[i] === 'B' ? 'stone black' : board[i] === 'W' ? 'stone white' : 'empty') +
        (recent ? ' played' : '') +
        (miss === i ? ' wrong' : '') +
        (here ? ' clue' : '')
      const label =
        board[i] === 'B' ? t('Black', '黑棋') : board[i] === 'W' ? t('White', '白棋') : t('empty', '空點')
      cell.setAttribute(
        'aria-label',
        coord(i) +
          ' ' +
          label +
          (liberties.has(i) ? t(', liberty of White', '，白棋的氣') : '') +
          (here ? t(', suggested move', '，建議落點') : ''),
      )
      cell.setAttribute('aria-disabled', String(stone || solved || !!pending))
      cell.disabled = false
      cell.tabIndex = active === i ? 0 : -1
    }
  }
  function start(index: number) {
    window.clearTimeout(pending)
    pending = 0
    current = (index + problems.length) % problems.length
    problem = problems[current]
    step = 0
    positions = [problem.rows.join('')]
    miss = -1
    active = positions[0].indexOf('.')
    hint.setAttribute('aria-pressed', 'false')
    review.replaceChildren()
    panel.querySelectorAll('.taken').forEach((el) => el.remove())
    update()
  }
  function record() {
    for (let i = 0; i < positions.length; i++) {
      const point = i ? coord(problem.line[i - 1]) : t('Start', '原題')
      const button = document.createElement('button')
      const label = i ? (i % 2 ? t('Black', '黑棋') : t('White', '白棋')) + ' · ' + point : point
      button.setAttribute('aria-label', t('Review · ', '複盤 · ') + label)
      button.textContent = point
      if (i) button.className = i % 2 ? 'dark-move' : 'light-move'
      button.onclick = () => {
        step = i
        update()
      }
      review.append(button)
    }
  }
  function place(turn: { board: string; taken: number[] }) {
    const before = positions[step]
    positions.push(turn.board)
    step++
    if (complete()) record()
    if (reduced.matches) return
    for (const i of turn.taken) {
      const ghost = document.createElement('span')
      ghost.className = before[i] === 'B' ? 'taken dark-move' : 'taken light-move'
      ghost.setAttribute('aria-hidden', 'true')
      ghost.onanimationend = () => ghost.remove()
      cells[i].append(ghost)
    }
  }
  function move(i: number) {
    const board = positions[step]
    if (pending || complete() || board[i] !== '.') return
    miss = -1
    hint.setAttribute('aria-pressed', 'false')
    const black = play(board, i, 'B', positions[step - 1])
    if (!black || i !== problem.line[step]) {
      miss = i
      update(
        !black
          ? t('That move leaves Black with no liberties. Try again.', '這一步會讓黑棋沒有氣，再試一手。')
          : t('White still has a way out. Try another point.', '白棋還能逃走，換個位置試試。'),
      )
      return
    }
    place(black)
    if (complete()) {
      update()
      return
    }
    // White follows the only escape, including the capture at A5.
    const respond = () => {
      pending = 0
      place(play(positions[step], problem.line[step], 'W', board)!)
      update()
    }
    if (reduced.matches) respond()
    else {
      pending = window.setTimeout(respond, teaching ? 1200 : 600)
      update(t('White has one liberty left.', '白棋只剩一口氣。'))
    }
  }
  learn.onclick = () => {
    teaching = !teaching
    hint.setAttribute('aria-pressed', 'false')
    miss = -1
    update()
  }
  for (const [i, cell] of cells.entries()) {
    cell.onfocus = () => {
      cells[active].tabIndex = -1
      active = i
      cell.tabIndex = 0
    }
    cell.onclick = () => move(i)
    cell.onkeydown = (e) => {
      const x = i % 5
      const arrows: Record<string, number> = {
        ArrowLeft: x ? i - 1 : i,
        ArrowRight: x < 4 ? i + 1 : i,
        ArrowUp: i - 5,
        ArrowDown: i + 5,
      }
      const next = arrows[e.key]
      if (next === undefined) return
      e.preventDefault()
      cells[next]?.focus({ preventScroll: true })
    }
  }
  hint.onclick = () => {
    const show = hint.getAttribute('aria-pressed') !== 'true'
    hint.setAttribute('aria-pressed', String(show))
    miss = -1
    const spot = coord(problem.line[step])
    update(
      show
        ? (step === 0 ? problem.clue[l] + ' ' : '') + t('Try ', '試試 ') + spot + t('.', '。')
        : instruction(),
    )
  }
  reset.onclick = () => start(current)
  for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-position]')) {
    button.onclick = () => start(current + Number(button.dataset.position))
  }
  start(0)
}
