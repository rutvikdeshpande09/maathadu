import Shell from "@/components/Shell";
import PaperCard from "@/components/ui/PaperCard";
import Eyebrow from "@/components/ui/Eyebrow";
import KannadaPhrase from "@/components/ui/KannadaPhrase";
import TongueDiagram from "@/components/ui/TongueDiagram";
import DrillWord from "@/components/DrillWord";
import { contrasts } from "@/lib/content";

export const metadata = { title: "Sounds that are easy to swap · Maathadu" };

export default function Page() {
  const list = [...contrasts].sort((a, b) => Number(!!b.cue) - Number(!!a.cue));
  return (
    <Shell wide>
      <Eyebrow>Sounds</Eyebrow>
      <h1 className="serif m-0 mt-1 text-[clamp(36px,6vw,52px)] font-normal leading-[1.1] tracking-[-0.01em]">Sounds that are easy to swap</h1>
      <p className="m-0 mt-3 max-w-[56ch] text-[18px] text-ink-muted">
        Some Kannada sounds sit close together, and it is normal to mix them up. Here is where your tongue goes for each. The word lists are still being checked by a fluent speaker.
      </p>
      <div className="mt-10 space-y-10">
        {list.map((c) => (
          <PaperCard key={c.id} aria-labelledby={c.id}>
            <h2 id={c.id} className="m-0 flex flex-wrap items-baseline gap-x-4">
              <KannadaPhrase as="span" size="xl">{c.pair[0]} <span className="text-edge">/</span> {c.pair[1]}</KannadaPhrase>
              <span className="serif text-[22px] text-ink-muted">{c.label}</span>
            </h2>
            {!c.cue && <p className="m-0 mt-2 max-w-[56ch] text-[17px]">{c.description}</p>}
            <div className="mt-6 grid gap-8 md:grid-cols-2">
              {(["a", "b"] as const).map((side, s) => {
                const mark = c.pair[s];
                const words = c.drills.filter((d) => d.side === side).slice(0, 4);
                return (
                  <div key={side} className="border-t border-ink pt-4">
                    <KannadaPhrase as="p" size="lg" className="text-terra">{mark}</KannadaPhrase>
                    {c.cue && (
                      <div className="mt-2 grid items-center gap-4 sm:grid-cols-[140px_1fr]">
                        <TongueDiagram kind={s === 0 ? "dental" : "retroflex"} label={`Sketch of the tongue: ${c.cue[side]}`} />
                        <p className="m-0 text-[16px]">{c.cue[side]}</p>
                      </div>
                    )}
                    <ul className="m-0 mt-4 list-none divide-y divide-rule border-y border-rule p-0">
                      {words.map((d) => (
                        <li key={d.kannada} className="flex flex-wrap items-baseline gap-x-4 py-2">
                          <span className="min-w-[110px]"><DrillWord word={d.kannada} mark={mark} /></span>
                          <span className="roman text-[17px]">{d.roman}</span>
                          <span className="text-[14px] text-ink-muted">{d.english}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </PaperCard>
        ))}
      </div>
    </Shell>
  );
}
