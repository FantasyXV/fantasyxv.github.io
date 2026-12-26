import { bi } from '../profile'
import type { Project } from './index'
export const factory: Project = {
  slug: 'digital-twin-factory',
  art: 'factory-floor',
  demo: 'line',
  preview: {
    field: bi('Manufacturing · Simulation & scheduling', '智慧製造 · 模擬與排程'),
    intro: bi(
      'I built a simulator that lets you rewind a shift and follow any part. Find U5 when the belt stops at eight seconds. What changes with a faster mill?',
      '我開發的工廠模擬器能倒帶重播整個班次，追蹤任一零件。輸送帶在第八秒停下來了。找到 U5，看看換一台快一點的銑床會有什麼不同。',
    ),
    highlight: bi(
      'In my simulated shift, an earlier delivery lifted the forecast for on-time completions from 52 to 66 of 72 orders.',
      '在我模擬的班次中，提早到料讓 72 張工單中的預估準時完工數由 52 張增至 66 張。',
    ),
    action: bi('Edit the line', '開啟產線編輯器'),
  },
  title: bi('Digital Twin Factory', '數位分身工廠'),
  area: bi('Manufacturing · Simulation', '智慧製造 · 模擬'),
  short: bi(
    'Watch the cartons queue at the press. In the editor, follow a part and find the station slowing it down.',
    '看紙箱在壓機前排隊，再到編輯器追蹤一個零件，找出是哪一站拖慢了整條線。',
  ),
  role: bi(
    'I built the simulator and the editor for testing production decisions.',
    '我開發工廠模擬系統和產線編輯器，讓使用者能實際比較不同決策。',
  ),
  intro: bi(
    'Eight seconds in, four parts stop on the belt. Rewind my simulation and try two fixes. Would you add space or speed up the mill?',
    '第八秒，四個零件一起卡在輸送帶上。在我做的模擬器裡倒帶重來，你會加大暫存區，還是讓銑床加工得快一點？',
  ),
  tools: 'Python · SimPy · TypeScript · 3D',
  cv: bi(
    'Built a factory simulator that can replay a shift. In a 72-order test run, moving one delivery earlier raised the forecast for on-time completions from 52 orders to 66.',
    '開發可追蹤工單、重播決策的工廠模擬系統。在 72 張工單的虛擬班次中，提早到料使預估準時完工數由 52 張提高至 66 張。',
  ),
  story: [
    {
      heading: bi('Four orders missed the truck', '四張工單沒趕上貨車'),
      text: bi(
        'In the desktop simulator I followed 72 orders through a two-hour shift. I can trace an order to its batch and the cart that moved it. The recording starts with six kits waiting for drives.',
        '這段桌面版實機錄影中，我追蹤兩小時班次內的 72 張模擬工單。從每張工單可以查到零件批次，甚至是哪一輛搬運車載走了它。開場有六箱料件在等驅動器。',
      ),
    },
    {
      heading: bi('Where does the queue go?', '組裝站加速之後，瓶頸去哪了？'),
      text: bi(
        'In the desktop app I track tool wear, repairs and inspections to tell a breakdown from a blocked station. In this separate 120-second exercise, queue space is unlimited. Try making assembly faster than inspection. Where do the extra parts wait?',
        '在桌面版，我記錄工具磨耗、維修和檢驗結果，好分辨機台是故障還是被下一站卡住。這裡另外做一個 120 秒練習，等候區不限容量。試著讓組裝比檢驗快，多出來的零件會在哪裡等？',
      ),
    },
    {
      heading: bi('Two hours in 32 seconds', '用 32 秒看完兩小時的班次'),
      text: bi(
        'I moved a parts delivery from minute 33 to minute 12. The forecast rose by 14 on-time completions. At the end of the shift four packed orders still needed a ride, so I booked an extra pickup. I track production deadlines and departures separately.',
        '把一批零件的到貨時間從第 33 分鐘提前到第 12 分鐘，預估準時完工數多了 14 張。到了班末，四張工單都已經包裝好，卻還在等車。我加派一班貨車，才把最後四張送出去。完工和出貨得分開計時。',
      ),
    },
  ],
}
export const shiftChapters = [
  { start: 0, label: bi('Six kits waiting', '六箱料件在等什麼？') },
  { start: 4.885, label: bi('Move the delivery up', '讓驅動器提早到貨') },
  { start: 9.057, label: bi('Compare the forecast', '比較準時完工預估') },
  { start: 13.697, label: bi('Trace a kit to its cart', '追蹤搬運車上的料箱') },
  { start: 22.166, label: bi('Four orders left behind', '四張工單還在等車') },
  { start: 26.963, label: bi('Book one last pickup', '加派最後一班貨車') },
]
