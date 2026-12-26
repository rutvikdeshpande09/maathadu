"use client";
import { useState } from "react";
import { useHasKnVoice } from "@/lib/useProgress";
import InkButton from "./ui/InkButton";

/** Hear it: normal or slow. Only offered when the device has a Kannada voice, so it never reads letters aloud in the wrong language. */
export default function HearControls({ text }: { text: string }) {
  const canHear = useHasKnVoice();
  const [slow, setSlow] = useState(false);
  const hear = () => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "kn-IN";
    u.rate = slow ? 0.6 : 0.95;
    u.voice = speechSynthesis.getVoices().find((v) => /^kn/i.test(v.lang)) ?? null;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };
  if (!canHear) {
    return <p className="m-0 max-w-[48ch] text-[15px] text-ink-muted">This device has no Kannada voice, so Hear is not available here. Ask Ajji or Ajja to say it for you first.</p>;
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <InkButton variant="quiet" onClick={hear}>Hear it</InkButton>
      <div role="group" aria-label="Speed" className="flex gap-2">
        <InkButton variant="quiet" aria-pressed={!slow} onClick={() => setSlow(false)}>Normal</InkButton>
        <InkButton variant="quiet" aria-pressed={slow} onClick={() => setSlow(true)}>Slow</InkButton>
      </div>
    </div>
  );
}
