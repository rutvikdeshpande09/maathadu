"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [["/", "Today"], ["/sounds", "Sounds"], ["/units", "Units"], ["/call-ajji", "Call Ajji"], ["/print", "Fridge sheet"]] as const;

/** Five tabs. The current page is marked with a heavier weight and a cream rule underneath (orange appears only on hover), never colour alone. */
export default function Nav() {
  const path = usePathname();
  const current = (href: string) =>
    href === "/" ? path === "/" || path.startsWith("/practice")
    : href === "/units" ? path.startsWith("/unit")
    : path.startsWith(href);
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-x-6">
      {ITEMS.map(([href, label]) => {
        const on = current(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`inline-flex min-h-11 items-center text-[15px] text-ink no-underline shadow-[inset_0_-3px_0_transparent] hover:shadow-[inset_0_-2px_0_var(--accent)] ${on ? "font-semibold !shadow-[inset_0_-3px_0_var(--ink)]" : ""}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
