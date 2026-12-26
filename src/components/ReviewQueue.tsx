import { phrases, phraseById } from "@/lib/content";
import { INTERVALS, type Progress } from "@/lib/progress";
import PaperCard from "./ui/PaperCard";
import Eyebrow from "./ui/Eyebrow";
import InkButton from "./ui/InkButton";

/** Four quiet boxes for the 1 / 3 / 7 / 14 day rhythm, then what is due. No streaks, no counts of days missed. */
export default function ReviewQueue({ progress, today }: { progress: Progress; today: string }) {
  const seen = phrases.filter((p) => progress[p.id]);
  if (!seen.length) return null;
  const due = seen.filter((p) => progress[p.id].due <= today).sort((a, b) => progress[a.id].due.localeCompare(progress[b.id].due));
  const soon = seen.filter((p) => progress[p.id].due > today).sort((a, b) => progress[a.id].due.localeCompare(progress[b.id].due)).slice(0, 3);
  return (
    <PaperCard aria-label="Review">
      <Eyebrow>Coming back to</Eyebrow>
      <ol className="m-0 mt-4 grid list-none grid-cols-4 gap-px overflow-hidden rounded-sm border border-rule bg-rule p-0">
        {INTERVALS.map((n, i) => (
          <li key={n} className="bg-page px-3 py-3 text-center">
            <p className="serif m-0 text-[28px] leading-none">{seen.filter((p) => progress[p.id].box === i + 1).length}</p>
            <p className="m-0 mt-1 text-[13px] text-ink-muted">back after {n} {n === 1 ? "day" : "days"}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6">
        {due.length ? (
          <>
            <p className="m-0 text-[17px] font-semibold">Ready to say again</p>
            <ul className="m-0 mt-2 list-none p-0">
              {due.slice(0, 4).map((p) => (
                <li key={p.id} className="border-b border-rule">
                  <InkButton href={`/practice/${p.id}`} variant="text" className="!justify-start gap-4">
                    <span lang="kn" className="kn-display text-[24px] no-underline">{p.kannada}</span>
                    <span className="text-[15px] text-ink-muted">{p.english}</span>
                  </InkButton>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="m-0 text-ink-muted">Nothing is waiting right now.{soon[0] && ` Next up: ${phraseById(soon[0].id)?.english.toLowerCase()}, on ${progress[soon[0].id].due}.`}</p>
        )}
      </div>
    </PaperCard>
  );
}
