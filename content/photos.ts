import { bi } from './profile'

const geneva = bi('Geneva · March 2026', '日內瓦 · 2026 年 3 月')
export const photos = {
  medal: {
    file: 'geneva-gold.jpg',
    width: 1279,
    height: 1706,
    rotate: false,
    title: geneva,
    alt: bi(
      'Gold medal and diploma for our Mandarin pronunciation system.',
      '中文發音矯正系統的日內瓦發明展金牌與獎狀。',
    ),
  },
  exhibit: {
    file: 'geneva.jpg',
    width: 872,
    height: 655,
    rotate: true,
    title: geneva,
    alt: bi(
      'The Award for Outstanding Innovation at our exhibition booth.',
      '日內瓦展位上的香港特別獎（傑出創新獎）。',
    ),
  },
  pi: {
    file: 'pi-guardian.jpg',
    width: 515,
    height: 341,
    rotate: false,
    title: bi('PiGuardian', 'PiGuardian 智慧相機'),
    alt: bi(
      'My Raspberry Pi 5 prototype with the camera ribbon and two breadboards.',
      '接上攝影機排線及兩塊麵包板的 Raspberry Pi 5 原型。',
    ),
  },
  study: {
    file: 'tone-study.jpg',
    width: 556,
    height: 263,
    rotate: false,
    title: bi('Chinese Pronunciation Master', '中文語音大師'),
    alt: bi(
      'The four mel spectrograms from our tone study for “I love Taiwan.”',
      '專題報告中「我愛臺灣」四個音節的梅爾頻譜。',
    ),
  },
}
export type Photo = keyof typeof photos
