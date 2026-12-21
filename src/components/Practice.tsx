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
      <PhraseDisplay phrase={phrase} result={result} />
      {!result && (
        <form onSubmit={check} className="border-t border-rule pt-6">
          <label htmlFor="said" className="field-label">Type what you said</label>
          <textarea id="said" lang="kn" rows={2} value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="done"
            className="kn field" />
          <p className="help">Use Kannada script. The microphone is off for now, and nothing is recorded.</p>
          <button type="submit" className="btn mt-6 w-full md:w-auto" disabled={!text.trim()}>Check answer</button>
        </form>
      )}
      {result && (
        <>
          <FeedbackStrip result={result} />
          {pattern.length > 0 && (
            <p className="help">
              This sound has come up in 2 of your last 3 tries: {pattern.map((id) => contrastById(id)?.label).join(", ")}.
            </p>
          )}
          {drill.length > 0 && drillContrast && (
            <section aria-label="Practice words" className="border-t border-rule pt-6">
              <h2 className="display" style={{ fontSize: 28, margin: 0 }}>Say these four words</h2>
              <ol className="mt-4 border-t border-ink">
                {drill.map((d) => (
                  <li key={d.kannada} className="drill-row">
                    <span lang="kn" className="kn-display" style={{ fontSize: 32 }}>{d.kannada}</span>
                    <span className="mono-sm">{d.roman}</span>
                    <span className="muted-sm">{d.english}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <div className="flex flex-wrap items-center gap-6 border-t border-rule pt-6">
            <Link href={nextId ? `/practice/${nextId}` : "/"} className="btn">Next phrase</Link>
            <button type="button" className="link tap" onClick={() => { setResult(null); setText(""); }}>Try again</button>
          </div>
        </>
      )}
    </div>
  );
}

function r2first(r: ScoreResult | null) {
  return r?.flagged.find((m) => m.kind === "sub" && m.contrastId) ?? null;
}
