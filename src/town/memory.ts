import { bi, type Lang } from '../../content/profile'
import { switchLang } from '../html'

export const residents = [bi('Nora', '諾拉'), bi('Hazel', '海瑟'), bi('Jules', '朱爾')]
export const days = [16, 17, 28] as const
export type Day = (typeof days)[number]
export type Borrower = 1 | 2
export type Choice = { borrower: Borrower; returned: boolean; day: Day }
export const opening: Choice = { borrower: 1, returned: true, day: 16 }
export function journalLink(scene: Choice, who: number) {
  return '?journal=' + [scene.day, scene.borrower, scene.returned ? 1 : 0, who].join('-')
}
export function readJournal(code: string) {
  if (!/^(16|17|28)-[12]-[01]-[012]$/.test(code)) return
  const [day, borrower, returned, who] = code.split('-').map(Number)
  return { scene: { day: day as Day, borrower: borrower as Borrower, returned: returned === 1 }, who }
}

type Event = { day: 16 | 17; place: string; line: string; speaker: number; listener: number }
export function journals(l: Lang, scene: Choice) {
  const t = switchLang(l)
  const books: Event[][] = [[], [], []]
  // Only the two participants get a copy of a delivered line. A walk through
  // this street produces no entry in the conversation archive.
  const deliver = (line: Event) => {
    books[line.speaker].push({ ...line })
    books[line.listener].push({ ...line })
  }
  const { borrower, returned, day } = scene
  const other = residents[borrower][l]
  const place = t('Honeycrumb Bakery', '蜂蜜麵包店')
  deliver({
    day: 16,
    place,
    speaker: 0,
    listener: borrower,
    line: t(
      `${other}, can you bring my basket back by eight tomorrow?`,
      `${other}，明早八點前可以把籃子還我嗎？`,
    ),
  })
  if (day !== 16 && returned)
    deliver({
      day: 17,
      place,
      speaker: borrower,
      listener: 0,
      line: t('Here you are. I left you a pear inside.', '還你，裡面留了一顆梨子給你。'),
    })
  return books
}

export function journal(l: Lang, scene: Choice, who: number) {
  const t = switchLang(l)
  const { day, borrower } = scene
  const entries = journals(l, scene)[who]
  const baker = who === 0
  const friend = residents[borrower][l]
  const name = residents[who][l]
  const slot = t(`Day ${day}`, `第 ${day} 天`)
  const origin = entries[0]
  let words = '',
    note = ''
  if (day === 16) {
    if (!origin) {
      words = t('I could smell the bread all the way down at the pier.', '走到碼頭，還聞得到剛出爐的麵包香。')
      note = t('I’m going to see when the first ferry leaves.', '去看看明天第一班船幾點開。')
    } else if (baker) {
      words = origin.line
      note = t('I’ll need it for the morning run to the market.', '明早要帶籃子去市場。')
    } else {
      words = t(
        'I promised Nora I’d bring it back before the first ferry.',
        '我答應諾拉，第一班船開之前就把籃子送回來。',
      )
      note = t('The boat leaves at eight. I’ll have to get up early.', '船八點開，得早點起床了。')
    }
  } else if (day === 17) {
    if (!origin) {
      words = t(
        'I came to sketch the mountains. The mist hasn’t lifted yet.',
        '今天想畫遠山，等了好久，霧還沒散。',
      )
      note = t('I’ll sit on the steps and wait.', '坐在階梯上再等一下。')
    } else if (entries.length > 1) {
      words = baker
        ? t(
            `${friend} came by at seven. There was a pear in the basket!`,
            `${friend}七點就來了。籃子裡還有一顆梨子！`,
          )
        : entries[1].line
      note = baker
        ? t('I’ll take the rolls to market while they’re warm.', '趁麵包還熱，快帶去市場。')
        : t('There’s time to walk down to the pier.', '還來得及慢慢走到碼頭。')
    } else {
      words = baker
        ? t(`Eight already. I’m still waiting for ${friend}.`, `八點了，${friend}還沒來。`)
        : t(
            'I ran straight to the ferry with Nora’s basket still on my arm.',
            '趕上渡輪了，一低頭才看到手上還提著諾拉的籃子。',
          )
      note = baker
        ? t('I’ll have to wrap the rolls in paper today.', '今天只能用紙袋裝麵包了。')
        : t('I’ll find her when I get back.', '回來再去找她。')
    }
  } else if (!origin) {
    words = t(
      'A basket? I remember the lights on the water that evening.',
      '籃子？我只記得那天傍晚，水面上閃閃的燈光。',
    )
    note = t(
      `${name} passed by and never heard Nora’s request. There’s no record of it in this journal.`,
      `${name}當時只是路過，沒聽見諾拉的請託，日記裡也就沒有這一筆。`,
    )
  } else {
    words = origin.line
    note =
      t(
        `${residents[origin.speaker][l]} to ${residents[origin.listener][l]} · Day ${origin.day} · ${origin.place}`,
        `第 ${origin.day} 天，${origin.place}，${residents[origin.speaker][l]}對${residents[origin.listener][l]}說。`,
      ) +
      ' ' +
      (entries.length === 2
        ? t('The return is recorded the next morning.', '隔天早上另有一筆歸還紀錄。')
        : t('No return was recorded that morning.', '隔天早上沒有歸還紀錄。'))
  }
  return {
    name,
    slot,
    words: t(`“${words}”`, `「${words}」`),
    note,
    label: day === 28 ? t('From the archive', '個人記憶檔案') : t('Next plan', '接下來的打算'),
    count: entries.length,
  }
}

export function storyControl(l: Lang, scene: Choice) {
  const t = switchLang(l)
  const friend = residents[scene.borrower][l]
  if (scene.day === 16)
    return {
      question: t('Who borrows Nora’s basket?', '誰向諾拉借了籃子？'),
      options: residents.slice(1).map((n) => n[l]),
      index: scene.borrower - 1,
      next: t('Next morning', '隔天早上'),
    }
  if (scene.day === 17)
    return {
      question: t(`Where does ${friend} go first?`, `${friend}先去哪裡？`),
      options: [t('Return the basket', '先還籃子'), t('Catch the ferry', '趕渡輪')],
      index: scene.returned ? 0 : 1,
      next: t('Open day 28', '翻到第 28 天'),
    }
  return {
    question: t('Who remembers the exact words? Read each journal.', '誰記得那句話？翻翻三本日記。'),
    options: [] as string[],
    index: -1,
    next: t('Start over', '再試一次'),
  }
}
