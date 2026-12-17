import { motion } from 'motion/react';
import { Icon } from '@/components/ui/Icon';
import { UI_TEXT } from '@/config/site';
import type { SpeechRecognitionErrorCode } from '@/hooks/useJapaneseSpeech';
import { cn } from '@/lib/cn';
import type { PronunciationResult } from '@/lib/japaneseSpeech';

type VoicePracticeBoxProps = {
  supported: boolean;
  listening: boolean;
  liveText: string;
  error: SpeechRecognitionErrorCode;
  errorDetail?: string | null;
  result: PronunciationResult | null;
  flipped: boolean;
  onStart: () => void;
  onStop: () => void;
  onFlip: () => void;
  onMarkKnown: () => void;
};

function errorMessage(code: SpeechRecognitionErrorCode, detail?: string | null): string | null {
  if (code === 'not-allowed') {
    return 'เบราว์เซอร์บล็อกไมโครโฟน กรุณากดรูปไมค์/แม่กุญแจข้างช่อง URL แล้วเลือกอนุญาต (Allow)';
  }
  if (code === 'audio-capture') {
    return 'ไม่พบไมโครโฟน หรือมีโปรแกรมอื่นกำลังใช้งานไมค์อยู่';
  }
  if (code === 'network') {
    return 'เชื่อมต่อระบบรู้จำเสียงไม่ได้ (ตรวจสอบอินเทอร์เน็ต หรือลองเปิดใน Google Chrome บน https:// หรือ localhost)';
  }
  if (code === 'insecure') {
    return 'ไมโครโฟนใช้งานได้เฉพาะบน https:// หรือ http://localhost เท่านั้นครับ';
  }
  if (code === 'no-speech') return UI_TEXT.voiceNoSpeech;
  if (code === 'generic') {
    return detail
      ? `เปิดไมโครโฟนไม่สำเร็จ (${detail}) ลองรีเฟรชหน้าเว็บหรืออนุญาตไมค์ใหม่ครับ`
      : UI_TEXT.voiceNoSpeech;
  }
  return null;
}

/**
 * Dedicated speech-practice card below a flashcard.
 * Uses a clean click toggle (tap once to start speaking, tap again when finished) so browser
 * microphone permission prompts on https:// hosts never get cancelled by pointer-down prevention.
 */
export function VoicePracticeBox({
  supported,
  listening,
  liveText,
  error,
  errorDetail,
  result,
  flipped,
  onStart,
  onStop,
  onFlip,
  onMarkKnown,
}: VoicePracticeBoxProps) {
  const errText = errorMessage(error, errorDetail);

  const handleToggle = () => {
    if (listening) onStop();
    else onStart();
  };

  return (
    <section aria-label={UI_TEXT.voiceTitle} className="tactile-card mt-5 rounded-lg p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex size-9 items-center justify-center rounded-sm border-2 border-yuzu-edge bg-yuzu text-ink shadow-[0_2px_0_var(--color-yuzu-edge)]"
          >
            <Icon name="mic" size={18} />
          </span>
          <div>
            <h2 className="type-body font-semibold text-ink">{UI_TEXT.voiceTitle}</h2>
            <p className="type-micro text-body-muted">
              แตะปุ่มเพื่อเริ่มพูดภาษาญี่ปุ่น แล้วแตะอีกครั้งเมื่อพูดจบเพื่อตรวจคำตอบ
            </p>
          </div>
        </div>

        {result && !listening && (
          <span
            className={cn(
              'type-mono-label rounded-pill border-2 px-3 py-1',
              result.status === 'match' && 'border-pale-green-edge bg-pale-green text-primary',
              result.status === 'close' && 'border-yuzu-edge bg-yuzu text-ink',
              result.status === 'retry' && 'border-coral bg-coral/12 text-ink',
            )}
          >
            {result.score}%
          </span>
        )}
      </div>

      {!supported ? (
        <p className="type-caption mt-4 rounded-sm border-2 border-hairline bg-soft-stone/70 px-4 py-3 text-body-muted">
          {UI_TEXT.voiceUnsupported}
        </p>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-3">
          <button
            type="button"
            aria-pressed={listening}
            onClick={handleToggle}
            className={cn(
              'type-button inline-flex min-h-13 w-full max-w-xs cursor-pointer items-center justify-center gap-2.5 rounded-pill px-6 py-3 select-none',
              listening
                ? 'translate-y-[3px] border-2 border-coral-dark bg-coral text-ink shadow-[0_1px_0_var(--color-coral-dark)]'
                : 'tactile-btn-primary',
            )}
          >
            {listening ? (
              <span aria-hidden="true" className="inline-flex h-4 items-end gap-1">
                {[0, 0.14, 0.28].map((delay, idx) => (
                  <motion.span
                    key={idx}
                    className="w-1 rounded-pill bg-ink"
                    animate={{ height: ['6px', '16px', '6px'] }}
                    transition={{ duration: 0.65, repeat: Infinity, delay, ease: 'easeInOut' }}
                  />
                ))}
              </span>
            ) : (
              <Icon name="mic" size={20} />
            )}
            <span>{listening ? 'กำลังฟัง... แตะเพื่อหยุดและตรวจ' : 'แตะเพื่อเริ่มพูด'}</span>
          </button>

          {listening && liveText && (
            <p className="type-caption text-center text-body-muted">
              {UI_TEXT.voiceHeard}:{' '}
              <span lang="ja" className="font-semibold text-ink">
                {liveText}
              </span>
            </p>
          )}

          {!listening && errText && (
            <p
              role="status"
              className="type-caption w-full rounded-sm border-2 border-yuzu-edge bg-yuzu/70 px-4 py-2.5 text-center text-ink"
            >
              {errText}
            </p>
          )}

          {!listening && result && (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                'w-full rounded-md border-2 px-4 py-3.5',
                result.status === 'match' &&
                  'border-pale-green-edge bg-pale-green shadow-[0_3px_0_var(--color-pale-green-edge)]',
                result.status === 'close' &&
                  'border-yuzu-edge bg-yuzu/80 shadow-[0_3px_0_var(--color-yuzu-edge)]',
                result.status === 'retry' &&
                  'border-coral-soft bg-coral/10 shadow-[0_3px_0_var(--color-coral-soft)]',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={cn(
                    'type-body font-semibold',
                    result.status === 'match' ? 'text-primary' : 'text-ink',
                  )}
                >
                  {result.status === 'match' && UI_TEXT.voiceMatch}
                  {result.status === 'close' && UI_TEXT.voiceClose}
                  {result.status === 'retry' && UI_TEXT.voiceRetry}
                </p>

                {result.status === 'match' && (
                  <button
                    type="button"
                    onClick={onMarkKnown}
                    className="tactile-btn-primary type-caption inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-pill px-3.5 py-1 font-semibold"
                  >
                    <Icon name="check" size={16} />
                    {UI_TEXT.voiceNextKnown}
                  </button>
                )}

                {result.status !== 'match' && !flipped && (
                  <button
                    type="button"
                    onClick={onFlip}
                    className="tactile-btn-outline type-caption inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-pill px-3.5 py-1 font-semibold"
                  >
                    <Icon name="flip" size={15} />
                    {UI_TEXT.reveal}
                  </button>
                )}
              </div>

              <p className="type-caption mt-2 text-body-muted">
                {UI_TEXT.voiceHeard}:{' '}
                <span lang="ja" className="font-medium text-ink">
                  {result.heardRaw}
                </span>
                {result.heardRomaji && result.heardRomaji !== result.heardRaw && (
                  <span lang="ja-Latn" className="ml-1.5 text-body-muted">
                    ({result.heardRomaji})
                  </span>
                )}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
