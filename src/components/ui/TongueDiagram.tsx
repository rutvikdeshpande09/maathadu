/**
 * Simplified side-on sketch of the mouth, tongue only. Not anatomy: it shows where the TIP goes.
 * dental: tip touches the back of the top teeth. retroflex: tip curls back toward the roof of the mouth.
 * Needs a fluent speaker's check (listed in content/REVIEW_LIST.md).
 */
export default function TongueDiagram({ kind, label }: { kind: "dental" | "retroflex"; label: string }) {
  const tongue =
    kind === "dental"
      ? "M168 112 C140 112 104 108 74 96 C56 89 44 78 40 62 L52 58 C58 70 74 76 96 80 C124 85 150 88 168 92 Z"
      : "M168 112 C140 112 108 108 84 98 C66 90 58 76 64 62 C68 52 82 46 96 50 L92 60 C84 60 78 64 80 72 C84 82 108 86 130 88 C148 90 160 90 168 92 Z";
  return (
    <svg viewBox="0 0 200 130" role="img" aria-label={label} className="h-auto w-full max-w-[220px]">
      {/* roof of the mouth, front to back */}
      <path d="M30 40 C60 24 120 18 184 34" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
      {/* top teeth */}
      <path d="M26 40 L26 62 L40 62 L40 40 Z" fill="var(--page)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      {/* floor of the mouth */}
      <path d="M30 108 C80 122 130 124 184 118" fill="none" stroke="var(--edge)" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 6" />
      <path d={tongue} fill="var(--terra)" fillOpacity="0.16" stroke="var(--terra)" strokeWidth="2.5" strokeLinejoin="round" />
      {/* where the tip lands */}
      <circle cx={kind === "dental" ? 43 : 84} cy={kind === "dental" ? 60 : 52} r="4" fill="var(--terra)" />
    </svg>
  );
}
