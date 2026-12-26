import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import Eyebrow from "@/components/ui/Eyebrow";
import KannadaPhrase from "@/components/ui/KannadaPhrase";
import { units, unitById, phrasesInUnit } from "@/lib/content";

export function generateStaticParams() { return units.map((u) => ({ id: u.id })); }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const unit = unitById(id);
  if (!unit) notFound();
  return (
    <Shell>
      <Eyebrow>Unit {unit.number}</Eyebrow>
      <h1 className="serif m-0 mt-1 text-[clamp(36px,6vw,52px)] font-normal leading-[1.1] tracking-[-0.01em]">{unit.english}</h1>
      <KannadaPhrase size="lg" className="mb-8 text-ink-muted">{unit.kannada}</KannadaPhrase>
      <ol className="m-0 list-none border-t border-ink p-0">
        {phrasesInUnit(id).map((p, i) => (
          <li key={p.id} className="border-b border-rule">
            <Link href={`/practice/${p.id}`} className="group grid min-h-11 grid-cols-[32px_1fr] gap-3 py-4 text-ink no-underline">
              <span className="serif text-[18px] text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex flex-wrap items-baseline gap-x-5">
                <KannadaPhrase as="span" size="lg">{p.kannada}</KannadaPhrase>
                <span className="roman text-[18px]">{p.roman}</span>
                <span className="text-[16px] underline decoration-accent decoration-2 underline-offset-4 group-hover:decoration-[3px]">{p.english}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
