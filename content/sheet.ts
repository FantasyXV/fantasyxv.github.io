import { bi, type Text } from './profile'
import type { repository } from './repositories'

// Keep the one-page selection stable as the online code guide grows.
export const sheetProjects = [
  'pinyin',
  'line',
  'digits',
  'benchmark',
  'dpasa',
] as const satisfies readonly (keyof typeof repository)[]
export type SheetProject = (typeof sheetProjects)[number]
export const sheetNotes: Record<SheetProject, { area: Text; note: Text; caption: Text; open: Text }> = {
  pinyin: {
    area: bi(
      'Python · Led a team of three · Geneva Gold Medal 2026',
      'Python · 專題組長 · 2026 日內瓦發明展金牌',
    ),
    note: bi(
      'I trained two speech models for Mandarin learners. With two letter guesses and one syllable guess, my decoder picked piao for 票 (ticket). Adding one more syllable guess changed it to gao.',
      '我帶領三人團隊開發中文發音家教。字母模型保留兩個候選，音節模型留一個，解碼器就選對了「票」的 piao。音節模型多留一個，反而選了 gao。',
    ),
    caption: bi('Letter + syllable guesses', '字母候選數 + 音節候選數'),
    open: bi('Try the decoder', '試試解碼器'),
  },
  line: {
    area: bi('TypeScript · Production simulation', 'TypeScript · 產線模擬'),
    note: bi(
      'I simulated a production line with eight parts. Doubling the buffer left the total time at 29 seconds. When I cut milling from three seconds per part to one, the batch took 13 seconds.',
      '我用同一批八件零件模擬三種產線。暫存區從兩格加到四格，整批仍需 29 秒。把銑床每件的加工時間從三秒縮到一秒，才降到 13 秒。',
    ),
    caption: bi('Each dot marks a finished part', '每個點代表一件零件完工'),
    open: bi('Compare the lines', '比較三條產線'),
  },
  digits: {
    area: bi('Python · NumPy · MNIST', 'Python · NumPy · MNIST'),
    note: bi(
      'I trained a digit classifier and packed it into 103 kB. Then I taught it to read one 4 as a 9. On the same 10,000 test images, that update caused 715 new errors and fixed 26 old ones.',
      '我訓練了手寫數字分類器，並把模型壓到 103 kB。把一張 4 標成 9 再教一次，重測同一萬張圖，有 715 張從對變錯，也有 26 張從錯變對。',
    ),
    caption: bi('One update with a wrong label', '用錯誤標籤更新一次'),
    open: bi('Change the label', '換個標籤'),
  },
  benchmark: {
    area: bi('Python · Bilingual evaluation', 'Python · 雙語評測'),
    note: bi(
      'I tested five language models on fictional town histories in English and Chinese. Of 600 replies, 572 got the answer right. Only 535 also passed the evidence checks.',
      '我用虛構的小鎮故事，以中英兩種語言測試五個模型。600 筆回答中，572 筆答對內容，其中 535 筆也通過證據檢查。',
    ),
    caption: bi('37 failed the evidence check', '37 筆答對卻未通過證據檢查'),
    open: bi('Inspect the scores', '查看評分'),
  },
  dpasa: {
    area: bi('Python · With Yen-Cheng Liao', 'Python · 與 Yen-Cheng Liao 合作'),
    note: bi(
      'We changed how an optimizer chooses its next move. On the 10-dimensional F24 problem, our rule won 21 of 25 paired runs. Four large losses gave the original a lower average error.',
      '我們改寫了最佳化演算法的移動規則。在十維的 F24 問題上，新版在 25 次配對實驗中贏了 21 次。由於另外 4 次差距很大，最後反而是初版的平均誤差較低。',
    ),
    caption: bi('Mean error across 25 runs', '25 次實驗的平均誤差'),
    open: bi('See all 25 runs', '對照 25 次結果'),
  },
}
