import type { Lang } from '../../content/profile'
import { problems } from '../../content/problems'
import { switchLang } from '../html'
import { coord, play } from './rules'

export function setupGo(panel: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const cells = [...panel.querySelectorAll<HTMLButtonElement>('[data-move]')]
  const status = panel.querySelector<HTMLElement>('[data-go-status]')!
  const title = panel.querySelector('[data-go-turn]')!
  const page = panel.querySelector('[data-go-index]')!
  const hint = panel.querySelector<HTMLButtonElement>('[data-go-hint]')!
  const reset = panel.querySelector<HTMLButtonElement>('[data-go-reset]')!
  let current = 0,
    step = 0,
    active = 0,
    miss = -1,
    board = '',
    previous = ''
  let pending = 0
  let problem: (typeof problems)[number] = problems[0]
  panel.querySelectorAll<HTMLElement>('.go-actions,.go-pages').forEach((el) => (el.hidden = false))
  const instruction = () => (step === 2 && 'reply' in problem ? problem.reply[l] : problem.prompt[l])
  function update(msg: string) {
    const solved = step === problem.line.length
    const help = hint.getAttribute('aria-pressed') === 'true'
    hint.disabled = solved || !!pending
    title.textContent = solved
      ? t('Captured', '提子成功')
      : pending
        ? t('White replies', '白棋應手')
        : t('Black to play', '黑先')
    page.textContent = current + 1 + ' / ' + problems.length
    status.textContent = msg
    for (const [i, cell] of cells.entries()) {
      const stone = board[i] !== '.',
        here = problem.line[step] === i && help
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
        coord(i) + ' ' + label + (here ? t(', suggested move', '，建議落點') : ''),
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
    board = problem.rows.join('')
    previous = ''
    miss = -1
    active = board.indexOf('.')
    hint.setAttribute('aria-pressed', 'false')
    update(instruction())
  }
  function move(i: number) {
    if (pending || step === problem.line.length || board[i] !== '.') return
    miss = -1
    hint.setAttribute('aria-pressed', 'false')
    const before = board
    const black = play(board, i, 'B', previous)
    if (!black || i !== problem.line[step]) {
      miss = i
      update(
        !black
          ? t('That move leaves Black with no liberties. Try again.', '這一步會讓黑棋沒有氣，再試一手。')
          : t('White still has a way out. Try another point.', '白棋還能逃走，換個位置試試。'),
      )
      return
    }
    board = black.board
    step++
    if (step === problem.line.length) {
      update(problem.end[l])
      return
    }
    // The book reply is the only defense that fills White’s last liberty.
    // Run it through the same rules, including the capture at A5.
    const reply = problem.line[step]
    const respond = () => {
      pending = 0
      const white = play(board, reply, 'W', before)!
      previous = board
      board = white.board
      step++
      update(instruction())
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) respond()
    else {
      pending = window.setTimeout(respond, 600)
      update(t('White has one liberty left.', '白棋只剩一口氣。'))
    }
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
