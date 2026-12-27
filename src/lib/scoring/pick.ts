import { scorePhrase } from "./align";
import type { NoisePair, ScoreResult } from "./types";

export type Picked = {
  heard: string;
  result: ScoreResult;
  /** true when the recognizer's first guess was wrong but a lower-ranked alternative matched the target */
  usedAlternative: boolean;
};

/**
 * The recognizer returns a ranked list of guesses, and it tends to snap to a real word
 * (e.g. it heard ತಟ when ಟಾಟಾ was said). If any alternative matches the target, accept it.
 * Otherwise score the top guess. Candidate order is the recognizer's order, so this is deterministic.
 */
export function pickBest(
  target: string,
  candidates: string[],
  contrastMap: Map<string, string>,
  noise: NoisePair[] = [],
): Picked | null {
  const list = candidates.filter((c) => c.trim());
  if (list.length === 0) return null;
  const scored = list.map((heard) => ({ heard, result: scorePhrase(target, heard, contrastMap, noise) }));
  const hit = scored.findIndex((s) => s.result.verdict === "got it");
  if (hit >= 0) return { ...scored[hit], usedAlternative: hit > 0 };
  return { ...scored[0], usedAlternative: false };
}
