import { bi, type Text } from './profile'

export const references = {
  medal: 'https://www.csie.ntpu.edu.tw/pages_detail/2274',
  innovation: 'https://www.csie.ntpu.edu.tw/pages_detail/2275',
  innoServe: 'https://www.csie.ntpu.edu.tw/pages_detail/2254',
  grant: 'https://cms-carrier.ntpu.edu.tw/uploads/114_3a24d91826.pdf#page=2',
  patent: 'https://patents.google.com/patent/TWI928950B/en',
  report: 'https://www.csie.ntpu.edu.tw/uploads/file/f1_202506041557593346.pdf',
}
export type Recognition = {
  date: string
  title: Text
  note: Text
  href?: string
  photo?: 'medal' | 'exhibit'
}
export const awards: Recognition[] = [
  {
    date: '2026',
    title: bi('Gold Medal', '金牌獎'),
    note: bi(
      '51st International Exhibition of Inventions of Geneva · Team',
      '第 51 屆瑞士日內瓦國際發明展 · 團隊',
    ),
    href: references.medal,
    photo: 'medal',
  },
  {
    date: '2026',
    title: bi('Award for Outstanding Innovation', '香港特別獎（傑出創新獎）'),
    note: bi('Hong Kong special award at Inventions Geneva · Team', '瑞士日內瓦國際發明展 · 團隊'),
    href: references.innovation,
    photo: 'exhibit',
  },
  {
    date: '2026',
    title: bi('New Taipei City Government Commendation', '新北市政府獎狀'),
    note: bi(
      'Individual recognition for the Geneva gold medal, June 26',
      '6 月 26 日，因團隊於日內瓦獲金牌而獲個人表揚',
    ),
  },
  {
    date: '2026',
    title: bi('Taiwan Invention Patent I928950', '中華民國發明專利 I928950'),
    note: bi(
      'Language Learning System and Method Thereof · Co-inventor',
      '語言學習系統以及語言學習方法 · 共同發明人',
    ),
    href: references.patent,
  },
  {
    date: '2025',
    title: bi('Second Place, 30th InnoServe Awards', '第 30 屆大專校院資訊應用服務創新競賽第二名'),
    note: bi('Information Application, IP9 · Team', '資訊應用組 IP9 · 團隊'),
    href: references.innoServe,
  },
  {
    date: '2025',
    title: bi('Undergraduate Research Project Grant', '大專學生研究計畫補助'),
    note: bi('National Science and Technology Council, Taiwan', '國家科學及技術委員會'),
    href: references.grant,
  },
]
