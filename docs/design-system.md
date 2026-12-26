# Maathadu design system: "Modern Printed Primer"

A well-made community-school primer (ಬಾಲಪಾಠ): cotton paper, soot ink, hairline rules, a teacher's gentle terracotta annotation. Quiet and tactile, for a nervous learner. No confetti, streaks, mascots, scores, grades or neon.

This replaces the earlier "kumkum orange" system (Dec 21). The user asked for the warmer paper-and-ink direction on Dec 26.

## Tokens (`src/app/globals.css`)

| Token | Value | Use |
|---|---|---|
| `--paper` | `#FBF8F3` | page, with a fixed low-contrast grain |
| `--paper-2` | `#F6F1E7` | quiet panels (privacy note), pressed toggles |
| `--page` | `#FFFDF9` | the lifted card |
| `--rule` | `#E4DDD0` | hairlines (decorative only) |
| `--edge` | `#857C6F` | borders that must be seen |
| `--ink` / `--ink-muted` | `#23201D` / `#5E574E` | text |
| `--terra` / `--terra-press` | `#A64430` / `#8F3826` | press, links, teacher's "try again" mark |
| `--indigo` | `#3A5268` | calm information (privacy note, listening ring) |
| `--sage` | `#4D6B5A` | "sounds clear" |

Contrast (WCAG 2.x, computed): ink on paper 15.3, muted on paper 6.72, muted on paper-2 6.33, terra on paper 5.68, paper text on terra button 5.68, on pressed 7.18, sage on paper 5.56, indigo on paper 7.66. All text pairs are AA or better. `--rule` (1.27) is never the only carrier of meaning. `--edge` is used for input and button borders.

## Type
- Kannada: Noto Serif Kannada for primer words and headings, Noto Sans Kannada for UI. Line-height 1.45 to 1.9 depending on size (`KannadaPhrase`), with `padding-block` so conjuncts and vowel signs never clip. No tracking, ever.
- English: Newsreader (headings, italic for roman transliteration), Inter (UI and body).
- Kannada is also in the body font stack, so any Kannada inside an English sentence uses Noto, not a tiny system fallback.
- Sizes: hero up to 128px, phrase up to 76px, drill words 28px, body 17px.

## Primitives (`src/components/ui/`)
`PaperCard` (lifted page, stacked-sheet edge), `InkButton` (primary / quiet / text; letterpress edge, 1px press), `SoundChip` (clear = sage underline, try again = dashed terracotta underline plus tint, with screen-reader text), `KannadaPhrase`, `ListenRing` (breathing ring), `TongueDiagram`, `Eyebrow`.

## Motion
Page settle (260ms fade + 6px rise), 150ms press, a 3.2s breathing ring. All animation and transitions are disabled under `prefers-reduced-motion`.

## Rules
- Feedback is words and underlines, never a number, grade, percentage or red X.
- Terracotta means "you can press this" or "a teacher's mark". It is not decoration.
- Focus: 2px ink outline, 3px offset, on every interactive element.
- Print (`/print`): white, ink only, no grain, site header and footer hidden, one A4 page.

## Content flags
Tongue-placement cues and the diagram live in `content/contrasts.json` (`cue`) under the contrast's `verified: false`. They paraphrase the existing descriptions and are listed in `content/REVIEW_LIST.md`. The diagram is a simplified sketch, not anatomy.
