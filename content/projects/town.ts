import { bi } from '../profile'
import type { Project } from './index'
export const town: Project = {
  slug: 'ai-town',
  art: 'lantern-town',
  demo: 'memory',
  preview: {
    intro: bi(
      'I gave each resident a private journal. Twelve days after a conversation, who can recall it?',
      '我替每位居民設計了專屬日記。一段對話過了十二天，誰還記得？',
    ),
    highlight: bi(
      'I built a Unity town where residents can recall conversations after a save and reload.',
      '我在 Unity 裡讓居民各自保存記憶，讀檔後也能找回先前的對話。',
    ),
    action: bi('Visit the town', '走進小鎮'),
  },
  title: bi('AI Town', 'AI 小鎮'),
  area: bi('Unity · Autonomous agents', 'Unity · 自主代理人'),
  short: bi(
    'A town where a conversation at the bakery can outlast a save and reload.',
    '麵包店前的對話，過了好多天還有人記得。',
  ),
  role: bi(
    'I designed the residents’ routines and individual memory archives.',
    '我設計了居民的日常行程和個人記憶檔案。',
  ),
  intro: bi(
    'Two neighbors talk at the bakery. A third walks past. Twelve days later, who should remember what was said?',
    '兩位鄰居在麵包店聊天，第三個人從門口經過。十二天後，誰應該記得那段對話？',
  ),
  tools: 'Unity · C# · Python · LLM',
  cv: bi(
    'Created a town in Unity where residents plan their days, talk to neighbors and recall conversations after the simulation restarts.',
    '以 Unity 開發小鎮，讓居民自行安排作息、與鄰居交談，重新載入後仍保有各自的對話記憶。',
  ),
  story: [
    {
      heading: bi('Who gets the memory?', '誰會記得這句話？'),
      text: bi(
        'In my Unity town, a spare loaf, a borrowed book or the walk to the next errand can change whom a resident approaches. Once two neighbors start talking, I want them to remember the exchange without telling the whole town.',
        '我在 Unity 小鎮裡替居民安排日常作息和人際關係。多一塊可以分享的麵包、借的書還沒還，甚至下一站有多遠，都會影響他找誰說話。兩個人聊過的事，我希望他們能記得，也只留在他們之間。',
      ),
    },
    {
      heading: bi('A personal archive', '每個人都有自己的記憶檔案'),
      text: bi(
        'Each line goes into the speaker’s and listener’s histories when it reaches the listener. Older entries move to a personal archive. A resident can look up the exact words, who said them, when and where.',
        '對話送達後，我讓說話者和聽者各自留下一筆紀錄。較早的紀錄會移到個人檔案裡，需要時仍然查得到當時的原話、誰說的、時間和地點。',
      ),
    },
    {
      heading: bi('Twelve days and two restarts', '過了十二天，再重開兩次'),
      text: bi(
        'In a separate Windows playtest, two residents spoke at the bakery on day 16. I let the town run to day 28, by which time the conversation had moved into their archives. After reopening the town, both could retrieve the words, the speaker and the place.',
        '我另外在 Windows 版做過一次測試。兩位居民在第 16 天於麵包店交談。我讓小鎮繼續運作到第 28 天，此時那段對話已經進入兩人的個人檔案。重新開啟小鎮後，雙方都能找回當時的原話、說話者和地點。',
      ),
    },
  ],
}

export const retention = [
  {
    count: bi('40 of 40', '40 / 40'),
    label: bi('Tracked lines present in both participants’ histories', '雙方都還查得到的對話筆數'),
  },
  {
    count: bi('0 of 3', '0 / 3'),
    label: bi('Bystanders with a record of the bakery conversation', '三位路人中，能查到這段對話的人數'),
  },
  {
    count: bi('7,699', '7,699'),
    label: bi(
      'Personal records retained each time I reopened the same save',
      '兩次重新讀取同一存檔，每次保留的個人紀錄筆數',
    ),
  },
]
