import type { Lang } from '../../content/profile.ts'
import { switchLang } from '../html.ts'
import { tones } from '../../content/demos.ts'
import { residents } from '../town/memory.ts'
import { drawings, memories, races, trials } from './lab.ts'

export const stops = ['speech', 'factory', 'robot', 'plan', 'town']
export const count = [4, 3, 2, 2, 2]
export const examples = [2, 2, 0, 0, 1]
export const title = (l: Lang) => switchLang(l)('Taipei Loop', '臺北小環線')
export const description = (l: Lang) =>
  switchLang(l)(
    'Ride through five of my projects. Change a Mandarin tone, speed up a factory or test a neighbor’s memory.',
    '搭上模型電車，逛逛我做的五件作品。換個聲調、讓產線動得更快，或考考小鎮居民的記憶。',
  )

export function itinerary(l: Lang) {
  const t = switchLang(l)
  return [
    {
      name: t('Speech', '語音'),
      question: t('One syllable, four meanings', '一個音，四種意思'),
      prompt: t(
        'I led the team behind this Mandarin tutor. Play each tone and listen to how the meaning of “ma” changes.',
        '我帶領團隊做了中文發音家教。選一個聲調，聽聽「ma」的音高怎麼改變意思。',
      ),
      initial: [
        t('馬 · horse', '馬 · 馬匹'),
        t('The radio is set to mǎ, the third tone.', '收音機現在顯示第三聲 mǎ。'),
      ],
      controls: t('Play a tone', '播放聲調'),
      options: tones.map((tone) => tone.pinyin),
      next: t('Trace a tone', '畫出聲調'),
      alt: t(
        'A brass radio with a microphone and a Mandarin pitch display.',
        '黃銅麥克風旁的收音機畫出華語聲調。',
      ),
    },
    {
      name: t('Factory', '工廠'),
      question: t('A faster factory', '讓工廠快一點'),
      prompt: t(
        'Eight parts take 29 seconds on this example line in my simulator. You can upgrade one thing. Which one?',
        '在我的模擬器裡，這條範例產線做完八件要 29 秒。如果只能改善一個地方，你會選哪個？',
      ),
      initial: [
        t('8 seconds in', '第 8 秒'),
        t(
          'The belt has stopped. Two parts are already waiting for the mill.',
          '輸送帶停了，已有兩件在排隊等銑床。',
        ),
      ],
      controls: t('Choose an upgrade', '選一項改善措施'),
      options: [t('Faster belt', '輸送帶加速'), t('More space', '加大暫存區'), t('Faster mill', '銑床加速')],
      next: t('Edit this line', '編輯這條產線'),
      alt: t(
        'A conveyor feeds a mill and inspection station under a live batch counter.',
        '輸送帶將工件送往銑床與檢驗站。看板顯示時間和完工數。',
      ),
    },
    {
      name: t('Robotics', '機器人'),
      initial: [
        t('28 mm block', '28 mm 積木'),
        t('The arm approaches a 56 mm square from the right.', '手臂從右側靠近邊長 56 mm 的方框。'),
      ],
      question: t('When should it stop?', '何時該停手？'),
      prompt: t(
        'I study how robots know a task is done. In this geometry demo, tell the arm how much of the block must be inside the square.',
        '我研究機器人如何判斷任務已完成。在這個幾何示範裡，你決定積木要放進方框多少才算完成。',
      ),
      controls: t('Choose the stopping rule', '選擇停止條件'),
      options: [t('Center inside', '中心在框內'), t('Whole block', '整塊在框內')],
      next: t('Try a placement', '試放積木'),
      alt: t(
        'A two-link robot holds an orange block over a cyan target square.',
        '雙連桿機械手臂夾起橘色積木，準備放進方框。',
      ),
    },
    {
      name: t('Layout', '配置'),
      question: t('Will the cart fit?', '推車過得去嗎？'),
      prompt: t(
        'My editor checks aisle clearance. Choose where to put the orange machine, then send a 1.8 m cart down the center.',
        '我做的配置編輯器會檢查通道淨寬。移動橘色機台，看看 1.8 公尺寬的推車能否沿中線通過。',
      ),
      initial: [
        t('2.4 m planned', '圖面寬 2.4 公尺'),
        t('One machine sticks 40 cm into the marked aisle.', '一台機器伸進劃好的通道 40 公分。'),
      ],
      controls: t('Place the orange machine', '放置橘色機台'),
      options: [t('In the aisle', '伸入通道'), t('40 cm back', '後退 40 公分')],
      next: t('Draw a floor plan', '畫配置圖'),
      alt: t(
        'A scale drawing with eight machines and a cart on the center line.',
        '八台機台的等比例配置圖，推車沿著中線前進。',
      ),
    },
    {
      name: t('AI Town', '小鎮'),
      question: t('Who remembers?', '誰記得約定？'),
      prompt: t(
        'I gave each resident a private journal. Lend Nora’s basket to one neighbor in this scripted scene. Who remembers the deal twelve days later?',
        '我讓每位居民各自保存記憶。在這段預寫情節中，選一個人向諾拉借籃子。十二天後，誰還記得她的請託？',
      ),
      initial: [
        t('Day 16', '第 16 天'),
        t('Nora needs her basket back by eight tomorrow morning.', '諾拉明早八點前需要拿回籃子。'),
      ],
      controls: t('Lend the basket to', '把籃子借給'),
      options: residents.slice(1).map((n) => n[l]),
      next: t('Read the journals', '翻開日記'),
      alt: t(
        'Nora and two neighbors outside her lantern-lit bakery.',
        '諾拉和兩位鄰居站在燈籠亮起的麵包店前。',
      ),
    },
  ]
}

export function outcome(l: Lang, station: number, choice: number) {
  const t = switchLang(l)
  if (station === 0) {
    const tone = tones[choice]
    return { mark: tone.han + ' · ' + tone.gloss[l], text: tone.shape[l] }
  }
  if (station === 1) {
    const run = races[choice]
    const mark = run.duration + t(' seconds', ' 秒')
    const text = [
      t(
        'Twice the belt speed saves 2 seconds. The mill still holds up the line.',
        '輸送帶速度加倍，省了 2 秒。產線還是得等銑床。',
      ),
      t(
        'Four waiting places delay the jam. Milling still takes three seconds per part.',
        '暫存區從兩格變四格。回堵延後了，但銑床仍要花 3 秒加工一件。',
      ),
      t(
        'A one-second milling cycle saves 16 seconds. The belt never backs up.',
        '銑削週期從 3 秒降為 1 秒，省了 16 秒，輸送帶不再回堵。',
      ),
    ][choice]
    return { mark, text }
  }
  if (station === 2) {
    const { x, margin } = trials[choice]
    return {
      mark: margin < 0 ? t(-margin + ' mm over', '超出 ' + -margin + ' mm') : t('Fully inside', '剛好放進去'),
      text:
        t('The center stops ' + x + ' mm from the target center. ', '積木中心離目標中心 ' + x + ' mm。') +
        (margin < 0
          ? t('One edge sticks out.', '有一邊在框外。')
          : t('The right edges line up.', '右側邊緣正好對齊。')),
    }
  }
  if (station === 3) {
    const { clearance, obstacle } = drawings[choice]
    return {
      mark: clearance / 100 + t(' m clear', ' 公尺淨寬'),
      text: obstacle
        ? t(
            'The cart stops at the orange machine. The centered path is 20 cm too narrow.',
            '推車在橘色機台前停下。沿中線行走，通道還差 20 公分。',
          )
        : t('The cart makes it through with 30 cm to spare on each side.', '推車通過了，兩側各剩 30 公分。'),
    }
  }
  const books = memories(l, choice)
  const pair = residents.filter((_, i) => books[i].length).map((n) => n[l])
  const other = residents[books.findIndex((book) => !book.length)][l]
  return {
    mark: pair.join(t(' & ', '和')),
    text: t(
      'Both have a record of the request. ' + other + ' only walked past.',
      '兩人的日記都留下了這句話。' + other + '只是路過。',
    ),
  }
}
