import { phrases, queryFor, type Phrase } from '../../content/mandarin'
import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { acousticLog, ranking, result } from './decoder'
import { fullLists, parseLists } from './search'
import { shareLink } from '../browser/demo-link'
import { showCommand } from '../browser/copy'

export function connectDecoder(l: Lang, changeExample: (p: Phrase, params: URLSearchParams) => void) {
  const t = switchLang(l)
  const root = document.getElementById('decoder')!
  const get = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-keep]')]
  const letters = get<HTMLSelectElement>('[data-use-letters]')
  const syllables = get<HTMLSelectElement>('[data-use-syllables]')
  const example = get<HTMLSelectElement>('[data-example]')
  const help = get('[data-rank-help]')
  const pairHelp = help.textContent
  const live = get('[data-announce-rank]')
  const diagram = get('.branches')
  const command = get('[data-rerun=pinyin]')
  let phrase: Phrase = phrases[0],
    mode = 2

  function query() {
    const base = queryFor(phrase)
    if (mode === 1) return base + '&path=first'
    if (mode === 3) return base + '&letters=' + letters.value + '&syllables=' + syllables.value
    return base
  }
  function draw(share = true) {
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(mode === i + 1)))
    get('.list-limits').hidden = command.hidden = mode !== 3
    if (mode === 3) {
      help.textContent =
        phrase.key === 'ticket'
          ? t(
              'Keep two letter guesses. Try one syllable guess, then two. What wins each time?',
              '字母保留兩個猜測，音節先選一個，再改成兩個。哪個讀音勝出？',
            )
          : t(
              'Choose how many guesses to keep. Switch one model off to see what the other heard.',
              '選擇保留幾個猜測。試著關掉其中一套模型，看看另一套聽到了什麼。',
            )
      const limits = { letters: +letters.value, syllables: +syllables.value }
      letters.options[0].disabled = !limits.syllables
      syllables.options[0].disabled = !limits.letters
      const view = ranking(l, phrase, limits)
      diagram.innerHTML = view.html
      live.textContent = view.announcement
      showCommand(
        command,
        `python -m pinyin_lab rank ${phrase.key} --letters ${limits.letters} --syllables ${limits.syllables}`,
      )
    } else {
      help.textContent =
        mode === 2
          ? pairHelp
          : t(
              'Both recognizers picked ' +
                phrase.heard +
                ' first. Can you still recover ' +
                phrase.target +
                '?',
              '兩套模型都先選了 ' + phrase.heard + '，還找得回 ' + phrase.target + ' 嗎？',
            )
      diagram.innerHTML = result(l, phrase, mode)
      live.textContent = diagram.querySelector('p')!.textContent
    }
    if (share) history.replaceState(history.state, '', query() + '#decoder')
  }
  buttons.forEach((btn, i) => {
    btn.disabled = false
    btn.onclick = () => {
      mode = i + 1
      draw()
    }
  })
  letters.onchange = syllables.onchange = () => draw()
  example.disabled = false
  example.onchange = () => {
    const state = new URLSearchParams(query())
    // A full-list comparison should stay full when the next clip has more guesses.
    if (mode === 3) {
      const old = fullLists(phrase)
      if (+letters.value === old.letters) state.set('letters', '5')
      if (+syllables.value === old.syllables) state.set('syllables', '5')
    }
    changeExample(phrases[example.selectedIndex], state)
    history.replaceState(history.state, '', query() + '#decoder')
  }
  function select(p: Phrase, params?: URLSearchParams) {
    phrase = p
    const available = fullLists(p)
    const restored = params && parseLists(p, params)
    mode = restored ? 3 : params?.get('path') === 'first' ? 1 : 2
    for (const [name, select] of [
      ['letters', letters],
      ['syllables', syllables],
    ] as const) {
      select.replaceChildren(
        ...Array.from(
          { length: available[name] + 1 },
          (_, i) => new Option(i ? String(i) : t('Off', '關閉'), String(i)),
        ),
      )
      select.value = String((restored ?? available)[name])
    }
    example.value = p.key
    get('[data-why]').textContent = p.detail[l]
    get('[data-acoustic]').innerHTML = acousticLog(l, p)
    draw(false)
  }
  shareLink(l, 'decoder', query)
  return { query, select }
}
