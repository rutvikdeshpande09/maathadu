import Shell from "@/components/Shell";
import UnitsTable from "@/components/UnitsTable";
export default function Page() {
  return (
    <Shell margin={<p className="label">UNITS<br />2 OF 8 WRITTEN</p>}>
      <h1 className="display" style={{ fontSize: 44, margin: "0 0 24px" }}>Units</h1>
      <UnitsTable />
    </Shell>
  );
}
