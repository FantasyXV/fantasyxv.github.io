import { bi } from '../profile'
import type { Project } from './index'
export const speech: Project = {
  slug: 'chinese-pronunciation-master',
  art: 'voice-room',
  demo: 'tones',
  preview: {
    field: bi('Team lead · Geneva Gold Medal', '專題組長 · 日內瓦發明展金牌'),
    intro: bi(
      'I trained two models to listen to beginners reading pinyin. One picks out letters, the other whole syllables. My decoder uses both to recover the sentence and flag sounds to practice.',
      '我讓還不會說中文的初學者照著拼音念。我訓練的兩套模型，一套聽字母，一套聽整個音節。解碼時把兩者合起來，推敲對方想說的話，也找出值得重練的音。',
    ),
    highlight: bi(
      'I led our three-person team to gold in Geneva. I’m a co-inventor on Taiwan patent I928950.',
      '我帶領三人團隊在日內瓦拿下金牌，也是臺灣發明專利 I928950 的共同發明人。',
    ),
    action: bi('Hear the difference', '聽聽差在哪裡'),
  },
  title: bi('Chinese Pronunciation Master', '中文語音大師'),
  area: bi('Speech AI · Geneva gold medal', '語音 AI · 日內瓦金牌'),
  short: bi(
    'A Mandarin tutor that uses pinyin to infer a beginner’s sentence and pinpoint pronunciation errors.',
    '從初學者的語音辨識拼音，還原想說的中文，再逐字指出發音偏差。',
  ),
  intro: bi(
    'Some of our testers had never spoken Mandarin. They read pinyin, Mandarin written in Roman letters. Our tutor had to work out the sentence by ear.',
    '有些來測試的人還不會說中文，只能照著拼音念。沒看過題目的語音家教，能聽懂他想說的話，再指出哪裡念錯嗎？',
  ),
  role: bi(
    'I led our three-person team at NTPU, designed the pinyin decoder and trained the speech models.',
    '我在臺北大學擔任三人專題組長，設計拼音解碼演算法並訓練語音模型。',
  ),
  tools: 'Python · PyTorch · Wav2Vec2 · CTC · CNN',
  cv: bi(
    'Led a team of three. Trained two speech recognizers and designed a pinyin beam search decoder to identify pronunciation errors in unscripted Mandarin. Collected about 2,000 recordings from 30 non-native speakers.',
    '擔任三人專題組長，訓練兩套語音模型，設計拼音束搜尋解碼器，偵測自由口說的發音偏差。邀請 30 位中文非母語者參與，收集約 2,000 筆錄音。',
  ),
  story: [
    {
      heading: bi('No answer key', '沒有標準答案'),
      text: bi(
        'In a real conversation you choose the words. If a tutor silently turns biao into 票, it loses the very sound you need help with. My decoder keeps both the sound it heard and the word you might have intended.',
        '自由對話時，要說什麼由學習者決定。如果系統聽見 biao 就直接打出「票」，最需要練習的地方也跟著消失了。所以我的解碼器會同時保留聽到的音和你可能想說的字。',
      ),
    },
    {
      heading: bi('Two readings of the same voice', '同一段聲音，聽兩次'),
      text: bi(
        'I trained two recognizers in parallel. One spells out pinyin letter by letter, even when the spelling is unusual. The other chooses from over 400 syllables. I kept the original syllable reading separate so we could compare it with the sentence the language model recovered.',
        '我訓練兩套並行的語音辨識模型。一套逐個字母拼出聽見的音，連不常見的拼法也能留下來。另一套從四百多個完整音節中挑選。我把原始音節另存一份，等語言模型還原漢字，再回頭逐字比對兩邊的讀音。',
      ),
    },
    {
      heading: bi('Where tone comes in.', '聲調是另一條線索。'),
      text: bi(
        'I used the timestamps to cut out each syllable. A separate neural network reads its tone from a mel spectrogram. Here are the first 0.3 seconds of each input. Brighter colors mean more energy.',
        '我依時間標記切出每個音節，再讓另一套卷積神經網路從梅爾頻譜判斷聲調。上圖是這兩個音輸入模型時的前 0.3 秒，顏色越亮代表能量越強。',
      ),
    },
    {
      heading: bi('How close was the transcript?', '辨識出的句子有多接近原文？'),
      text: bi(
        'I recruited 30 non-native Mandarin speakers and collected about 2,000 recordings. Some read straight from pinyin. We kept the written reference for scoring and compared the recognized text with it using edit distance. The table measures transcript similarity. Measuring learning gains would require a separate study.',
        '我邀請 30 位中文非母語者，收集約 2,000 筆錄音，有些人完全靠拼音朗讀。研究團隊留下原文，在辨識完後用編輯距離計算相似度。表中分數反映文字有多接近，至於學習者進步多少，則需要另外設計實驗。',
      ),
    },
    {
      heading: bi('From Taipei to Geneva', '從臺北走到日內瓦'),
      text: bi(
        'In Geneva, I presented the system in English to an international jury. We brought home a gold medal and the Award for Outstanding Innovation. In June, New Taipei City recognized me individually for our team’s gold medal.',
        '我在日內瓦用英文向國際評審介紹系統。團隊帶回金牌與香港特別獎（傑出創新獎）。同年六月，我也因團隊贏得這面金牌，獲新北市政府頒發個人獎狀。',
      ),
    },
  ],
}
