import { bi, type Text } from './profile'
import { references } from './recognition'
export const research = {
  title: bi('Research', '研究'),
  question: bi('When should a robot stop?', '機器人什麼時候該停手？'),
  overview: bi(
    'I study how vision-language models judge progress in simulated robot tasks. I’m also interested in speech processing, intelligent manufacturing and how autonomous agents use memory.',
    '我研究視覺語言模型如何判斷模擬環境中的機器人做到哪一步。我也關注語音處理、智慧製造，以及自主代理人怎麼運用記憶。',
  ),
  focus: bi(
    'A robot moves a block onto a target. It looks right from above, but one edge still hangs over the line. If a model calls the task complete, the robot moves on. If it waits too long, the next motion can disturb a good placement.',
    '機器人把積木放上標記區。從上面看好像到位了，但有一邊還壓在線外。模型太早說「完成」，機器人就會跳到下一步。判斷得太晚，多做的一個動作又可能把積木推歪。',
  ),
  approach: bi(
    'I separate the policy that moves the arm from the model that decides whether to continue. In simulation, I can compare a visual judgment with the state of the scene, then ask what that decision changes in the next step.',
    '我把控制手臂動作的策略和判斷該不該繼續的模型分開研究。在模擬環境裡，可以對照畫面判斷和場景的實際狀態，再往下追蹤這個決定如何影響下一步。',
  ),
  methods: bi(
    'I work on experiment design, model evaluation and fine-tuning for robot manipulation. The example here uses two geometric rules. It contains no model outputs or unpublished measurements.',
    '我正在設計操作任務的實驗，進行模型評估與微調。這裡只用兩個幾何規則解釋問題，沒有使用模型預測或未公開的實驗數據。',
  ),
}
export type Publication = {
  title: Text
  type: Text
  authors: Text
  venue: Text
  year: string
  url: string
  pdf?: string
  code?: string
  bibtex?: string
  supplement?: string
}
export const publications: Publication[] = [
  {
    title: bi('Language Learning System and Method Thereof', '語言學習系統以及語言學習方法'),
    authors: bi('Co-inventor', '共同發明人'),
    type: bi('Granted patent', '已核准專利'),
    venue: bi('Taiwan I928950', '中華民國 I928950'),
    year: '2026',
    url: references.patent,
  },
  {
    title: bi('Chinese Pronunciation Master', '中文語音大師：透過深度學習自動校正發音的學習系統'),
    authors: bi('Kuan-Ting Lu, Yi-Jhong Tsao, Yung-Ju Lu', '呂冠廷、曹禕中、呂詠儒'),
    type: bi('Undergraduate project report', '學士專題報告'),
    venue: bi('NTPU Computer Science and Information Engineering', '國立臺北大學資訊工程學系'),
    year: '2025',
    url: references.report,
    pdf: references.report,
  },
]
