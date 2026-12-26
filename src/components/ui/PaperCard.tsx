import type { ElementType, ReactNode } from "react";

/** One lifted page of the workbook: hairline edge, a faint stacked-sheet shadow, no blur. */
export default function PaperCard({
  as: Tag = "section", className = "", children, ...rest
}: { as?: ElementType; className?: string; children: ReactNode } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={`rounded-md border border-rule bg-page p-6 shadow-[0_1px_0_var(--rule),0_4px_0_-1px_var(--page),0_5px_0_-1px_var(--rule)] md:p-10 ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
