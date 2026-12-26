"use client";
import { useState } from "react";
import { noise, contrastMap, phrases, phraseById, contrastById } from "@/lib/content";
import { scorePhrase, buildDrill, sideOf, detectPatternsFromIds, type ScoreResult } from "@/lib/scoring";
import { record } from "@/lib/progress";
import { useProgress } from "@/lib/useProgress";
import PhraseDisplay from "./PhraseDisplay";
import FeedbackStrip from "./FeedbackStrip";
import HearControls from "./HearControls";
import DrillWord from "./DrillWord";
import PaperCard from "./ui/PaperCard";
import InkButton from "./ui/InkButton";
import Eyebrow from "./ui/Eyebrow";
import ListenRing from "./ui/ListenRing";
import TongueDiagram from "./ui/TongueDiagram";

type Stage = "say" | "checking" | "feedback";

export default function Practice({ phraseId }: { phraseId: string }) {
  const phrase = phraseById(phraseId)!;
  const { progress, save } = useProgress();
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage>("say");
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [pattern, setPattern] = useState<string[]>([]);
  const [showRoman, setShowRoman] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    setStage("checking");
    // A short settle so the page does not flip abruptly. Scoring itself is instant and local.
    setTimeout(() => {
      const r = scorePhrase(phrase.kannada, text, contrastMap, noise);
      const ids = [...new Set(r.flagged.map((m) => m.contrastId).filter((x): x is string => !!x))];
      const next = record(progress, phrase.id, r.verdict === "got it", ids);
      save(next);
      setPattern(detectPatternsFromIds(next[phrase.id].recent));
      setResult(r);
      setStage("feedback");
    }, 450);
  };
  const again = () => { setResult(null); setText(""); setStage("say"); };

  const first = result?.flagged.find((m) => m.kind === "sub" && m.contrastId) ?? null;
  const idx = phrases.findIndex((p) => p.id === phrase.id);
  const nextId = phrases[idx + 1]?.id;
  const drillContrast = first ? contrastById(first.contrastId!) : undefined;
  const side = drillContrast && first ? sideOf(drillContrast, first.target!) : undefined;
  const drill = drillContrast && side ? buildDrill(drillContrast, side) : [];
  const mark = drillContrast && side ? drillContrast.pair[side === "a" ? 0 : 1] : "";

  return (
    <div className="space-y-8">
      <PaperCard>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Eyebrow>Hear, then say it</Eyebrow>
          <div role="group" aria-label="What to show under the Kannada" className="flex gap-2">
            <InkButton variant="quiet" aria-pressed={showRoman} onClick={() => setShowRoman(!showRoman)}>Roman letters</InkButton>
            <InkButton variant="quiet" aria-pressed={showEnglish} onClick={() => setShowEnglish(!showEnglish)}>English</InkButton>
          </div>
        </div>
        <PhraseDisplay phrase={phrase} result={result} showRoman={showRoman} showEnglish={showEnglish} />
        <div className="mt-8"><HearControls text={phrase.kannada} /></div>
      </PaperCard>

      {stage !== "feedback" && (
        <PaperCard as="form" onSubmit={check} aria-label="Your turn">
          <Eyebrow>Your turn</Eyebrow>
          <label htmlFor="said" className="mt-3 block text-[17px] font-semibold">Type what you said, in Kannada letters</label>
          <textarea
            id="said" lang="kn" rows={2} value={text} disabled={stage === "checking"}
            onChange={(e) => setText(e.target.value)} enterKeyHint="done"
            className="kn mt-2 block w-full rounded-md border border-edge bg-paper px-4 py-3 text-[28px] text-ink"
          />
          <p className="m-0 mt-2 text-[14px] text-ink-muted">Typing for now. The microphone comes after we test speech on real phones, and until then no sound is used at all.</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <InkButton type="submit" disabled={!text.trim() || stage === "checking"}>Check</InkButton>
            <InkButton variant="quiet" disabled aria-describedby="mic-note">Speak</InkButton>
            <span id="mic-note" className="text-[14px] text-ink-muted">Coming soon</span>
          </div>
          {stage === "checking" && <div className="mt-6"><ListenRing state="checking" label="Looking at what you typed…" /></div>}
        </PaperCard>
      )}

      {stage === "feedback" && result && (
        <>
          <PaperCard>
            <FeedbackStrip result={result} />
            {pattern.length > 0 && (
              <p className="m-0 mt-5 border-t border-rule pt-4 text-[15px] text-ink-muted">
                This sound has come up in 2 of your last 3 tries: {pattern.map((id) => contrastById(id)?.label).join(", ")}. That is normal. It just needs a little practice.
              </p>
            )}
          </PaperCard>

          {drill.length > 0 && drillContrast && (
            <PaperCard aria-label="Practice words">
              <Eyebrow>Practice this sound</Eyebrow>
              <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,220px)_1fr]">
                <div>
                  {drillContrast.cue && side && (
                    <>
                      <TongueDiagram
                        kind={side === "a" ? "dental" : "retroflex"}
                        label={`Sketch of the tongue: ${drillContrast.cue[side]}`}
                      />
                      <p className="m-0 mt-3 text-[16px]">{drillContrast.cue[side]}</p>
                    </>
                  )}
                  {!drillContrast.cue && <p className="m-0 text-[16px]">{drillContrast.description}</p>}
                </div>
                <ol className="m-0 list-none divide-y divide-rule border-y border-rule p-0">
                  {drill.map((d) => (
                    <li key={d.kannada} className="flex flex-wrap items-baseline gap-x-5 gap-y-0 py-3">
                      <span className="min-w-[120px]"><DrillWord word={d.kannada} mark={mark} /></span>
                      <span className="roman text-[18px]">{d.roman}</span>
                      <span className="text-[15px] text-ink-muted">{d.english}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </PaperCard>
          )}

          <div className="flex flex-wrap items-center gap-5">
            <InkButton href={nextId ? `/practice/${nextId}` : "/"}>Next phrase</InkButton>
            <InkButton variant="text" onClick={again}>Try this one again</InkButton>
          </div>
        </>
      )}
    </div>
  );
}
