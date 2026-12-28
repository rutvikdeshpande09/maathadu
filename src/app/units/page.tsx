import Shell from "@/components/Shell";
import UnitsTable from "@/components/UnitsTable";
import Eyebrow from "@/components/ui/Eyebrow";

export default function Page() {
  return (
    <Shell>
      <Eyebrow>Contents</Eyebrow>
      <h1 className="serif m-0 mb-8 mt-1 text-[clamp(36px,6vw,52px)] font-normal leading-[1.1] tracking-[-0.01em]">Units</h1>
      <UnitsTable />
      <p className="mt-6 text-[14px] text-ink-muted">All 8 units are drafted. None has been checked by a fluent speaker yet.</p>
    </Shell>
  );
}
