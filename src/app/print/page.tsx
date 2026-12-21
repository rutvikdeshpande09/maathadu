import Shell from "@/components/Shell";
import PrintSheet from "@/components/PrintSheet";
export default function Page() {
  return <Shell margin={<p className="label no-print">THIS WEEK</p>}><PrintSheet /></Shell>;
}
