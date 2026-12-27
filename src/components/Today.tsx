"use client";
import Shell from "./Shell";
import PhraseDisplay from "./PhraseDisplay";
import ReviewQueue from "./ReviewQueue";
import PaperCard from "./ui/PaperCard";
import InkButton from "./ui/InkButton";
import KannadaPhrase from "./ui/KannadaPhrase";
import Eyebrow from "./ui/Eyebrow";
import { phrases, phraseById, unitById, phrasesInUnit } from "@/lib/content";
import { pickToday, weekly } from "@/lib/progress";
import { useProgress, useToday } from "@/lib/useProgress";

const STEPS = [
  ["Hear", "Listen to the phrase, slowly if you like."],
  ["Say it", "Say it the way you would to Ajji."],
  ["Notice", "See which sounds were clear, and try one small thing."],
] as const;

export default function Today() {
  const { progress } = useProgress();
  const today = useToday();
  const id = today ? pickToday(phrases.map((p) => p.id), progress, today) : null;
  const phrase = id ? phraseById(id) : undefined;
  const unit = phrase ? unitById(phrase.unit) : undefined;
  const n = phrase && unit ? phrasesInUnit(unit.id).findIndex((p) => p.id === phrase.id) + 1 : 0;
  const week = today ? weekly(progress, today) : { days: 0, phrases: 0 };
  const seen = Object.keys(progress).length;
  const start = phrase?.id ?? phrases[0].id;

  return (
    <Shell>
      <section className="pb-12 pt-2 md:pb-16">
        <KannadaPhrase as="h1" size="hero" className="leading-[1.35]">ಮಾತಾಡು</KannadaPhrase>
        <p className="roman m-0 text-[22px] text-ink-muted">mātāḍu <span className="not-italic">·</span> “speak”</p>
        <p className="serif m-0 mt-8 max-w-[22ch] text-[clamp(30px,5vw,44px)] leading-[1.15] tracking-[-0.01em]">
          A quiet place to practice speaking Kannada out loud.
        </p>
        <p className="m-0 mt-4 max-w-[52ch] text-[18px] text-ink-muted">
          For kids who understand every word their ajji and ajja say, but freeze when it is time to answer. No grades. No streaks. Nobody listening.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <InkButton href={`/practice/${start}`}>{seen ? "Practice today’s phrase" : "Try one phrase"}</InkButton>
          <InkButton href="/sounds" variant="text">See the sounds</InkButton>
        </div>
      </section>

      <PaperCard aria-labelledby="privacy" className="!bg-paper-2 border-l-[3px] !border-l-indigo !p-5 md:!p-7">
        <h2 id="privacy" className="serif m-0 text-[22px] font-medium">Where your voice goes</h2>
        <p className="m-0 mt-2 max-w-[62ch] text-[16px]">
          Your progress stays in this browser. There are no accounts, emails or names.
          If you press <strong>Speak</strong>, your browser sends your voice to its speech service to turn it into letters. In Chrome, that is Google.
          Maathadu never records your voice and never saves it. You can always type your answer instead, and then no sound is used at all.
        </p>
      </PaperCard>

      <section aria-labelledby="how" className="mt-14">
        <h2 id="how" className="sr-only">How a practice goes</h2>
        <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="border-t border-ink pt-3">
              <p className="m-0 text-[13px] font-medium uppercase tracking-[0.12em] text-ink-muted">{i + 1}</p>
              <p className="serif m-0 text-[24px]">{t}</p>
              <p className="m-0 mt-1 text-[16px] text-ink-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-14 space-y-8">
        {!today ? (
          <PaperCard aria-busy="true" aria-label="Loading today's phrase">
            <div className="skeleton h-16 w-3/5" /><div className="skeleton mt-4 h-5 w-1/4" /><div className="skeleton mt-3 h-4 w-2/5" />
          </PaperCard>
        ) : phrase && unit ? (
          <PaperCard aria-label="Today's phrase">
            <Eyebrow>Today · Unit {unit.number}, phrase {String(n).padStart(2, "0")}</Eyebrow>
            <div className="mt-4"><PhraseDisplay phrase={phrase} /></div>
            <div className="mt-8"><InkButton href={`/practice/${phrase.id}`}>Practice this phrase</InkButton></div>
            {seen > 0 && <p className="m-0 mt-5 text-[14px] text-ink-muted">This week: {week.phrases} {week.phrases === 1 ? "phrase" : "phrases"} said on {week.days} {week.days === 1 ? "day" : "days"}.</p>}
          </PaperCard>
        ) : (
          <PaperCard>
            <p className="m-0 text-[18px]">Nothing is due today. Come back tomorrow, or pick any phrase from <InkButton href="/units" variant="text" className="!min-h-0">the units</InkButton>.</p>
          </PaperCard>
        )}
        {today && <ReviewQueue progress={progress} today={today} />}
      </div>
    </Shell>
  );
}
