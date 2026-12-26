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
    'I trained two models for a Mandarin tutor. I built a factory you can rewind. Now I study when robots should stop.',
    '我為中文發音家教訓練了兩套語音模型，也做了一座可以倒帶的模擬工廠。現在我研究機器人該在什麼時候停手。',
  ),
  degree: bi('M.S. student in Intelligent Manufacturing Technology', '智慧製造科技研究所碩士生'),
  university: bi('National Taiwan University of Science and Technology', '國立臺灣科技大學'),
  universityShort: bi('NTUST', '臺科大'),
  bio: bi(
    'At National Taipei University, I led a team of three building a Mandarin tutor. Some volunteers had never spoken Mandarin. If you say biao and the tutor quietly writes 票 (piào, “ticket”), how do you know what to practice? I built a decoder that keeps both readings.',
    '我在臺北大學念資工時，帶著三人團隊做中文發音家教。有些人一句中文都沒說過，只能照著拼音念。如果你念成 biao，系統卻直接寫出「票」，你怎麼知道哪個音要練？所以我設計的解碼器會同時保留聽見的音和推測的原意。',
  ),
  offHours: bi(
    'Away from the lab, I play Go at amateur 5-dan and piano at ABRSM Grade 8. Take Black in one of my puzzles, or play the theme from my short film.',
    '離開實驗室，我也下圍棋、彈鋼琴。我是圍棋業餘五段，通過了英國皇家音樂學院聯合委員會（ABRSM）鋼琴八級檢定。換你執黑試試這幾道棋題，或彈一段短片的主題曲。',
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
