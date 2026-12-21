# Maathadu design system

Concept: a well-made printed primer, like a workbook from a community Kannada school. Warm paper, ink, ruled lines, margin notes. Not a SaaS app, not a game.

## Summary (10 lines)
1. Light theme first. Paper `#F4F3EF`, ink `#18181B`, 1px rules `#E4E2DC`. No pure black, no gradients, no blur, no shadows.
2. Kumkum accent `#FF4F1A` appears only on things you can click or press. Flat fill, ink text on it, never white.
3. Primary action: accent fill, ink text, 1px ink border, 4px radius. Links: ink text, 2px accent underline, 3px on hover.
4. Selected state: 3px accent bar on the leading edge plus heavier weight.
5. Focus: 2px ink outline plus 2px accent outer ring, offset 2px, on every interactive element.
6. Type: Newsreader headings (-0.02em, 1.05), Noto Serif/Sans Kannada (line-height 1.7+, never tight tracking), IBM Plex Sans UI, IBM Plex Mono for roman, units, timings.
7. Scale 12/14/16/20/28/44/72. The phrase being practiced is 72px Kannada, the largest thing on screen.
8. Layout: 180px margin column (mono metadata, vertical progress rule) plus a wide main column. Mobile collapses the margin to one mono line.
9. Structure is 1px rules and whitespace, not cards. At most one raised surface (`--surface`) per screen.
10. Feedback uses `--ok` and `--off` only for underlines and small labels, never buttons. Kids see "got it" / "again", never a score.

## Tokens

```css
:root {
  --paper: #F4F3EF;   --surface: #FAF9F6;
  --ink: #18181B;     --ink-muted: #5B5B63;   --rule: #E4E2DC;
  --accent: #FF4F1A;        /* fills of clickable things */
  --accent-line: #F04A15;   /* underlines and bars on paper (3:1 safe) */
  --accent-pressed: #E64311;
  --ok: #1F6B4A;  --off: #A15C00;             /* feedback marks only */
}
```

Optional dark theme (stretch, skip if short on time): page `#141413`, text `#F1EFE8`, same accent.

Motion: 150-200ms ease-out, opacity and transform only. No springs, no hover scaling. `prefers-reduced-motion` removes all of it.

## Contrast table (computed with the WCAG 2.x formula)

| Foreground | Background | Ratio | Use | Result |
|---|---|---|---|---|
| ink #18181B | paper #F4F3EF | 15.96 | body text | AA, AAA |
| ink | surface #FAF9F6 | 16.83 | text on raised area | AA, AAA |
| ink-muted #5B5B63 | paper | 6.06 | metadata | AA |
| ink-muted | surface | 6.39 | metadata | AA |
| ok #1F6B4A | paper | 5.80 | feedback label | AA |
| ok | surface | 6.12 | feedback label | AA |
| off #A15C00 | paper | 4.67 | feedback label | AA |
| off | surface | 4.93 | feedback label | AA |
| ink | accent #FF4F1A | 5.39 | button label | AA |
| ink | accent-pressed #E64311 | **4.37** | pressed button label | **Fails 4.5 for normal text** (see deviation 1) |
| ink-muted | rule #E4E2DC | 5.19 | disabled text on disabled fill | AA |
| accent #FF4F1A | paper | **2.96** | underline / bar | **Fails 3:1** (see deviation 2) |
| accent-line #F04A15 | paper | 3.32 | underline / bar | passes 3:1 |
| accent-line | surface | 3.46 | underline / bar | passes 3:1 |
| ink | accent-line | 4.80 | label on a bar fill | AA |
| rule #E4E2DC | paper | 1.17 | decorative hairlines only | not used to convey information |
| #F1EFE8 | #141413 (dark) | 16.02 | dark body text | AA, AAA |
| accent | #141413 (dark) | 5.61 | dark accent | AA |

### Deviations from the brief (for your decision)
1. **Pressed color `#E64311`** gives ink text 4.37:1, short of 4.5. Mitigation: all primary button labels are 20px at weight 600 (counts as large text, which needs 3:1), and the pressed state is transient. Alternative: lighten the pressed color to `#F05A2A` (5.23:1), which breaks the "darker when pressed" convention.
2. **`#FF4F1A` as a 2px line on paper** is 2.96:1, a hair under the 3:1 needed for non-text indicators. I added `--accent-line: #F04A15` (3.32:1) for underlines and leading bars. It looks the same to the eye. Accent *fills* keep `#FF4F1A`.

## Typography

| Role | Font | Notes |
|---|---|---|
| Latin headings | Newsreader (variable) | large, letter-spacing -0.02em, line-height 1.05 |
| Kannada display | Noto Serif Kannada | 72px for the phrase in practice; line-height 1.7+; no tracking |
| Kannada UI text | Noto Sans Kannada | sized about 1.15x the Latin text beside it, line-height 1.7+ |
| UI controls, metadata | IBM Plex Sans | |
| Roman, units, timings, scores | IBM Plex Mono | labels uppercase, 0.06em tracking |

Scale: 12 / 14 / 16 / 20 / 28 / 44 / 72 px. Body line-height 1.6.

## Layout
- Desktop: two columns. Margin column about 180px holds mono metadata (`UNIT 2`, `PHRASE 04`, last practiced) and a vertical 1px progress rule. Main column is wide, left-aligned, ragged right. Padding 48px or more.
- Mobile (390px): margin collapses into one mono line above the phrase.
- Home is not a hero. It opens on today's phrase and one primary action. One plain sentence about the app and where audio goes sits in the margin.
- No box around every element. Separate with rules and space.

## Components and states

States covered for each: default, hover, focus, active, disabled, loading, error, empty.

**Primary button** (Hold to speak, Next phrase, Check answer): accent fill, ink 20px/600 label, 1px ink border, 4px radius. Hover: no color change, underline on label. Active: `--accent-pressed`. Disabled: `--rule` fill, `--ink-muted` text, no accent. Loading: label replaced with "Listening..." text; no spinner.

**Hold-to-speak bar**: full-width rectangle, accent fill. While recording, a 1px ink waveform is drawn on canvas across the bar. Releases on pointer up or Space key. Error: plain sentence under the bar ("The microphone is blocked. Allow it in the browser settings.") plus one retry link.

**Text link / secondary action**: ink text, 2px `--accent-line` underline, offset 3px. Hover: 3px, no color change.

**Selected tab or choice**: 3px `--accent-line` bar on the leading edge, weight 600.

**Phrase display**: Kannada 72px, roman in mono 20px, English in Plex Sans 16px, stacked with a clear scale step. Tapping the Kannada plays it (accent underline marks it as clickable). Not clickable text carries no accent.

**Feedback strip**: phrase split into aksharas. Each gets a 2px solid `--ok` or `--off` underline and a mono 12px label naming the contrast missed, written plainly (content is flagged unverified until your teacher checks it). Words shown to the learner: "got it" / "again". No numbers.

**Unit list**: plain ruled table: number (mono), title in Kannada and English, "phrases learned / total" in mono. Rows are links only where clickable; the selected row gets the leading bar.

**Loading**: skeleton lines shaped like a phrase (one tall bar for the Kannada, two short bars). Flat `--rule` color, no shimmer. **Error**: one sentence plus one retry link. **Empty**: real copy, for example "Nothing practiced yet. Start with how to greet your ajji."

**Focus ring** (every interactive element): `outline: 2px solid var(--ink); outline-offset: 2px; box-shadow: 0 0 0 4px var(--accent-line);`. Visible on paper and on accent fills. This is the one place a box-shadow is allowed, because it is a ring, not a drop shadow.

**Icons**: lucide-react at 1.5px stroke, used sparingly (mic, play, printer, chevron). Never emoji.

## Changes after the first visual review (Dec 21)
Informed by the saved design-tip screenshots (left-align, one icon set, no gradients, one card style, human dates, pressed states, 44px targets, skeletons, short labels, real app icon) and by screenshots of the live site.
- **Nav is a tab row.** The current tab has the 3px accent bar and heavier weight; others show a 2px accent underline only on hover. Three permanent underlines looked like noise.
- **Marks live on the 72px phrase,** not on a second copy. At display size the underline is 3px (not 2px) with a 10px offset so it reads. Small labels keep 2px.
- **Margin on mobile is one mono line.** The longer note moves under the main column.
- **Standalone links and buttons are 44px tall** (`.tap`, `.tab`, `.row-link`).
- **Dates are human** ("today", "yesterday", "4 days ago").
- **App icon:** flat ink square with three ruled lines and a cursor block. No gradient.

## Banned list (audit checklist for Step 9)
Gradients, `backdrop-filter`, glow or drop shadows, pure `#000`, default Tailwind indigo/violet, gradient text, emoji icons, confetti, mascot, equal rounded-xl card grids, 3-column bento, bouncy animation, hover scaling, white text on accent, accent on anything not clickable, lorem ipsum, "John Doe", marketing slogans.

## Demo data (all fictional)
Learner Anvi, 10. Class "Saturday Kannada School, Level 2". Teacher Smt. Padma Rao.
