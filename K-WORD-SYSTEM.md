# K-Word — Korean Typing Flashcard Game

> Duolingo-inspired **typing-only** Korean vocabulary practice.  
> Users practice by typing Hangul answers from English + Myanmar prompts.

---

## 1. Product Overview

**K-Word** is a React + TypeScript web app for Korean vocabulary typing practice.

### What it is

- User-managed vocabulary flashcards
- Auto-generated typing questions
- Lesson-style full-screen practice UI
- XP, progress, and completion celebration

### What it is not

| Excluded | Reason |
|----------|--------|
| Multiple-choice | Typing is the only interaction |
| Matching games | Out of scope |
| Listening / voice input | Mic replaced by Hangul text input |
| Traditional flip cards | Prompt → type → check only |

### Core loop

```
Add word → Auto-translate (KO / EN / MY / Romanization)
    → Save vocabulary
    → Start lesson (5 / 10 / 20 questions)
    → See English + Myanmar
    → Type Korean (Hangul)
    → Check answer
    → Feedback → Continue
    → Lesson complete (XP, score, accuracy)
```

---

## 2. Tech Stack

| Layer | Choice |
|-------|--------|
| UI framework | React 18+ |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Icons | Lucide React |
| State | React state / context (extendable to Zustand later) |
| Persistence | Local storage first (API-ready models) |

### Suggested project structure

```
src/
├── components/
│   ├── lesson/
│   │   ├── LessonHeader.tsx
│   │   ├── LessonProgress.tsx
│   │   ├── VocabularyPrompt.tsx
│   │   ├── KoreanAnswerInput.tsx
│   │   ├── AnswerFeedback.tsx
│   │   └── LessonComplete.tsx
│   └── vocab/
│       ├── VocabForm.tsx
│       └── VocabList.tsx
├── hooks/
│   ├── useLesson.ts
│   ├── useAnswerValidation.ts
│   └── useVocab.ts
├── lib/
│   ├── validateAnswer.ts
│   ├── generateQuestions.ts
│   └── xp.ts
├── types/
│   └── index.ts
├── styles/
│   └── theme.css
└── App.tsx
```

---

## 3. Data Model

### VocabularyItem

```ts
interface VocabularyItem {
  id: string;
  userId: string;
  english: string;
  myanmar: string;
  korean: string;
  romanization: string;
  /** Optional alternate Hangul answers accepted as correct */
  acceptedAnswers?: string[];
  createdAt: string;
  updatedAt: string;
}
```

### LessonSession

```ts
type SessionSize = 5 | 10 | 20;

interface LessonSession {
  id: string;
  userId: string;
  size: SessionSize;
  questionIds: string[];      // shuffled VocabularyItem ids, unique in session
  currentIndex: number;
  answers: LessonAnswer[];
  xpEarned: number;
  startedAt: string;
  completedAt?: string;
}
```

### LessonAnswer

```ts
interface LessonAnswer {
  vocabId: string;
  userInput: string;
  isCorrect: boolean;
  attempts: number;
  xpAwarded: number;
}
```

### Question (runtime)

```ts
interface TypingQuestion {
  vocabId: string;
  promptEnglish: string;
  promptMyanmar: string;
  expectedKorean: string;
  acceptedAnswers: string[];  // includes primary korean + aliases
}
```

---

## 4. Translation & Vocabulary Intake

When a user adds a word (any of EN / MY / KO as source input):

1. Normalize and store the entry.
2. Produce translations for:
   - Korean (Hangul)
   - English
   - Myanmar
   - Korean romanization
3. Persist under the **current user only**.
4. Mark the item available for question generation.

> Translation may be manual entry, API-assisted, or hybrid.  
> The lesson engine only requires the four fields above to be present and valid.

---

## 5. Question Generation

### Direction (fixed)

**English + Myanmar → Korean (typed Hangul)**

### Rules

| Rule | Behavior |
|------|----------|
| Source pool | Vocabulary belonging to the current user only |
| Session sizes | `5`, `10`, or `20` questions |
| Order | Randomized per session |
| Uniqueness | No word repeats within the same lesson |
| Undersized pool | Cap session size at available unique items; warn user |
| Completion | Show `LessonComplete` after the last answered question |

### Algorithm (high level)

```ts
function generateQuestions(
  vocab: VocabularyItem[],
  size: SessionSize,
  userId: string
): TypingQuestion[] {
  const pool = vocab.filter((v) => v.userId === userId);
  const count = Math.min(size, pool.length);
  const shuffled = shuffle(pool).slice(0, count);

  return shuffled.map((v) => ({
    vocabId: v.id,
    promptEnglish: v.english,
    promptMyanmar: v.myanmar,
    expectedKorean: v.korean,
    acceptedAnswers: unique([
      v.korean,
      ...(v.acceptedAnswers ?? []),
    ]),
  }));
}
```

---

## 6. Answer Validation

### Normalization

Before compare:

1. Trim leading / trailing whitespace.
2. Do **not** treat substring containment as a match.
3. Compare full normalized strings.
4. Support Unicode Hangul correctly (NFC recommended).

### Matching rules

```ts
function isAnswerCorrect(
  input: string,
  acceptedAnswers: string[]
): boolean {
  const normalized = normalizeHangul(input.trim());
  if (!normalized) return false;

  return acceptedAnswers.some(
    (answer) => normalizeHangul(answer.trim()) === normalized
  );
}
```

### Correct outcome

- Green success feedback
- Message: **"Excellent!"**
- Award **+10 XP**
- Animate feedback (Framer Motion)
- Show **Continue** button
- Advance progress on Continue

### Incorrect outcome

- Friendly incorrect feedback
- Reveal the correct Korean answer
- Keep the same question active
- Offer **Retry** (clear input) / allow re-submit
- Do **not** auto-skip the question

### Multiple accepted answers

If `acceptedAnswers` is configured (e.g. `아름다운`, `예쁘다` as aliases for a concept), any exact normalized match among them counts as correct.

---

## 7. Game Interface

Full-screen lesson layout inspired by Duolingo’s “Translate the words” exercise.  
**Replace the microphone with a Hangul typing field.**

### 7.1 Header — `LessonHeader` + `LessonProgress`

| Element | Behavior |
|---------|----------|
| Close | Exit lesson (confirm if in progress) |
| Settings | Lesson preferences (optional: ignore case for romanization tools, sound, etc.) |
| Progress bar | Horizontal, bright green fill |
| Question counter | e.g. `3 / 10` |

### 7.2 Main area — `VocabularyPrompt`

| Element | Design |
|---------|--------|
| Heading | “Translate the words” |
| Card | Large, centered, rounded, simple |
| Primary text | English meaning (prominent) |
| Secondary text | Myanmar meaning below English |

### 7.3 Answer area — `KoreanAnswerInput`

| Element | Spec |
|---------|------|
| Input | Large Hangul text field |
| Placeholder | `Type your answer in Korean...` |
| Primary action | **Check Answer** (blue) |
| Secondary action | **Retry** — clears input |
| Voice / mic | **Not included** |

### 7.4 Feedback — `AnswerFeedback`

- Correct: green panel, “Excellent!”, XP chip, Continue
- Incorrect: soft error panel, show correct Hangul, Retry path

### 7.5 Completion — `LessonComplete`

Show after all questions:

- Celebration animation
- Total XP
- Total score (correct count)
- Accuracy percentage
- Actions: Practice again / Back to vocabulary

---

## 8. Gamification

| Feature | Spec |
|---------|------|
| XP per correct | +10 |
| Progress bar | `currentIndex / totalQuestions` |
| Question counter | Visible in header |
| Correct animations | Scale / fade / color via Framer Motion |
| Lesson celebration | Confetti-style or bounce on `LessonComplete` |
| Total score | Number of correctly answered questions |
| Accuracy | `(correct / total) * 100` rounded |

### Score notes

- XP is awarded once per question on first correct submit (or once when marked correct — document chosen rule in implementation).
- Recommended default: **+10 XP the first time the answer is marked correct** for that question in the session; retries after a wrong answer still award XP when eventually correct, unless product prefers “first try only.”

**Recommended product rule:** Award +10 XP when the user first gets the question correct in the session (including after retries). Incorrect attempts do not subtract XP.

---

## 9. Visual Design System

Original **K-Word** look, Duolingo-lesson inspired.

| Token | Value / direction |
|-------|-------------------|
| Background | Dark navy lesson canvas |
| Typography | White / off-white |
| Progress | Bright green fill |
| Primary buttons | Blue action buttons |
| Cards | White or soft elevated rounded card on navy |
| Motion | Smooth enter/exit transitions |
| Layout | Minimal, centered, full-screen lesson |
| Responsive | Mobile-first; stack prompt → input → actions |

### Tailwind direction (example tokens)

```css
--kw-bg: #0f1729;          /* dark navy */
--kw-text: #ffffff;
--kw-muted: #94a3b8;
--kw-progress: #58cc02;    /* bright green */
--kw-action: #1cb0f6;      /* blue CTA */
--kw-success: #58cc02;
--kw-error: #ff4b4b;
--kw-card: #ffffff;
```

---

## 10. Component Specs

### `LessonHeader`

**Props**

```ts
interface LessonHeaderProps {
  current: number;
  total: number;
  onClose: () => void;
  onOpenSettings: () => void;
}
```

**Responsibilities:** close, settings, embeds `LessonProgress`, question fraction.

---

### `LessonProgress`

**Props**

```ts
interface LessonProgressProps {
  current: number;
  total: number;
}
```

**Responsibilities:** animated green bar width = `(current / total) * 100%`.

---

### `VocabularyPrompt`

**Props**

```ts
interface VocabularyPromptProps {
  english: string;
  myanmar: string;
  heading?: string; // default: "Translate the words"
}
```

**Responsibilities:** centered card with EN + MY meanings only (no Hangul reveal before check).

---

### `KoreanAnswerInput`

**Props**

```ts
interface KoreanAnswerInputProps {
  value: string;
  onChange: (value: string) => void;
  onCheck: () => void;
  onRetry: () => void;
  disabled?: boolean;
  placeholder?: string;
}
```

**Responsibilities:** Hangul input, Check Answer, Retry clear. No microphone.

---

### `AnswerFeedback`

**Props**

```ts
interface AnswerFeedbackProps {
  status: "idle" | "correct" | "incorrect";
  correctAnswer?: string;
  xpAwarded?: number;
  onContinue: () => void;
  onRetry: () => void;
}
```

**Responsibilities:** success / error UI, animations, Continue vs retry path.

---

### `LessonComplete`

**Props**

```ts
interface LessonCompleteProps {
  totalQuestions: number;
  correctCount: number;
  xpEarned: number;
  accuracy: number;
  onPracticeAgain: () => void;
  onExit: () => void;
}
```

**Responsibilities:** celebration, stats, exit / replay CTAs.

---

## 11. Lesson State Machine

```
IDLE
  → SELECT_SIZE (5 | 10 | 20)
  → IN_PROGRESS
        → AWAITING_INPUT
        → CHECKING
        → FEEDBACK_CORRECT → CONTINUE → next | COMPLETE
        → FEEDBACK_INCORRECT → RETRY → AWAITING_INPUT
  → COMPLETE
  → EXIT
```

---

## 12. Screen Flow

1. **Vocabulary Hub** — add / edit / list words  
2. **Start Lesson** — pick 5 / 10 / 20  
3. **Lesson** — prompt → type → check → feedback → continue  
4. **Complete** — XP, score, accuracy  
5. **Return** — hub or replay  

---

## 13. Accessibility & UX Notes

- Input should accept IME Hangul composition without breaking on each keystroke mid-composition where possible.
- Disable Check while input is empty or while composition is unfinished (optional polish).
- Keyboard: Enter submits Check when feedback is idle; Enter/Continue advances on correct.
- Focus remains in the input after Retry.
- Color is not the only success/error signal (icon + text).

---

## 14. Non-Goals (v1)

- Listening / speaking exercises  
- Multiple-choice or tile banks  
- Matching pairs  
- Flip-card memorize mode  
- Social leaderboards (optional later)  
- Offline sync conflicts (local-first is enough for v1)  

---

## 15. Acceptance Criteria

- [ ] Users can add vocabulary with Korean, English, Myanmar, and romanization  
- [ ] Lessons generate only from the current user’s vocabulary  
- [ ] Question direction is always EN + MY → typed Korean  
- [ ] Session sizes 5 / 10 / 20 work; no intra-lesson word repeats  
- [ ] Answer check trims spaces, compares exact Hangul (not substring), supports aliases  
- [ ] Correct → “Excellent!”, +10 XP, Continue  
- [ ] Incorrect → show correct Hangul, allow retry, no auto-skip  
- [ ] Mic / voice is absent; typing input is primary  
- [ ] Progress bar, counter, completion stats (XP, score, accuracy) present  
- [ ] UI matches dark navy lesson aesthetic with green progress and blue CTAs  
- [ ] Components listed in §10 exist and are reusable  
- [ ] Layout works on mobile and desktop  

---

## 16. Example Session

**Vocabulary**

| English | Myanmar | Korean | Romanization |
|---------|---------|--------|--------------|
| Beautiful | လှပသော | 아름다운 | areumdaun |

**Question**

- Heading: Translate the words  
- Card: **Beautiful** / လှပသော  
- User types: `아름다운`  
- Result: Correct → Excellent! → +10 XP → Continue  

**Wrong attempt**

- User types: `예쁘`  
- Result: Incorrect → show `아름다운` → Retry (same question)  

---

*K-Word System Spec — typing-only Korean vocabulary lessons.*
