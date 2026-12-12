import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { VoicePracticeBox } from '@/components/ui/VoicePracticeBox';
import { UI_TEXT } from '@/config/site';
import { useJapaneseSTT, useJapaneseTTS, type SpeakingSpeed } from '@/hooks/useJapaneseSpeech';
import { cn } from '@/lib/cn';
import { evaluatePronunciation, type PronunciationResult } from '@/lib/japaneseSpeech';
import {
  DEFAULT_INTERVIEW_PROFILE,
  INTERVIEW_CATEGORIES,
  loadInterviewProfile,
  resolveInterviewCards,
  saveInterviewProfile,
  type InterviewCategory,
  type InterviewProfile,
  type ResolvedInterviewCard,
} from './interviewData';

export type InterviewMode = 'mock' | 'guide';

const FLIP = { duration: 0.55, ease: [0.22, 1, 0.36, 1] } as const;

const CATEGORY_LABEL: Record<InterviewCategory, string> = {
  intro: 'แนะนำตัว & การเรียน',
  work: 'สายงาน & ประสบการณ์',
  mindset: 'จุดแข็ง & เป้าหมาย',
  rescue: 'เอาตัวรอด & มารยาท',
};

function pickRandomIndex(length: number, excludeIndex: number): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === excludeIndex) next = (next + 1) % length;
  return next;
}

/** Optional collapsible local profile editor (saved only in localStorage, never hardcoded). */
function ProfilePanel({
  profile,
  onChange,
}: {
  profile: InterviewProfile;
  onChange: (next: InterviewProfile) => void;
}) {
  const [open, setOpen] = useState(false);
  const hasCustom = Object.values(profile).some((val) => val.trim().length > 0);

  const update = (field: keyof InterviewProfile, value: string) => {
    const next = { ...profile, [field]: value };
    saveInterviewProfile(next);
    onChange(next);
  };

  const reset = () => {
    saveInterviewProfile(DEFAULT_INTERVIEW_PROFILE);
    onChange(DEFAULT_INTERVIEW_PROFILE);
  };

  const fields: { key: keyof InterviewProfile; label: string; placeholder: string }[] = [
    { key: 'name', label: 'ชื่อเล่น/ชื่อ (Romaji)', placeholder: 'เช่น Taro' },
    { key: 'major', label: 'สาขาที่เรียน (Romaji)', placeholder: 'เช่น konpyūtā enjiniaringu' },
    { key: 'role', label: 'ตำแหน่งที่สนใจ (Romaji)', placeholder: 'เช่น bakkuendo deberoppā' },
    { key: 'skills', label: 'ทักษะหลัก (Romaji)', placeholder: 'เช่น Java to SQL' },
    { key: 'hobby', label: 'งานอดิเรก (Romaji)', placeholder: 'เช่น puroguramingu' },
  ];

  return (
    <div className="mb-6 flex flex-col items-center">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="tactile-btn-outline type-caption inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-pill px-4 py-1.5 font-semibold"
      >
        <span>
          {hasCustom
            ? 'แก้ไขข้อมูลส่วนตัวในบทพูด (ตั้งค่าแล้ว)'
            : 'ปรับข้อมูลส่วนตัวในบทพูด (เก็บเฉพาะในเครื่อง)'}
        </span>
        <Icon
          name="chevron-down"
          size={16}
          className={cn(
            'transition-transform duration-200 motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div className="tactile-card mt-3 w-full max-w-[720px] rounded-lg p-5">
          <p className="type-caption text-body-muted">
            กรอกเป็น Romaji เพื่อให้ระบบแทนลงในแนวคำตอบและอ่านออกเสียงให้ตรงกับตัวคุณ
            (ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น)
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className="flex flex-col gap-1">
                <span className="type-micro text-body-muted">{field.label}</span>
                <input
                  type="text"
                  value={profile[field.key]}
                  placeholder={field.placeholder}
                  onChange={(event) => update(field.key, event.target.value)}
                  className="type-caption min-h-10 rounded-sm border-2 border-hairline bg-canvas px-3 text-ink focus-visible:outline-2"
                />
              </label>
            ))}
          </div>
          {hasCustom && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={reset}
                className="tactile-btn-outline type-caption min-h-9 cursor-pointer rounded-pill px-4 py-1 font-semibold"
              >
                ล้างค่ากลับเป็นตัวอย่าง
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Flippable mock-interview flashcard: interviewer question on front, polite N5-N4 answer on back. */
function InterviewFlashcard({
  card,
  number,
  flipped,
  onFlip,
  ttsSupported,
  speaking,
  onSpeak,
}: {
  card: ResolvedInterviewCard;
  number: number;
  flipped: boolean;
  onFlip: () => void;
  ttsSupported: boolean;
  speaking: SpeakingSpeed;
  onSpeak: (romaji: string, mode?: 'normal' | 'slow') => void;
}) {
  const isRealQuestion = !card.questionRomaji.startsWith('(');

  return (
    <div className="[perspective:1600px]" onClick={onFlip}>
      <motion.div
        className="grid min-h-[340px] cursor-pointer sm:min-h-[380px]"
        style={{ transformStyle: 'preserve-3d' }}
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={FLIP}
      >
        {/* Front: Interviewer's Question */}
        <div
          className="[grid-area:1/1] [backface-visibility:hidden]"
          aria-hidden={flipped}
          inert={flipped}
        >
          <div className="tactile-card-matcha flex h-full flex-col rounded-lg p-6 sm:p-8 md:p-10">
            <div className="flex items-center justify-between gap-4">
              <p className="type-mono-label rounded-pill bg-on-dark/14 px-3 py-1 text-on-dark">
                {CATEGORY_LABEL[card.category]}
              </p>
              <p className="type-mono-label text-muted">
                {UI_TEXT.cardNumber} {number}
              </p>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
              <p
                lang={isRealQuestion ? 'ja-Latn' : 'th'}
                className="type-section-heading text-on-dark"
              >
                {card.questionRomaji}
              </p>
              <p className="type-body-large mt-3 text-muted">{card.questionThai}</p>

              {ttsSupported && isRealQuestion && (
                <div
                  className="mt-5 flex flex-wrap justify-center gap-2.5"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onSpeak(card.questionRomaji, 'normal')}
                    className={cn(
                      'type-caption inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-pill px-4 py-1.5 font-semibold',
                      speaking === 'normal' ? 'tactile-btn-coral' : 'tactile-btn-dark-outline',
                    )}
                  >
                    <Icon name="volume" size={17} />
                    ฟังคำถามผู้สัมภาษณ์
                  </button>
                  <button
                    type="button"
                    onClick={() => onSpeak(card.questionRomaji, 'slow')}
                    className={cn(
                      'type-caption inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-pill px-4 py-1.5 font-semibold',
                      speaking === 'slow' ? 'tactile-btn-coral' : 'tactile-btn-dark-outline',
                    )}
                  >
                    <Icon name="volume" size={16} />
                    {UI_TEXT.listenSlow}
                  </button>
                </div>
              )}
            </div>

            <p className="type-caption text-center text-muted">แตะการ์ดเพื่อดูแนวคำตอบ</p>
          </div>
        </div>

        {/* Back: Suggested Answer + Audio + Coaching Tip */}
        <div
          className="[grid-area:1/1] [transform:rotateY(180deg)] [backface-visibility:hidden]"
          aria-hidden={!flipped}
          inert={!flipped}
        >
          <div className="tactile-card flex h-full flex-col rounded-lg p-6 sm:p-8 md:p-10">
            <div className="flex items-center justify-between gap-4">
              <p className="type-mono-label rounded-pill border border-pale-green-edge bg-pale-green px-3 py-1 text-primary">
                แนวคำตอบ N5–N4 · {CATEGORY_LABEL[card.category]}
              </p>
            </div>

            <div className="flex flex-1 flex-col justify-center py-5">
              <p lang="ja-Latn" className="type-quiz-answer text-ink">
                {card.answer}
              </p>
              <p className="type-body mt-2.5 text-body-muted">{card.answerThai}</p>

              {ttsSupported && (
                <div
                  className="mt-4 flex flex-wrap items-center gap-2.5"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onSpeak(card.answer, 'normal')}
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
                    onClick={() => onSpeak(card.answer, 'slow')}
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
            </div>

            <p className="type-caption rounded-md border-2 border-pale-green-edge bg-pale-green px-4 py-3 text-ink shadow-[0_3px_0_var(--color-pale-green-edge)]">
              <span className="font-semibold text-primary">เคล็ดลับสัมภาษณ์</span> · {card.tip}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** Study Guide view: browse all interview Q&A cards by category with audio playback. */
function InterviewGuide({
  cards,
  category,
  ttsSupported,
  onSpeak,
}: {
  cards: ResolvedInterviewCard[];
  category: InterviewCategory | null;
  ttsSupported: boolean;
  onSpeak: (romaji: string, mode?: 'normal' | 'slow') => void;
}) {
  const filtered = category ? cards.filter((card) => card.category === category) : cards;

  return (
    <div className="mx-auto max-w-[820px] space-y-4">
      {filtered.map((card, index) => {
        const isRealQuestion = !card.questionRomaji.startsWith('(');
        return (
          <article key={card.id} className="tactile-card rounded-lg p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="type-mono-label rounded-pill border border-yuzu-edge bg-yuzu px-3 py-0.5 text-ink">
                Q{index + 1} · {CATEGORY_LABEL[card.category]}
              </span>
              {ttsSupported && (
                <div className="flex flex-wrap gap-2">
                  {isRealQuestion && (
                    <button
                      type="button"
                      onClick={() => onSpeak(card.questionRomaji, 'normal')}
                      className="tactile-btn-outline type-micro inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-pill px-3 py-1 font-semibold"
                    >
                      <Icon name="volume" size={14} />
                      ฟังคำถาม
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSpeak(card.answer, 'normal')}
                    className="tactile-btn-primary type-micro inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-pill px-3 py-1 font-semibold"
                  >
                    <Icon name="volume" size={14} />
                    ฟังคำตอบ
                  </button>
                  <button
                    type="button"
                    onClick={() => onSpeak(card.answer, 'slow')}
                    className="tactile-btn-outline type-micro inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-pill px-3 py-1 font-semibold"
                  >
                    ช้า ๆ
                  </button>
                </div>
              )}
            </div>

            <h3
              lang={isRealQuestion ? 'ja-Latn' : 'th'}
              className="type-feature-heading mt-3 text-ink"
            >
              {card.questionRomaji}
            </h3>
            <p className="type-caption mt-1 text-body-muted">{card.questionThai}</p>

            <div className="mt-4 rounded-md border-2 border-hairline bg-soft-stone/55 p-4">
              <p className="type-mono-label text-primary">แนวคำตอบ</p>
              <p lang="ja-Latn" className="type-body-large mt-1 font-semibold text-ink">
                {card.answer}
              </p>
              <p className="type-caption mt-1 text-body-muted">{card.answerThai}</p>
            </div>

            <p className="type-caption mt-3 rounded-sm bg-pale-green px-3.5 py-2.5 text-ink">
              <span className="font-semibold text-primary">เคล็ดลับ</span> · {card.tip}
            </p>
          </article>
        );
      })}
    </div>
  );
}

type InterviewViewProps = {
  mode: InterviewMode;
};

/**
 * Internship Interview Practice (N5-N4):
 * - `mock`: random interviewer question cards + TTS + Hold-to-Speak pronunciation check.
 * - `guide`: full browsable script & Q&A bank with audio playback.
 */
export function InterviewView({ mode }: InterviewViewProps) {
  const [profile, setProfile] = useState(loadInterviewProfile);
  const [category, setCategory] = useState<InterviewCategory | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [number, setNumber] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [rolls, setRolls] = useState(0);
  const [tally, setTally] = useState({ known: 0, again: 0 });
  const [voiceResult, setVoiceResult] = useState<PronunciationResult | null>(null);

  const allCards = useMemo(() => resolveInterviewCards(profile), [profile]);
  const pool = useMemo(
    () => (category ? allCards.filter((item) => item.category === category) : allCards),
    [allCards, category],
  );
  const safeIndex = cardIndex < pool.length ? cardIndex : 0;
  const activeCard = pool[safeIndex] ?? allCards[0]!;

  const tts = useJapaneseTTS();
  const handleSpoken = useCallback(
    (transcript: string) => {
      setVoiceResult(evaluatePronunciation(transcript, activeCard.answer, activeCard.alternatives));
    },
    [activeCard.answer, activeCard.alternatives],
  );
  const stt = useJapaneseSTT(handleSpoken);

  const dealNext = (nextPoolLength: number = pool.length, currentIdx: number = safeIndex) => {
    tts.stop();
    stt.reset();
    setVoiceResult(null);
    setFlipped(false);
    setCardIndex(pickRandomIndex(nextPoolLength, currentIdx));
    setNumber((value) => value + 1);
    setRolls((value) => value + 1);
  };

  const changeCategory = (next: InterviewCategory | null) => {
    tts.stop();
    stt.reset();
    setVoiceResult(null);
    setFlipped(false);
    setCategory(next);
    setCardIndex(0);
  };

  const mark = (known: boolean) => {
    setTally((value) =>
      known ? { ...value, known: value.known + 1 } : { ...value, again: value.again + 1 },
    );
    dealNext();
  };

  return (
    <div>
      <ProfilePanel profile={profile} onChange={setProfile} />

      {/* Category filter chips */}
      <div
        role="group"
        aria-label="เลือกหมวดคำถามสัมภาษณ์"
        className="mb-6 flex flex-wrap justify-center gap-2.5"
      >
        <button
          type="button"
          aria-pressed={category === null}
          onClick={() => changeCategory(null)}
          className={cn(
            'type-caption min-h-11 cursor-pointer rounded-pill px-4 font-semibold whitespace-nowrap',
            category === null ? 'tactile-btn-primary' : 'tactile-btn-outline',
          )}
        >
          ทุกหมวด ({allCards.length})
        </button>
        {INTERVIEW_CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={category === item.id}
            onClick={() => changeCategory(item.id)}
            className={cn(
              'type-caption min-h-11 cursor-pointer rounded-pill px-4 font-semibold whitespace-nowrap',
              category === item.id ? 'tactile-btn-primary' : 'tactile-btn-outline',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === 'guide' ? (
        <InterviewGuide
          cards={allCards}
          category={category}
          ttsSupported={tts.supported}
          onSpeak={tts.speak}
        />
      ) : (
        <div className="mx-auto w-full max-w-[720px]">
          <div className="flex justify-center">
            <p className="tactile-card-sm type-caption inline-flex items-center gap-2 rounded-pill px-4 py-1.5 text-body-muted">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
                {UI_TEXT.known}{' '}
                <span className="font-semibold text-ink tabular-nums">{tally.known}</span>
              </span>
              {' · '}
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full bg-coral" />
                ฝึกซ้ำ <span className="font-semibold text-ink tabular-nums">{tally.again}</span>
              </span>
            </p>
          </div>

          <div className="mt-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeCard.id}-${rolls}`}
                initial={{ opacity: 0, x: 32, rotate: 1.5 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, x: -32, rotate: -1.5 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <InterviewFlashcard
                  card={activeCard}
                  number={number}
                  flipped={flipped}
                  onFlip={() => {
                    tts.stop();
                    setFlipped((value) => !value);
                  }}
                  ttsSupported={tts.supported}
                  speaking={tts.speaking}
                  onSpeak={tts.speak}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <VoicePracticeBox
            supported={stt.supported}
            listening={stt.listening}
            liveText={stt.liveText}
            error={stt.error}
            errorDetail={stt.errorDetail}
            result={voiceResult}
            flipped={flipped}
            onStart={() => {
              tts.stop();
              setVoiceResult(null);
              stt.start();
            }}
            onStop={stt.stop}
            onFlip={() => setFlipped(true)}
            onMarkKnown={() => mark(true)}
          />

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Button
              variant="outline"
              aria-pressed={flipped}
              onClick={() => {
                tts.stop();
                setFlipped((value) => !value);
              }}
              className="min-w-40"
            >
              <Icon name="flip" size={18} />
              {flipped ? 'ดูคำถาม' : 'ดูแนวคำตอบ'}
            </Button>
            <button
              type="button"
              onClick={() => dealNext()}
              className="tactile-btn-coral type-button inline-flex min-h-12 min-w-40 cursor-pointer items-center justify-center gap-2 rounded-pill px-6 py-2.5"
            >
              <motion.span
                className="inline-flex"
                animate={{ rotate: rolls * 360 }}
                transition={{ type: 'spring', stiffness: 160, damping: 14 }}
              >
                <Icon name="dice" size={22} />
              </motion.span>
              สุ่มคำถามใหม่
            </button>
          </div>

          <div
            aria-hidden={!flipped}
            inert={!flipped}
            className={cn(
              'mt-5 flex flex-wrap items-center justify-center gap-3 transition-opacity duration-300 motion-reduce:transition-none',
              flipped ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
          >
            <span className="type-caption font-medium text-body-muted">
              ซ้อมข้อนี้เป็นยังไงบ้าง
            </span>
            <Button variant="outline" onClick={() => mark(false)}>
              <Icon name="retry" size={18} />
              ฝึกซ้ำ
            </Button>
            <Button onClick={() => mark(true)}>
              <Icon name="check" size={18} />
              {UI_TEXT.known}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
