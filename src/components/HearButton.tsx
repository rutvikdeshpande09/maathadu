"use client";
import { useHasKnVoice } from "@/lib/useProgress";
import InkButton from "./ui/InkButton";

/** A single "Hear" button for one word. Renders nothing if the device has no Kannada voice. */
export default function HearButton({ text, label, slow = false }: { text: string; label: string; slow?: boolean }) {
  const canHear = useHasKnVoice();
  if (!canHear) return null;
  const hear = () => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "kn-IN";
    u.rate = slow ? 0.6 : 0.95;
    u.voice = speechSynthesis.getVoices().find((v) => /^kn/i.test(v.lang)) ?? null;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };
  return <InkButton variant="quiet" onClick={hear} aria-label={label}>Hear it</InkButton>;
}
