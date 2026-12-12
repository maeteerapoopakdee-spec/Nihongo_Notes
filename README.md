# Nihongo Notes — Extended Edition (Voice Practice & Interview Prep)

A static, frontend-only Japanese study & speaking practice web app built with **React 19, TypeScript, Vite, Tailwind CSS v4, and Motion**. It extends the original JN60101 study notes into an interactive speaking trainer with a redesigned **Matcha & Washi Tactile 3D** interface, Japanese audio pronunciation practice (TTS & STT), and an **N5–N4 Internship Interview** simulator.

**Live site:** https://maeteerapoopakdee-spec.github.io/Nihongo_Notes/

> **Credit & Attribution**
> This project is developed and extended from the original repository **[Kanawatkha/Nihongo_Notes](https://github.com/Kanawatkha/Nihongo_Notes)** created for *JN60101 Japanese for Communication 1 (Chapters 1–6)*. All original course Markdown content, content-build pipeline, number/time reading engines, and base test architecture belong to the original author. This version builds on top of that foundation with a full UX/UI redesign, browser-based Japanese speech features, and a new internship interview practice mode.

---

## What's New & Improved in This Version

### 1. Matcha & Washi + Tactile 3D UI Redesign
- Replaced the original monochrome theme with a warm Japanese stationery palette (Washi cream dot-grid canvas, Matcha green, Peach-Coral, and Yuzu yellow) in [`src/styles/index.css`](src/styles/index.css).
- Added tactile 3D pressable buttons, cards, and chips (`tactile-btn-*`, `tactile-card-*`) and bundled `IBM Plex Sans Thai 600` in [`src/styles/fonts.css`](src/styles/fonts.css) for crisp Thai headings.
- Preserved WCAG AA color contrast and reduced-motion accessibility.

### 2. Collapsible Left Sidebar & Decluttered Top Bar
- Redesigned [`src/components/layout/Navbar.tsx`](src/components/layout/Navbar.tsx) into a collapsible slide-out Left Sidebar drawer with nested dropdown sub-items for every section (`คำศัพท์`, `แนวสอบ`, `แบบทดสอบ`, `สัมภาษณ์งาน`).
- Updated [`src/components/ui/SetSwitch.tsx`](src/components/ui/SetSwitch.tsx) to collapse down to only the currently active set once chosen, keeping the study viewport clean and focused.

### 3. Japanese Voice Practice (100% Free Client-Side Web Speech API)
- **Romaji ↔ Kana & Pronunciation Evaluator** ([`src/lib/japaneseSpeech.ts`](src/lib/japaneseSpeech.ts)):
  - Converts course romaji (with macrons such as `ā, ī, ū, ē, ō`) into Hiragana so `ja-JP` TTS voices pronounce words accurately.
  - Normalizes `ja-JP` SpeechRecognition output (including Kanji, Katakana, clock times like `3時半`, and prices like `1500円`) into phonetic romaji and scores accuracy (`0–100%`) via Levenshtein similarity.
- **Audio Playback on Quiz & Interview Cards** ([`src/hooks/useJapaneseSpeech.ts`](src/hooks/useJapaneseSpeech.ts)):
  - Listen to answers at normal (`0.95x`) or slow (`0.68x`) speed, and click individual reading chunks (`card.parts`) to hear tricky parts separately.
- **Hybrid Tap-to-Talk / Hold-to-Speak Box** ([`src/components/ui/VoicePracticeBox.tsx`](src/components/ui/VoicePracticeBox.tsx)):
  - Dedicated speaking practice card below flashcards with live speech preview, instant pronunciation grading, and clear browser/microphone diagnostics.
  - *Best experienced in **Microsoft Edge** or **Google Chrome** (Brave blocks browser SpeechRecognition by design).*

### 4. N5–N4 Internship Interview Mode (`#/interview`)
- Added a brand-new **Interview Practice** feature ([`src/pages/InterviewPage.tsx`](src/pages/InterviewPage.tsx), [`src/features/interview/InterviewView.tsx`](src/features/interview/InterviewView.tsx), [`src/features/interview/interviewData.ts`](src/features/interview/interviewData.ts)) with two modes:
  - **Mock Interview (`#/interview?set=mock`):** Randomizes 14 curated N5–N4 developer/intern questions across 4 categories (*Self-Intro & Study*, *Role & Experience*, *Strengths & Goals*, *Survival Phrases & Etiquette*) with spoken interviewer prompts, voice practice, and coaching tips.
  - **Q&A Study Guide (`#/interview?set=guide`):** Browsable reference of all questions, suggested polite answers, and audio playback.
  - **Local Profile Customization:** Optional browser-only (`localStorage`) form to personalize scripts with your own romaji name, major, role, skills, and hobbies without hardcoding personal data.

---

## Pages & Routes

| Page | Route | Description |
|---|---|---|
| **คำศัพท์ (Vocabulary)** | `#/` (`?set=1-2`, `3-4`, `5-6`) | Course vocabulary & reading tables generated from `content/vocab/*.md` |
| **แนวสอบ (Exam Guide)** | `#/exam` (`?set=1-2`, `3-4`, `5-6`, `1-6`) | Oral exam structure, question patterns, and worked examples from `content/exam/*.md` |
| **แบบทดสอบ (Flash-Card Quiz)** | `#/quiz` (`?set=1-2`, `3-4`, `5-6`, `1-6`) | Flash-card quiz with dynamic number/time/price/date generators + **voice practice & answer TTS** |
| **สัมภาษณ์งาน (Interview Prep)** | `#/interview` (`?set=mock`, `guide`) | N5–N4 internship mock interview simulator + Q&A study guide with **voice practice & TTS** |

---

## Key New & Updated Files

```text
src/
├─ lib/
│  ├─ japaneseSpeech.ts          # Romaji <-> Kana conversion, Kanji/number expansion, phonetic scorer
│  └─ japaneseSpeech.test.ts     # Unit tests for speech conversion & pronunciation grading
├─ hooks/
│  └─ useJapaneseSpeech.ts       # Web Speech API hooks (useJapaneseTTS & useJapaneseSTT)
├─ components/
│  ├─ ui/VoicePracticeBox.tsx    # Reusable Tap/Hold-to-Speak pronunciation card
│  ├─ ui/SetSwitch.tsx           # Single-active-chip set switcher
│  └─ layout/Navbar.tsx          # Collapsible Left Sidebar drawer with nested dropdown sub-items
├─ features/
│  └─ interview/
│     ├─ interviewData.ts        # 14 N5-N4 internship interview templates + local profile storage
│     └─ InterviewView.tsx       # Mock Interview flashcards + Q&A Study Guide UI
├─ pages/
│  ├─ InterviewPage.tsx          # Lazy-loaded /interview route
│  └─ InterviewPage.test.tsx     # Page tests for mock, guide, and local profile
└─ styles/
   ├─ index.css                  # Matcha & Washi @theme tokens + tactile 3D utility classes
   └─ fonts.css                  # Self-hosted Space Grotesk, Inter, and IBM Plex Sans Thai (400/500/600)
```

---

## Core Architecture & Commands

The original static content pipeline is preserved:
`content/**/*.md` → `scripts/build-content` → typed JSON chunks → React renders offline-ready PWA (`vite-plugin-pwa`).

```bash
npm ci                 # install dependencies from lockfile
npm run dev            # build content + start Vite dev server (http://localhost:5173/)
npm run content        # compile & validate Markdown -> JSON
npm run lint           # ESLint (including architecture import boundaries)
npm run typecheck      # TypeScript strict check
npm run test           # Vitest suite (228 tests, including accessibility checks)
npm run build          # content + typecheck + production bundle (dist/)
npm run preview        # preview production build locally
```

### Deployment (GitHub Pages)
Configured via `.github/workflows/deploy.yml`. Update `REPO_NAME` in [`src/config/site.ts`](src/config/site.ts) to match your repository name, enable **Settings → Pages → Source: GitHub Actions**, and push to `main`.

---

## Future Roadmap
- Add everyday workplace & daily-life N5–N4 situational dialogues.
- Add Hiragana, Katakana, and basic N5 Kanji reading trainer with script toggles (`Romaji → Kana → Kanji`).
- Experiment with AI/NLP speech backends (Whisper / Wav2Vec2 + F1-score pronunciation evaluation) for syllable-level feedback.
