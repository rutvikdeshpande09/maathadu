"use client";
import type { phrases } from "@/lib/content";
import { useHasKnVoice } from "@/lib/useProgress";

type P = (typeof phrases)[number];

export default function PhraseDisplay({ phrase }: { phrase: P }) {
  const canHear = useHasKnVoice();
  const hear = () => {
    const u = new SpeechSynthesisUtterance(phrase.kannada);
    u.lang = "kn-IN";
    u.voice = speechSynthesis.getVoices().find((v) => /^kn/i.test(v.lang)) ?? null;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  return (
    <div>
      <p lang="kn" className="kn-display" style={{ fontSize: "clamp(44px, 8vw, 72px)", overflowWrap: "anywhere", margin: 0 }}>
        {phrase.kannada}
      </p>
      <p style={{ fontFamily: "var(--font-mono)", fontSize: 20, margin: "4px 0 0" }}>{phrase.roman}</p>
      <p style={{ fontSize: 16, margin: "4px 0 0" }}>{phrase.english}</p>
      {canHear && <p className="mt-3"><button type="button" className="link" onClick={hear}>Hear it</button></p>}
    </div>
  );
}
