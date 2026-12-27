import type { Contrast } from "./types";
import { normalize } from "./normalize";
import { splitAksharas, phonemes } from "./akshara";

export type DrillItem = Contrast["drills"][number];

/** Targeted drill: alternate words from both sides of the contrast, starting with the side the learner missed. */
export function buildDrill(contrast: Contrast, missedSide: "a" | "b", count = 4): DrillItem[] {
  const first = contrast.drills.filter((d) => d.side === missedSide);
  const second = contrast.drills.filter((d) => d.side !== missedSide);
  const out: DrillItem[] = [];
  for (let i = 0; out.length < count && (i < first.length || i < second.length); i++) {
    if (first[i]) out.push(first[i]);
    if (out.length < count && second[i]) out.push(second[i]);
  }
  return out;
}

/** Which side (a or b) of the contrast the target phoneme belongs to. */
export function sideOf(contrast: Contrast, targetPhoneme: string): "a" | "b" {
  return contrast.pair[0] === targetPhoneme ? "a" : "b";
}

export type PhraseSound = {
  contrast: Contrast;
  /** words of the phrase that carry each side of the pair (empty array if that side is absent) */
  words: { a: string[]; b: string[] };
  /** the side to practise: "b" (the retroflex one) if the phrase has it, otherwise "a" */
  focus: "a" | "b";
};

/**
 * Which "similar sound" pairs does this phrase contain? Only contrasts with a tongue cue count: those are the pairs a
 * speech recognizer cannot reliably hear, so the learner compares by ear instead (see ListenCompare).
 * A pair is offered only when the phrase has the retroflex (second) sound, so ordinary dental sounds in a phrase
 * do not trigger a card on every screen.
 */
export function soundsInPhrase(target: string, contrasts: Contrast[]): PhraseSound[] {
  const words = normalize(target).split(" ").filter(Boolean);
  const out: PhraseSound[] = [];
  for (const c of contrasts) {
    if (!c.cue) continue;
    const has = (w: string, ph: string) => splitAksharas(w).some((u) => phonemes(u).includes(ph));
    const a = words.filter((w) => has(w, c.pair[0]));
    const b = words.filter((w) => has(w, c.pair[1]));
    if (b.length) out.push({ contrast: c, words: { a, b }, focus: b.length ? "b" : "a" });
  }
  return out;
}

/** Recognizer "noise" for those same pairs, in both directions: a substitution inside such a pair is never flagged from speech. */
export function cuedNoise(contrasts: Contrast[]): { target: string; heard: string }[] {
  return contrasts.filter((c) => c.cue).flatMap((c) => [
    { target: c.pair[0], heard: c.pair[1] },
    { target: c.pair[1], heard: c.pair[0] },
  ]);
}
