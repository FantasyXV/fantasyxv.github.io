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
    'At the end of the shift, four orders are packed and still sitting on the floor. The machines finished their work. The truck has already left.',
    '班次結束，四張工單都包裝好了，貨卻還在廠內。機台準時完工，貨車已經開走了。',
  ),
  tools: 'Python · SimPy · JavaScript · 3D',
  cv: bi(
    'Built a factory simulator that can replay a shift. In a 72-order test run, moving one delivery earlier raised the forecast for on-time completions from 52 orders to 66.',
    '開發可追蹤工單、重播決策的工廠模擬系統。在 72 張工單的虛擬班次中，提早到料使預估準時完工數由 52 張提高至 66 張。',
  ),
  story: [
    {
      heading: bi('Packed, but still here', '包好了，怎麼還沒出貨？'),
      text: bi(
        'A late order should be explainable. I made each order leave a trail through the factory, down to the batch of parts and the cart that carried it. In this recording, six kits are waiting for drives.',
        '我想知道一張工單究竟在哪裡耽擱了，就把每批零件的去向、哪輛車載走哪箱料都記下來。這段實機錄影從六個等不到驅動器的料箱開始。',
      ),
    },
    {
      heading: bi('Where does the queue go?', '組裝站加速之後，瓶頸去哪了？'),
      text: bi(
        'I record station history, tool wear, repairs and inspections so I can tell a failed machine from one waiting for room downstream. I keep a version of each change to compare two lines at the same moment.',
        '把機台調快，可能只會塞滿檢驗站前的暫存區。我把機台狀態、工具磨耗、維修和品質檢查做成可追溯的紀錄，讓使用者分辨機台是故障，還是被下一站卡住。每次修改都會留下版本，可以在同一個模擬時刻比較。',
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
