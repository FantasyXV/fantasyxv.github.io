import { bi } from '../profile'
import type { Project } from './index'
export const layout: Project = {
  slug: 'factory-layout',
  art: 'drawing-table',
  demo: 'plan',
  preview: {
    intro: bi(
      'Move one machine. Does the cart still fit through the aisle?',
      '挪動一台機器，搬運車還過得去嗎？',
    ),
    action: bi('Draw a floor plan', '試排平面圖'),
  },
  title: bi('AI-assisted factory layout', 'AI 輔助工廠配置'),
  area: bi('CAD · Spatial reasoning', 'CAD · 空間推理'),
  short: bi(
    'From a written request to an editable, checkable floor plan.',
    '把一句需求變成可調整、可驗證的配置圖。',
  ),
  role: bi(
    'I built the layout generator, geometry checks and CAD export.',
    '我開發自動配置、幾何檢核與 CAD 匯出功能。',
  ),
  intro: bi(
    '“Leave enough room for a cart” sounds simple. A drawing needs a width, a route and a way to check the gap after someone moves a machine.',
    '「留一條搬運車能過的路」聽起來很簡單。畫在圖面上，得先知道車走哪裡、通道多寬，還得確定移動機台後依然能通行。',
  ),
  tools: 'Python · LLM · DXF · JSON',
  cv: bi(
    'I connected natural-language requests to layout parameters, deterministic geometry checks, manual editing and CAD export.',
    '將自然語言需求轉為配置參數，串接幾何規則檢核、手動編輯和 CAD 匯出。',
  ),
  story: [
    {
      heading: bi('Giving the model a smaller job', '把模型的工作拆小'),
      text: bi(
        'I connected a language model to a structured set of layout settings. It can suggest a target machine count or a spacing change. The user reviews the suggestion, then a geometric generator places the equipment. This keeps every measurement available for inspection.',
        '我讓語言模型先把需求整理成一組設定，例如機台目標數或間距。使用者確認後，再由幾何演算法決定每台設備的位置。每個數字都能回頭檢查。',
      ),
    },
    {
      heading: bi('Checking the plan that actually exists', '檢查畫面上真正的配置'),
      text: bi(
        'Editing a setting can leave an older drawing on screen. I kept proposed settings separate from saved geometry. Moving a machine triggers fresh checks. A missing limit stays unassessed so that an engineer knows what still needs a decision.',
        '改了設定，畫面上可能還是前一版圖面。我把提議中的參數和已儲存的幾何資料分開。移動機台就重新檢核，缺少限制值的地方保留「尚未評估」，讓工程師知道哪裡還要確認。',
      ),
    },
    {
      heading: bi('Taking a design into CAD', '交給下一位工程師'),
      text: bi(
        'I built manual placement, rotation, undo and export around the same saved design. The CAD drawing, structured layout and check report refer to that version. The dimensions on this page are invented for the demonstration.',
        '手動放置、旋轉、復原與匯出都以同一份配置為準。CAD 圖面、結構化配置與檢核報告也對應相同版本。本頁使用自訂尺寸做示範，沒有使用實際廠區圖面。',
      ),
    },
  ],
}
