"use client";
import type { phrases } from "@/lib/content";
import { splitAksharas, type ScoreResult } from "@/lib/scoring";
import { useHasKnVoice } from "@/lib/useProgress";

type P = (typeof phrases)[number];
const isKn = (s: string) => { const c = s.codePointAt(0)!; return c >= 0x0c80 && c <= 0x0cff; };

/** Kannada 72px, roman, English. With a result, each akshara of the big phrase carries its own mark. */
export default function PhraseDisplay({ phrase, result }: { phrase: P; result?: ScoreResult | null }) {
  const canHear = useHasKnVoice();
  const hear = () => {
    const u = new SpeechSynthesisUtterance(phrase.kannada);
    u.lang = "kn-IN";
    u.voice = speechSynthesis.getVoices().find((v) => /^kn/i.test(v.lang)) ?? null;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  // Walk the original text so spaces and "?" stay in place; only Kannada aksharas map to scored units.
  let k = 0;
  const parts = splitAksharas(phrase.kannada).map((u) => ({ u, i: isKn(u) ? k++ : -1 }));
  return (
    <div>
      <p lang="kn" className="kn-display phrase" style={{ margin: 0 }}>
        {result
          ? parts.map(({ u, i }, n) => {
              const a = i >= 0 ? result.aksharas[i] : undefined;
              return (
                <span key={n} className={a ? (a.status === "ok" ? "mark-ok" : "mark-off") : undefined}>
                  {u}{a && <span className="sr-only">{a.status === "ok" ? " (got it)" : " (again)"}</span>}
                </span>
              );
            })
          : phrase.kannada}
      </p>
      <p className="roman">{phrase.roman}</p>
      <p className="english">{phrase.english}</p>
      {canHear && <button type="button" className="link tap" onClick={hear}>Hear it</button>}
    </div>
  );
}
