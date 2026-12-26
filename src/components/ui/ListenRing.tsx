export type RingState = "idle" | "listening" | "checking";

/** A quiet ring. Idle: still. Listening/checking: it slowly breathes. Under reduced motion it simply holds still. */
export default function ListenRing({ state, label }: { state: RingState; label: string }) {
  const live = state !== "idle";
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-4">
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden className={live ? "ring" : ""}>
        <circle cx="28" cy="28" r="24" fill="none" stroke="var(--rule)" strokeWidth="2" />
        <circle cx="28" cy="28" r="17" fill="none" stroke={live ? "var(--indigo)" : "var(--edge)"} strokeWidth="2" />
        <circle cx="28" cy="28" r="5" fill={live ? "var(--indigo)" : "var(--edge)"} />
      </svg>
      <span className="text-[15px] text-ink-muted">{label}</span>
    </div>
  );
}
