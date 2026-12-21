import { contrastById } from "@/lib/content";
import type { ScoreResult } from "@/lib/scoring";

/** Verdict word plus a plain note per missed sound. The marks themselves sit on the big phrase. Never a number. */
export default function FeedbackStrip({ result }: { result: ScoreResult }) {
  const notes = result.aksharas.filter((a) => a.status === "off").map((a) => {
    const c = a.contrastId ? contrastById(a.contrastId) : undefined;
    return { text: a.text, label: c ? `${c.pair[0]} vs ${c.pair[1]}. ${c.description}` : "This sound was different. Say it again, slowly." };
  });
  const ok = result.verdict === "got it";
  return (
    <section aria-label="Feedback" className="fade-in border-t border-rule pt-6">
      <p className="verdict" style={{ color: ok ? "var(--ok)" : "var(--off)" }}>{result.verdict}</p>
      {notes.map((n, i) => (
        <p key={i} className="feedback-note">
          <span lang="kn" className="kn" style={{ fontSize: 20 }}>{n.text}</span>
          <span>{n.label}</span>
        </p>
      ))}
    </section>
  );
}
