import type { Contrast } from "./types";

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
