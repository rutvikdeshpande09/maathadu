import fs from "node:fs";
const read = (f: string) => JSON.parse(fs.readFileSync(`content/${f}`, "utf8"));
const lines = ["# REVIEW LIST: unverified Kannada content", "", "Please check script, roman spelling, and English meaning. Mark corrections inline.", ""];
lines.push("## Phrases", "", "| id | kannada | roman | english |", "|---|---|---|---|");
for (const p of read("phrases.json")) if (!p.verified) lines.push(`| ${p.id} | ${p.kannada} | ${p.roman} | ${p.english} |`);
lines.push("", "## Units", "", "| id | kannada | english |", "|---|---|---|");
for (const u of read("units.json")) if (!u.verified) lines.push(`| ${u.id} | ${u.kannada} | ${u.english} |`);
lines.push("", "## Contrast descriptions and drill words", "");
for (const c of read("contrasts.json")) {
  if (c.verified) continue;
  lines.push(`### ${c.label} (${c.pair.join(" / ")})`, "", `Description: ${c.description}`, "");
  if (c.cue) lines.push(`Tongue cue, first sound: ${c.cue.a}`, `Tongue cue, second sound: ${c.cue.b}`, "Tongue diagram: simplified sketch, check it matches what you teach.", "");
  lines.push("| side | kannada | roman | english |", "|---|---|---|---|");
  for (const d of c.drills) lines.push(`| ${d.side} | ${d.kannada} | ${d.roman} | ${d.english} |`);
  lines.push("");
}
fs.writeFileSync("content/REVIEW_LIST.md", lines.join("\n"));
console.log("wrote content/REVIEW_LIST.md");
