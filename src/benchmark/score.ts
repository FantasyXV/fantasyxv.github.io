import { switchLang } from '../html'
import type { Lang } from '../../content/profile'

export type Answer = { day: number; status: number; citation: number; renewed: boolean }
export function example(i: number): Answer {
  return { day: i === 0 ? 0 : 1, status: 0, citation: i, renewed: true }
}
export function check(a: Answer) {
  const answer = a.day === Number(a.renewed)
  const status = a.status === 0
  const source = a.citation === (a.renewed ? 2 : 0)
  return { answer, status, source, strict: answer && status && source }
}
export function score(l: Lang, a: Answer) {
  const t = switchLang(l)
  const { answer, status, source, strict } = check(a)
  const slip = a.renewed ? 'R3' : 'R1'
  const date = a.renewed ? t('Friday', '週五') : t('Wednesday', '週三')
  const messages = []
  if (!answer) messages.push(t(`${slip} gives ${date} as the due date.`, `${slip} 寫的歸還日是${date}。`))
  if (!source)
    messages.push(
      [
        t('R1 is the old loan. R3 extends it.', 'R1 是原本的借閱紀錄。R3 延長了期限。'),
        t(
          `R2 is about a telescope. Cite ${slip} for the atlas.`,
          `R2 是望遠鏡的期限。地圖集應引用 ${slip}。`,
        ),
        t('R3 is outside this record set. Use R1.', '這組資料沒有 R3，應引用 R1。'),
        t(`The answer needs a source. Cite ${slip}.`, `答案缺少出處。應引用 ${slip}。`),
      ][a.citation],
    )
  if (!status)
    messages.push(t('The date is known. Mark it Answered.', '資料裡有明確日期，狀態應為「已回答」。'))
  if (strict)
    messages.push(
      t(
        `Both checks pass. ${slip} is the current atlas record.`,
        `兩項都通過了。${slip} 是地圖集的最新紀錄。`,
      ),
    )
  return {
    verdict: [answer, strict],
    detail: messages.join(l === 'en' ? ' ' : ''),
  }
}
