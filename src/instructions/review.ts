import type { Lang } from '../../content/profile'
import { lampSteps } from '../../content/experiments'
import { switchLang } from '../html'

export type State = 'pending' | 'asked' | 'drawing' | 'checked' | 'revised'

// The arm is the only part with a missing instruction. It can be reviewed
// from the drawing, but a link cannot mark its original wording as approved.
export function readReview(params: URLSearchParams): State[] {
  const arm = params.get('arm')
  return [
    params.get('base') === 'checked' ? 'checked' : 'pending',
    arm === 'asked' || arm === 'drawing' || arm === 'revised' ? arm : 'pending',
    params.get('shade') === 'checked' ? 'checked' : 'pending',
  ]
}

export function reviewSettings(states: State[]) {
  const options: Record<string, string> = {}
  if (states[0] === 'checked') options.base = 'checked'
  if (states[1] !== 'pending') options.arm = states[1]
  if (states[2] === 'checked') options.shade = 'checked'
  return options
}

export function copy(l: Lang) {
  const t = switchLang(l)
  const status = {
    pending: t('To check', '待核對'),
    asked: t('On hold', '待補件'),
    drawing: t('Drawing received', '已收到圖面'),
    checked: t('Checked', '已核對'),
    revised: t('Revised', '已修訂'),
  }
  const update = t(
    'Fit one washer on each side of the arm, then insert the pin.',
    '在燈臂兩側各放一個墊圈，再插入插銷。',
  )
  const note = t(
    'D-02 · The drawing shows a washer on each side of the arm.',
    'D-02 · 補充圖面標示，燈臂兩側各一個墊圈。',
  )
  const reasons = [
    t('Four feet and four recesses. Each has a place.', '四個腳墊剛好對應四個凹槽。'),
    t(
      'We know the quantity, but neither source places the washers.',
      '數量已知，兩份資料都沒有標示墊圈的位置。',
    ),
    t('Two clips for two tabs. Both sources agree.', '兩個卡扣對應兩側卡榫，兩份資料一致。'),
  ]
  return { status, note, update, reasons }
}
export function statement(l: Lang, i: number, state: State) {
  if (i !== 1) return lampSteps[i].draft[l]
  if (state === 'revised') return copy(l).update
  return switchLang(l)('Pin the arm to the base using two washers.', '用一支插銷和兩個墊圈把燈臂接到底座。')
}
export function draft(l: Lang, states: State[]) {
  const t = switchLang(l)
  const c = copy(l)
  return lampSteps
    .map(
      (s, i) => `<li>
   <div><b>0${i + 1} &nbsp; ${s.part[l]}</b><span>${c.status[states[i]]}</span></div>
   <p>${statement(l, i, states[i])}</p>
   ${i === 1 && states[i] !== 'revised' ? `<p class="hold-note">${s.draft[l]}</p>` : ''}
   <small>${t('Sources', '依據')} &nbsp; B-0${i + 1} &nbsp; P-0${i + 1}${states[i] === 'revised' ? ' &nbsp; D-02' : ''}</small>
 </li>`,
    )
    .join('')
}
export function settled(state: State) {
  return state === 'checked' || state === 'revised'
}
