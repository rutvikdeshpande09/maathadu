"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [["/", "Today"], ["/units", "Units"], ["/print", "This week"]] as const;

/** Tab row: the current tab gets the 3px accent bar and heavier weight; others stay plain until hovered. 44px tall targets. */
export default function Nav() {
  const path = usePathname();
  const current = (href: string) => (href === "/" ? path === "/" || path.startsWith("/practice") : path.startsWith(href) || (href === "/units" && path.startsWith("/unit")));
  return (
    <nav aria-label="Main" className="flex gap-6">
      {ITEMS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={current(href) ? "page" : undefined} className={`tab ${current(href) ? "tab-on" : ""}`}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
