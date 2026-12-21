"use client";
import Link from "next/link";
import Shell from "./Shell";
import PhraseDisplay from "./PhraseDisplay";
import { phrases, phraseById, unitById, phrasesInUnit } from "@/lib/content";
import { pickToday, weekly, humanDate } from "@/lib/progress";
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
  const learned = phrases.filter((p) => (progress[p.id]?.gotIt ?? 0) > 0).length;

  const margin = phrase && unit ? (
    <p>UNIT {unit.number} / PHRASE {String(n).padStart(2, "0")}<br />{last && today ? `LAST ${humanDate(last, today).toUpperCase()}` : "NEW"}<br /><br />THIS WEEK<br />{week.days} DAYS / {week.phrases} PHRASES</p>
  ) : <p>THIS WEEK<br />{week.days} DAYS / {week.phrases} PHRASES</p>;
  const note = "Say Kannada to your ajji and ajja. Text mode for now: no audio is recorded, and your progress stays in this browser.";

  return (
    <Shell margin={margin} note={note} progress={learned / phrases.length}>
      {!today ? <PhraseSkeleton /> : phrase ? (
        <div className="flex flex-col items-start gap-8">
          {seen === 0 && <p className="intro">Nothing practiced yet. Start with how to greet your ajji.</p>}
          <PhraseDisplay phrase={phrase} />
          <Link href={`/practice/${phrase.id}`} className="btn w-full md:w-auto">Practice this phrase</Link>
        </div>
      ) : (
        <p style={{ fontSize: 20 }}>Nothing is due today. Come back tomorrow, or pick any phrase from <Link href="/units" className="link">the units</Link>.</p>
      )}
    </Shell>
  );
}
