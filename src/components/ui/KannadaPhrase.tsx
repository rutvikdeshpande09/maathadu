import type { ReactNode } from "react";

const SIZES = {
  hero: "clamp(64px, 14vw, 128px)",
  xl: "clamp(44px, 9vw, 76px)",
  lg: "clamp(30px, 6vw, 40px)",
  md: "28px",
  sm: "22px",
} as const;
const LEADING = { hero: 1.3, xl: 1.45, lg: 1.7, md: 1.8, sm: 1.8 } as const;

/** Kannada script at a chosen size. Always lang="kn" with the tall line box so conjuncts and matras never clip. */
export default function KannadaPhrase({
  children, size = "lg", as: Tag = "p", className = "",
}: { children: ReactNode; size?: keyof typeof SIZES; as?: "p" | "span" | "h1" | "h2" | "div"; className?: string }) {
  return (
    <Tag lang="kn" className={`kn-display m-0 text-ink [overflow-wrap:anywhere] ${className}`} style={{ fontSize: SIZES[size], lineHeight: LEADING[size] }}>
      {children}
    </Tag>
  );
}
