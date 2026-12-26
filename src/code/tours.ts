import { bi, type Text } from '../../content/profile'
import { repository } from '../../content/repositories'
import { comparisonSetup } from '../line/comparison'
import { encodeSetup } from '../line/setup'
import { cartTrial, encodeDrawing } from '../plan/setup'

type Demo = {
  option: Text
  command: string
  result: string
  note: Text
  open?: Text
  route: string
}
export type CodeProject = {
  id: keyof typeof repository
  slug: string
  title: Text
  menu: Text
  about: Text
  needs: string
  file: string
  test: string
  packages?: string
  open: Text
  cases: Demo[]
}
const python = 'Python 3.10+'
export const nodeRuntime = 'Node.js 20.18+ · TypeScript'
const mill = (index: number) => '?line=' + encodeSetup(comparisonSetup(index, 5)) + '#demo'
const rankTests = 'python -m pytest -q tests/test_relative_dpasa.py'

function exactFit() {
  const edit = cartTrial(true)
  const machine = edit.plan.machines.find((m) => m.id === edit.id)!
  machine.x -= 10
  return '?plan=' + encodeDrawing(edit) + '#demo'
}

// Each example links to its counterpart in the portfolio. The command runs
// in a clean checkout and the result is an excerpt of the terminal output.
export const tours: CodeProject[] = [
  {
    id: 'pinyin',
    slug: 'chinese-pronunciation-master',
    title: bi('Pinyin Decoder Lab', '拼音解碼實驗'),
    menu: bi('Pinyin', '拼音'),
    about: bi(
      'I trained a Mandarin tutor to listen for letters and whole syllables. Here I replay the decoder with saved candidate lists. How many guesses should it consider for 票, a ticket?',
      '我訓練了兩套模型，分別辨識拼音字母和完整音節。這裡用保存的候選清單重跑解碼器。想辨識「票」，各該保留幾個候選？',
    ),
    needs: python,
    file: 'pinyin_lab/search.py',
    test: 'python -m unittest -q',
    open: bi('Inspect the decoder', '查看解碼過程'),
    cases: [
      {
        option: bi('2 + 1', '2 + 1'),
        command: 'python -m pinyin_lab rank ticket --letters 2 --syllables 1',
        result: 'Context winner    wo yao mai piao',
        note: bi(
          'Two letter paths and one syllable path recover piao. It was the second choice on the letter list.',
          '拼音字母取前兩名、音節取第一名。字母清單原本排第二的 piao 勝出。',
        ),
        route: '?phrase=ticket&letters=2&syllables=1#decoder',
      },
      {
        option: bi('2 + 2', '2 + 2'),
        command: 'python -m pinyin_lab rank ticket --letters 2 --syllables 2',
        result: 'Context winner    wo yao mai gao',
        note: bi(
          'Adding just the second syllable path puts gao ahead of the intended piao.',
          '音節多留一個候選，gao 就把正確的 piao 擠下去了。',
        ),
        route: '?phrase=ticket&letters=2&syllables=2#decoder',
      },
      {
        option: bi('5 + 5', '5 + 5'),
        command: 'python -m pinyin_lab rank ticket --letters 5 --syllables 5',
        result: 'Context winner    wo yao mai diao',
        note: bi(
          'With both lists open, diao wins. The reference piao ranks third on this example.',
          '兩份清單各取前五名，diao 勝出，正確答案 piao 只排第三。',
        ),
        route: '?phrase=ticket&letters=5&syllables=5#decoder',
      },
    ],
  },
  {
    id: 'line',
    slug: 'digital-twin-factory',
    title: bi('Factory Flow Simulator', '產線模擬器'),
    menu: bi('Flow', '產線'),
    about: bi(
      'When part U5 stops on the conveyor, is the waiting area too small or the mill too slow? I isolated the scheduling logic from my factory demo to test both changes on the same eight parts.',
      '第五件零件 U5 卡在輸送帶上，是暫存區太小，還是銑床太慢？我把網頁工廠的排程邏輯獨立出來，用同一批八件零件分別測試。',
    ),
    needs: nodeRuntime,
    file: 'src/model.ts',
    test: 'npm test',
    open: bi('Follow part U5', '追蹤零件 U5'),
    cases: [
      {
        option: bi('Original', '原始產線'),
        command: 'node tools/flow.mjs --part 5 --at 8',
        result: '8 parts in 29 s',
        note: bi(
          'At 8 seconds the conveyor has to hold U5. That part waits 2 seconds on the belt and 6 in the queue.',
          '第 8 秒輸送帶擋住 U5。這件零件在輸送帶上等了 2 秒，進入暫存區後又等了 6 秒。',
        ),
        route: mill(0),
      },
      {
        option: bi('More space', '加大暫存區'),
        command: 'node tools/flow.mjs examples/more-space.json --part 5 --at 8',
        result: '8 parts in 29 s',
        note: bi(
          'With four spaces instead of two, U5 spends all 8 seconds in the queue. The batch finishes at the same time.',
          '暫存區從兩格增加到四格，U5 的 8 秒等待全部移到暫存區，整批完工時間一樣。',
        ),
        route: mill(1),
      },
      {
        option: bi('Faster mill', '加快銑床'),
        command: 'node tools/flow.mjs examples/faster-machine.json --part 5 --at 8',
        result: '8 parts in 13 s',
        note: bi(
          'Cutting the mill cycle from 3 seconds to 1 clears the queue. The batch finishes 16 seconds sooner.',
          '銑床每件從 3 秒改為 1 秒，排隊消失了，整批提早 16 秒完工。',
        ),
        route: mill(2),
      },
    ],
  },
  {
    id: 'layout',
    slug: 'factory-layout',
    title: bi('Factory Layout Checker', '工廠配置檢查器'),
    menu: bi('Layout', '配置'),
    about: bi(
      'I drew a 2.4 m aisle and sent a 1.8 m cart down the middle. It got stuck at M02. How far do I have to move that machine to let the cart through?',
      '我在圖上畫了一條 2.4 公尺寬的通道，讓 1.8 公尺寬的搬運車沿中線直走。車子卡在 M02 前面，機台往左移多少才過得去？',
    ),
    needs: nodeRuntime,
    file: 'src/geometry.ts',
    test: 'npm test',
    open: bi('Run the cart', '測試通行'),
    cases: [
      {
        option: bi('Start', '原位'),
        command: 'node tools/check.mjs blocked',
        result: 'Centered path  1600 mm  |  cart  1800 mm  |  BLOCKED',
        note: bi(
          'M02 sticks 40 cm into the aisle. There’s only 80 cm between the machine and the centerline. The cart needs 90 cm on each side.',
          'M02 伸進通道 40 公分，機台邊緣離中線只剩 80 公分。搬運車在中線兩側各需要 90 公分。',
        ),
        route: '?plan=blocked#demo',
      },
      {
        option: bi('10 cm left', '左移 10 cm'),
        command: 'node tools/check.mjs blocked --move=-10,0',
        result: 'Centered path  1800 mm  |  cart  1800 mm  |  EXACT FIT',
        note: bi(
          'The model lets the cart brush the edge. M02 still crosses the marking by 30 cm, so the drawing keeps its warning.',
          '模型允許車子貼著機台通過。M02 還越過標線 30 公分，所以圖面仍會提醒你檢查這台機器。',
        ),
        route: exactFit(),
      },
      {
        option: bi('40 cm left', '左移 40 cm'),
        command: 'node tools/check.mjs blocked --repair',
        result: 'Centered path  2400 mm  |  cart  1800 mm  |  FITS',
        note: bi(
          'The shortest move that clears the whole aisle is 40 cm from the start. Export the DXF to check both edges in millimetres.',
          '要讓出整條通道，從原位算起最短要移 40 公分。匯出 DXF 後，還可以用毫米核對兩側的標線位置。',
        ),
        route: '?plan=clear#demo',
      },
    ],
  },
  {
    id: 'digits',
    slug: 'digits',
    title: bi('NumPy Digit Reader', '手寫數字辨識'),
    menu: bi('Digits', '手寫'),
    about: bi(
      'I trained a network small enough to fit in a 103 kB file. Give it one bad label and watch the top guess change. The browser shows what happened on 10,000 other images.',
      '我把自己訓練的網路壓到約 103 kB。故意教錯一次，看看它改猜什麼。網頁還能查看同一次更新對另外一萬張影像的影響。',
    ),
    needs: 'Python 3.10–3.12 · NumPy',
    packages: '-r requirements.txt',
    file: 'digit_reader/network.py',
    test: 'python -m unittest -q',
    open: bi('See the 10,000 results', '查看一萬張測試結果'),
    cases: [
      {
        option: bi('4 as 9', '4 教成 9'),
        command: 'python -m digit_reader demo 4 --teach 9',
        result: 'New guess 9  (97.6210% softmax)',
        note: bi(
          'It accepts the 9. On the test set, that one lesson costs 715 correct answers and fixes 26 errors.',
          '它接受了 9。測試集裡有 715 張從對變錯，另有 26 張從錯變對。',
        ),
        route: '?digit=4&label=9#impact',
      },
      {
        option: bi('8 as 7', '8 教成 7'),
        command: 'python -m digit_reader demo 8 --teach 7',
        result: 'New guess 3  (75.6443% softmax)',
        note: bi(
          'The score for 7 rises, but 3 wins. One update can favor a third digit even more.',
          '7 的分數上升，最後卻是 3 勝出。更新一次，也可能讓另一個數字變得更有優勢。',
        ),
        route: '?digit=8&label=7#impact',
      },
      {
        option: bi('4 as 4', '4 教成 4'),
        command: 'python -m digit_reader demo 4 --teach 4',
        result: 'New guess 4  (99.9921% softmax)',
        note: bi(
          'This time the label agrees with the original guess. All 10,000 test predictions stay the same.',
          '這次標籤和原本的答案一樣，一萬張測試圖的辨識結果都沒變。',
        ),
        route: '?digit=4&label=4#impact',
      },
    ],
  },
  {
    id: 'benchmark',
    slug: 'memory-benchmark',
    title: bi('Memory Evidence Bench', '模型記憶與證據'),
    menu: bi('Memory', '記憶'),
    about: bi(
      'I tested five language models on fictional town histories in two languages. A reply can give the right answer and still cite the wrong record. I published an offline scorer and a table of 600 verdicts.',
      '我用兩種語言的虛構小鎮紀錄測試五個語言模型。有些回答答對了，引用的卻是錯的紀錄。我公開了離線評分工具和 600 筆評分紀錄。',
    ),
    needs: python,
    file: 'memory_bench/scorer.py',
    test: 'python -m unittest -q',
    open: bi('Explore the scores', '查看分數'),
    cases: [
      {
        option: bi('All replies', '全部回答'),
        command: 'python -m memory_bench report',
        result: '600      572      535     37',
        note: bi(
          'Of 600 replies, 572 passed on content and 535 passed every check. The gap is 37 replies.',
          '600 次回答中，572 次內容正確，535 次通過所有檢查，相差 37 次。',
        ),
        route: '#scores',
      },
      {
        option: bi('Missing facts', '資料缺漏'),
        command: 'python -m memory_bench report --type E',
        result: '100       99       78     21',
        note: bi(
          'The facts were missing. Of 100 replies, 99 passed on content, but 21 of those got the status or evidence wrong.',
          '紀錄裡沒有答案。100 次回答有 99 次內容正確，其中 21 次把狀態或證據弄錯了。',
        ),
        route: '?question=E#scores',
      },
      {
        option: bi('Lookups', '直接查找'),
        command: 'python -m memory_bench report --type A',
        result: '100       99       97      2',
        note: bi(
          'When the answer was stated directly, 99 of 100 replies passed on content and 97 passed every check.',
          '答案直接寫在紀錄裡時，100 次回答有 99 次內容正確，97 次通過所有檢查。',
        ),
        route: '?question=A#scores',
      },
    ],
  },
  {
    id: 'dpasa',
    slug: 'relative-dpasa',
    title: bi('Relative DPASA', 'Relative DPASA'),
    menu: bi('Search', '最佳化'),
    about: bi(
      'Yen-Cheng Liao and I changed how an optimizer chooses its next move. We wanted the search to follow the problem when we moved the coordinates. These quick tests check that rule and its evaluation budget.',
      '我和 Yen-Cheng Liao 改寫了最佳化演算法的移動規則，希望座標移動時，搜尋路徑也能一起平移。這幾個小測試會檢查移動規則與評估次數上限。',
    ),
    needs: 'Python 3.12 · NumPy · SciPy · pytest',
    packages: '-c requirements.txt numpy scipy pytest',
    file: 'rdpasa/algorithms/relative_dpasa.py',
    test: rankTests,
    open: bi('Compare search paths', '比較搜尋路徑'),
    cases: [
      {
        option: bi('Shift', '平移'),
        command: rankTests + ' -k translation_invariance',
        result: '5 passed',
        note: bi(
          'Move the target and its boundaries together. After subtracting the shift, the solutions still agree within the test tolerance.',
          '把目標和邊界一起平移。扣掉位移量，兩組解在測試容許的誤差內一致。',
        ),
        route: '?goal=east#demo',
      },
      {
        option: bi('Rescale', '縮放'),
        command: rankTests + ' -k scale_invariance',
        result: '11 passed',
        note: bi(
          'The tests change units for coordinates or scores. In the two-dimensional demo, each coordinate is multiplied by 1,024. Compare the paths after converting back.',
          '測試會改變座標或分數的單位。二維範例把座標放大 1,024 倍，再換回原單位比較路徑。',
        ),
        route: '?goal=scale#demo',
      },
      {
        option: bi('Budget', '評估次數'),
        command: rankTests + ' -k uses_exactly_the_budget',
        result: '10 passed',
        note: bi(
          'Ten variants each use exactly 3,000 objective evaluations on a six-dimensional test problem. The full course benchmark is separate.',
          '十種設定在六維測試題上各執行 3,000 次目標函數評估。這和課程的完整效能實驗分開進行。',
        ),
        open: bi('See how we counted', '查看計算方式'),
        route: '#budget',
      },
    ],
  },
]
