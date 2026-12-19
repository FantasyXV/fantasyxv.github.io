import { bi } from '../profile'
import type { Project } from './index'
export const speech: Project = {
  slug: 'chinese-pronunciation-master',
  art: 'voice-room',
  demo: 'tones',
  preview: {
    field: bi('Team lead · Geneva Gold Medal', '專題組長 · 日內瓦發明展金牌'),
    intro: bi(
      'Speech recognition can hide a learner’s mistakes. I trained two speech models and wrote a pinyin decoder so our tutor could point to the exact syllable to try again.',
      '語音輸入會悄悄修正念錯的聲調。我訓練兩套語音模型，設計拼音解碼器，讓學習者知道哪一個音節需要再練一次。',
    ),
    highlight: bi(
      'I led our three-person team to gold in Geneva. I’m a co-inventor on Taiwan patent I928950.',
      '我帶領三人團隊在日內瓦拿下金牌，也是臺灣發明專利 I928950 的共同發明人。',
    ),
    action: bi('Trace your voice', '畫出我的聲調'),
  },
  title: bi('Chinese Pronunciation Master', '中文語音大師'),
  area: bi('Speech AI · Geneva gold medal', '語音 AI · 日內瓦金牌'),
  short: bi(
    'A Mandarin tutor that shows learners exactly which sound to try again.',
    '聽懂學習者想說的話，再指出哪個音可以重練。',
  ),
  intro: bi(
    'Say “I love Taiwan” with one tone wrong. A good transcriber might still print the right sentence. A good tutor needs to hear the mistake.',
    '「我愛臺灣」有一個字的聲調念錯了，語音輸入還是可能打出正確的句子。對學中文的人來說，被自動修掉的地方正是最需要看見的。',
  ),
  role: bi(
    'I led our three-person team at NTPU, trained the speech models and built the pinyin decoder.',
    '我在臺北大學擔任三人專題組長，負責訓練語音模型、設計拼音解碼器。',
  ),
  tools: 'Python · PyTorch · Wav2Vec2 · CTC · CNN',
  cv: bi(
    'Led a team of three. Designed a beam search decoder for pinyin, trained speech and tone models, and collected about 2,000 recordings from 30 non-native Mandarin speakers.',
    '擔任三人專題組長，以束搜尋設計拼音解碼器，訓練語音和聲調模型。邀請 30 位中文非母語者參與，收集約 2,000 筆錄音。',
  ),
  story: [
    {
      heading: bi('What did the learner mean?', '他原本想說什麼？'),
      text: bi(
        'We wanted learners to say anything they liked. That left us without an answer key. I tried ranking sentences with BERT, but its next-sentence prediction missed the small differences in sound that mattered here.',
        '我們希望學習者想說什麼就說什麼。少了指定的朗讀稿，系統也就沒有標準答案。我曾試著用 BERT 的下一句預測替候選句排序，卻很難靠它分辨細微的讀音差異。',
      ),
    },
    {
      heading: bi('Two ways to listen', '讓兩套模型一起聽'),
      text: bi(
        'I trained two speech recognizers. One spells out the pinyin, letter by letter. The other picks from 404 whole syllables. By working in pinyin first, we could keep a record of the sounds even after a language model recovered the intended Chinese sentence.',
        '我訓練了兩套拼音辨識模型。一套逐個字母拼出讀音，另一套從 404 種拼音中辨識完整音節。先保留聽見的拼音，等語言模型還原成漢字之後，就能把兩邊的讀音逐字對照。',
      ),
    },
    {
      heading: bi('One syllable at a time', '把一句話切成四個音'),
      text: bi(
        'I used the recognizer’s timing to cut out each syllable, then trained a separate neural network to read its mel spectrogram and identify the tone.',
        '我用語音模型的時間資訊切出每個音節，另外訓練一個卷積神經網路，讓它從每個音節的梅爾頻譜判斷聲調。',
      ),
    },
    {
      heading: bi('How close was the transcript?', '辨識出的句子有多接近原文？'),
      text: bi(
        'I recruited 30 non-native speakers of Mandarin and collected about 2,000 recordings. For the read-aloud study, we used edit distance to compare each transcript with the sentence on the page. The scores tell us how closely the words matched. Measuring a learner’s progress would take a different study.',
        '我邀請了 30 位中文非母語者，收集約 2,000 筆錄音。在朗讀實驗中，團隊用編輯距離比較辨識結果和原句。分數反映文字有多接近，至於學習者練習後進步多少，還需要另外設計實驗。',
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
