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
    'I led the team behind a Mandarin AI tutor. I built a factory you can rewind. Now I study how robots know when to stop.',
    '我帶領團隊開發了能逐字糾正中文發音的 AI 家教。我也做了一座可以倒帶的模擬工廠。現在，我研究機器人如何判斷任務已經完成。',
  ),
  degree: bi('M.S. student in Intelligent Manufacturing Technology', '智慧製造科技研究所碩士生'),
  university: bi('National Taiwan University of Science and Technology', '國立臺灣科技大學'),
  universityShort: bi('NTUST', '臺科大'),
  bio: bi(
    'I’m an amateur 5-dan Go player and an ABRSM Grade 8 pianist. Take Black in four Go puzzles, or play the four tones of Mandarin on the piano.',
    '我是圍棋業餘五段，也通過了英國皇家音樂學院聯合委員會（ABRSM）鋼琴八級檢定。你可以執黑挑戰四道棋題，或用鋼琴彈出國語的四聲。',
  ),
  interests: bi(
    'Amateur 5-dan in Go · ABRSM Grade 8 piano',
    '圍棋業餘五段 · 英國皇家音樂學院聯合委員會鋼琴八級',
  ),
  english: bi('TOEIC 945/990', '多益 945/990'),
  invitation: bi('Get in touch', '聯絡我'),
  tools: 'Python, C/C++, TypeScript, SQL, PyTorch, FastAPI, Unity, Git',
}
export const education = [
  {
    years: bi('2026 – present', '2026 至今'),
    school: profile.university,
    degree: profile.degree,
    detail: bi('Ranked first among admitted students · Entrance scholarship', '以第一名入學，獲入學獎學金。'),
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
