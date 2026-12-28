# Maathadu (ಮಾತಾಡು, "speak")

A calm, no-account pronunciation coach for **heritage Kannada learners, ages 8 to 16**: children who understand Kannada at home but freeze when they have to *speak* it to a grandparent. Teachers at Saturday community Kannada schools are a second audience.

Live: https://maathadu.xyz · Entry: Cosmo Hacks 2026, high school division · Theme: *Tech for Student or Community Life*

## AI use and what has not been checked (please read)
- **This project was built with AI assistance** (Claude, via Claude Code): code, design, tests, and the first draft of all Kannada content.
- **Call Ajji can use an AI model at run time** (Anthropic Claude or Google Gemini, chosen by server settings, through a server route; with no key set it uses fixed lines). Ajji's lines are generated from words the learner already knows and are validated by the app, but they are **not reviewed by a fluent speaker**.
- **All Kannada content is an AI draft.** Every phrase in `content/*.json` is marked `"verified": false`. A family member who speaks Kannada read the review list and said it looked right, but that is not a teacher's review, and **nothing is marked verified**. See `content/REVIEW_LIST.md` for every phrase, tongue cue and sketch that still needs a fluent speaker.
- The tongue sketches are simplified drawings, not anatomy.

## The problem
Heritage learners can follow Kannada but do not practice *speaking* it, because nobody is there to listen and correct them kindly. Most apps teach reading, need accounts, or mark children wrong with a red X.

## What it does
- **Today**: one phrase to hear and say, plus a spaced-review queue (back after 1, 3, 7 and 14 days).
- **Practice**: hear the phrase (device Kannada voice), say it, get plain-language feedback per sound. Never a number or a red X.
- **Listen and compare**: for similar sounds the microphone cannot judge (ತ/ಟ, ದ/ಡ, ನ/ಣ, ಲ/ಳ), the learner hears both sounds with a tongue sketch and cue, says the word, and picks which one theirs sounded like.
- **Sounds**: all nine contrasts with sample words.
- **Call Ajji**: a five-turn practice conversation with an AI grandmother who only uses words from the chosen unit.
- **Fridge sheet**: a one-page printout for the family.
- **Share with my teacher / For teachers**: a class summary with no server (see below).
- 8 units, 60 phrases. Dark, warm "printed primer" design, AA contrast, keyboard and screen-reader friendly, respects reduced motion.

## Privacy (the part we cared about most)
- **No accounts, emails or names.** Progress lives in the browser (`localStorage`).
- **Audio is never recorded or stored by Maathadu.** If the learner presses *Speak*, **the browser sends the voice to its own speech service** (in Chrome, that is Google) and gives us back text. We say this on the first screen and next to the button. Typing is always available and then no sound is used.
- **Call Ajji** sends the learner's *typed or spoken-to-text Kannada line* (max 80 characters, Kannada script only, no name or account attached) to the AI service to get a reply. We do not store it. **If the service is Google's free Gemini tier, Google's terms allow it to use that content to improve its products**, which is why a paid or no-training service is better for real use with children.
- **Teacher view has no database.** A learner makes a short text code (nickname, class name, counts, up to three tricky-sound ids). The teacher pastes the codes into a page that adds them up in the browser. Nothing is uploaded.
- Because the target users are children, a parent or teacher should know about the browser speech service before a child uses *Speak*.

## How it works
- Next.js (App Router) · TypeScript · Tailwind v4 · Vitest · zod. Deployed on Vercel.
- **Scoring** (`src/lib/scoring`, deterministic, 60 tests): Unicode NFC normalisation, akshara splitting, phoneme-level alignment (Levenshtein), a map of learner-typical sound contrasts, a recognizer-noise filter, and a "2 of the last 3 attempts" pattern rule so one slip never labels a child.
- **Speech**: Web Speech API (`kn-IN`) asks for 5 alternatives. If any alternative matches the target it counts (`pickBest`), because the recognizer often snaps to a real word. Confidence values are not used (they were constant in testing).
- **Call Ajji safety** (`src/lib/ajji.ts`, `src/app/api/ajji/route.ts`): the learner's line must be short Kannada script, and is passed to the model fenced as data. The persona is fixed. Every Kannada word in the reply must exist in the allowed vocabulary (the unit plus phrases the learner has said); otherwise one retry, then a fixed line from the unit, and the screen says so. Five turns, then a summary. Per-IP rate limit. Key and model name are environment variables, server only.
- **Share by code** (`src/lib/share.ts`): strict zod parsing, nicknames reduced to letters and digits, no HTML ever rendered from a code.

## What we measured, honestly
Feasibility spike (`docs/feasibility.md`, `/spike/index.html`), one speaker, Chrome 159 on a Mac, 8 test words, 3 tries each (24 attempts):
- **20 of 24 recognized exactly**, ~2 s each. Misses were all retroflex/dental words (ಟಾಟಾ heard as ತಟ twice, ಹೊಳೆ as ಹೋಳಿ once).
- Saying ನ for ಣ (and ಲ for ಳ) **was not detected**: the recognizer picks the likeliest real word. That is why those pairs use *Listen and compare* instead of claiming the microphone can judge them.
- **iPhone Safari**: the API exists but returned nothing for Kannada, so the app falls back to typing after 15 seconds.
- An ordered clip-based evaluation (`scripts/eval.ts`, `eval/clips/`) exists but **has not been run**: no clips of children were recorded.

## Limitations
- Speaking works in desktop Chrome (tested) and probably Android Chrome (untested). iPhone: typing only.
- Only one speaker was tested; children's voices were not.
- Content is an unreviewed draft; the sketches are simplified.
- Typed answers require Kannada letters, which is hard for complete beginners; tapping a phrase works in Call Ajji, and the roman line is always shown.
- Class codes are copied by hand, so the teacher view is not live.

## Run it
```bash
npm install
npm test            # 114 tests
npm run dev         # http://localhost:3000
```
Optional, for Call Ajji with a real model: copy `.env.example` to `.env.local` and set either `ANTHROPIC_API_KEY` + `ANTHROPIC_MODEL`, or `GEMINI_API_KEY` + `GEMINI_MODEL`. Without them Call Ajji uses fixed lines.

## Timeline
Dec 2026: feasibility spike, design system, scaffold, content, practice loop, scoring and tests. Dec 27: Web Speech with alternatives, Listen and compare after hand-testing showed the recognizer cannot hear the sound pairs. Dec 27: units 3 to 8, Call Ajji, share-by-code teacher view, README and demo video. Reviewed by one family member for the Kannada; not by a teacher.
