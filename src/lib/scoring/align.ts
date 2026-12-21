import { compact } from "./normalize";
import { splitAksharas, phonemes } from "./akshara";
import type { Contrast, Mismatch, NoisePair, ScoreResult } from "./types";

type Op = { op: "match" | "sub" | "ins" | "del"; i: number; j: number };

/** Levenshtein alignment with backtrace. Ties prefer match/sub, then del, then ins, so output is deterministic. */
export function alignSeq<T>(a: T[], b: T[], eq: (x: T, y: T) => boolean = (x, y) => x === y): Op[] {
  const n = a.length, m = b.length;
  const d: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) d[i][0] = i;
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      d[i][j] = Math.min(d[i - 1][j - 1] + (eq(a[i - 1], b[j - 1]) ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
  const ops: Op[] = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (eq(a[i - 1], b[j - 1]) ? 0 : 1)) {
      ops.push({ op: eq(a[i - 1], b[j - 1]) ? "match" : "sub", i: i - 1, j: j - 1 }); i--; j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { ops.push({ op: "del", i: i - 1, j }); i--; }
    else { ops.push({ op: "ins", i, j: j - 1 }); j--; }
  }
  return ops.reverse();
}

export function editDistance(a: string, b: string): number {
  return alignSeq(Array.from(a), Array.from(b)).filter((o) => o.op !== "match").length;
}

export function buildContrastMap(contrasts: Contrast[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const c of contrasts) map.set(pairKey(c.pair[0], c.pair[1]), c.id);
  return map;
}
export const pairKey = (x: string, y: string) => [x, y].sort().join("|");

/** Align heard text against the target (both Kannada script). */
export function scorePhrase(
  target: string,
  heard: string,
  contrastMap: Map<string, string>,
  noise: NoisePair[] = [],
): ScoreResult {
  const tA = splitAksharas(compact(target));
  const hA = splitAksharas(compact(heard));
  const ops = alignSeq(tA, hA);
  const aksharas = tA.map((text) => ({ text, status: "ok" as "ok" | "off", contrastId: null as string | null }));
  const mismatches: Mismatch[] = [];

  for (const o of ops) {
    if (o.op === "match") continue;
    if (o.op === "del") {
      aksharas[o.i].status = "off";
      mismatches.push({ kind: "del", index: o.i, target: tA[o.i], heard: null, contrastId: null });
    } else if (o.op === "ins") {
      mismatches.push({ kind: "ins", index: o.i, target: null, heard: hA[o.j], contrastId: null });
    } else {
      // substitution: drop to the phoneme level to find which sound differs
      const tp = phonemes(tA[o.i]), hp = phonemes(hA[o.j]);
      const pops = alignSeq(tp, hp);
      let found = false;
      for (const p of pops) {
        if (p.op === "sub") {
          const cid = contrastMap.get(pairKey(tp[p.i], hp[p.j])) ?? null;
          mismatches.push({ kind: "sub", index: o.i, target: tp[p.i], heard: hp[p.j], contrastId: cid });
          if (cid) aksharas[o.i].contrastId = cid;
          found = true;
        } else if (p.op === "del") {
          mismatches.push({ kind: "del", index: o.i, target: tp[p.i], heard: null, contrastId: null }); found = true;
        } else if (p.op === "ins") {
          mismatches.push({ kind: "ins", index: o.i, target: null, heard: hp[p.j], contrastId: null }); found = true;
        }
      }
      if (found) aksharas[o.i].status = "off";
    }
  }

  const isNoise = (m: Mismatch) =>
    m.kind === "sub" && noise.some((n) => n.target === m.target && n.heard === m.heard);
  const flagged = mismatches.filter((m) => !isNoise(m));
  // An akshara whose only mismatches are noise is shown as ok.
  for (let i = 0; i < aksharas.length; i++) {
    if (aksharas[i].status === "off" && !flagged.some((m) => m.index === i && m.kind !== "ins")) {
      aksharas[i].status = "ok"; aksharas[i].contrastId = null;
    }
  }
  return { aksharas, mismatches, flagged, verdict: flagged.length === 0 ? "got it" : "again" };
}
