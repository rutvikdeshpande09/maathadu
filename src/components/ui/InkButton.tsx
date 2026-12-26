import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "quiet" | "text";
type Common = { variant?: Variant; className?: string; children: ReactNode };
type AsLink = Common & { href: string };
type AsButton = Common & { href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>;

const base = "inline-flex items-center justify-center gap-2 font-medium leading-tight transition-[transform,box-shadow,background-color] duration-150";
const styles: Record<Variant, string> = {
  // Letterpress: a hard 2px edge underneath, pressed down 1px on activation.
  primary: `${base} min-h-12 rounded-md border border-accent-press bg-accent px-6 py-3 text-[17px] text-paper shadow-[0_2px_0_var(--accent-press)] hover:bg-accent-press active:translate-y-px active:shadow-[0_1px_0_var(--accent-press)] disabled:cursor-not-allowed disabled:border-edge disabled:bg-paper-2 disabled:text-ink-muted disabled:shadow-none`,
  quiet: `${base} min-h-12 rounded-md border border-edge bg-page px-5 py-3 text-[16px] text-ink shadow-[0_2px_0_var(--rule)] hover:border-ink active:translate-y-px active:shadow-[0_1px_0_var(--rule)] disabled:cursor-not-allowed disabled:text-ink-muted disabled:shadow-none aria-pressed:border-ink aria-pressed:bg-paper-2 aria-pressed:font-semibold`,
  text: `${base} min-h-11 text-[16px] text-ink underline decoration-accent decoration-2 underline-offset-4 hover:decoration-[3px]`,
};

export default function InkButton(props: AsLink | AsButton) {
  const { variant = "primary", className = "", children } = props;
  const cls = `${styles[variant]} ${className}`;
  if (props.href !== undefined) return <Link href={props.href} className={cls}>{children}</Link>;
  const { variant: _v, className: _c, children: _ch, href: _h, ...rest } = props;
  void _v; void _c; void _ch; void _h;
  return <button type="button" className={cls} {...rest}>{children}</button>;
}
