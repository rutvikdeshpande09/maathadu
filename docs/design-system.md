# Maathadu design system: "Printed Primer, after dark"

A well-made community-school primer read by lamplight: warm near-black paper, cream ink, hairline rules, a teacher's sand-coloured annotation. Quiet and tactile, for a nervous learner. No confetti, streaks, mascots, scores, grades, neon, glow or gradients.

History: kumkum-orange light theme (Dec 21), then light paper-and-ink with terracotta (Dec 26, commit `500b205`), then this dark scheme (separate commit). The light palette can be restored from git.

## Colour rule
**Orange (`--accent`) appears only on things you can press**: primary button fill, link underlines, hover underline on tabs. It is never used for a mark, label or decoration. Teacher's annotations use sand (`--mark`). The current tab uses a cream underline.

## Tokens (`src/app/globals.css`)

| Token | Value | Use |
|---|---|---|
| `--paper` | `#1A1714` | page, with a faint fixed cream grain (3.5% alpha) |
| `--paper-2` | `#211D19` | quiet panels (privacy note) |
| `--page` | `#262119` | the lifted card |
| `--rule` | `#3A332C` | hairlines (decorative only) |
| `--edge` | `#8C8275` | borders that must be seen |
| `--ink` / `--ink-muted` | `#F2EADB` / `#B8AE9E` | text (cream) |
| `--accent` / `--accent-press` | `#F0763F` / `#D4602F` | clickable things only |
| `--mark` | `#D9B77E` | "try again" mark, "Try this." label, practice-sound underline, tongue sketch |
| `--indigo` | `#9DB5CC` | calm information (privacy note rule, listening ring) |
| `--sage` | `#9CBBA4` | "sounds clear" |

## Contrast (WCAG 2.x, computed)
Text on the page background `#1A1714` / card `#262119`:
- ink 14.93 / 13.37; muted 8.15 / 7.30 (muted on paper-2: 7.64)
- sand `--mark` 9.37 / 8.39; sage 7.65 on card; indigo 7.90 on paper-2
- button label (paper colour) on accent 6.26, on pressed accent 4.69
- accent on page, for link underlines (needs 3:1): 6.26 / 5.61
- `--edge` borders on page: 4.24 (needs 3:1); `--rule` 1.44 is decorative only, never the sole carrier of meaning

All text pairs pass AA, including Kannada script, which uses `--ink` and `--ink-muted` at 22px or larger (also passes AAA for large text). The `fixed grain` is too faint to affect these ratios.

## Type
- Kannada: Noto Serif Kannada for primer words and headings, Noto Sans Kannada for UI. Line-height 1.3 to 1.9 depending on size (`KannadaPhrase`), `padding-block` so conjuncts and vowel signs never clip. No tracking, ever.
- English: Newsreader (headings, italic for roman transliteration), Inter (UI and body).
- Kannada is also in the body font stack, so Kannada inside an English sentence uses Noto, not a tiny system fallback.
- Light text on dark looks heavier, so body weight stays 400 and muted text stays above 7:1.

## Primitives (`src/components/ui/`)
`PaperCard`, `InkButton` (primary: dark label on orange; quiet; text), `SoundChip` (clear = sage underline, try again = dashed sand underline + tint, with screen-reader text), `KannadaPhrase`, `ListenRing`, `TongueDiagram`, `Eyebrow`.

## Motion
Page settle (260ms fade + 6px rise), 150ms press, a 3.2s breathing ring. All animation and transitions are disabled under `prefers-reduced-motion`.

## Print
`/print` stays white and ink-only: the print stylesheet re-maps every token to black on white, hides the site header and footer, and fits one A4 page.

## Content flags
Tongue-placement cues and the diagram live in `content/contrasts.json` (`cue`) under the contrast's `verified: false` and are listed in `content/REVIEW_LIST.md`. The diagram is a simplified sketch, not anatomy.
