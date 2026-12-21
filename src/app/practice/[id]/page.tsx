import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import Practice from "@/components/Practice";
import { phrases, phraseById, unitById, phrasesInUnit } from "@/lib/content";

export function generateStaticParams() { return phrases.map((p) => ({ id: p.id })); }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const phrase = phraseById(id);
  if (!phrase) notFound();
  const unit = unitById(phrase.unit)!;
  const n = phrasesInUnit(unit.id).findIndex((p) => p.id === id) + 1;
  return (
    <Shell margin={<p className="label">UNIT {unit.number}<br />PHRASE {String(n).padStart(2, "0")}</p>}>
      <Practice phraseId={id} />
    </Shell>
  );
}
