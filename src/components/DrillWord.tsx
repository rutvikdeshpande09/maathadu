import { splitAksharas } from "@/lib/scoring";
import KannadaPhrase from "./ui/KannadaPhrase";

/** A drill word with the sound being practiced inked in terracotta. Whole aksharas are marked so the script still shapes correctly. */
export default function DrillWord({ word, mark }: { word: string; mark: string }) {
  return (
    <KannadaPhrase as="span" size="md">
      {splitAksharas(word).map((u, i) =>
        u.includes(mark)
          ? <span key={i} className="border-b-[3px] border-terra">{u}</span>
          : <span key={i}>{u}</span>,
      )}
    </KannadaPhrase>
  );
}
