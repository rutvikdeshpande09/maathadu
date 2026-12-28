import { z } from "zod";
import type { Progress } from "./progress";
import { isDue, dayKey, weekly } from "./progress";

/**
 * Share with a teacher, with no server. The learner makes a short text code (nickname, class name, counts, tricky sound ids).
 * The teacher pastes the class's codes into one page that adds them up in the browser. Nothing is stored or sent anywhere.
 */
const PREFIX = "MT1.";
const clean = (s: string, max: number) => s.normalize("NFC").replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
export const cleanNickname = (s: string) => clean(s, 20);
export const cleanClassName = (s: string) => clean(s, 24);

export const Report = z.object({
  v: z.literal(1),
  n: z.string().max(20),
  c: z.string().max(24),
  said: z.number().int().min(0).max(1000),
  total: z.number().int().min(0).max(1000),
  due: z.number().int().min(0).max(1000),
  days: z.number().int().min(0).max(7),
  tricky: z.array(z.string().regex(/^[a-z0-9-]{1,40}$/)).max(5),
});
export type Report = z.infer<typeof Report>;

export function buildReport(p: Progress, totalPhrases: number, nickname: string, className: string, today = dayKey()): Report {
  const entries = Object.values(p);
  const counts = new Map<string, number>();
  for (const e of entries) for (const attempt of e.recent) for (const id of attempt) counts.set(id, (counts.get(id) ?? 0) + 1);
  const tricky = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([id]) => id);
  return {
    v: 1,
    n: cleanNickname(nickname),
    c: cleanClassName(className),
    said: entries.filter((e) => e.gotIt > 0).length,
    total: totalPhrases,
    due: Object.values(p).filter((e) => isDue(e, today)).length,
    days: weekly(p, today).days,
    tricky,
  };
}

const b64 = (s: string) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));

export const encodeReport = (r: Report) => PREFIX + b64(JSON.stringify(r));

/** Returns null for anything that is not a well-formed report. Never throws. */
export function decodeReport(code: string): Report | null {
  const t = code.trim();
  if (!t.startsWith(PREFIX) || t.length > 600) return null;
  try {
    const r = Report.safeParse(JSON.parse(unb64(t.slice(PREFIX.length))));
    if (!r.success) return null;
    return { ...r.data, n: cleanNickname(r.data.n), c: cleanClassName(r.data.c) };
  } catch { return null; }
}

export function decodeMany(text: string): { reports: Report[]; bad: number } {
  const lines = text.split(/\s*\n\s*/).map((l) => l.trim()).filter(Boolean);
  const reports: Report[] = [];
  let bad = 0;
  for (const l of lines) { const r = decodeReport(l); if (r) reports.push(r); else bad++; }
  return { reports, bad };
}

export type ClassSummary = {
  learners: number;
  practisedThisWeek: number;
  averageSaid: number;
  needReview: number;
  tricky: { id: string; learners: number }[];
};

export function summarize(reports: Report[]): ClassSummary {
  const tr = new Map<string, number>();
  for (const r of reports) for (const id of new Set(r.tricky)) tr.set(id, (tr.get(id) ?? 0) + 1);
  return {
    learners: reports.length,
    practisedThisWeek: reports.filter((r) => r.days > 0).length,
    averageSaid: reports.length ? Math.round((reports.reduce((s, r) => s + r.said, 0) / reports.length) * 10) / 10 : 0,
    needReview: reports.filter((r) => r.due > 0).length,
    tricky: [...tr.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([id, learners]) => ({ id, learners })),
  };
}

/** Invented learners for the "see an example" button and the demo. Clearly labelled as a sample in the UI. */
export function sampleReports(total: number): Report[] {
  const mk = (n: string, said: number, due: number, days: number, tricky: string[]): Report =>
    ({ v: 1, n, c: "Sample class", said, total, due, days, tricky });
  return [
    mk("Sample A", 14, 3, 4, ["dental-retroflex-n", "l-ll"]),
    mk("Sample B", 9, 5, 2, ["l-ll"]),
    mk("Sample C", 22, 1, 5, ["dental-retroflex-t"]),
    mk("Sample D", 3, 0, 1, ["dental-retroflex-n"]),
    mk("Sample E", 0, 0, 0, []),
    mk("Sample F", 17, 2, 3, ["dental-retroflex-n", "dental-retroflex-t"]),
  ];
}
