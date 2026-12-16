import { bi, type Text } from './profile'
import { references } from './recognition'
export const research = {
  title: bi('Research', '研究'),
  question: bi('When should a robot stop?', '機器人何時該停手？'),
  overview: bi(
    'I study how vision-language models judge when a robot has finished a task in simulation. One extra move can knock a correctly placed block out of position.',
    '我研究視覺語言模型如何判斷模擬環境中的機器人是否完成任務。積木已經放好了，手臂再多動一下，反而可能把它推歪。',
  ),
  cv: bi(
    'Evaluate and fine-tune vision-language models for robot manipulation. Compare their stopping decisions with the state of a simulated scene and track the effect on the next action.',
    '評估與微調視覺語言模型，研究機器人何時該停手。比對模型判斷與模擬場景的實際狀態，追蹤過早或過晚停手對下一步動作的影響。',
  ),
  focus: bi(
    'The center of a block can cross the line while half the block is still outside. If a robot moves on at that instant, its next action starts from a different place than we intended.',
    '積木的中心剛碰到邊界時，還有一半在外面。機器人如果在這時候判斷任務完成，下一個動作的起點就已經偏了。',
  ),
  approach: bi(
    'I separate the policy that moves the arm from the model that decides whether to continue. In simulation, I can compare a visual judgment with the state of the scene, then ask what that decision changes in the next step.',
    '我把控制手臂動作的策略和判斷該不該繼續的模型分開研究。在模擬環境裡，可以對照畫面判斷和場景的實際狀態，再往下追蹤這個決定如何影響下一步。',
  ),
  methods: bi(
    'At NTUST I design these experiments, evaluate models and fine-tune them for robot manipulation.',
    '在臺科大，我負責設計這類實驗，針對機器人操作任務評估並微調模型。',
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
    bibtex: '/papers/language-learning-system.bib',
  },
  {
    title: bi('Chinese Pronunciation Master', '中文語音大師：透過深度學習自動校正發音的學習系統'),
    authors: bi('Kuan-Ting Lu, Yi-Jhong Tsao, Yong-Ju Lu', '呂冠廷、曹禕中、呂詠儒'),
    type: bi('Undergraduate project report', '學士專題報告'),
    venue: bi('NTPU Computer Science and Information Engineering', '國立臺北大學資訊工程學系'),
    year: '2025',
    url: references.report,
    pdf: references.report,
    bibtex: '/papers/chinese-pronunciation-master.bib',
  },
]
