import { bi } from './profile'
export const experiments = [
  {
    title: bi('PiGuardian', 'PiGuardian 智慧相機'),
    field: bi('Edge AI', '邊緣運算'),
    image: 'pi-guardian.jpg',
    alt: bi(
      'My Raspberry Pi 5 camera prototype, with the camera ribbon and two breadboards.',
      '接上攝影機排線及兩塊麵包板的 Raspberry Pi 5 原型。',
    ),
    text: bi(
      'I fine-tuned a YOLO detector and ran it on a Raspberry Pi 5. I connected the camera, LEDs and email alerts so I could test the whole sequence, from a person entering the frame to a notification reaching my inbox.',
      '我微調 YOLO 模型，部署到 Raspberry Pi 5，再接上攝影機、LED 和電子郵件通知。測試時，我會從有人走進鏡頭開始，一路確認到信箱收到提醒為止。',
    ),
  },
  {
    title: bi('Traffic through a fisheye lens', '魚眼鏡頭下的車流'),
    field: bi('Computer vision', '電腦視覺'),
    text: bi(
      'A bus at the edge of a fisheye image looks quite different from one in the middle. I compared YOLO variants and adjusted training examples to account for lens distortion across five classes of road users.',
      '同一輛公車到了魚眼畫面邊緣，外形就變了。我比較不同版本的 YOLO，針對鏡頭變形調整資料增強方式，辨識行人、自行車、汽車、卡車與公車。',
    ),
  },
  {
    title: bi('Drafting work instructions', '製造作業指導書草稿'),
    field: bi('Manufacturing', '智慧製造'),
    text: bi(
      'I built an eSOP workflow that turns parts lists and process sheets into draft instructions. Every draft points back to the source material, and uncertain steps go to an engineer for review.',
      '我把物料清單和製程表整理成可供模型使用的資料，產生作業指導書草稿。工程師可以回頭核對原始資料，逐一確認有疑問的步驟。',
    ),
  },
  {
    route: true,
    title: bi('Routes with delivery windows', '有時間限制的配送路線'),
    field: bi('Optimization', '最佳化'),
    text: bi(
      'The shortest trip can still be late. I used simplified swarm optimization to serve 100 stops within delivery windows and vehicle capacities. All 30 runs on this benchmark reached a distance of 828.94 units. Here’s one plan with 10 vehicles.',
      '最短的路線也可能遲到。我用簡化群體最佳化演算法安排 100 個配送點，同時考慮載重和收貨時段。在這組測試資料上，30 次實驗的總路程都是 828.94 個距離單位。下圖是其中一組使用 10 輛車的解。',
    ),
  },
]
