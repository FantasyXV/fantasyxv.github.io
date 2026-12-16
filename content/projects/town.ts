import { bi } from '../profile'
import type { Project } from './index'
export const town: Project = {
  slug: 'ai-town',
  art: 'lantern-town',
  demo: 'memory',
  preview: {
    intro: bi('What does a neighbor remember twelve days later?', '三位鄰居，一段對話。十二天後，誰還記得？'),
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
    'I built a Unity town with autonomous routines, conversations and individual memory archives that survive restarts.',
    '在 Unity 建立能自主安排行程、交談的居民，保留跨存檔的個人記憶。',
  ),
  story: [
    {
      heading: bi('A reason to stop and talk', '居民為什麼會停下來？'),
      text: bi(
        'I gave residents errands, relationships and commitments. A loaf of bread to share, a borrowed book or the distance to the next errand can change whom someone approaches. An accepted invitation has to survive the next decision.',
        '我替居民設計日常工作、人際關係和約定。手上多了一塊麵包、借的書還沒還，或下一個目的地離得太遠，都會影響他想找誰。答應別人的事，也要在下一次做決定時算進去。',
      ),
    },
    {
      heading: bi('Who actually heard it?', '誰真的聽過那句話？'),
      text: bi(
        'A shared log makes it easy for one resident to recall someone else’s experience. I tied delivered dialogue to its speaker and listener. Each keeps a personal history, with an archive for older encounters. Unity shows the meeting and lets a player inspect each side afterwards.',
        '如果大家共用一份事件紀錄，居民很容易把別人的經歷當成自己的。我把每句已送達的對話連回說話者和聽者。兩個人各有紀錄，舊的相遇則移到個人檔案。玩家可以在 Unity 看到相遇過程，再回頭查各自的記憶。',
      ),
    },
    {
      heading: bi('Returning to day 16', '回頭找第 16 天的那場對話'),
      text: bi(
        'In a local playtest, two residents spoke at the bakery on day 16. After reopening the town on day 28, both recovered the words, place and speaker. Three bystanders had no record. The test used a local dialogue service and checked memory retention, not conversation quality.',
        '一次本機測試裡，兩位居民在第 16 天於麵包店交談。到了第 28 天重新開啟小鎮，兩人都能找回原話、地點和說話者，三位路人則沒有那筆紀錄。這次使用本機對話服務，驗證範圍限於記憶保存。',
      ),
    },
  ],
}
