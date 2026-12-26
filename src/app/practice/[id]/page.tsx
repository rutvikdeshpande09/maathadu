import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import Practice from "@/components/Practice";
import Eyebrow from "@/components/ui/Eyebrow";
import { phrases, phraseById, unitById, phrasesInUnit } from "@/lib/content";

export function generateStaticParams() { return phrases.map((p) => ({ id: p.id })); }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const phrase = phraseById(id);
  if (!phrase) notFound();
  const unit = unitById(phrase.unit)!;
  const list = phrasesInUnit(unit.id);
  const n = list.findIndex((p) => p.id === id) + 1;
  return (
    <Shell>
      <Eyebrow className="mb-4">Unit {unit.number} · {unit.english} · phrase {n} of {list.length}</Eyebrow>
      <Practice phraseId={id} />
    </Shell>
  );
}
