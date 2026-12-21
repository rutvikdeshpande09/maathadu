import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import { units, unitById, phrasesInUnit } from "@/lib/content";

export function generateStaticParams() { return units.map((u) => ({ id: u.id })); }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const unit = unitById(id);
  if (!unit) notFound();
  return (
    <Shell margin={<p className="label">UNIT {unit.number}</p>}>
      <h1 className="display" style={{ fontSize: 44, margin: 0 }}>{unit.english}</h1>
      <p lang="kn" className="kn-display" style={{ fontSize: 28, margin: "0 0 24px" }}>{unit.kannada}</p>
      <ol className="border-t border-ink">
        {phrasesInUnit(id).map((p, i) => (
          <li key={p.id} className="grid grid-cols-[32px_1fr] gap-3 border-b border-rule py-4">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 14 }}>{String(i + 1).padStart(2, "0")}</span>
            <Link href={`/practice/${p.id}`} className="row-link">
              <span lang="kn" className="kn-display" style={{ fontSize: 32 }}>{p.kannada}</span>
              <span className="mono-sm">{p.roman}</span>
              <span className="link-text">{p.english}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
