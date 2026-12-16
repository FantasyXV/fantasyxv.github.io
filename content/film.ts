import { bi } from './profile'

// Cut on the bar lines in Taipei in Four Tones. The player and the offline
// renderer share one timeline. Use absolute local links to allow deep links.
export const length = 20
export const scenes = [
  {
    at: 0,
    still: 2.48,
    link: 'projects/chinese-pronunciation-master/#demo',
    heading: bi('Chinese Pronunciation Master', '中文語音大師'),
    action: bi('Trace a tone', '試畫聲調'),
    caption: bi(
      'A studio mic assembles as mā, má, mǎ and mà rise and fall.',
      '麥克風組裝成形，媽、麻、馬、罵的聲調依次出現。',
    ),
  },
  {
    at: 4.26,
    still: 8.32,
    link: 'projects/digital-twin-factory/#demo',
    heading: bi('Digital Twin Factory', '數位分身工廠'),
    action: bi('Edit the line', '編輯產線'),
    caption: bi(
      'Two eight-part runs race with three-second and one-second milling cycles.',
      '兩條產線各做八件，銑床週期分別是三秒和一秒。',
    ),
  },
  {
    at: 8.712,
    still: 9.73,
    link: 'research/#demo',
    heading: bi('Robot task completion', '機器人任務完成判斷'),
    action: bi('Place a block', '試放積木'),
    caption: bi('An arm sets an orange block on the target.', '機械手臂將橘色積木放到目標區。'),
  },
  {
    at: 10.812,
    still: 11.58,
    link: 'projects/factory-layout/#demo',
    heading: bi('AI-assisted factory layout', 'AI 輔助工廠配置'),
    action: bi('Edit the plan', '試排平面圖'),
    caption: bi(
      'A cart travels down the center aisle of a 3D floor plan.',
      '搬運車沿著立體廠房的中央走道前進。',
    ),
  },
  {
    at: 12.804,
    still: 13.95,
    link: 'projects/ai-town/#demo',
    heading: bi('AI Town', 'AI 小鎮'),
    action: bi('Visit town', '拜訪鄰居'),
    caption: bi('A neighbor carries a basket past the waterfront bakery.', '鄰居提著籃子走過河岸麵包店。'),
  },
  {
    at: 15.036,
    still: 15.74,
    link: '#about',
    heading: bi('Black to play', '黑先'),
    action: bi('Play Go', '下圍棋'),
    caption: bi('Black takes two white stones.', '黑棋落子，提掉兩顆白子。'),
  },
  {
    at: 17.302,
    still: 18.22,
    link: '#piano',
    heading: bi('Taipei in Four Tones', '臺北四聲'),
    action: bi('Play piano', '彈鋼琴'),
    caption: bi('The last piano notes light up the Taipei skyline.', '最後幾個琴音點亮臺北的天際線。'),
  },
]
