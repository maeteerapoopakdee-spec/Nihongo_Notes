import { describe, expect, it } from 'vitest';
import {
  evaluatePronunciation,
  kanaToRomaji,
  romajiToKana,
} from '@/lib/japaneseSpeech';

describe('romajiToKana', () => {
  it('converts course romaji with macrons and particles into Hiragana', () => {
    expect(romajiToKana('ohayō gozaimasu')).toBe('おはよう ございます');
    expect(romajiToKana('Koko wa toshokan desu')).toBe('ここ は としょかん です');
    expect(romajiToKana('gakkō')).toBe('がっこう');
    expect(romajiToKana('konpyūtā')).toBe('こんぴゅうたあ');
  });

  it('handles double consonants and syllabic n', () => {
    expect(romajiToKana('kitte')).toBe('きって');
    expect(romajiToKana('zasshi')).toBe('ざっし');
    expect(romajiToKana('sanpun')).toBe('さんぷん');
  });
});

describe('kanaToRomaji', () => {
  it('converts Hiragana, Katakana, and common Kanji/numbers to romaji', () => {
    expect(kanaToRomaji('おはよう ございます')).toBe('ohayou gozaimasu');
    expect(kanaToRomaji('コンピューター')).toBe('konpyuutaa');
    expect(kanaToRomaji('3時半です')).toContain('san-ji han');
    expect(kanaToRomaji('1500円です')).toContain('sen gohyaku en');
  });
});

describe('evaluatePronunciation', () => {
  it('marks exact and phonetically equivalent Japanese speech as a match', () => {
    expect(evaluatePronunciation('おはようございます', 'ohayō gozaimasu').status).toBe('match');
    expect(evaluatePronunciation('ここは図書館です', 'Koko wa toshokan desu').status).toBe('match');
    expect(evaluatePronunciation('3時半です', 'San-ji han desu').status).toBe('match');
    expect(evaluatePronunciation('午前3時半です', 'Gozen san-ji han desu').status).toBe('match');
    expect(evaluatePronunciation('1500円です', 'Sen gohyaku en desu').status).toBe('match');
  });

  it('accepts alternative spellings', () => {
    const result = evaluatePronunciation('パソコン', 'konpyūtā', ['pasokon']);
    expect(result.status).toBe('match');
    expect(result.score).toBe(100);
  });

  it('marks unrelated speech as retry', () => {
    const result = evaluatePronunciation('さようなら', 'ohayō gozaimasu');
    expect(result.status).toBe('retry');
    expect(result.score).toBeLessThan(60);
  });
});
