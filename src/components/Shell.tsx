import Link from "next/link";
import Nav from "./Nav";
import KannadaPhrase from "./ui/KannadaPhrase";

/** Page frame: running head with the wordmark and four tabs, one centered column, a plain honest footer. */
export default function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`mx-auto px-5 pb-16 pt-3 md:px-10 ${wide ? "max-w-[1080px]" : "max-w-[900px]"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:text-paper">Skip to the content</a>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-x-8 border-b border-rule pb-1 md:mb-14">
        <Link href="/" className="flex items-baseline gap-3 py-3 text-ink no-underline">
          <span className="serif text-[26px] leading-none tracking-[-0.01em]">Maathadu</span>
          <KannadaPhrase as="span" size="sm" className="text-ink-muted">ಮಾತಾಡು</KannadaPhrase>
        </Link>
        <Nav />
      </header>
      <main id="main" tabIndex={-1} className="settle outline-none">{children}</main>
      <footer className="mt-20 border-t border-rule pt-5 text-[14px] leading-relaxed text-ink-muted">
        <p className="m-0 max-w-[60ch]">
          Built with AI help. The Kannada here is a draft and is still waiting for a fluent speaker to check it.
          No accounts. Your progress never leaves this device. If you press Speak, your browser sends your voice to its speech service, and Maathadu does not keep it.
        </p>
        <p className="m-0 mt-3 flex flex-wrap gap-x-5">
          <Link href="/share" className="inline-flex min-h-11 items-center text-ink underline decoration-accent decoration-2 underline-offset-4">Share with my teacher</Link>
          <Link href="/teacher" className="inline-flex min-h-11 items-center text-ink underline decoration-accent decoration-2 underline-offset-4">For teachers</Link>
        </p>
      </footer>
    </div>
  );
}
