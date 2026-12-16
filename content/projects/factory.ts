import { bi } from '../profile'
import type { Project } from './index'
export const factory: Project = {
  slug: 'digital-twin-factory',
  art: 'factory-floor',
  demo: 'line',
  preview: {
    field: bi('Manufacturing simulation', '製造模擬'),
    intro: bi(
      'I built a factory you can rewind. Follow one part through the line, find out where it waited and try a different setup.',
      '我做了一座可以倒帶的工廠。跟著一個零件走，找出它在哪裡等得最久，再動手改一次產線。',
    ),
    action: bi('Edit the line', '開啟產線編輯器'),
  },
  title: bi('Digital Twin Factory', '數位分身工廠'),
  area: bi('Manufacturing · Simulation', '智慧製造 · 模擬'),
  short: bi(
    'Run a shift, change one decision and see which orders make the truck.',
    '從一張工單追到出貨，看看改一個決定會差多少。',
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
    'I built a factory simulator with traceable orders and replayable decisions. In a fictional 72-order shift, an earlier parts delivery raised on-time completions from 52 to 66.',
    '開發可追蹤工單、重播決策的工廠模擬系統。在 72 張工單的虛擬班次中，提早到料使準時完工數由 52 張提高至 66 張。',
  ),
  story: [
    {
      heading: bi('Following one order', '先跟著一張工單走'),
      text: bi(
        'I built a simulation where an order needs material, a cart, a free station and a place in the next queue. I wanted to be able to click a late order and follow it back to the moment it first had to wait.',
        '我讓每張工單都得等到料、等搬運車、等機台空出來，也得等下一站有位置收件。點開一張延誤的工單，就能沿著事件紀錄回頭查，看看它第一次停下來是在哪裡。',
      ),
    },
    {
      heading: bi('A faster machine can still wait', '機台加速之後，瓶頸去了哪裡？'),
      text: bi(
        'Turning up a machine can fill the buffer in front of inspection. I added station histories, tool wear, repairs and quality checks so a user can distinguish a blocked machine from one that failed. Each change saves a version for comparison at the same simulated time.',
        '把機台調快，可能只會塞滿檢驗站前的暫存區。我把機台狀態、工具磨耗、維修和品質檢查做成可追溯的紀錄，讓使用者分辨機台是故障，還是被下一站卡住。每次修改都會留下版本，可以在同一個模擬時刻比較。',
      ),
    },
    {
      heading: bi('A two-hour shift in 32 seconds', '用 32 秒看完兩小時的班次'),
      text: bi(
        'In this fictional shift, moving one parts delivery from minute 33 to minute 12 changes the forecast from 52 to 66 on-time completions out of 72 orders. Four packed orders still need a ride. Booking another pickup gets all 72 shipped by the end of the shift. Completion and shipment need separate clocks.',
        '在這個虛構班次裡，我把一批零件的到貨時間從第 33 分鐘提前到第 12 分鐘。72 張工單中，預估準時完工數由 52 張提高至 66 張。班末仍有四張已包裝工單等車，加派貨車後才全數出貨。完工時間和出貨時間得分開追。',
      ),
    },
  ],
}
