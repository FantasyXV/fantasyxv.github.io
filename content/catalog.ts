import { bi, type Text } from './profile'

// Topics are independent of the order on the tram. A term can be a tool,
// research question, or the words a visitor would use before knowing the title.
export const topics = {
  ai: { title: bi('AI & robotics', 'AI 與機器人'), short: bi('AI', 'AI') },
  factory: { title: bi('Manufacturing', '智慧製造'), short: bi('Factory', '製造') },
  software: { title: bi('Software', '軟體開發'), short: bi('Apps', '軟體') },
  methods: { title: bi('Algorithms', '演算法'), short: bi('Algorithms', '演算法') },
  code: { title: bi('On GitHub', '有原始碼'), short: bi('On GitHub', '原始碼') },
}

type Listing = { prompt: Text; topics: (keyof typeof topics)[]; keywords: string }
export const catalog: Record<string, Listing> = {
  'chinese-pronunciation-master': {
    prompt: bi('Which sound turns biao into piao?', '從 biao 到 piao，送氣有什麼不同？'),
    topics: ['ai', 'methods', 'code'],
    keywords:
      'ASR Mandarin voice speech recognition acoustic model ML machine learning PyTorch Torch pinyin beam search Wav2Vec2 CTC CNN deep learning pronunciation speaking tone aspiration Taiwan I928950 patent Geneva 中文 拼音 解碼 機器學習 口說 聲調 送氣 語音辨識 發音 專利 日內瓦 金牌',
  },
  'digital-twin-factory': {
    prompt: bi(
      'Will a faster mill save more time than a bigger buffer?',
      '加快銑床和增加暫存空間，哪個比較省時？',
    ),
    topics: ['factory', 'software', 'code'],
    keywords:
      'industrial simulation CNC workshop conveyor scheduling production line manufacturing bottleneck FIFO queue digital twin SimPy 排程 產線 瓶頸 加工 輸送帶 數位分身 工廠 模擬',
  },
  research: {
    prompt: bi('The block is in place. Should the robot move again?', '積木已經放好了，機器人還要再動嗎？'),
    topics: ['ai', 'factory'],
    keywords:
      'robotics VLM vision language model ML machine learning fine tuning Taiwan Tech university AI task completion lab research simulation 機械手臂 機器人 視覺語言模型 機器學習 微調 實驗室',
  },
  'factory-layout': {
    prompt: bi('Move a machine. Can the cart still get through?', '挪動一台機器，搬運車還過得去嗎？'),
    topics: ['factory', 'software', 'code'],
    keywords:
      'CAD DXF engineering geometry spatial constraints floor plan clearance aisle cart 工廠 廠房 佈局 圖面 平面圖 空間規劃 通道 淨寬 幾何',
  },
  'ai-town': {
    prompt: bi('Who should remember a conversation at the bakery?', '誰該記得麵包店前的那段對話？'),
    topics: ['ai', 'software'],
    keywords: 'game agent multi-agent games persistent memory simulation 遊戲 記憶 模擬 AI 代理人 小鎮 居民',
  },
  'work-instructions': {
    prompt: bi(
      'Two washers, one pin. Where does each washer go?',
      '一支插銷、兩個墊圈，墊圈各該放在哪一側？',
    ),
    topics: ['factory', 'software'],
    keywords:
      'SOP BOM desk lamp manufacturing engineer parts list production assembly factory 製造 工廠 零件 檯燈 物料清單 作業指導書',
  },
  ledger: {
    prompt: bi(
      'Why can selling the same five shares give different gains?',
      '同樣賣出五股，為什麼損益會不同？',
    ),
    topics: ['software'],
    keywords:
      'stocks stock accounting FIFO shares finance split investment CSV 股票 投資 記帳 分割 交易 損益',
  },
  fieldnotes: {
    prompt: bi(
      'The ferry moved to another pier. Which line needs a correction?',
      '渡輪換了碼頭，新聞裡哪一句要跟著改？',
    ),
    topics: ['software'],
    keywords: 'fact checking journalism n8n workflow automation sources evidence 自動化 新聞 來源 事實查核',
  },
  hikari: {
    prompt: bi('The connection dropped. Did the letter get through?', '連線中斷了，那封信到底寄出去了嗎？'),
    topics: ['ai', 'software'],
    keywords:
      'AI agent harness tools approval recovery history offline 人工智慧 代理人 工具 審核 中斷 復原 離線',
  },
  'video-studio': {
    prompt: bi(
      'Cut a film from a tram, a ferry and a sky full of lanterns.',
      '用電車、渡輪和滿天的天燈，剪一段暮色。',
    ),
    topics: ['software'],
    keywords: 'editing film editor animation FFmpeg WebCodecs timeline studio 影音 剪輯 動畫 電影 影片',
  },
  digits: {
    prompt: bi('Teach the model that a 4 is a 9. What else changes?', '把 4 教成 9，模型還會改掉哪些答案？'),
    topics: ['ai', 'methods', 'code'],
    keywords:
      'Python NumPy neural network MNIST classification training test set computer vision ML machine learning backpropagation deep learning AI 手寫 辨識 機器學習 反向傳播 深度學習 神經網路',
  },
  piguardian: {
    prompt: bi(
      'What happens if the camera mistakes me for a visitor?',
      '如果相機把我當成訪客，會發生什麼事？',
    ),
    topics: ['ai', 'software'],
    keywords:
      'edge AI ML machine learning embedded system LED camera object detection computer vision Raspberry Pi 5 YOLOv5 hardware 嵌入式 相機 機器學習 樹莓派 視覺 物件偵測 硬體',
  },
  'memory-benchmark': {
    prompt: bi('Can a model get the date right for the wrong reason?', '模型答對了日期，引用的資料也對嗎？'),
    topics: ['ai', 'methods', 'code'],
    keywords:
      'evaluation grading citation records bilingual LLM language model AI Python evidence 生成式 語言模型 評估 記憶 引用 評測',
  },
  'relative-dpasa': {
    prompt: bi(
      'Move the target and every starting point together. Does the search change?',
      '把目標和所有起點一起平移，搜尋路徑會跟著變嗎？',
    ),
    topics: ['methods', 'code'],
    keywords:
      'Python optimization optimisation optimizer metaheuristic search CEC 2017 algorithm paired trials 最佳化 優化 搜尋 啟發式 演算法 配對實驗',
  },
  delivery: {
    prompt: bi(
      'A truck leaves one unit late. Which stop will it miss?',
      '貨車晚一個時間單位出發，哪一站會來不及？',
    ),
    topics: ['methods', 'factory'],
    keywords:
      'logistics VRPTW vehicles routing optimization optimisation operations research SSO swarm supply chain time windows 物流 運輸 配送 路線 最佳化 車輛途程 作業研究',
  },
}
