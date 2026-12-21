import Link from "next/link";

/** Workbook page: narrow mono margin column plus a wide main column. On mobile the margin collapses to one line. */
export default function Shell({ margin, children }: { margin?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-6 md:px-12 md:py-12">
      <header className="mb-8 flex flex-wrap items-baseline gap-x-6 gap-y-1 border-b border-rule pb-3">
        <Link href="/" className="link display text-[20px]" style={{ textDecorationThickness: 0 }}>
          Maathadu <span lang="kn" className="kn">ಮಾತಾಡು</span>
        </Link>
        <nav className="label flex gap-5" aria-label="Main">
          <Link href="/" className="link">Today</Link>
          <Link href="/units" className="link">Units</Link>
          <Link href="/print" className="link">This week</Link>
        </nav>
      </header>
      <div className="grid gap-6 md:grid-cols-[180px_1fr] md:gap-12">
        <aside className="label order-first normal-case md:pr-6" style={{ textTransform: "none" }}>{margin}</aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
