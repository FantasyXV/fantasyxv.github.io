import { bi } from '../profile'
import type { Project } from './index'
export const speech: Project = {
  slug: 'chinese-pronunciation-master',
  art: 'voice-room',
  demo: 'tones',
  preview: {
    field: bi('Team lead · Geneva Gold Medal', '專題組長 · 日內瓦發明展金牌'),
    intro: bi(
      'A transcriber can quietly fix the tone you got wrong. I led a team of three to build a Mandarin tutor that shows you where it happened.',
      '語音輸入會悄悄修正念錯的聲調。學中文的人卻需要知道，自己究竟錯在哪個字。我帶著三人團隊，做了一套能逐字指出差異的發音系統。',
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
    'I led a team of three at NTPU and built the pinyin decoder.',
    '我在臺北大學帶領三人專題小組，負責設計拼音解碼器。',
  ),
  tools: 'Python · PyTorch · Wav2Vec2 · CTC · CNN',
  cv: bi(
    'I led a three-person team, designed the pinyin decoder and trained speech and tone models. I recruited 30 non-native speakers and collected about 2,000 recordings.',
    '擔任三人專題組長，設計拼音解碼演算法，訓練語音和聲調模型。邀請 30 位中文非母語者參與，收集約 2,000 筆錄音。',
  ),
  story: [
    {
      heading: bi('What did the learner mean?', '沒有標準答案，怎麼找出錯音？'),
      text: bi(
        'We wanted learners to speak freely. That took away the answer key. I tried using BERT’s next-sentence prediction to rank alternatives, but it struggled with the small sound changes I cared about. I moved the search closer to the audio, working in pinyin before converting anything to characters.',
        '我們希望使用者想講什麼就講什麼，系統因此沒有事先準備好的標準答案。我試過用 BERT 的下一句預測任務替候選句排序，但細微的讀音差異很難靠它分辨。於是我把判斷往前移，在轉成漢字之前先處理拼音。',
      ),
    },
    {
      heading: bi('Keeping two versions of a sentence', '把「聽到的」和「想說的」分開'),
      text: bi(
        'I designed the pinyin decoder. It looks for nearby spellings and uses the previous two syllables to score each possible next sound. A beam search keeps several paths open. We send the best candidates to a language model to recover the Chinese text, then show the learner where the sounds differ.',
        '我設計的解碼器先找出拼法相近的候選音，用前兩個音節估計下一個音節的機率，再透過束搜尋保留幾組可能的拼音。接著交給語言模型還原成漢字，讓學習者逐字對照自己念的音和推測出的原句。',
      ),
    },
    {
      heading: bi('From a waveform to one syllable', '把一句話切成一個個音節'),
      text: bi(
        'I trained speech models, ran two recognizers in parallel and trained a separate tone classifier. Timing from the speech model let us isolate each syllable. The classifier then read its mel spectrogram and estimated one of the four lexical tones. That gave us a specific correction to show beside the text.',
        '我訓練語音模型，讓兩套辨識器平行運算，另訓練一個聲調分類模型。透過語音模型的時間資訊切出每個音節，再讓分類器讀取梅爾頻譜，判斷國語四聲，最後把需要調整的聲調標在對應的字旁。',
      ),
    },
    {
      heading: bi('What we measured', '我們怎麼評估'),
      text: bi(
        'I recruited 30 non-native Mandarin speakers and collected about 2,000 recordings. In the read-aloud comparison below, our team scored how closely the recognized sentence matched the reference text using edit distance. This measures transcription. It cannot tell us how much an individual learner improved.',
        '我邀請 30 位中文非母語者參與，收集約 2,000 筆錄音。下方是專題報告中的朗讀比較，團隊用編輯距離衡量辨識文字和原句有多接近。這個分數反映文字辨識的表現，無法直接推論學習者進步了多少。',
      ),
    },
  ],
}
