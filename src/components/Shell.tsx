import Link from "next/link";
import Nav from "./Nav";

/**
 * Workbook page: 180px mono margin column plus a wide main column.
 * Mobile: the margin collapses to its one mono line; the longer note moves under the main column.
 */
export default function Shell({
  margin, note, progress, children,
}: { margin?: React.ReactNode; note?: React.ReactNode; progress?: number; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-16 pt-4 md:px-12 md:pt-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-x-6 border-b border-rule md:mb-12">
        <Link href="/" className="wordmark">Maathadu <span lang="kn" className="kn">ಮಾತಾಡು</span></Link>
        <Nav />
      </header>
      <div className="grid gap-6 md:grid-cols-[180px_1fr] md:gap-12">
        <aside className="md:pr-4">
          <div className="label">{margin}</div>
          {typeof progress === "number" && (
            <div aria-hidden className="mt-8 hidden md:block" style={{ width: 1, height: 160, background: "var(--rule)" }}>
              <div style={{ width: 3, marginLeft: -1, height: `${Math.round(progress * 100)}%`, background: "var(--ink)" }} />
            </div>
          )}
          {note && <p className="note mt-8 hidden md:block">{note}</p>}
        </aside>
        <main>
          {children}
          {note && <p className="note mt-12 border-t border-rule pt-4 md:hidden">{note}</p>}
        </main>
      </div>
    </div>
  );
}
