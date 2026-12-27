"use client";
import { useState } from "react";
import { noise, speechBlindPairs, contrasts, contrastMap, phrases, phraseById, contrastById } from "@/lib/content";
import { scorePhrase, pickBest, buildDrill, sideOf, soundsInPhrase, detectPatternsFromIds, type ScoreResult } from "@/lib/scoring";
import { useSpeechSupported, useListen, LISTEN_MESSAGES } from "@/lib/useSpeech";
import { record } from "@/lib/progress";
import { useProgress } from "@/lib/useProgress";
import PhraseDisplay from "./PhraseDisplay";
import FeedbackStrip from "./FeedbackStrip";
import HearControls from "./HearControls";
import ListenCompare from "./ListenCompare";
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
  const [heard, setHeard] = useState<{ text: string; spoken: boolean } | null>(null);
  const speechOk = useSpeechSupported();

  const finish = (r: ScoreResult, shown: string, spoken: boolean) => {
    const ids = [...new Set(r.flagged.map((m) => m.contrastId).filter((x): x is string => !!x))];
    const next = record(progress, phrase.id, r.verdict === "got it", ids);
    save(next);
    setPattern(detectPatternsFromIds(next[phrase.id].recent));
    setHeard({ text: shown, spoken });
    setResult(r);
    setStage("feedback");
  };

  const listen = useListen((candidates) => {
    const picked = pickBest(phrase.kannada, candidates, contrastMap, [...noise, ...speechBlindPairs]);
    if (!picked) return;
    setStage("checking");
    // A short settle so the page does not flip abruptly. Scoring itself is instant and local.
    setTimeout(() => finish(picked.result, picked.heard, true), 450);
  });

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    setStage("checking");
    setTimeout(() => finish(scorePhrase(phrase.kannada, text, contrastMap, noise), text, false), 450);
  };
  const again = () => { setResult(null); setHeard(null); setText(""); listen.reset(); setStage("say"); };
  const listening = listen.state === "listening";

  const sounds = soundsInPhrase(phrase.kannada, contrasts);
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
          {speechOk && (
            <div className="mt-3">
              <div className="flex flex-wrap items-center gap-4">
                <InkButton type="button" onClick={listening ? listen.stop : listen.start} disabled={stage === "checking"}>
                  {listening ? "Done speaking" : "Speak"}
                </InkButton>
                {listening && <ListenRing state="listening" label="Listening. Say the phrase now." />}
              </div>
              {listen.error && <p role="alert" className="m-0 mt-3 max-w-[60ch] text-[16px]">{LISTEN_MESSAGES[listen.error]}</p>}
              <p className="m-0 mt-3 max-w-[62ch] text-[14px] text-ink-muted">
                When you press Speak, your browser sends your voice to its speech service (in Chrome, that is Google) to turn it into letters.
                Maathadu never records it and never keeps it. If you would rather not, type your answer below.
              </p>
            </div>
          )}
          <label htmlFor="said" className={`${speechOk ? "mt-8" : "mt-3"} block text-[17px] font-semibold`}>
            {speechOk ? "Or type what you said, in Kannada letters" : "Type what you said, in Kannada letters"}
          </label>
          <textarea
            id="said" lang="kn" rows={2} value={text} disabled={stage === "checking" || listening}
            onChange={(e) => setText(e.target.value)} enterKeyHint="done"
            className="kn mt-2 block w-full rounded-md border border-edge bg-paper px-4 py-3 text-[28px] text-ink"
          />
          {!speechOk && (
            <p className="m-0 mt-2 max-w-[62ch] text-[14px] text-ink-muted">
              This browser cannot listen for Kannada, so typing is how you answer here. On a computer, Chrome can listen.
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <InkButton type="submit" variant={speechOk ? "quiet" : "primary"} disabled={!text.trim() || stage === "checking" || listening}>Check what I typed</InkButton>
          </div>
          {stage === "checking" && <div className="mt-6"><ListenRing state="checking" label="Looking at what you said…" /></div>}
        </PaperCard>
      )}

      {stage === "feedback" && result && (
        <>
          <PaperCard>
            <FeedbackStrip result={result} />
            {heard?.spoken && (
              <p className="m-0 mt-5 border-t border-rule pt-4 text-[15px] text-ink-muted">
                The microphone wrote down: <span lang="kn" className="kn text-ink">{heard.text}</span>.
                {sounds.length > 0 && " That checks the words. The similar sounds below are for your own ear."}
              </p>
            )}
            {pattern.length > 0 && (
              <p className="m-0 mt-5 border-t border-rule pt-4 text-[15px] text-ink-muted">
                This sound has come up in 2 of your last 3 tries: {pattern.map((id) => contrastById(id)?.label).join(", ")}. That is normal. It just needs a little practice.
              </p>
            )}
          </PaperCard>

          {sounds.map((snd) => <ListenCompare key={snd.contrast.id} sound={snd} />)}

          {drill.length > 0 && drillContrast && !drillContrast.cue && (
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
