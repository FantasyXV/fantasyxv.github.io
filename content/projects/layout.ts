import { bi } from '../profile'
import type { Project } from './index'
export const layout: Project = {
  slug: 'factory-layout',
  art: 'drawing-table',
  demo: 'plan',
  preview: {
    intro: bi(
      'My CAD editor turns a written request into a floor plan. Move a machine and see if the cart still fits.',
      '我把文字需求轉成可編輯的 CAD 配置圖。挪動一台機器，搬運車還過得去嗎？',
    ),
    highlight: bi(
      'I built the layout generator, aisle clearance checks and DXF export.',
      '我開發了機台配置產生器、走道淨寬檢查和 DXF 匯出功能。',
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
    'Developed a CAD editor that turns written requirements into machine layouts, checks aisle clearance after edits and exports DXF drawings.',
    '將文字需求轉為機台配置圖，支援手動編輯、走道淨寬檢查與 DXF 匯出。',
  ),
  story: [
    {
      heading: bi('From a sentence to a floor plan', '一句話如何變成一張圖？'),
      text: bi(
        'In the desktop tool, I use a language model to propose dimensions. After a person checks them, geometry code places the machines. Here you can supply two numbers yourself and review the proposal before it changes the drawing.',
        '在桌面版裡，我讓語言模型把需求整理成一組參數。使用者確認後，才由幾何演算法配置機台。這裡可以自己選兩個數字，先看配置提案，再決定要不要套用到圖面。',
      ),
    },
    {
      heading: bi('Which drawing did I check?', '檢查的是哪一版圖面？'),
      text: bi(
        'Editing a setting can leave an older drawing on screen. I kept proposed settings separate from saved geometry. Moving a machine triggers fresh checks. A missing limit stays unassessed so that an engineer knows what still needs a decision.',
        '改了設定，畫面上可能還是前一版圖面。我把提議中的參數和已儲存的幾何資料分開。移動機台就重新檢核，缺少限制值的地方保留「尚未評估」，讓工程師知道哪裡還要確認。',
      ),
    },
    {
      heading: bi('Taking a design into CAD', '交給下一位工程師'),
      text: bi(
        'Move or rotate a machine in the editor. The detail here follows that selection, right down to the coordinates I write into the DXF file. CAD measures from the lower left in millimetres. The room is fictional.',
        '回到編輯器移動或旋轉機台，這張細部圖也會一起更新。尺寸與中心座標來自同一份 DXF 匯出資料，以廠房左下角為原點，單位為毫米。圖中廠房為虛構範例。',
      ),
    },
  ],
}
