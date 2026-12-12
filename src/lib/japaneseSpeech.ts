import { clockParts, joinParts, numberParts, phoneReading } from './readings';
import { counterReading, dayReading, monthReading, type CounterKind } from './readings56';

export type PronunciationStatus = 'match' | 'close' | 'retry';

export type PronunciationResult = {
  status: PronunciationStatus;
  /** 0 to 100 similarity score against the closest accepted answer. */
  score: number;
  /** Original transcript returned by speech recognition. */
  heardRaw: string;
  /** Phonetic romaji view of what was heard, helpful for students who read romaji. */
  heardRomaji: string;
};

const ROMAJI_DIGRAPHS: Record<string, string> = {
  kya: 'きゃ',
  kyu: 'きゅ',
  kyo: 'きょ',
  gya: 'ぎゃ',
  gyu: 'ぎゅ',
  gyo: 'ぎょ',
  sha: 'しゃ',
  shu: 'しゅ',
  sho: 'しょ',
  she: 'しぇ',
  ja: 'じゃ',
  ju: 'じゅ',
  jo: 'じょ',
  je: 'じぇ',
  jya: 'じゃ',
  jyu: 'じゅ',
  jyo: 'じょ',
  cha: 'ちゃ',
  chu: 'ちゅ',
  cho: 'ちょ',
  che: 'ちぇ',
  nya: 'にゃ',
  nyu: 'にゅ',
  nyo: 'にょ',
  hya: 'ひゃ',
  hyu: 'ひゅ',
  hyo: 'ひょ',
  bya: 'びゃ',
  byu: 'びゅ',
  byo: 'びょ',
  pya: 'ぴゃ',
  pyu: 'ぴゅ',
  pyo: 'ぴょ',
  mya: 'みゃ',
  myu: 'みゅ',
  myo: 'みょ',
  rya: 'りゃ',
  ryu: 'りゅ',
  ryo: 'りょ',
  shi: 'し',
  chi: 'ち',
  tsu: 'つ',
  fa: 'ふぁ',
  fi: 'ふぃ',
  fe: 'ふぇ',
  fo: 'ふぉ',
  ti: 'てぃ',
  di: 'でぃ',
  tu: 'とぅ',
  du: 'どぅ',
  wi: 'うぃ',
  we: 'うぇ',
  wo: 'を',
  va: 'ゔぁ',
  vi: 'ゔぃ',
  vu: 'ゔ',
  ve: 'ゔぇ',
  vo: 'ゔぉ',
};

const ROMAJI_BASIC: Record<string, string> = {
  a: 'あ',
  i: 'い',
  u: 'う',
  e: 'え',
  o: 'お',
  ka: 'か',
  ki: 'き',
  ku: 'く',
  ke: 'け',
  ko: 'こ',
  ga: 'が',
  gi: 'ぎ',
  gu: 'ぐ',
  ge: 'げ',
  go: 'ご',
  sa: 'さ',
  si: 'し',
  su: 'す',
  se: 'せ',
  so: 'そ',
  za: 'ざ',
  zi: 'じ',
  ji: 'じ',
  zu: 'ず',
  ze: 'ぜ',
  zo: 'ぞ',
  ta: 'た',
  te: 'て',
  to: 'と',
  da: 'だ',
  de: 'で',
  do: 'ど',
  na: 'な',
  ni: 'に',
  nu: 'ぬ',
  ne: 'ね',
  no: 'の',
  ha: 'は',
  hi: 'ひ',
  hu: 'ふ',
  fu: 'ふ',
  he: 'へ',
  ho: 'ほ',
  ba: 'ば',
  bi: 'び',
  bu: 'ぶ',
  be: 'べ',
  bo: 'ぼ',
  pa: 'ぱ',
  pi: 'ぴ',
  pu: 'ぷ',
  pe: 'ぺ',
  po: 'ぽ',
  ma: 'ま',
  mi: 'み',
  mu: 'む',
  me: 'め',
  mo: 'も',
  ya: 'や',
  yu: 'ゆ',
  yo: 'よ',
  ra: 'ら',
  ri: 'り',
  ru: 'る',
  re: 'れ',
  ro: 'ろ',
  wa: 'わ',
};

const MACRON_EXPAND: Record<string, string> = {
  ā: 'aa',
  ī: 'ii',
  ū: 'uu',
  ē: 'ee',
  ō: 'ou',
};

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);

/** Convert a single romaji word (with macrons) to Hiragana for Japanese TTS. */
function romajiWordToKana(rawWord: string): string {
  const lower = rawWord
    .toLowerCase()
    .replace(/[āīūēō]/g, (ch) => MACRON_EXPAND[ch] ?? ch)
    .replace(/['’]/g, "'");

  if (lower === 'wa') return 'は';
  if (lower === 'e') return 'へ';
  if (lower === 'o') return 'を';

  let out = '';
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i] ?? '';
    const next = lower[i + 1] ?? '';

    if (ch === "'" || ch === '-') {
      i += 1;
      continue;
    }

    // `tch` -> small tsu + ch...
    if (lower.startsWith('tch', i)) {
      out += 'っ';
      i += 1;
      continue;
    }

    // Double consonant (except `n`) -> small tsu
    if (
      ch === next &&
      ch >= 'a' &&
      ch <= 'z' &&
      !VOWELS.has(ch) &&
      ch !== 'n'
    ) {
      out += 'っ';
      i += 1;
      continue;
    }

    // `n'` or `nn` -> ん
    if (ch === 'n' && (next === "'" || next === 'n')) {
      out += 'ん';
      i += 2;
      continue;
    }

    // `m` before `b`, `p`, `m` (e.g. `shimbun`, `empitsu`) -> ん
    if (ch === 'm' && (next === 'b' || next === 'p' || next === 'm')) {
      out += 'ん';
      i += 1;
      continue;
    }

    // 3-char romaji syllables (kya, sha, chi, tsu, ...)
    const tri = lower.slice(i, i + 3);
    if (tri.length === 3 && ROMAJI_DIGRAPHS[tri]) {
      out += ROMAJI_DIGRAPHS[tri];
      i += 3;
      continue;
    }

    // 2-char romaji syllables (ka, ja, fa, ti, ...)
    const bi = lower.slice(i, i + 2);
    if (bi.length === 2 && (ROMAJI_DIGRAPHS[bi] ?? ROMAJI_BASIC[bi])) {
      out += ROMAJI_DIGRAPHS[bi] ?? ROMAJI_BASIC[bi];
      i += 2;
      continue;
    }

    // Syllabic `n` before non-vowel (other than y) or end of word
    if (ch === 'n' && (!next || (!VOWELS.has(next) && next !== 'y'))) {
      out += 'ん';
      i += 1;
      continue;
    }

    // Single vowel
    if (ROMAJI_BASIC[ch]) {
      out += ROMAJI_BASIC[ch];
      i += 1;
      continue;
    }

    // Keep punctuation or unrecognized characters as-is
    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Converts course romaji (with macrons such as `ohayō gozaimasu`) into natural Hiragana
 * so `ja-JP` SpeechSynthesis voices pronounce it accurately.
 */
export function romajiToKana(romaji: string): string {
  // Strip parenthetical remarks or alternative listings (`a = b`)
  const primary = romaji
    .split(/\s+[=/]\s+/)[0]
    ?.replace(/\([^)]*\)/g, ' ')
    .trim();
  if (!primary) return '';

  return primary
    .split(/(\s+|[.,!?、。？])/)
    .map((token) => {
      if (!token) return '';
      if (/^\s+$/.test(token)) return ' ';
      if (token === '?') return '？';
      if (token === '.') return '。';
      if (token === ',') return '、';
      if (/[a-zA-ZāīūēōĀĪŪĒŌ]/.test(token)) return romajiWordToKana(token);
      return token;
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

const HIRAGANA_DIGRAPHS: Record<string, string> = {
  きゃ: 'kya',
  きゅ: 'kyu',
  きょ: 'kyo',
  ぎゃ: 'gya',
  ぎゅ: 'gyu',
  ぎょ: 'gyo',
  しゃ: 'sha',
  しゅ: 'shu',
  しょ: 'sho',
  しぇ: 'she',
  じゃ: 'ja',
  じゅ: 'ju',
  じょ: 'jo',
  じぇ: 'je',
  ちゃ: 'cha',
  ちゅ: 'chu',
  ちょ: 'cho',
  ちぇ: 'che',
  にゃ: 'nya',
  にゅ: 'nyu',
  にょ: 'nyo',
  ひゃ: 'hya',
  ひゅ: 'hyu',
  ひょ: 'hyo',
  びゃ: 'bya',
  びゅ: 'byu',
  びょ: 'byo',
  ぴゃ: 'pya',
  ぴゅ: 'pyu',
  ぴょ: 'pyo',
  みゃ: 'mya',
  みゅ: 'myu',
  みょ: 'myo',
  りゃ: 'rya',
  りゅ: 'ryu',
  りょ: 'ryo',
  ふぁ: 'fa',
  ふぃ: 'fi',
  ふぇ: 'fe',
  ふぉ: 'fo',
  てぃ: 'ti',
  でぃ: 'di',
  とぅ: 'tu',
  どぅ: 'du',
  うぃ: 'wi',
  うぇ: 'we',
  ゔぁ: 'va',
  ゔぃ: 'vi',
  ゔぇ: 've',
  ゔぉ: 'vo',
};

const HIRAGANA_BASIC: Record<string, string> = {
  あ: 'a',
  い: 'i',
  う: 'u',
  え: 'e',
  お: 'o',
  か: 'ka',
  き: 'ki',
  く: 'ku',
  け: 'ke',
  こ: 'ko',
  が: 'ga',
  ぎ: 'gi',
  ぐ: 'gu',
  げ: 'ge',
  ご: 'go',
  さ: 'sa',
  し: 'shi',
  す: 'su',
  せ: 'se',
  そ: 'so',
  ざ: 'za',
  じ: 'ji',
  ず: 'zu',
  ぜ: 'ze',
  ぞ: 'zo',
  た: 'ta',
  ち: 'chi',
  つ: 'tsu',
  て: 'te',
  と: 'to',
  だ: 'da',
  ぢ: 'ji',
  づ: 'zu',
  で: 'de',
  ど: 'do',
  な: 'na',
  に: 'ni',
  ぬ: 'nu',
  ね: 'ne',
  の: 'no',
  は: 'ha',
  ひ: 'hi',
  ふ: 'fu',
  へ: 'he',
  ほ: 'ho',
  ば: 'ba',
  び: 'bi',
  ぶ: 'bu',
  べ: 'be',
  ぼ: 'bo',
  ぱ: 'pa',
  ぴ: 'pi',
  ぷ: 'pu',
  ぺ: 'pe',
  ぽ: 'po',
  ま: 'ma',
  み: 'mi',
  む: 'mu',
  め: 'me',
  も: 'mo',
  や: 'ya',
  ゆ: 'yu',
  よ: 'yo',
  ら: 'ra',
  り: 'ri',
  る: 'ru',
  れ: 're',
  ろ: 'ro',
  わ: 'wa',
  を: 'o',
  ん: 'n',
  ゔ: 'vu',
  ぁ: 'a',
  ぃ: 'i',
  ぅ: 'u',
  ぇ: 'e',
  ぉ: 'o',
  ゃ: 'ya',
  ゅ: 'yu',
  ょ: 'yo',
};

/** Common Kanji words returned by `ja-JP` SpeechRecognition in JN60101 quiz answers. */
const COMMON_KANJI_READINGS: readonly [string, string][] = [
  ['おはようございます', 'ohayou gozaimasu'],
  ['こんにちは', 'konnichiwa'],
  ['こんばんは', 'konbanwa'],
  ['おやすみなさい', 'oyasuminasai'],
  ['ありがとうございます', 'arigatou gozaimasu'],
  ['すみません', 'sumimasen'],
  ['いらっしゃいませ', 'irasshaimase'],
  ['お願いします', 'onegaishimasu'],
  ['ください', 'kudasai'],
  ['誕生日', 'tanjoubi'],
  ['電話番号', 'denwa bangou'],
  ['電話番号は', 'denwa bangou wa'],
  ['月曜日', 'getsuyoubi'],
  ['火曜日', 'kayoubi'],
  ['水曜日', 'suiyoubi'],
  ['木曜日', 'mokuyoubi'],
  ['金曜日', 'kinyoubi'],
  ['土曜日', 'doyoubi'],
  ['日曜日', 'nichiyoubi'],
  ['何曜日', 'nanyoubi'],
  ['今日', 'kyou'],
  ['明日', 'ashita'],
  ['昨日', 'kinou'],
  ['毎日', 'mainichi'],
  ['午前', 'gozen'],
  ['午後', 'gogo'],
  ['私', 'watashi'],
  ['日本', 'nihon'],
  ['日本人', 'nihonjin'],
  ['タイ人', 'taijin'],
  ['中国人', 'chuugokujin'],
  ['韓国人', 'kankokujin'],
  ['アメリカ人', 'amerikajin'],
  ['日本語', 'nihongo'],
  ['タイ語', 'taigo'],
  ['英語', 'eigo'],
  ['中国語', 'chuugokugo'],
  ['韓国語', 'kankokugo'],
  ['学生', 'gakusei'],
  ['大学生', 'daigakusei'],
  ['先生', 'sensei'],
  ['会社員', 'kaishain'],
  ['銀行員', 'ginkouin'],
  ['医者', 'isha'],
  ['看護師', 'kangoshi'],
  ['店員', 'tenin'],
  ['大学', 'daigaku'],
  ['学校', 'gakkou'],
  ['図書館', 'toshokan'],
  ['病院', 'byouin'],
  ['銀行', 'ginkou'],
  ['郵便局', 'yuubinkyoku'],
  ['教室', 'kyoushitsu'],
  ['食堂', 'shokudou'],
  ['事務所', 'jimusho'],
  ['会議室', 'kaigishitsu'],
  ['受付', 'uketsuke'],
  ['部屋', 'heya'],
  ['家', 'ie'],
  ['駅', 'eki'],
  ['空港', 'kuukou'],
  ['公園', 'kouen'],
  ['映画館', 'eigakan'],
  ['美術館', 'bijutsukan'],
  ['時計', 'tokei'],
  ['雑誌', 'zasshi'],
  ['新聞', 'shinbun'],
  ['辞書', 'jisho'],
  ['本', 'hon'],
  ['鉛筆', 'enpitsu'],
  ['鞄', 'kaban'],
  ['傘', 'kasa'],
  ['靴', 'kutsu'],
  ['車', 'kuruma'],
  ['自転車', 'jitensha'],
  ['電話', 'denwa'],
  ['携帯電話', 'keitai denwa'],
  ['机', 'tsukue'],
  ['椅子', 'isu'],
  ['写真', 'shashin'],
  ['手紙', 'tegami'],
  ['切手', 'kitte'],
  ['お金', 'okane'],
  ['水', 'mizu'],
  ['お茶', 'ocha'],
  ['紅茶', 'koucha'],
  ['牛乳', 'gyuunyuu'],
  ['ご飯', 'gohan'],
  ['朝ご飯', 'asagohan'],
  ['昼ご飯', 'hirugohan'],
  ['晩ご飯', 'bangohan'],
  ['魚', 'sakana'],
  ['肉', 'niku'],
  ['野菜', 'yasai'],
  ['果物', 'kudamono'],
  ['卵', 'tamago'],
  ['赤', 'aka'],
  ['赤い', 'akai'],
  ['青', 'ao'],
  ['青い', 'aoi'],
  ['白', 'shiro'],
  ['白い', 'shiroi'],
  ['黒', 'kuro'],
  ['黒い', 'kuroi'],
  ['黄色', 'kiiro'],
  ['黄色い', 'kiiroi'],
  ['緑', 'midori'],
  ['茶色', 'chairo'],
  ['大きい', 'ookii'],
  ['小さい', 'chiisai'],
  ['新しい', 'atarashii'],
  ['古い', 'furui'],
  ['高い', 'takai'],
  ['安い', 'yasui'],
  ['仕事', 'shigoto'],
  ['休み', 'yasumi'],
  ['食べます', 'tabemasu'],
  ['飲みます', 'nomimasu'],
  ['見ます', 'mimasu'],
  ['聞きます', 'kikimasu'],
  ['読みます', 'yomimasu'],
  ['書きます', 'kakimasu'],
  ['買います', 'kaimasu'],
  ['行きます', 'ikimasu'],
  ['来ます', 'kimasu'],
  ['帰ります', 'kaerimasu'],
  ['起きます', 'okimasu'],
  ['寝ます', 'nemasu'],
  ['働きます', 'hatarakimasu'],
  ['休みます', 'yasumimasu'],
  ['勉強します', 'benkyoushimasu'],
  ['から', 'kara'],
  ['まで', 'made'],
  ['です', 'desu'],
];

const COUNTER_KANJI: Record<string, CounterKind> = {
  つ: 'general',
  個: 'general',
  枚: 'mai',
  本: 'hon',
};

function safeClockReading(hour: number, minute: number): string {
  const h = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  if (h < 1 || h > 12 || minute < 0 || minute > 59) return `${hour} ji ${minute} fun`;
  const parts = clockParts(h, minute).filter(
    (item) => item.reading !== 'gozen' && item.reading !== 'gogo',
  );
  return joinParts(parts);
}

function safeNumberReading(value: number): string {
  if (!Number.isInteger(value) || value < 1 || value > 99999) return String(value);
  return joinParts(numberParts(value));
}

/**
 * Expands numeric expressions (`3時半`, `1500円`, `5月10日`, phone digits) and common Kanji
 * that `ja-JP` SpeechRecognition emits into phonetic romaji.
 */
function expandRecognizedJapanese(raw: string): string {
  // Normalize full-width digits to ASCII digits
  let text = raw.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));

  // Clock times: e.g. `3時半`, `12時30分`, `9時`
  text = text.replace(
    /(\d{1,2})\s*時\s*半/g,
    (_, h: string) => ` ${safeClockReading(Number(h), 30)} `,
  );
  text = text.replace(
    /(\d{1,2})\s*時\s*(\d{1,2})\s*分/g,
    (_, h: string, m: string) => ` ${safeClockReading(Number(h), Number(m))} `,
  );
  text = text.replace(
    /(\d{1,2})\s*時/g,
    (_, h: string) => ` ${safeClockReading(Number(h), 0)} `,
  );

  // Dates: months and days (`5月`, `10日`)
  text = text.replace(/(\d{1,2})\s*月/g, (_, m: string) => {
    const num = Number(m);
    return num >= 1 && num <= 12 ? ` ${monthReading(num)} ` : ` ${m} `;
  });
  text = text.replace(/(\d{1,2})\s*日/g, (_, d: string) => {
    const num = Number(d);
    return num >= 1 && num <= 31 ? ` ${dayReading(num)} ` : ` ${d} `;
  });

  // Prices (`1500円`, `1,500円`)
  text = text.replace(/(\d[\d,]*)\s*円/g, (_, n: string) => {
    const num = Number(n.replace(/,/g, ''));
    return num > 0 && num <= 99999 ? ` ${safeNumberReading(num)} en ` : ` ${n} en `;
  });

  // Counters (`2つ`, `3枚`, `4本`, ...)
  text = text.replace(/(\d{1,2})\s*([つ個枚本])/g, (_, n: string, unit: string) => {
    const kind = COUNTER_KANJI[unit];
    const num = Number(n);
    if (kind && num >= 1 && num <= 10) return ` ${counterReading(kind, num)} `;
    return ` ${n}${unit} `;
  });

  // Phone-like digit sequences (`080-1234-5678` or `080の1234`)
  text = text.replace(/\b0\d[\d-]{2,}\b/g, (digits) => ` ${phoneReading(digits)} `);

  // Remaining standalone numbers up to 99,999
  text = text.replace(/\b(\d{1,5})\b/g, (digits) => {
    const num = Number(digits);
    if (digits.startsWith('0') && digits.length > 1) return ` ${phoneReading(digits)} `;
    return num > 0 && num <= 99999
      ? ` ${safeNumberReading(num)} `
      : digits === '0'
        ? ' zero '
        : digits;
  });

  // Common Kanji vocabulary
  for (const [kanji, reading] of COMMON_KANJI_READINGS) {
    if (text.includes(kanji)) {
      text = text.split(kanji).join(` ${reading} `);
    }
  }

  return text;
}

/** Converts Katakana characters to Hiragana. */
function katakanaToHiragana(text: string): string {
  return text.replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

/** Converts Hiragana/Katakana text (including `ー` long vowels and `っ`) to Hepburn romaji. */
export function kanaToRomaji(input: string): string {
  const hira = katakanaToHiragana(expandRecognizedJapanese(input));
  let out = '';
  let i = 0;

  while (i < hira.length) {
    const ch = hira[i] ?? '';

    // Chōonpu (ー): lengthen previous vowel
    if (ch === 'ー') {
      const prev = out[out.length - 1];
      if (prev && VOWELS.has(prev)) out += prev;
      i += 1;
      continue;
    }

    // Small tsu (っ): double the next consonant
    if (ch === 'っ') {
      const nextPair = hira.slice(i + 1, i + 3);
      const nextSingle = hira[i + 1] ?? '';
      const nextRomaji = HIRAGANA_DIGRAPHS[nextPair] ?? HIRAGANA_BASIC[nextSingle] ?? '';
      if (nextRomaji) {
        out += nextRomaji.startsWith('ch') ? 't' : (nextRomaji[0] ?? '');
      }
      i += 1;
      continue;
    }

    const pair = hira.slice(i, i + 2);
    if (pair.length === 2 && HIRAGANA_DIGRAPHS[pair]) {
      out += HIRAGANA_DIGRAPHS[pair];
      i += 2;
      continue;
    }

    if (HIRAGANA_BASIC[ch]) {
      out += HIRAGANA_BASIC[ch];
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Produces a canonical phonetic string so minor orthography differences
 * (`ō` vs `ou`/`oo`, `wa` vs `ha`, `desu` spacing, punctuation) do not cause false negatives.
 */
export function normalizePhonetic(input: string): string {
  const romaji = kanaToRomaji(input)
    .toLowerCase()
    .replace(/[āīūēō]/g, (ch) => MACRON_EXPAND[ch] ?? ch)
    .replace(/[^a-z0-9\s]/g, ' ');

  // Normalize standalone particle `ha` -> `wa`, `he` -> `e`, `wo` -> `o`
  const withParticles = romaji
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (word === 'ha') return 'wa';
      if (word === 'wo') return 'o';
      return word;
    })
    .join('');

  return (
    withParticles
      // Treat long-vowel spellings consistently (`ou`/`oo` -> `o`, `ei`/`ee` -> `e`, etc.)
      .replace(/ou/g, 'o')
      .replace(/oo/g, 'o')
      .replace(/uu/g, 'u')
      .replace(/ii/g, 'i')
      .replace(/aa/g, 'a')
      .replace(/ee/g, 'e')
      // Common romaji/kana phonetic variants
      .replace(/shi/g, 'si')
      .replace(/chi/g, 'ti')
      .replace(/tsu/g, 'tu')
      .replace(/fu/g, 'hu')
      .replace(/ji/g, 'zi')
      .replace(/m([bpm])/g, 'n$1')
      // Speech recognition often writes topic particle `は` merged right after a noun
      .replace(/(kore|sore|are|koko|soko|asoko|watasi|kyou|kyo|asita|kino|tanzobi|sigoto)ha/g, '$1wa')
      // Polite copula `desu` vs `des`
      .replace(/desu$/g, 'desu')
  );
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const curr: number[] = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        (prev[j] ?? 0) + 1,
        (curr[j - 1] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost,
      );
    }
    prev = curr;
  }
  return prev[b.length] ?? 0;
}

/**
 * Evaluates spoken Japanese against a quiz card's accepted answer(s).
 */
export function evaluatePronunciation(
  spoken: string,
  answer: string,
  alternatives: string[] = [],
): PronunciationResult {
  const heardRaw = spoken.trim();
  const heardRomaji = kanaToRomaji(heardRaw);
  const normSpoken = normalizePhonetic(heardRaw);

  if (!normSpoken) {
    return { status: 'retry', score: 0, heardRaw, heardRomaji };
  }

  const targets = [answer, ...alternatives]
    .map((candidate) => normalizePhonetic(candidate.replace(/\([^)]*\)/g, ' ')))
    .filter(Boolean);

  let bestScore = 0;
  for (const target of targets) {
    if (normSpoken === target) {
      bestScore = 100;
      break;
    }
    const maxLen = Math.max(normSpoken.length, target.length);
    const dist = levenshtein(normSpoken, target);
    const score = Math.max(0, Math.round(((maxLen - dist) / maxLen) * 100));
    if (score > bestScore) bestScore = score;
  }

  const status: PronunciationStatus =
    bestScore >= 85 ? 'match' : bestScore >= 60 ? 'close' : 'retry';

  return { status, score: bestScore, heardRaw, heardRomaji };
}
