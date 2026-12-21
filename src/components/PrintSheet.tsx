"use client";
import { phrases } from "@/lib/content";
import { useProgress } from "@/lib/useProgress";

export default function PrintSheet() {
  const { progress } = useProgress();
  const learned = phrases.filter((p) => (progress[p.id]?.gotIt ?? 0) > 0);
  const list = learned.length ? learned : phrases.slice(0, 6);
  return (
    <div>
      <div className="no-print mb-6">
        <button type="button" className="btn" onClick={() => window.print()}>Print this page</button>
        {!learned.length && <p className="label mt-3" style={{ textTransform: "none" }}>Nothing practiced yet, so this shows the first six greetings.</p>}
      </div>
      <h1 className="display" style={{ fontSize: 44, margin: 0 }}>This week&apos;s phrases to say to Ajji and Ajja</h1>
      <p style={{ margin: "8px 0 24px" }}>Say one phrase each day. Tick the box when you have said it.</p>
      <ol className="border-t border-ink">
        {list.map((p) => (
          <li key={p.id} className="print-row grid grid-cols-[1fr_28px] items-center gap-4 border-b border-rule py-3">
            <div>
              <span lang="kn" className="kn-display" style={{ fontSize: 32 }}>{p.kannada}</span>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 14 }}>{p.roman} <span style={{ fontFamily: "var(--font-sans)", color: "var(--ink-muted)" }}>{p.english}</span></div>
            </div>
            <span aria-hidden className="inline-block h-6 w-6 border border-ink" />
          </li>
        ))}
      </ol>
      <p className="label mt-6" style={{ textTransform: "none" }}>Kannada text is AI-drafted and still needs checking by a fluent speaker.</p>
    </div>
  );
}
