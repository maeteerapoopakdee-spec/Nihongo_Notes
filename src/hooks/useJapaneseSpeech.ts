import { useCallback, useEffect, useRef, useState } from 'react';
import { romajiToKana } from '@/lib/japaneseSpeech';

type SpeechRecognitionAlternativeLike = {
  transcript: string;
};

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
};

type SpeechRecognitionEventLike = Event & {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike | undefined;
  };
};

type SpeechRecognitionErrorEventLike = Event & {
  error: string;
};

type SpeechRecognitionLike = EventTarget & {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

type WindowWithSpeech = Window & {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
};

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeech;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/** Picks the most natural-sounding Japanese voice available on the user's device. */
function pickJapaneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const jaVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith('ja'));
  if (jaVoices.length === 0) return null;

  // Prefer high-quality neural / natural voices (Edge Nanami, macOS Kyoko/O-Ren, Chrome Google)
  const preferred = jaVoices.find((voice) =>
    /natural|neural|nanami|keita|kyoko|google|haruka|o-ren/i.test(voice.name),
  );
  return preferred ?? jaVoices[0] ?? null;
}

export type SpeakingSpeed = 'idle' | 'normal' | 'slow';

/**
 * Japanese Text-to-Speech hook (Web Speech API).
 * Automatically converts course romaji (with macrons) to Hiragana before speaking so `ja-JP`
 * voices pronounce every word naturally.
 */
export function useJapaneseTTS() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [speaking, setSpeaking] = useState<SpeakingSpeed>('idle');
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      voiceRef.current = pickJapaneseVoice(synth.getVoices());
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
      synth.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking('idle');
  }, [supported]);

  const speak = useCallback(
    (romajiText: string, mode: 'normal' | 'slow' = 'normal') => {
      if (!supported) return;
      const kana = romajiToKana(romajiText);
      if (!kana) return;

      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(kana);
      utterance.lang = 'ja-JP';
      utterance.rate = mode === 'slow' ? 0.68 : 0.95;
      utterance.pitch = 1.0;

      const voice = voiceRef.current ?? pickJapaneseVoice(synth.getVoices());
      if (voice) utterance.voice = voice;

      utterance.onstart = () => setSpeaking(mode);
      utterance.onend = () => setSpeaking('idle');
      utterance.onerror = () => setSpeaking('idle');

      setSpeaking(mode);
      synth.speak(utterance);
      synth.resume?.();
    },
    [supported],
  );

  return { supported, speaking, speak, stop };
}

export type SpeechRecognitionErrorCode =
  | 'not-allowed'
  | 'audio-capture'
  | 'network'
  | 'no-speech'
  | 'insecure'
  | 'generic'
  | null;

/**
 * Japanese Speech-to-Text hook supporting both Hold-to-Speak and Tap-to-Toggle practice.
 * Fires `onComplete(transcript)` once recognition finishes with captured speech.
 */
export function useJapaneseSTT(onComplete: (transcript: string) => void) {
  const supported = getSpeechRecognitionCtor() !== null;
  const [listening, setListening] = useState(false);
  const [liveText, setLiveText] = useState('');
  const [error, setError] = useState<SpeechRecognitionErrorCode>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef('');
  const latestRef = useRef('');
  const activeRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const reset = useCallback(() => {
    activeRef.current = false;
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    finalRef.current = '';
    latestRef.current = '';
    setListening(false);
    setLiveText('');
    setError(null);
    setErrorDetail(null);
  }, []);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || activeRef.current) return;

    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      setError('insecure');
      setErrorDetail('insecure-context');
      return;
    }

    finalRef.current = '';
    latestRef.current = '';
    setLiveText('');
    setError(null);
    setErrorDetail(null);

    const rec = new Ctor();
    rec.lang = 'ja-JP';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let finals = '';
      let interims = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        const text = res?.[0]?.transcript ?? '';
        if (res?.isFinal) finals += text;
        else interims += text;
      }
      finalRef.current = finals;
      const combined = `${finals}${interims}`.trim();
      latestRef.current = combined;
      setLiveText(combined);
    };

    rec.onerror = (event) => {
      if (event.error === 'aborted') return;
      setErrorDetail(event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('not-allowed');
      } else if (event.error === 'audio-capture') {
        setError('audio-capture');
      } else if (event.error === 'network') {
        setError('network');
      } else if (event.error === 'no-speech') {
        setError('no-speech');
      } else {
        setError('generic');
      }
    };

    rec.onend = () => {
      const spoken = (latestRef.current || finalRef.current).trim();
      activeRef.current = false;
      recognitionRef.current = null;
      setListening(false);
      if (spoken) {
        onCompleteRef.current(spoken);
      } else {
        setError((prev) => prev ?? 'no-speech');
      }
    };

    recognitionRef.current = rec;
    activeRef.current = true;
    setListening(true);

    try {
      rec.start();
    } catch (err) {
      activeRef.current = false;
      recognitionRef.current = null;
      setListening(false);
      setError('generic');
      setErrorDetail(err instanceof Error ? err.message : 'start-failed');
    }
  }, []);

  const stop = useCallback(() => {
    if (!activeRef.current) return;
    try {
      recognitionRef.current?.stop();
    } catch {
      activeRef.current = false;
      setListening(false);
    }
  }, []);

  return { supported, listening, liveText, error, errorDetail, start, stop, reset };
}
