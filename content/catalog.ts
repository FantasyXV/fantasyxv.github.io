import { bi } from './profile'

// Topics are independent of the order on the tram. A term can be a tool,
// research question, or the words a visitor would use before knowing the title.
export const topics = {
  ai: { title: bi('AI & robotics', 'AI 與機器人'), short: bi('AI', 'AI') },
  factory: { title: bi('Manufacturing', '智慧製造'), short: bi('Factory', '製造') },
  software: { title: bi('Software', '軟體開發'), short: bi('Apps', '軟體') },
  methods: { title: bi('Algorithms', '演算法'), short: bi('Algorithms', '演算法') },
  code: { title: bi('On GitHub', '有原始碼'), short: bi('On GitHub', '原始碼') },
}

type Listing = { topics: (keyof typeof topics)[]; keywords: string }
export const catalog: Record<string, Listing> = {
  'chinese-pronunciation-master': {
    topics: ['ai', 'methods', 'code'],
    keywords:
      'ASR Mandarin speech recognition acoustic model PYTORCH pinyin beam search Wav2Vec2 CTC CNN deep learning pronunciation Taiwan I928950 patent Geneva 中文 拼音 解碼 語音辨識 發音 專利 日內瓦 金牌',
  },
  'digital-twin-factory': {
    topics: ['factory', 'software', 'code'],
    keywords:
      'simulation scheduling production line manufacturing bottleneck FIFO queue digital twin SimPy 排程 產線 瓶頸 數位分身 工廠 模擬',
  },
  research: {
    topics: ['ai', 'factory'],
    keywords:
      'robotics VLM vision language model fine tuning AI task completion lab research simulation 機械手臂 機器人 視覺語言模型 微調 實驗室',
  },
  'factory-layout': {
    topics: ['factory', 'software'],
    keywords:
      'CAD engineering geometry spatial constraints floor plan clearance 工廠 廠房 佈局 圖面 平面圖 空間規劃',
  },
  'ai-town': {
    topics: ['ai', 'software'],
    keywords: 'game agent multi-agent games persistent memory simulation 遊戲 記憶 模擬 AI 代理人 小鎮 居民',
  },
  'work-instructions': {
    topics: ['factory', 'software'],
    keywords:
      'SOP BOM manufacturing engineer parts list production assembly factory 製造 工廠 零件 物料清單 作業指導書',
  },
  ledger: {
    topics: ['software'],
    keywords:
      'stocks stock accounting FIFO shares finance split investment CSV 股票 投資 記帳 分割 交易 損益',
  },
  fieldnotes: {
    topics: ['software'],
    keywords: 'fact checking journalism n8n workflow automation sources evidence 自動化 新聞 來源 事實查核',
  },
  hikari: {
    topics: ['ai', 'software'],
    keywords: 'AI agent harness tools approval recovery history 人工智慧 代理人 工具 審核 中斷 復原',
  },
  'video-studio': {
    topics: ['software'],
    keywords: 'editing film editor animation FFmpeg WebCodecs timeline studio 影音 剪輯 動畫 電影 影片',
  },
  digits: {
    topics: ['ai', 'methods', 'code'],
    keywords:
      'Python NumPy neural network MNIST classification training computer vision backpropagation deep learning AI 手寫 辨識 反向傳播 深度學習 神經網路',
  },
  piguardian: {
    topics: ['ai', 'software'],
    keywords:
      'edge AI embedded system camera object detection computer vision Raspberry Pi 5 YOLOv5 hardware 嵌入式 相機 樹莓派 視覺 物件偵測 硬體',
  },
  'memory-benchmark': {
    topics: ['ai', 'methods', 'code'],
    keywords:
      'evaluation grading citation records bilingual LLM language model AI Python evidence 生成式 語言模型 評估 記憶 引用 評測',
  },
  'relative-dpasa': {
    topics: ['methods', 'code'],
    keywords:
      'Python optimization optimisation metaheuristic search CEC 2017 algorithm 最佳化 優化 搜尋 啟發式 演算法',
  },
  delivery: {
    topics: ['methods', 'factory'],
    keywords:
      'logistics VRPTW vehicle routing optimization optimisation operations research SSO swarm supply chain time windows 物流 運輸 配送 路線 最佳化 車輛途程 作業研究',
  },
}
