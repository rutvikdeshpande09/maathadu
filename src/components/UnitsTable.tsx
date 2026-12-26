"use client";
import Link from "next/link";
import { units, phrasesInUnit } from "@/lib/content";
import { useProgress } from "@/lib/useProgress";
import KannadaPhrase from "./ui/KannadaPhrase";

export default function UnitsTable() {
  const { progress } = useProgress();
  return (
    <ol className="m-0 list-none border-t border-ink p-0">
      {units.map((u) => {
        const ps = phrasesInUnit(u.id);
        const learned = ps.filter((p) => (progress[p.id]?.gotIt ?? 0) > 0).length;
        return (
          <li key={u.id} className="border-b border-rule">
            <Link href={`/unit/${u.id}`} className="group grid min-h-11 grid-cols-[40px_1fr_auto] items-baseline gap-4 py-5 text-ink no-underline">
              <span className="serif text-[20px] text-ink-muted">{String(u.number).padStart(2, "0")}</span>
              <span className="flex flex-wrap items-baseline gap-x-5">
                <KannadaPhrase as="span" size="lg">{u.kannada}</KannadaPhrase>
                <span className="text-[17px] underline decoration-accent decoration-2 underline-offset-4 group-hover:decoration-[3px]">{u.english}</span>
              </span>
              <span className="text-[15px] text-ink-muted">{learned} of {ps.length} said</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
