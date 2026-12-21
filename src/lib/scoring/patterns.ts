import type { Mismatch } from "./types";

/**
 * A contrast counts as a learner pattern only when the same contrast is flagged
 * in at least `min` of the last `window` attempts. One-off mismatches are ignored,
 * which guards against recognizer noise.
 */
export function detectPatterns(attempts: Mismatch[][], window = 3, min = 2): string[] {
  const recent = attempts.slice(-window);
  const counts = new Map<string, number>();
  for (const att of recent) {
    const seen = new Set(att.map((m) => m.contrastId).filter((x): x is string => !!x));
    for (const id of seen) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, n]) => n >= min).map(([id]) => id).sort();
}

/** Same rule, for stored contrast-id lists (one list per attempt). */
export function detectPatternsFromIds(attempts: string[][], window = 3, min = 2): string[] {
  const counts = new Map<string, number>();
  for (const att of attempts.slice(-window)) for (const id of new Set(att)) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts.entries()].filter(([, n]) => n >= min).map(([id]) => id).sort();
}
