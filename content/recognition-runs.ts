// Frozen output on four new, synthetic Mandarin utterances. No participant audio.
// The WAV for each case contains the original test and then the reference, PCM16 at 16 kHz.
// Millisecond cuts were checked against the CTC peaks. The compact strings are RMS envelopes.
// context = conditional log2 scores from the project's trained trigram, in syllable order.
// han = first output of the project's local HMM on the selected pinyin (xue mapped to xve).
export const runs = {
  ticket: {
    cuts: [
      [230, 495, 775, 1026, 1480],
      [2283, 2548, 2828, 3079, 3605],
    ],
    waves: [
      [
        '2323332455567BKVVXacfilllnqpt-_______zje',
        'ghcWTPKHGHaqpfhnljjijifedeeffdZbccccccbc',
        'eecgjeffbcZaVYWTVTSQURRSTOSUVZZYUTPOGDB8',
        '56ABUfjhihgcaZZYYWYXXYXYVRPOMKIC85332000',
      ],
      [
        '2323332455567BKVVXacfilllnqpt-_______zje',
        'ghcWTPKHGHaqpfhnljjijifedeeffdZbccccccbc',
        'eecgjeffbcZaVYWTVTSQURRSTOSUVZZYUTPOGDB8',
        '58DGEDDACZgihigbZZYYXXXXXYWROOKKF8533100',
      ],
    ],
    syllables: ['wo yao mai biao', 'wo yao mai gao', 'wo yao mai tiao', 'wo yao mai diao', 'wo yao mai piao'],
    letters: ['wo yao mai biao', 'wo yao mai piao', 'wo rao mai biao', 'wo yao mei biao', 'wo yaog mai biao'],
    context: [
      [-6.27147, -7.518335, -11.616409, -13.150576],
      [-6.27147, -7.518335, -11.616409, -12.15875],
    ],
    han: '我要買票',
  },
  mandarin: {
    cuts: [
      [235, 495, 840, 1110, 1430, 1850],
      [2710, 2970, 3315, 3585, 3905, 4325],
    ],
    waves: [
      [
        '22322113324556AJcbdgloqqrx__________wtts',
        'cKJJHHFFFDDDEEDLymuu__yspkiihgfgggggijjf',
        'TLGGHEDDDBDECEDCDCRjhiipu____-vz__vkZRTM',
        'GEA887BEFFiqnrmljkkfegddedccdaYYYVTSQOOO',
        'RTajgigdaZYZXXYXXWcgipolifaUTPLIG7453000',
      ],
      [
        '33322113324556AJcbcglopqry__________wttt',
        'dJJKIIFFGEEEEECIyluv__ytpliiigghggggijjg',
        'TKGGHFEEECEECDDCCCRihijpu_____x___rlZWZQ',
        'JDA755EHGQuqmpmljklgfgedeecddbZYZWTRPNNO',
        'RTcihifdaYXYXWXXXXbfiopmjfbVTQMIH7453000',
      ],
    ],
    syllables: ['wo xiang xue zong wen', 'wo xiang xue zhong wen', 'wo xiang xue song wen'],
    letters: ['wo xiang xue zong wen', 'wo xiang xue zon wen'],
    context: [
      [-6.27147, -5.22402, -13.857464, -18.506054, -14.19528],
      [-6.27147, -5.22402, -13.857464, -11.925035, -12.086698],
    ],
    han: '我想學中文',
  },
  lunch: {
    cuts: [
      [220, 485, 810, 1060, 1470],
      [2320, 2585, 2910, 3160, 3570],
    ],
    waves: [
      [
        '1133233336556CIQVXYafilimorxy________xsv',
        'soVKMJHHDFFEDEonrlpnhgfdddZbdeegkmleUPKD',
        'BBCAHJGIIJHIGGGFEHWdiklhgkllgnpnaVOFCDCA',
        'A776AQqvztqligedaYYYWWXXZccdhefaYRQMDA74',
      ],
      [
        '1132343336657DJSYaccilnkorv___________vy',
        'upWKMKHIEGGFEFqpuoqpjjiggebdfffhmonfVPKE',
        'BBC9ILIJJJIIHHGGEHWhkmnkhmnniprqdVPGDFCA',
        'A886ARtxztpkhgedaZYYWXZbehiimjicYSQMEC74',
      ],
    ],
    syllables: ['wo xiang chi fang', 'wo xiang chi fan'],
    letters: ['wo xiang chi fang'],
    context: [
      [-6.27147, -5.22402, -13.119689, -10.85884],
      [-6.27147, -5.22402, -13.119689, -3.448294],
    ],
    han: '我想吃飯',
  },
  reading: {
    cuts: [
      [185, 500, 803, 1055, 1495],
      [2285, 2571, 2874, 3116, 3556],
    ],
    waves: [
      [
        '000111248Naqpruwz____________-zxyvyuvsgV',
        'SNLFEGFEHHIHKMSuzuvuqsuqpnljggcehbheRWNF',
        'C98HPTHMVTbssxywwussroorqrttmnkgiYgZRSDJ',
        'EDBCBBEEeqwsttoppqlnkkoggcdbURSIGB666200',
      ],
      [
        '000122235FOdnkptux_t____________yx_xsrlb',
        'UOIJDFGDGIHHFMHf-vuusursqonkjgfechgadXKK',
        'IA78GPUHNRSXurxyvvusqqomqnquqsqnpkeiYhOZ',
        'MFECBBDDEZsrttqppqnonklpihddcYSULGGA6541',
      ],
    ],
    syllables: ['wo xiang kan su', 'wo xiang kan shu', 'wo xiang kan suo', 'wo xiang kan shui'],
    letters: ['wo xiang kan su', 'wo xiang kan shu', 'wo xiang kan zu', 'wo xiang kan zhu'],
    context: [
      [-6.27147, -5.22402, -12.982964, -18.248836],
      [-6.27147, -5.22402, -12.982964, -12.065841],
    ],
    han: '我想看書',
  },
} as const
// Each trimmed clip is 526 ms long in aspiration.wav. Whole-sentence recognition was
// run separately on every edit. Columns are the syllable model, letter model and envelope.
export const air = [
  ['piao', 'piao', '36469AAC9ADFFGDHGFFHFHGCCBDCBHCCCCFFBBAAAAABB9AA99ADEHEKUPkmNlkXljemhik'],
  ['piao', 'piao', '36469AACCGDHGFFHFHGCCBDCBHCCCCFFBBAAAAABB9AA99ADEHEKUPkmNlkXljemhikhigf'],
  ['piao', 'piao', '36469AACDFFHFHGCCBDCBHCCCCFFBBAAAAABB9AA99ADEHEKUPkmNlkXljemhikhigfkhjg'],
  ['piao', 'piao', '36469AACCHGCCBDCBHCCCCFFBBAAAAABB9AA99ADEHEKUPkmNlkXljemhikhigfkhjgfigk'],
  ['piao', 'piao', '36469AACBBDCBHCCCCFFBBAAAAABB9AA99ADEHEKUPkmNlkXljemhikhigfkhjgfigkhghh'],
  ['piao', 'piao', '36469AAC9HCCCCFFBBAAAAABB9AA99ADEHEKUPkmNlkXljemhikhigfkhjgfigkhghhmfie'],
  ['piao', 'piao', '36469AACACFFBBAAAAABB9AA99ADEHEKUPkmNlkXljemhikhigfkhjgfigkhghhmfieedcc'],
  ['piao', 'piao', '36469AAC9BAAAAABB9AA99ADEHEKUPkmNlkXljemhikhigfkhjgfigkhghhmfieedccbdac'],
  ['piao', 'piao', '36469AAC8AABB9AA99ADEHEKUPkmNlkXljemhikhigfkhjgfigkhghhmfieedccbdacYeYa'],
  ['biao', 'biao', '36469AAC99AA99ADEHEKUPkmNlkXljemhikhigfkhjgfigkhghhmfieedccbdacYeYaXaYY'],
  ['gao', 'biao', '36469AAC79ADEHEKUPkmNlkXljemhikhigfkhjgfigkhghhmfieedccbdacYeYaXaYYYZZZ'],
  ['biao', 'biao', '36469AACAHEKUPkmNlkXljemhikhigfkhjgfigkhghhmfieedccbdacYeYaXaYYYZZZZYaY'],
] as const
