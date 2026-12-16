import { bi } from './profile'
export const experiments = [
  {
    id: 'traffic',
    title: bi('Traffic through a fisheye lens', '魚眼鏡頭下的車流'),
    tab: bi('Fisheye', '魚眼鏡頭'),
    field: bi('Computer vision', '電腦視覺'),
    text: bi(
      'I compared YOLO detectors for five kinds of road users and varied the training images to account for lens distortion. Move the bus in this drawing to see why.',
      '我比較不同版本的 YOLO，調整資料增強方式，辨識行人、自行車、汽車、卡車和公車。試著移動圖中的公車，看看魚眼鏡頭如何改變車身的形狀。',
    ),
  },
  {
    id: 'camera',
    title: bi('PiGuardian', 'PiGuardian 智慧相機'),
    tab: bi('PiGuardian', '智慧相機'),
    field: bi('Edge AI', '邊緣運算'),
    image: 'pi-guardian.jpg',
    alt: bi(
      'My Raspberry Pi 5 camera prototype, with the camera ribbon and two breadboards.',
      '接上攝影機排線及兩塊麵包板的 Raspberry Pi 5 原型。',
    ),
    text: bi(
      'I fine-tuned a YOLO detector to run on a Raspberry Pi 5. When someone entered the frame, an LED lit up on my desk and an email landed in my inbox.',
      '我微調 YOLO 模型，部署到 Raspberry Pi 5。當有人走進鏡頭，桌上的 LED 會亮起，信箱也會收到通知。',
    ),
  },
  {
    id: 'draft',
    title: bi('Drafting work instructions', '作業指導書草稿'),
    tab: bi('eSOP', '作業指導'),
    field: bi('Manufacturing', '智慧製造'),
    text: bi(
      'I built a workflow that drafts instructions from parts lists and process sheets. This fictional desk lamp shows how an engineer can check each step against its source.',
      '我用物料清單和製程表產生作業指導書草稿，保留每一步的出處。這盞虛構的檯燈示範工程師如何核對來源、找出需要確認的細節。',
    ),
  },
  {
    id: 'routes',
    title: bi('Routes with delivery windows', '有時限的配送路線'),
    tab: bi('Routes', '配送路線'),
    field: bi('Optimization', '最佳化'),
    text: bi(
      'I used simplified swarm optimization to route 100 deliveries. All 30 runs reached 828.94 distance units on this benchmark. Try delaying one truck in the saved plan.',
      '我用簡化群體最佳化演算法安排 100 個配送點，在這組測試資料上，30 次實驗的總路程都是 828.94 個距離單位。試著讓其中一輛車延遲出發，看看哪些配送會逾時。',
    ),
  },
] as const
export const lampSteps = [
  {
    part: bi('Base', '底座'),
    material: bi('Base · 4 feet', '底座、4 個腳墊'),
    process: bi('Fill the four recesses.', '將腳墊裝入四個凹槽。'),
    draft: bi('Fit a foot into each recess.', '每一個凹槽各裝一個腳墊。'),
  },
  {
    part: bi('Arm', '燈臂'),
    material: bi('Arm · pin · 2 washers', '燈臂、插銷、2 個墊圈'),
    process: bi('Pin the arm to the base.', '用插銷連接燈臂和底座。'),
    draft: bi('Which side takes the washers?', '墊圈應該裝在哪一側？'),
  },
  {
    part: bi('Shade', '燈罩'),
    material: bi('Shade · 2 clips', '燈罩、2 個卡扣'),
    process: bi('Lock both tabs.', '扣緊兩側的卡榫。'),
    draft: bi('Clip both sides of the shade in place.', '將燈罩兩側的卡扣扣緊。'),
  },
]
