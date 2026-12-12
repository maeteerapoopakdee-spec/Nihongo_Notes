import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { QUIZ_KINDS, type QuizKind, type QuizSectionId, type QuizSetConfig } from '@/config/quiz';
import { UI_TEXT } from '@/config/site';
import type { ContentFile } from '@/content/types';
import { useJapaneseSTT, useJapaneseTTS } from '@/hooks/useJapaneseSpeech';
import { cn } from '@/lib/cn';
import { evaluatePronunciation, type PronunciationResult } from '@/lib/japaneseSpeech';
import { QuizCardView } from './QuizCardView';
import { QuizOptions } from './QuizOptions';
import { VoicePracticeBox } from '@/components/ui/VoicePracticeBox';
import { buildDeck, createDealer, type QuizFilter, type Rng } from './quizCards';
import { loadSettings, saveSettings, type QuizSettings } from './quizSettings';

type QuizViewProps = {
  /** The vocabulary files of `config.files`. */
  files: ContentFile[];
  config: QuizSetConfig;
  /** Part and pattern from `?part=` and `?type=`, already checked against the set. */
  filter: QuizFilter;
  onFilterChange: (filter: QuizFilter) => void;
  /** Random sources; tests pass seeded ones. */
  rng?: Rng;
  now?: () => Date;
};

type Option<T> = { value: T; label: string };

type ChipRowProps<T extends string> = {
  label: string;
  options: Option<T | null>[];
  active: T | null;
  onChange: (value: T | null) => void;
};

/** One row of small tactile chips; the first one (value null) means "all of it". */
function ChipRow<T extends string>({ label, options, active, onChange }: ChipRowProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-2.5">
      {options.map((option) => (
        <button
          key={option.value ?? 'all'}
          type="button"
          aria-pressed={option.value === active}
          onClick={() => onChange(option.value)}
          className={cn(
            'type-caption min-h-11 cursor-pointer rounded-pill px-4 font-semibold whitespace-nowrap',
            option.value === active ? 'tactile-btn-primary' : 'tactile-btn-outline',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * The quiz of one set: chips for the parts of the exam and for the question patterns of a part,
 * the flash card, a voice-practice box (hold to speak & check pronunciation), and the controls.
 */
export function QuizView({ files, config, filter, onFilterChange, rng, now }: QuizViewProps) {
  const deck = useMemo(() => buildDeck(files, config), [files, config]);
  const [dealer] = useState(() => createDealer(deck, rng, now));
  const [settings, setSettings] = useState(loadSettings);
  const [card, setCard] = useState(() => dealer.deal(filter, settings));
  const [number, setNumber] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [rolls, setRolls] = useState(0);
  const [tally, setTally] = useState({ known: 0, again: 0 });
  const [voiceResult, setVoiceResult] = useState<PronunciationResult | null>(null);

  const tts = useJapaneseTTS();
  const handleSpoken = useCallback(
    (transcript: string) => {
      setVoiceResult(evaluatePronunciation(transcript, card.answer, card.alternatives));
    },
    [card.answer, card.alternatives],
  );
  const stt = useJapaneseSTT(handleSpoken);

  const sections = config.sections
    .map((section) => ({
      section,
      kinds: section.kinds.filter((kind) => deck.kinds.includes(kind)),
    }))
    .filter((entry) => entry.kinds.length > 0);
  const single = sections.length === 1;
  // The pattern row belongs to the chosen part, or to the only part of a set that has one
  const shown = single ? sections[0] : sections.find((entry) => entry.section.id === filter.part);
  const kindLabel = (kind: QuizKind) => config.labels?.[kind] ?? QUIZ_KINDS[kind].label;
  // The cards that can come next: the chosen pattern, else the patterns of the part (or of all)
  const dealable: QuizKind[] = filter.kind
    ? [filter.kind]
    : (shown?.kinds ?? sections.flatMap((entry) => entry.kinds));
  const hasTime = dealable.some((kind) => kind === 'time' || kind === 'hours');

  const dealNext = (next: QuizFilter, withSettings: QuizSettings = settings) => {
    tts.stop();
    stt.reset();
    setVoiceResult(null);
    setFlipped(false);
    setCard(dealer.deal(next, withSettings));
    setNumber((value) => value + 1);
    setRolls((value) => value + 1);
  };

  const mark = (known: boolean) => {
    if (!known) dealer.again(card);
    setTally((value) =>
      known ? { ...value, known: value.known + 1 } : { ...value, again: value.again + 1 },
    );
    dealNext(filter);
  };

  const change = (next: QuizFilter) => {
    onFilterChange(next);
    dealNext(next);
  };

  // Settings are remembered on this device; a new card shows the change at once
  const changeSettings = (next: QuizSettings) => {
    setSettings(next);
    saveSettings(next);
    dealNext(filter, next);
  };

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <div className="space-y-3">
        {!single && (
          <ChipRow<QuizSectionId>
            label={UI_TEXT.quizParts}
            active={filter.part}
            onChange={(part) => change({ part, kind: null })}
            options={[
              { value: null, label: UI_TEXT.allParts },
              ...sections.map(({ section }) => ({
                value: section.id,
                label: `${section.label} (${section.points} ${UI_TEXT.points})`,
              })),
            ]}
          />
        )}
        {shown && shown.kinds.length > 1 && (
          <ChipRow<QuizKind>
            label={UI_TEXT.quizKinds}
            active={filter.kind}
            onChange={(kind) => change({ part: single ? null : shown.section.id, kind })}
            options={[
              { value: null, label: UI_TEXT.allKinds },
              ...shown.kinds.map((kind) => ({ value: kind, label: kindLabel(kind) })),
            ]}
          />
        )}
      </div>
      <QuizOptions
        kind={filter.kind}
        hasTime={hasTime}
        settings={settings}
        onChange={changeSettings}
      />

      <div className="mt-6 flex justify-center">
        <p className="tactile-card-sm type-caption inline-flex items-center gap-2 rounded-pill px-4 py-1.5 text-body-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
            {UI_TEXT.known}{' '}
            <span className="font-semibold text-ink tabular-nums">{tally.known}</span>
          </span>
          {' · '}
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-coral" />
            {UI_TEXT.again}{' '}
            <span className="font-semibold text-ink tabular-nums">{tally.again}</span>
          </span>
        </p>
      </div>

      <div className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={card.id}
            initial={{ opacity: 0, x: 32, rotate: 1.5 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -32, rotate: -1.5 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <QuizCardView
              card={card}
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

      <p aria-live="polite" className="sr-only">
        {flipped ? `${UI_TEXT.solution}: ${card.answer}` : ''}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
        <Button
          variant="outline"
          aria-pressed={flipped}
          onClick={() => {
            tts.stop();
            setFlipped((value) => !value);
          }}
          className="min-w-38"
        >
          <Icon name="flip" size={18} />
          {flipped ? UI_TEXT.hideAnswer : UI_TEXT.reveal}
        </Button>
        <button
          type="button"
          onClick={() => dealNext(filter)}
          className="tactile-btn-coral type-button inline-flex min-h-12 min-w-38 cursor-pointer items-center justify-center gap-2 rounded-pill px-6 py-2.5"
        >
          <motion.span
            className="inline-flex"
            animate={{ rotate: rolls * 360 }}
            transition={{ type: 'spring', stiffness: 160, damping: 14 }}
          >
            <Icon name="dice" size={22} />
          </motion.span>
          {UI_TEXT.roll}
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
        <span className="type-caption font-medium text-body-muted">{UI_TEXT.selfCheck}</span>
        <Button variant="outline" onClick={() => mark(false)}>
          <Icon name="retry" size={18} />
          {UI_TEXT.again}
        </Button>
        <Button onClick={() => mark(true)}>
          <Icon name="check" size={18} />
          {UI_TEXT.known}
        </Button>
      </div>
    </div>
  );
}
