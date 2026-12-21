/** Leitner-style review. Boxes 1-4 return after 1, 3, 7, 14 days. All state lives in the browser (localStorage). */
export const INTERVALS = [1, 3, 7, 14] as const;

export type PhraseProgress = {
  box: number; // 1..4
  due: string; // YYYY-MM-DD
  last: string; // YYYY-MM-DD of last attempt
  gotIt: number; // times said and marked "got it"
  /** contrast ids flagged in the most recent attempts (max 3), used for the 2-of-3 pattern rule */
  recent: string[][];
};
export type Progress = Record<string, PhraseProgress>;

export const dayKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

export function record(p: Progress, phraseId: string, gotIt: boolean, contrastIds: string[], today = dayKey()): Progress {
  const prev = p[phraseId];
  const box = gotIt ? Math.min((prev?.box ?? 0) + 1, 4) : 1;
  return {
    ...p,
    [phraseId]: {
      box,
      due: addDays(today, INTERVALS[box - 1]),
      last: today,
      gotIt: (prev?.gotIt ?? 0) + (gotIt ? 1 : 0),
      recent: [...(prev?.recent ?? []), contrastIds].slice(-3),
    },
  };
}

export const isDue = (pp: PhraseProgress | undefined, today = dayKey()) => !pp || pp.due <= today;

/** Phrase to show first today: a due review (oldest due first), otherwise the next unseen phrase in order. */
export function pickToday(order: string[], p: Progress, today = dayKey()): string | null {
  const due = order.filter((id) => p[id] && p[id].due <= today).sort((a, b) => p[a].due.localeCompare(p[b].due));
  if (due.length) return due[0];
  return order.find((id) => !p[id]) ?? null;
}

/** Days (of the last 7, including today) with at least one attempt, and phrases said aloud ("got it") in that window. */
export function weekly(p: Progress, today = dayKey()) {
  const window = new Set(Array.from({ length: 7 }, (_, i) => addDays(today, -i)));
  const days = new Set<string>();
  let phrases = 0;
  for (const pp of Object.values(p)) if (window.has(pp.last)) { days.add(pp.last); if (pp.gotIt > 0) phrases++; }
  return { days: days.size, phrases };
}

/** "today", "yesterday", "3 days ago", or a plain date once it is more than two weeks old. */
export function humanDate(day: string, today = dayKey()): string {
  for (let n = 0; n <= 14; n++) if (addDays(day, n) === today) return n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`;
  return day;
}
