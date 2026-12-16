export const bi = (en: string, zh: string) => ({ en, zh })
export type Text = ReturnType<typeof bi>
export type Lang = keyof Text

export const profile = {
  name: bi('Kuan-Ting Lu', '呂冠廷'),
  site: 'https://fantasyxv.github.io',
  academic: 'm11551001@mail.ntust.edu.tw',
  primary: 'kuantinglu1230@gmail.com',
  github: 'https://github.com/FantasyXV',
  city: bi('Taipei, Taiwan', '臺灣，臺北'),
  intro: bi(
    'I build AI tools and simulated worlds, from a Mandarin tutor that won gold in Geneva to a factory you can run yourself.',
    '我把研究做成可以親手試的作品。我曾帶隊開發獲日內瓦金牌的中文發音系統，也打造了一座能讓你親自調度的模擬工廠。',
  ),
  degree: bi('M.S. student in Intelligent Manufacturing Technology', '智慧製造科技研究所碩士生'),
  university: bi('National Taiwan University of Science and Technology', '國立臺灣科技大學'),
  universityShort: bi('NTUST', '臺科大'),
  bio: bi(
    'I learned to think a few moves ahead playing Go. At the piano I do the opposite, slowing a phrase down until I can hear where it went wrong. Both habits come in handy when a robot drops a block.',
    '下圍棋時，我習慣多想幾手。練琴時剛好相反，我會放慢速度，把一小節拆開，聽聽哪裡不對。機器人把積木弄掉的時候，這兩種習慣倒是都派得上用場。',
  ),
  interests: bi(
    'Amateur 5-dan in Go · ABRSM Grade 8 piano',
    '圍棋業餘五段 · 英國皇家音樂學院聯合委員會鋼琴八級',
  ),
  english: bi('TOEIC 945/990', '多益 945/990'),
  invitation: bi('Working on a related problem?', '也在研究類似的問題嗎？'),
  tools: 'Python, C/C++, TypeScript, SQL, PyTorch, FastAPI, Unity, Git',
}
export const education = [
  {
    years: bi('2026 – present', '2026 至今'),
    school: profile.university,
    degree: profile.degree,
    detail: bi('Ranked first in admission, entrance scholarship recipient.', '以第一名入學，獲入學獎學金。'),
  },
  {
    years: bi('2022 – 2026', '2022 – 2026'),
    school: bi('National Taipei University', '國立臺北大學'),
    degree: bi('B.S. in Computer Science and Information Engineering', '資訊工程學系學士'),
    detail: bi(
      'GPA 4.1/4.3 · Ranked 6 of 58 · Two academic excellence awards',
      'GPA 4.1/4.3 · 全系 58 人中排名第 6 · 兩度獲書卷獎',
    ),
  },
]
