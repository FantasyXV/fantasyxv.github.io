import { bi } from './profile'

// The project and its tram stop share four A/B recordings. Each WAV contains
// the entire first take followed by the reference, including the silences.
export const phrases = [
  {
    key: 'ticket',
    name: bi('Ticket', '買票'),
    seal: '票',
    han: '我要買票',
    gloss: bi('I want to buy a ticket.', '我要買票。'),
    pinyin: 'wǒ yào mǎi piào',
    heard: 'biao',
    target: 'piao',
    at: 3,
    summary: bi(
      'For 票 (ticket), piao ranked second for letters and fifth for syllables.',
      '「票」的 piao 在字母模型排第二，在音節模型排第五。',
    ),
    tip: bi(
      'Hold a hand in front of your lips. You should feel a little puff of air at the start of piào.',
      '把手放在嘴唇前面。說 piào 時，手上應該會感覺到一小股氣流。',
    ),
    detail: bi(
      'In the first clip I shortened the burst of air by 72 milliseconds. The letter model still kept piao in second place. The syllable model put it fifth.',
      '我把送氣縮短了 72 毫秒。字母模型仍把 piao 排在第二，音節模型則把它排在第五。',
    ),
  },
  {
    key: 'mandarin',
    name: bi('Chinese', '學中文'),
    seal: '中',
    han: '我想學中文',
    gloss: bi('I want to learn Chinese.', '我想學中文。'),
    pinyin: 'wǒ xiǎng xué zhōng wén',
    heard: 'zong',
    target: 'zhong',
    at: 3,
    summary: bi(
      'Only the syllable model kept zhong, as in 中文 (Chinese).',
      '只有音節模型保住 zhong，接著 wen，就能找回「中文」。',
    ),
    tip: bi(
      'For zhōng, lift the tip of your tongue a little farther back than you would for zōng.',
      '念 zhōng 時，舌尖比念 zōng 時再往後抬一點。',
    ),
    detail: bi(
      'The first clip replaces zh with z. Only the syllable model kept zhong. Here the following syllable, wen, also helps us choose.',
      '第一段把 zh 念成 z。只有音節模型保住了 zhong，接下來的 wen 也提供了線索。',
    ),
  },
  {
    key: 'lunch',
    name: bi('Food', '吃飯'),
    seal: '飯',
    han: '我想吃飯',
    gloss: bi('I’d like to eat.', '我想吃飯。'),
    pinyin: 'wǒ xiǎng chī fàn',
    heard: 'fang',
    target: 'fan',
    at: 3,
    summary: bi(
      'Fan fits better after chi. The pair 吃飯 means “to eat.”',
      '兩套模型都先聽成 fang。音節模型留下的另一個選項 fan，與前面的「吃」更搭。',
    ),
    tip: bi(
      'At the end of fàn, touch the ridge just behind your upper teeth with your tongue tip. Listen for the change from ng to n.',
      '念 fàn 時，收尾用舌尖碰上排牙齒後方。聽聽韻尾從 ng 換成 n 的差別。',
    ),
    detail: bi(
      'The first clip ends in ng. The letter model returned only fang. Keeping the second syllable reading gives us fan.',
      '第一段以 ng 收尾。字母模型只給了 fang，音節模型的第二個候選才有 fan。',
    ),
  },
  {
    key: 'reading',
    name: bi('Books', '看書'),
    seal: '書',
    han: '我想看書',
    gloss: bi('I want to read.', '我想看書。'),
    pinyin: 'wǒ xiǎng kàn shū',
    heard: 'su',
    target: 'shu',
    at: 3,
    summary: bi(
      'Both ranked shu second. The pair 看書 means “to read.”',
      '兩套模型的第一名都是 su，第二名都是 shu。加上前面的 kan，「看書」更合理。',
    ),
    tip: bi(
      'Start shū with the tip of your tongue slightly farther back. Keep the vowel and pitch steady.',
      '念 shū 時，舌尖往後抬一點點。母音和聲調都維持不變。',
    ),
    detail: bi(
      'The first clip starts the last syllable with s. Both recognizers kept shu, so the decoder has a chance to recover 看書.',
      '第一段的最後一個音以 s 開頭。兩套模型都保留了 shu，解碼時才有機會還原「看書」。',
    ),
  },
] as const
export type Phrase = (typeof phrases)[number]
export const phraseAudio = (phrase: { key: Phrase['key'] | 'repair' }) =>
  '/media/pinyin/' + phrase.key + '.wav'
export const queryFor = (phrase: Phrase) => '?phrase=' + phrase.key
export const speechSource = 'https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh'
