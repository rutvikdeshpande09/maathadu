"use client";
import Link from "next/link";
import { units, phrasesInUnit } from "@/lib/content";
import { useProgress } from "@/lib/useProgress";

export default function UnitsTable() {
  const { progress } = useProgress();
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">Units and phrases learned</caption>
      <thead>
        <tr className="label border-b border-ink"><th className="py-2 pr-4 font-normal">No.</th><th className="py-2 pr-4 font-normal">Unit</th><th className="py-2 text-right font-normal">Learned / total</th></tr>
      </thead>
      <tbody>
        {units.map((u) => {
          const ps = phrasesInUnit(u.id);
          const learned = ps.filter((p) => (progress[p.id]?.gotIt ?? 0) > 0).length;
          return (
            <tr key={u.id} className="border-b border-rule">
              <td className="py-4 pr-4" style={{ fontFamily: "var(--font-mono)" }}>{String(u.number).padStart(2, "0")}</td>
              <td className="py-4 pr-4">
                <Link href={`/unit/${u.id}`} className="link">
                  <span lang="kn" className="kn-display" style={{ fontSize: 28 }}>{u.kannada}</span>{" "}
                  <span style={{ fontSize: 16 }}>{u.english}</span>
                </Link>
              </td>
              <td className="py-4 text-right" style={{ fontFamily: "var(--font-mono)" }}>{learned} / {ps.length}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
