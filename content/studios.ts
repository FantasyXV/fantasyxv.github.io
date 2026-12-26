import { bi, type Text } from './profile'

// The five featured projects have their own long-form chapters. These
// ten workbench pages each open on a single decision from another build.
export const harborProjects = [
  {
    id: 'instructions',
    slug: 'work-instructions',
    title: bi('Work instructions', '作業指導書'),
    field: bi('Manufacturing', '智慧製造'),
    short: bi(
      'I built a tool that drafts assembly steps and ties each one back to the parts list and process sheet.',
      '我做了作業指導書產生工具，讓工程師逐步回查物料清單與製程表。',
    ),
    action: bi('Review the draft', '核對草稿'),
    parameter: 'part',
    values: ['base', 'arm', 'shade'],
  },
  {
    id: 'ledger',
    slug: 'ledger',
    title: bi('Lot ledger', '分批交易帳本'),
    field: bi('Financial software', '金融軟體'),
    short: bi(
      'I wrote a ledger that tracks which shares a sale closes, even after a stock split or a partial sale.',
      '我寫了一套分批記帳工具，在股票分割或部分賣出後，仍能追溯每一筆賣出的持股來自哪次買進。',
    ),
    action: bi('Balance the books', '試算損益'),
    parameter: 'method',
    values: ['fifo', 'low', 'pick'],
  },
  {
    id: 'fieldnotes',
    slug: 'fieldnotes',
    title: bi('Fieldnotes', '新聞查核工作台'),
    field: bi('News automation', '新聞自動化'),
    short: bi(
      'I built a news desk with n8n. It follows a story from a search result to the original passage behind each claim.',
      '我用 n8n 串起新聞蒐集與查核流程，從搜尋結果一路追到支持每個說法的原文。',
    ),
    action: bi('Check the sources', '對照原文'),
    parameter: 'claim',
    values: ['time', 'pier', 'bike'],
  },
  {
    id: 'hikari',
    slug: 'hikari',
    title: bi('Hikari', 'Hikari 個人助理'),
    field: bi('Agent software', 'AI 代理人'),
    short: bi(
      'I built an assistant that can pause for approval, resume unfinished work and show the record of each action.',
      '我做的助理會在執行前停下來等我確認，也能接續中斷的工作，讓我回看每一步的紀錄。',
    ),
    action: bi('Inspect the run', '查看執行紀錄'),
    parameter: 'run',
    values: ['approved', 'changed', 'retry', 'edited', 'offline'],
  },
  {
    id: 'studio',
    slug: 'video-studio',
    title: bi('AI Video Studio', 'AI 影片工作室'),
    field: bi('Creative tools', '影音工具'),
    short: bi(
      'I built a video editor that keeps alternate takes, remembers trim points and assembles the chosen shots with FFmpeg.',
      '我做了一套影片編輯器，保留每個鏡頭的不同版本與裁切位置，再用 FFmpeg 串成完整影片。',
    ),
    action: bi('Cut a short film', '剪一支短片'),
    parameter: 'first',
    values: ['rail', 'ferry', 'lanterns'],
  },
] as const
export const mountainProjects = [
  {
    id: 'digits',
    slug: 'digits',
    title: bi('Handwritten digits', '手寫數字辨識'),
    field: bi('Neural networks', '神經網路'),
    short: bi(
      'I trained a small neural network in NumPy. Teach it that my 4 is a 9, then see which of 10,000 other answers change.',
      '我用 NumPy 訓練了一個小型神經網路。故意把我寫的 4 教成 9，看看另外一萬張圖的答案會怎麼變。',
    ),
    action: bi('Draw a digit', '寫個數字'),
    parameter: 'digit',
    values: ['2', '4', '8'],
  },
  {
    id: 'piguardian',
    slug: 'piguardian',
    title: bi('PiGuardian', 'PiGuardian 智慧相機'),
    field: bi('Embedded vision', '嵌入式視覺'),
    short: bi(
      'I trained a YOLOv5 class on thousands of photos of myself, then put a camera, LEDs and a speaker on a Raspberry Pi 5.',
      '我用自己的數千張照片訓練 YOLOv5 的新類別，再把攝影機、LED 和喇叭接上 Raspberry Pi 5。',
    ),
    action: bi('Try the camera', '模擬門口情境'),
    parameter: 'scene',
    values: ['home', 'visit', 'clear'],
  },
  {
    id: 'benchmark',
    slug: 'memory-benchmark',
    title: bi('LLM memory benchmark', '語言模型記憶評測'),
    field: bi('AI evaluation', 'AI 評測'),
    short: bi(
      'I tested five models on the same 30 scenarios in two languages. A correct answer can still cite the wrong record.',
      '我用兩種語言、30 個相同情境測試五個模型。即使答對了，模型也可能引用錯誤的紀錄。',
    ),
    action: bi('Score a reply', '試著評分'),
    parameter: 'reply',
    values: ['old', 'unsupported', 'cited'],
  },
  {
    id: 'dpasa',
    slug: 'relative-dpasa',
    title: bi('Relative DPASA', 'Relative DPASA'),
    field: bi('Optimization', '最佳化'),
    short: bi(
      'Yen-Cheng Liao and I changed how a search algorithm moves. Shift the same problem sideways and watch the two rules diverge.',
      '我和 Yen-Cheng Liao 改寫了搜尋演算法的移動規則。平移同一個問題，看看兩種規則如何走出不同路徑。',
    ),
    action: bi('Compare the rules', '比較搜尋規則'),
    parameter: 'goal',
    values: ['center', 'east', 'west', 'scale'],
  },
  {
    id: 'delivery',
    slug: 'delivery',
    title: bi('Delivery windows', '限時配送路線'),
    field: bi('Operations research', '作業研究'),
    short: bi(
      'I routed 100 deliveries with a time window at each stop. One truck has less than a unit of slack at its final customer.',
      '我為 100 個有時間限制的配送點規劃路線。第一輛車送到最後一位客戶時，只剩不到一個時間單位的餘裕。',
    ),
    action: bi('Follow the trucks', '跟車看路線'),
    parameter: 'delay',
    values: Array.from({ length: 46 }, (_, i) => String(i)),
  },
] as const
export const studios = [...harborProjects, ...mountainProjects]
export type Studio = (typeof studios)[number]
export type Study = Studio['id']
export type Sidebar = Pick<Studio, 'slug' | 'title' | 'short'> & { field: Text }
