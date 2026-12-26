import type { ReactNode } from "react";

/** A sound or syllable inked on the page. Clear = sage underline; "again" = a dashed terracotta teacher's mark. Never an X, never a number. */
export default function SoundChip({
  status = "plain", children, className = "",
}: { status?: "ok" | "off" | "plain"; children: ReactNode; className?: string }) {
  const look =
    status === "ok" ? "border-b-[3px] border-sage"
    : status === "off" ? "border-b-[3px] border-dashed border-terra bg-terra/10"
    : "border-b-[3px] border-transparent";
  return (
    <span className={`inline-block rounded-t-sm px-[0.06em] ${look} ${className}`}>
      {children}
      {status !== "plain" && <span className="sr-only">{status === "ok" ? " (clear)" : " (try again)"}</span>}
    </span>
  );
}
