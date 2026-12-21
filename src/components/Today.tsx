"use client";
import Link from "next/link";
import Shell from "./Shell";
import PhraseDisplay from "./PhraseDisplay";
import { phrases, phraseById, unitById, phrasesInUnit } from "@/lib/content";
import { pickToday, weekly } from "@/lib/progress";
import { useProgress, useToday } from "@/lib/useProgress";
import PhraseSkeleton from "./PhraseSkeleton";

export default function Today() {
  const { progress } = useProgress();
  const today = useToday();
  const id = today ? pickToday(phrases.map((p) => p.id), progress, today) : null;
  const phrase = id ? phraseById(id) : undefined;
  const unit = phrase ? unitById(phrase.unit) : undefined;
  const n = phrase && unit ? phrasesInUnit(unit.id).findIndex((p) => p.id === phrase.id) + 1 : 0;
  const week = today ? weekly(progress, today) : { days: 0, phrases: 0 };
  const seen = Object.keys(progress).length;
  const last = phrase && progress[phrase.id]?.last;

  const margin = (
    <div className="space-y-6">
      {phrase && unit && (
        <p className="label">UNIT {unit.number} / PHRASE {String(n).padStart(2, "0")}<br />{last ? `LAST PRACTICED ${last}` : "NOT PRACTICED YET"}</p>
      )}
      <p className="label" style={{ textTransform: "none", fontSize: 14, lineHeight: 1.6 }}>
        Maathadu helps you say Kannada to your ajji and ajja. It is in text mode for now: no audio is recorded or sent anywhere, and your progress stays in this browser.
      </p>
      <p className="label">THIS WEEK<br />{week.days} days / {week.phrases} phrases said aloud</p>
    </div>
  );

  return (
    <Shell margin={margin}>
      {!today ? <PhraseSkeleton /> : phrase ? (
        <div className="space-y-8">
          {seen === 0 && <p style={{ fontSize: 20, margin: 0 }}>Nothing practiced yet. Start with how to greet your ajji.</p>}
          <PhraseDisplay phrase={phrase} />
          <Link href={`/practice/${phrase.id}`} className="btn w-full md:w-auto">Practice this phrase</Link>
        </div>
      ) : (
        <p style={{ fontSize: 20 }}>Nothing is due today. Come back tomorrow, or pick any phrase from <Link href="/units" className="link">the units</Link>.</p>
      )}
    </Shell>
  );
}
