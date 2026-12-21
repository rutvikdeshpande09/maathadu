import { contrastById } from "@/lib/content";
import type { ScoreResult } from "@/lib/scoring";

/** Each akshara gets a 2px --ok or --off underline plus a plain label for what to fix. Never a number. */
export default function FeedbackStrip({ result }: { result: ScoreResult }) {
  const notes = result.aksharas
    .filter((a) => a.status === "off")
    .map((a) => {
      const c = a.contrastId ? contrastById(a.contrastId) : undefined;
      return { text: a.text, label: c ? `${c.pair[0]} vs ${c.pair[1]}: ${c.description}` : "this sound was different, say it again slowly" };
    });
  return (
    <section aria-label="Feedback" className="fade-in">
      <p lang="kn" className="kn-display" style={{ fontSize: 44, margin: 0 }}>
        {result.aksharas.map((a, i) => (
          <span key={i} className={a.status === "ok" ? "mark-ok" : "mark-off"}>
            {a.text}
            <span className="sr-only">{a.status === "ok" ? " (got it)" : " (again)"}</span>
          </span>
        ))}
      </p>
      <p className="mt-3" style={{ fontFamily: "var(--font-mono)", fontSize: 14, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        <span style={{ color: result.verdict === "got it" ? "var(--ok)" : "var(--off)" }}>{result.verdict}</span>
      </p>
      {notes.map((n, i) => (
        <p key={i} className="label mt-2" style={{ textTransform: "none", color: "var(--off)" }}>
          <span lang="kn" className="kn">{n.text}</span> → {n.label}
        </p>
      ))}
    </section>
  );
}
