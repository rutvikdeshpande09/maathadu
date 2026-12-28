import Shell from "@/components/Shell";
import TeacherBoard from "@/components/TeacherBoard";
import Eyebrow from "@/components/ui/Eyebrow";

export const metadata = { title: "For teachers · Maathadu" };

export default function Page() {
  return (
    <Shell wide>
      <Eyebrow>See the whole class</Eyebrow>
      <h1 className="serif m-0 mb-8 mt-1 text-[clamp(36px,6vw,52px)] font-normal leading-[1.1] tracking-[-0.01em]">For teachers</h1>
      <TeacherBoard />
    </Shell>
  );
}
