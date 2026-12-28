import Shell from "@/components/Shell";
import ShareCode from "@/components/ShareCode";
import Eyebrow from "@/components/ui/Eyebrow";

export const metadata = { title: "Share with my teacher · Maathadu" };

export default function Page() {
  return (
    <Shell wide>
      <Eyebrow>For my teacher</Eyebrow>
      <h1 className="serif m-0 mb-8 mt-1 text-[clamp(36px,6vw,52px)] font-normal leading-[1.1] tracking-[-0.01em]">Share with my teacher</h1>
      <ShareCode />
    </Shell>
  );
}
