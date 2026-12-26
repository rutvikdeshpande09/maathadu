"use client";
import { phrases } from "@/lib/content";
import { useProgress } from "@/lib/useProgress";
import InkButton from "./ui/InkButton";
import Eyebrow from "./ui/Eyebrow";

const PROMPTS = [
  "Ask Ajji or Ajja to say it first. Then say it back to them.",
  "Say one phrase at dinner. Tick the box when you have said it.",
  "If a sound is tricky, say it slowly together. Nobody is counting.",
] as const;

/** A tear-out card for the fridge. On screen it looks like a card; in print it becomes plain ink on white. */
export default function PrintSheet() {
  const { progress } = useProgress();
  const learned = phrases.filter((p) => (progress[p.id]?.gotIt ?? 0) > 0);
  const list = (learned.length ? learned : phrases.slice(0, 6)).slice(0, 6);
  return (
    <div>
      <div className="no-print mb-8 flex flex-wrap items-center gap-5">
        <InkButton onClick={() => window.print()}>Print the sheet</InkButton>
        {!learned.length && <p className="m-0 max-w-[44ch] text-[15px] text-ink-muted">Nothing practiced yet, so this shows the first six greetings.</p>}
      </div>
      <article aria-label="Fridge sheet" className="rounded-md border-2 border-dashed border-edge bg-page p-6 md:p-10 print:rounded-none print:border-black print:bg-white print:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
          <h1 className="serif m-0 text-[clamp(30px,5vw,40px)] font-normal leading-tight">Say these to Ajji and Ajja</h1>
          <p className="m-0 text-[15px] text-ink-muted">Maathadu · <span lang="kn" className="kn">ಮಾತಾಡು</span></p>
        </div>
        <ol className="m-0 list-none p-0">
          {list.map((p) => (
            <li key={p.id} className="print-keep grid grid-cols-[1fr_32px] items-center gap-4 border-b border-rule py-3 print:border-neutral-400 print:py-1.5">
              <div>
                <span lang="kn" className="kn-display block text-[34px] leading-[1.7] print:text-[28px] print:leading-[1.5]">{p.kannada}</span>
                <span className="roman text-[19px]">{p.roman}</span>
                <span className="ml-3 text-[15px] text-ink-muted">{p.english}</span>
              </div>
              <span aria-hidden className="inline-block h-7 w-7 rounded-sm border-2 border-ink" />
            </li>
          ))}
        </ol>
        <section aria-label="Ideas for the family" className="mt-6 print:mt-3">
          <Eyebrow>For the family</Eyebrow>
          <ul className="m-0 mt-2 list-none space-y-1 p-0 text-[16px]">
            {PROMPTS.map((t) => <li key={t} className="before:mr-2 before:content-['–']">{t}</li>)}
          </ul>
        </section>
        <p className="m-0 mt-6 border-t border-rule pt-3 text-[13px] text-ink-muted print:border-neutral-400">
          Tape this to the fridge. The Kannada is an AI-made draft and still needs checking by a fluent speaker.
        </p>
      </article>
    </div>
  );
}
