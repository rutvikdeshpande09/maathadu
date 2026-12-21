/**
 * Eval harness. Scores transcripts of recorded clips and reports, per contrast:
 *   detection rate  = mispronounced clips where the intended contrast was flagged
 *   false-flag rate = correct clips where that contrast was flagged anyway
 *
 * Inputs (not committed; clips are audio of the team's own voices):
 *   eval/manifest.json    [{ clip, phraseId, kind: "correct"|"mispronounced", contrastId?, speaker }]
 *   eval/transcripts.json { "<clip>": "<text the recognizer returned>" }  (produced by the chosen speech engine)
 * Usage: npm run eval
 */
import fs from "node:fs";
import { buildContrastMap, scorePhrase, type Contrast } from "../src/lib/scoring";

const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
if (!fs.existsSync("eval/manifest.json") || !fs.existsSync("eval/transcripts.json")) {
  console.log("No eval/manifest.json or eval/transcripts.json yet. Record clips into eval/clips, then transcribe them. See README.");
  process.exit(0);
}
type Row = { clip: string; phraseId: string; kind: "correct" | "mispronounced"; contrastId?: string; speaker?: string };
const manifest: Row[] = read("eval/manifest.json");
const transcripts: Record<string, string> = read("eval/transcripts.json");
const phrases: { id: string; kannada: string }[] = read("content/phrases.json");
const contrasts: Contrast[] = read("content/contrasts.json");
const noise = read("content/recognizer-noise.json").pairs ?? [];
const map = buildContrastMap(contrasts);

const stats = new Map<string, { mis: number; hit: number; cor: number; fp: number }>();
const get = (id: string) => { if (!stats.has(id)) stats.set(id, { mis: 0, hit: 0, cor: 0, fp: 0 }); return stats.get(id)!; };
const speakers = new Set<string>();
for (const row of manifest) {
  const heard = transcripts[row.clip];
  const phrase = phrases.find((p) => p.id === row.phraseId);
  if (heard === undefined || !phrase) continue;
  if (row.speaker) speakers.add(row.speaker);
  const res = scorePhrase(phrase.kannada, heard, map, noise);
  const flaggedIds = new Set(res.flagged.map((m) => m.contrastId).filter(Boolean) as string[]);
  if (row.kind === "mispronounced" && row.contrastId) {
    const s = get(row.contrastId); s.mis++; if (flaggedIds.has(row.contrastId)) s.hit++;
  } else if (row.kind === "correct") {
    for (const c of contrasts) { const s = get(c.id); s.cor++; if (flaggedIds.has(c.id)) s.fp++; }
  }
}
const pct = (n: number, d: number) => (d ? `${Math.round((100 * n) / d)}% (${n}/${d})` : "n/a");
console.log("| contrast | detection | false flags |\n|---|---|---|");
for (const c of contrasts) { const s = get(c.id); console.log(`| ${c.label} | ${pct(s.hit, s.mis)} | ${pct(s.fp, s.cor)} |`); }
console.log(`\nclips scored: ${manifest.filter((r) => transcripts[r.clip] !== undefined).length}, speakers: ${speakers.size}`);
