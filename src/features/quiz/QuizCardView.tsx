import { motion } from 'motion/react';
import { Icon } from '@/components/ui/Icon';
import { QUIZ_KINDS } from '@/config/quiz';
import { UI_TEXT } from '@/config/site';
import type { SpeakingSpeed } from '@/hooks/useJapaneseSpeech';
import { cn } from '@/lib/cn';
import type { QuizCard } from './quizCards';

type QuizCardViewProps = {
  card: QuizCard;
  number: number;
  flipped: boolean;
  onFlip: () => void;
  ttsSupported?: boolean;
  speaking?: SpeakingSpeed;
  onSpeak?: (romaji: string, mode?: 'normal' | 'slow') => void;
};

const FLIP = { duration: 0.55, ease: [0.22, 1, 0.36, 1] } as const;

/** Front: what the examiner says and shows. Deep Matcha tactile 3D card. */
function Front({ card, number }: { card: QuizCard; number: number }) {
  return (
    <div className="tactile-card-matcha flex h-full flex-col rounded-lg p-6 sm:p-8 md:p-10">
      <div className="flex items-center justify-between gap-4">
        <p className="type-mono-label rounded-pill bg-on-dark/14 px-3 py-1 text-on-dark">
          {QUIZ_KINDS[card.kind].label}
        </p>
        <p className="type-mono-label text-muted">
          {UI_TEXT.cardNumber} {number}
        </p>
      </div>

      <p lang={card.question ? 'ja-Latn' : 'th'} className="type-feature-heading mt-5 text-on-dark/95">
        {card.question ?? UI_TEXT.sayInJapanese}
      </p>

      <div className="flex flex-1 flex-col items-center justify-center py-8 text-center sm:py-10">
        <p
          className={cn(
            card.promptIsThai
              ? cn(
                  'break-words',
                  // a whole sentence is longer than a word: a step smaller
                  card.prompt.length > 24 ? 'type-quiz-thai-long' : 'type-quiz-thai',
                )
              : cn(
                  'tabular-nums',
                  card.prompt.length > 10 ? 'type-quiz-number-long' : 'type-quiz-number',
                ),
          )}
        >
          {card.promptIsThai
            ? card.prompt
            : // a phone number or a time range breaks only between words, never at a hyphen
              card.prompt.split(' ').map((word, index) => (
                <span key={index} className="whitespace-nowrap">
                  {index > 0 && ' '}
                  {word}
                </span>
              ))}
        </p>
        {card.note && <p className="type-caption mt-3 text-muted">({card.note})</p>}
      </div>

      <p className="type-caption text-center text-muted">{UI_TEXT.tapToFlip}</p>
    </div>
  );
}

/** Back: the answer to say, audio playback controls, the spoken chunks, and a reminder. */
function Back({
  card,
  ttsSupported,
  speaking,
  onSpeak,
}: {
  card: QuizCard;
  ttsSupported: boolean;
  speaking: SpeakingSpeed;
  onSpeak?: (romaji: string, mode?: 'normal' | 'slow') => void;
}) {
  const tip = QUIZ_KINDS[card.kind].tip;
  const canSpeak = ttsSupported && Boolean(onSpeak);

  return (
    <div className="tactile-card flex h-full flex-col rounded-lg p-6 sm:p-8 md:p-10">
      <div className="flex items-center justify-between gap-4">
        <p className="type-mono-label rounded-pill border border-pale-green-edge bg-pale-green px-3 py-1 text-primary">
          {UI_TEXT.solution} · {QUIZ_KINDS[card.kind].label}
        </p>
        <p className="type-mono-label text-body-muted">{card.prompt}</p>
      </div>
      {card.question && (
        <p lang="ja-Latn" className="type-caption mt-4 text-body-muted">
          {card.question}
        </p>
      )}

      <div className="flex flex-1 flex-col justify-center py-6">
        <p lang="ja-Latn" className="type-quiz-answer text-ink">
          {card.answer}
        </p>
        {card.alternatives && card.alternatives.length > 0 && (
          <p className="type-caption mt-2 text-body-muted">
            {UI_TEXT.orAlso} <span lang="ja-Latn">{card.alternatives.join(', ')}</span>
          </p>
        )}

        {canSpeak && (
          <div
            className="mt-4 flex flex-wrap items-center gap-2.5"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onSpeak?.(card.answer, 'normal')}
              className={cn(
                'type-caption inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-pill px-4 py-1.5 font-semibold',
                speaking === 'normal' ? 'tactile-btn-coral' : 'tactile-btn-primary',
              )}
            >
              <Icon name="volume" size={17} />
              {speaking === 'normal' ? UI_TEXT.speakingNow : UI_TEXT.listenAnswer}
            </button>
            <button
              type="button"
              onClick={() => onSpeak?.(card.answer, 'slow')}
              className={cn(
                'type-caption inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-pill px-4 py-1.5 font-semibold',
                speaking === 'slow' ? 'tactile-btn-coral' : 'tactile-btn-outline',
              )}
            >
              <Icon name="volume" size={16} />
              {UI_TEXT.listenSlow}
            </button>
          </div>
        )}

        {card.parts && card.parts.length > 0 && (
          <ul
            className="mt-6 flex flex-wrap gap-2.5"
            onClick={(event) => {
              if (canSpeak) event.stopPropagation();
            }}
          >
            {card.parts.map((part, index) => (
              <li key={index}>
                {canSpeak ? (
                  <button
                    type="button"
                    onClick={() => onSpeak?.(part.reading, 'normal')}
                    aria-label={`${UI_TEXT.listenAnswer}: ${part.reading}`}
                    className={cn(
                      'flex cursor-pointer flex-col rounded-sm border-2 px-3.5 py-2 text-left transition-transform active:translate-y-[2px]',
                      part.irregular
                        ? 'border-coral bg-coral/12 shadow-[0_3px_0_var(--color-coral-soft)] hover:bg-coral/18'
                        : 'border-hairline bg-soft-stone/70 shadow-[0_3px_0_var(--color-hairline)] hover:bg-soft-stone',
                    )}
                  >
                    <span className="type-micro text-body-muted">{part.label}</span>
                    <span lang="ja-Latn" className="type-body font-semibold text-ink">
                      {part.reading}
                      {part.irregular && (
                        <>
                          <span
                            aria-hidden="true"
                            className="ml-1 inline-block size-2 rounded-full bg-coral align-super"
                          />
                          <span className="sr-only"> (อ่านไม่ปกติ)</span>
                        </>
                      )}
                    </span>
                  </button>
                ) : (
                  <div
                    className={cn(
                      'flex flex-col rounded-sm border-2 px-3.5 py-2',
                      part.irregular
                        ? 'border-coral bg-coral/12 shadow-[0_3px_0_var(--color-coral-soft)]'
                        : 'border-hairline bg-soft-stone/70 shadow-[0_3px_0_var(--color-hairline)]',
                    )}
                  >
                    <span className="type-micro text-body-muted">{part.label}</span>
                    <span lang="ja-Latn" className="type-body font-semibold text-ink">
                      {part.reading}
                      {part.irregular && (
                        <>
                          <span
                            aria-hidden="true"
                            className="ml-1 inline-block size-2 rounded-full bg-coral align-super"
                          />
                          <span className="sr-only"> (อ่านไม่ปกติ)</span>
                        </>
                      )}
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {tip && (
        <p className="type-caption rounded-md border-2 border-pale-green-edge bg-pale-green px-4 py-3 text-ink shadow-[0_3px_0_var(--color-pale-green-edge)]">
          <span className="font-semibold text-primary">{UI_TEXT.tip}</span> · {tip}
        </p>
      )}
    </div>
  );
}

/**
 * The flash card. Both faces share one grid cell, so the card is as tall as the taller face and
 * nothing jumps when it turns. The hidden face is inert, so a screen reader and the Tab key only
 * reach the face that can be seen. A press anywhere on the card turns it.
 */
export function QuizCardView({
  card,
  number,
  flipped,
  onFlip,
  ttsSupported = false,
  speaking = 'idle',
  onSpeak,
}: QuizCardViewProps) {
  return (
    <div className="[perspective:1600px]" onClick={onFlip}>
      <motion.div
        className="grid min-h-[340px] cursor-pointer sm:min-h-[380px] md:min-h-[420px]"
        style={{ transformStyle: 'preserve-3d' }}
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={FLIP}
      >
        <div
          className="[grid-area:1/1] [backface-visibility:hidden]"
          aria-hidden={flipped}
          inert={flipped}
        >
          <Front card={card} number={number} />
        </div>
        <div
          className="[grid-area:1/1] [transform:rotateY(180deg)] [backface-visibility:hidden]"
          aria-hidden={!flipped}
          inert={!flipped}
        >
          <Back
            card={card}
            ttsSupported={ttsSupported}
            speaking={speaking}
            onSpeak={onSpeak}
          />
        </div>
      </motion.div>
    </div>
  );
}
