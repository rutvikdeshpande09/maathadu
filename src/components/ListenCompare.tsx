"use client";
import { useId, useState } from "react";
import type { PhraseSound } from "@/lib/scoring";
import { useHasKnVoice } from "@/lib/useProgress";
import DrillWord from "./DrillWord";
import HearButton from "./HearButton";
import PaperCard from "./ui/PaperCard";
import Eyebrow from "./ui/Eyebrow";
import InkButton from "./ui/InkButton";
import TongueDiagram from "./ui/TongueDiagram";

type Pick = "a" | "b" | "unsure";
const ORDINAL = { a: "first", b: "second" } as const;

/**
 * Similar-sound pairs (ತ/ಟ, ದ/ಡ, ನ/ಣ, ಲ/ಳ) cannot be judged by the microphone: the recognizer guesses the likeliest real word
 * and hides which sound was made. So the learner compares by ear and says which one theirs sounded like.
 * Nothing here is scored or saved. It is the learner's own ear, not the microphone.
 */
export default function ListenCompare({ sound, onDone }: { sound: PhraseSound; onDone?: () => void }) {
  const { contrast, words, focus } = sound;
  const cue = contrast.cue!;
  const qid = useId();
  const [pick, setPick] = useState<Pick | null>(null);
  const hasVoice = useHasKnVoice();
  const word = words[focus][0];
  const sample = (side: "a" | "b") => contrast.drills.find((d) => d.side === side)!;
  const mark = contrast.pair[focus === "a" ? 0 : 1];

  const sides = (["a", "b"] as const).map((side) => {
    const ex = sample(side);
    return (
      <div key={side} className="border-t border-ink pt-3">
        <p className="m-0 text-[13px] font-medium uppercase tracking-[0.12em] text-ink-muted">The {ORDINAL[side]} sound · {contrast.pair[side === "a" ? 0 : 1]}</p>
        <div className="mt-3"><TongueDiagram kind={side === "a" ? "dental" : "retroflex"} label={`Sketch of the tongue: ${cue[side]}`} /></div>
        <p className="m-0 mt-3 text-[16px]">{cue[side]}</p>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <DrillWord word={ex.kannada} mark={contrast.pair[side === "a" ? 0 : 1]} />
          <span className="roman text-[17px]">{ex.roman}</span>
        </div>
        <div className="mt-2"><HearButton text={ex.kannada} label={`Hear ${ex.roman}`} /></div>
      </div>
    );
  });

  return (
    <PaperCard aria-label="Listen and compare">
      <Eyebrow>Listen and compare</Eyebrow>
      <h2 className="serif m-0 mt-2 text-[26px] font-medium">{contrast.label}</h2>
      <p className="m-0 mt-2 max-w-[62ch] text-[16px]">
        The microphone cannot tell these two sounds apart, so you are the judge. Listen to both, then say the word from your phrase and choose which one yours sounded like.
      </p>
      {!hasVoice && (
        <p className="m-0 mt-2 max-w-[62ch] text-[15px] text-ink-muted">This device has no Kannada voice, so ask Ajji or Ajja to say the two sample words for you.</p>
      )}
      <div className="mt-6 grid gap-8 md:grid-cols-2">{sides}</div>

      <div className="mt-10 border-t border-rule pt-6">
        <p className="m-0 text-[17px] font-semibold">Now say this word from your phrase:</p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-5">
          <DrillWord word={word} mark={mark} />
          <HearButton text={word} label="Hear this word" />
        </div>
        <p id={qid} className="m-0 mt-6 text-[17px] font-semibold">Mine sounded like…</p>
        <div role="group" aria-labelledby={qid} className="mt-3 flex flex-wrap gap-3">
          <InkButton variant="quiet" aria-pressed={pick === "a"} onClick={() => setPick("a")}>the first sound</InkButton>
          <InkButton variant="quiet" aria-pressed={pick === "b"} onClick={() => setPick("b")}>the second sound</InkButton>
          <InkButton variant="quiet" aria-pressed={pick === "unsure"} onClick={() => setPick("unsure")}>not sure</InkButton>
        </div>
        <div role="status" aria-live="polite" className="mt-4 max-w-[62ch] text-[16px]">
          {pick === focus && <p className="m-0">Good. This word uses the {ORDINAL[focus]} sound. {cue[focus]}</p>}
          {pick && pick !== focus && pick !== "unsure" && (
            <p className="m-0">This word uses the <strong>{ORDINAL[focus]}</strong> sound, not the {ORDINAL[pick]}. {cue[focus]} Say it once more.</p>
          )}
          {pick === "unsure" && (
            <p className="m-0">That is a fair answer, because these sounds are hard to hear at first. Listen to both again, then ask Ajji or Ajja which one they hear when you say it.</p>
          )}
        </div>
        {onDone && <div className="mt-4"><InkButton variant="text" onClick={onDone}>Hide this</InkButton></div>}
      </div>
    </PaperCard>
  );
}
