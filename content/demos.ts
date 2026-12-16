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
export const perspectives = [
  {
    name: bi('Baker', '麵包師傅'),
    initial: 'B',
    memory: bi('I asked my neighbor to bring the basket back tomorrow.', '我請鄰居明天把籃子帶回來。'),
    action: bi('Leave space for the basket on the counter.', '明天在櫃檯留個位置給籃子。'),
  },
  {
    name: bi('Neighbor', '鄰居'),
    initial: 'N',
    memory: bi('I borrowed a basket and promised to return it.', '我向麵包師傅借了籃子，答應明天還。'),
    action: bi('Stop at the bakery before going to the market.', '去市場前先繞到麵包店。'),
  },
  {
    name: bi('Passerby', '路人'),
    initial: 'P',
    memory: bi('I walked past the bakery on my way to the fountain.', '我去噴水池時經過麵包店。'),
    action: bi(
      'Continue to the fountain. No basket errand was added.',
      '繼續前往噴水池，行程裡沒有還籃子這件事。',
    ),
  },
]
export const comparison = [
  { region: bi('China', '中國'), values: [0.9, 0.57, 0.56] },
  { region: bi('Africa', '非洲'), values: [0.79, 0.4, 0.42] },
  { region: bi('Southeast Asia', '東南亞'), values: [0.91, 0.61, 0.61] },
  { region: bi('Middle East', '中東'), values: [0.67, 0.27, 0.22] },
]
