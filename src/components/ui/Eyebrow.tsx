import type { ReactNode } from "react";

/** Small running head, like the folio at the top of a primer page. */
export default function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`m-0 text-[13px] font-medium uppercase tracking-[0.12em] text-ink-muted ${className}`}>{children}</p>;
}
