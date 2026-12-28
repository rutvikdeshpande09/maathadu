import Shell from "@/components/Shell";
import CallAjji from "@/components/CallAjji";
import Eyebrow from "@/components/ui/Eyebrow";

export const metadata = { title: "Call Ajji · Maathadu" };

export default function Page() {
  return (
    <Shell>
      <Eyebrow>Practice a conversation</Eyebrow>
      <h1 className="serif m-0 mb-8 mt-1 text-[clamp(36px,6vw,52px)] font-normal leading-[1.1] tracking-[-0.01em]">Call Ajji</h1>
      <CallAjji />
    </Shell>
  );
}
