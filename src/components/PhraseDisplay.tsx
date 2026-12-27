import type { phrases } from "@/lib/content";
import { splitAksharas, type ScoreResult } from "@/lib/scoring";
import KannadaPhrase from "./ui/KannadaPhrase";
import SoundChip from "./ui/SoundChip";

type P = (typeof phrases)[number];
const isKn = (s: string) => { const c = s.codePointAt(0)!; return c >= 0x0c80 && c <= 0x0cff; };

type Part = { u: string; i: number };
/** Split the akshara list into words, keeping the space or punctuation with the word it follows. */
function groupWords(parts: Part[]): Part[][] {
  const out: Part[][] = [];
  let cur: Part[] = [];
  for (const p of parts) {
    cur.push(p);
    if (/^\s+$/.test(p.u)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
}

/** The big Kannada phrase with optional roman and English lines. With a result, each akshara is inked as clear or "try again". */
export default function PhraseDisplay({
  phrase, result, showRoman = true, showEnglish = true, size = "xl",
}: { phrase: P; result?: ScoreResult | null; showRoman?: boolean; showEnglish?: boolean; size?: "xl" | "lg" }) {
  // Walk the original text so spaces and "?" stay in place; only Kannada aksharas map to scored units.
  let k = 0;
  const parts = splitAksharas(phrase.kannada).map((u) => ({ u, i: isKn(u) ? k++ : -1 }));
  return (
    <div>
      <KannadaPhrase size={size}>
        {result
          ? groupWords(parts).map((w, wi) => {
              // Keep each word whole: a long phrase may wrap between words, never inside one. The space sits outside the word.
              const space = w.filter(({ u }) => /^\s+$/.test(u));
              const word = w.filter(({ u }) => !/^\s+$/.test(u));
              return (
                <span key={wi}>
                  <span className="inline-block whitespace-nowrap">
                    {word.map(({ u, i }, n) => {
                      const a = i >= 0 ? result.aksharas[i] : undefined;
                      return a ? <SoundChip key={n} status={a.status}>{u}</SoundChip> : <span key={n}>{u}</span>;
                    })}
                  </span>
                  {space.map(({ u }, n) => <span key={`s${n}`}>{u}</span>)}
                </span>
              );
            })
          : phrase.kannada}
      </KannadaPhrase>
      {showRoman && <p className="roman m-0 mt-1 text-[22px] text-ink">{phrase.roman}</p>}
      {showEnglish && <p className="m-0 mt-1 text-[17px] text-ink-muted">{phrase.english}</p>}
    </div>
  );
}
