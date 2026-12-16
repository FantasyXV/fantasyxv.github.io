import { bi } from './profile'
export const tones = [
  {
    han: '媽',
    pinyin: 'mā',
    gloss: bi('mother', '媽媽'),
    shape: bi('High and level', '第一聲 · 高而平'),
    hz: [235, 235, 235],
  },
  {
    han: '麻',
    pinyin: 'má',
    gloss: bi('hemp', '麻繩'),
    shape: bi('Rising', '第二聲 · 往上揚'),
    hz: [165, 152, 245],
  },
  {
    han: '馬',
    pinyin: 'mǎ',
    gloss: bi('horse', '馬匹'),
    shape: bi('Dipping then rising', '第三聲 · 先降再升'),
    hz: [152, 93, 193],
  },
  {
    han: '罵',
    pinyin: 'mà',
    gloss: bi('scold', '責罵'),
    shape: bi('Falling', '第四聲 · 由高往下降'),
    hz: [255, 174, 98],
  },
]
export const comparison = [
  { region: bi('Control group', '國人對照組'), values: [0.9, 0.57, 0.56] },
  { region: bi('Africa', '非洲'), values: [0.79, 0.4, 0.42] },
  { region: bi('Southeast Asia', '東南亞'), values: [0.91, 0.61, 0.61] },
  { region: bi('Middle East', '中東'), values: [0.67, 0.27, 0.22] },
]
