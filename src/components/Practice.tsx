"use client";
import { useState } from "react";
import Link from "next/link";
import { noise, contrastMap, phrases, phraseById, contrastById } from "@/lib/content";
import { scorePhrase, buildDrill, sideOf, detectPatternsFromIds, type ScoreResult } from "@/lib/scoring";
import { record } from "@/lib/progress";
import { useProgress } from "@/lib/useProgress";
import PhraseDisplay from "./PhraseDisplay";
import FeedbackStrip from "./FeedbackStrip";

export default function Practice({ phraseId }: { phraseId: string }) {
  const phrase = phraseById(phraseId)!;
  const { progress, save } = useProgress();
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [pattern, setPattern] = useState<string[]>([]);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const r = scorePhrase(phrase.kannada, text, contrastMap, noise);
    const ids = [...new Set(r.flagged.map((m) => m.contrastId).filter((x): x is string => !!x))];
    const next = record(progress, phrase.id, r.verdict === "got it", ids);
    save(next);
    setPattern(detectPatternsFromIds(next[phrase.id].recent));
    setResult(r);
  };

  const first = r2first(result);
  const idx = phrases.findIndex((p) => p.id === phrase.id);
  const nextId = phrases[idx + 1]?.id;
  const drillContrast = first ? contrastById(first.contrastId!) : undefined;
  const drill = drillContrast && first ? buildDrill(drillContrast, sideOf(drillContrast, first.target!)) : [];

  return (
    <div className="space-y-10">
      <PhraseDisplay phrase={phrase} />
      {!result && (
        <form onSubmit={check} className="border-t border-rule pt-6">
          <label htmlFor="said" className="label block">Text mode: type the phrase as you said it, in Kannada script</label>
          <textarea id="said" lang="kn" rows={2} value={text} onChange={(e) => setText(e.target.value)}
            className="kn mt-2 w-full border border-ink bg-surface p-3 text-[28px]" style={{ borderRadius: 4 }} />
          <p className="label mt-2" style={{ textTransform: "none" }}>Microphone practice is not switched on yet. Nothing is recorded.</p>
          <button type="submit" className="btn mt-4 w-full md:w-auto" disabled={!text.trim()}>Check answer</button>
        </form>
      )}
      {result && (
        <>
          <FeedbackStrip result={result} />
          {pattern.length > 0 && (
            <p className="label" style={{ textTransform: "none" }}>
              This sound has come up in 2 of your last 3 tries: {pattern.map((id) => contrastById(id)?.label).join(", ")}.
            </p>
          )}
          {drill.length > 0 && drillContrast && (
            <section aria-label="Practice words" className="border-t border-rule pt-6">
              <h2 className="display" style={{ fontSize: 28, margin: 0 }}>Say these four words</h2>
              <ol className="mt-3 border-t border-rule">
                {drill.map((d) => (
                  <li key={d.kannada} className="flex items-baseline gap-6 border-b border-rule py-3">
                    <span lang="kn" className="kn-display" style={{ fontSize: 28 }}>{d.kannada}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 14 }}>{d.roman}</span>
                    <span style={{ fontSize: 14, color: "var(--ink-muted)" }}>{d.english}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <div className="flex flex-wrap items-center gap-6 border-t border-rule pt-6">
            <Link href={nextId ? `/practice/${nextId}` : "/"} className="btn">Next phrase</Link>
            <button type="button" className="link" onClick={() => { setResult(null); setText(""); }}>Try this phrase again</button>
          </div>
        </>
      )}
    </div>
  );
}

function r2first(r: ScoreResult | null) {
  return r?.flagged.find((m) => m.kind === "sub" && m.contrastId) ?? null;
}
