import { contrastById } from "@/lib/content";
import { sideOf, type ScoreResult } from "@/lib/scoring";
import SoundChip from "./ui/SoundChip";

/** Plain words per sound: what happened, then one small thing to try. Never a number, a grade or a red X. */
export default function FeedbackStrip({ result }: { result: ScoreResult }) {
  const ok = result.verdict === "got it";
  const rows = result.aksharas
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => a.status === "off")
    .map(({ a, i }) => {
      const c = a.contrastId ? contrastById(a.contrastId) : undefined;
      const m = result.flagged.find((x) => x.kind === "sub" && x.index === i);
      const side = c && m?.target ? sideOf(c, m.target) : undefined;
      return {
        text: a.text,
        happened: c ? `This one is easy to swap with its neighbour: ${c.pair[0]} and ${c.pair[1]} are different sounds.` : "This sound came out a little different.",
        tryNext: (c?.cue && side ? c.cue[side] : null) ?? c?.description ?? "Say it again slowly, one sound at a time.",
      };
    });
  return (
    <section aria-label="Feedback" className="settle">
      <h2 className={`serif m-0 text-[28px] font-medium ${ok ? "text-sage" : "text-ink"}`}>
        {ok ? "That sounded clear." : "Almost. A few sounds to try again."}
      </h2>
      {ok && <p className="m-0 mt-2 text-ink-muted">Now say it out loud to someone at home.</p>}
      {rows.length > 0 && (
        <ul className="m-0 mt-5 list-none divide-y divide-rule border-y border-rule p-0">
          {rows.map((r, i) => (
            <li key={i} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[90px_1fr]">
              <SoundChip status="off" className="kn-display self-start justify-self-start text-[30px]"><span lang="kn">{r.text}</span></SoundChip>
              <div>
                <p className="m-0 text-[16px]"><span className="font-semibold">What happened. </span>{r.happened}</p>
                <p className="m-0 mt-1 text-[16px]"><span className="font-semibold text-terra">Try this. </span>{r.tryNext}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
