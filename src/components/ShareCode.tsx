"use client";
import { useState } from "react";
import { phrases } from "@/lib/content";
import { useProgress } from "@/lib/useProgress";
import { buildReport, encodeReport } from "@/lib/share";
import PaperCard from "./ui/PaperCard";
import InkButton from "./ui/InkButton";
import Eyebrow from "./ui/Eyebrow";

/** Make a short code to hand to a teacher. It holds a nickname, a class name, and counts. It is shown here and copied by the learner; nothing is sent. */
export default function ShareCode() {
  const { progress } = useProgress();
  const [nick, setNick] = useState("");
  const [cls, setCls] = useState("");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  const make = (e: React.FormEvent) => {
    e.preventDefault();
    setCode(encodeReport(buildReport(progress, phrases.length, nick, cls)));
    setCopied(false);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); } catch { /* the code is selectable below */ }
  };

  return (
    <div className="space-y-6">
      <PaperCard as="form" onSubmit={make} aria-label="Make a code">
        <Eyebrow>For my teacher</Eyebrow>
        <p className="m-0 mt-3 max-w-[60ch] text-[17px]">
          Make a short code with your nickname and how practice is going. Give it to your teacher, and they can see the whole class at a glance.
        </p>
        <label htmlFor="nick" className="mt-6 block text-[17px] font-semibold">A nickname (not your real name)</label>
        <input id="nick" value={nick} maxLength={20} onChange={(e) => setNick(e.target.value)} autoComplete="off"
          className="mt-2 block min-h-12 w-full max-w-[360px] rounded-md border border-edge bg-paper px-3 text-[18px] text-ink" />
        <label htmlFor="cls" className="mt-5 block text-[17px] font-semibold">Class name, if your teacher gave one</label>
        <input id="cls" value={cls} maxLength={24} onChange={(e) => setCls(e.target.value)} autoComplete="off"
          className="mt-2 block min-h-12 w-full max-w-[360px] rounded-md border border-edge bg-paper px-3 text-[18px] text-ink" />
        <p className="m-0 mt-4 max-w-[60ch] text-[14px] text-ink-muted">
          The code holds only: that nickname, the class name, how many phrases you have said, how many reviews are waiting, how many days you practiced this week, and the names of up to three tricky sounds.
          Nothing is sent anywhere. You copy it and hand it over yourself.
        </p>
        <div className="mt-6"><InkButton type="submit">Make my code</InkButton></div>
      </PaperCard>
      {code && (
        <PaperCard aria-label="Your code">
          <Eyebrow>Your code</Eyebrow>
          <label htmlFor="code" className="sr-only">Your code</label>
          <textarea id="code" readOnly rows={4} value={code} onFocus={(e) => e.currentTarget.select()}
            className="mt-3 block w-full rounded-md border border-edge bg-paper px-3 py-2 font-mono text-[14px] text-ink" />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <InkButton variant="quiet" onClick={copy}>Copy the code</InkButton>
            <span role="status" className="text-[15px] text-ink-muted">{copied ? "Copied." : ""}</span>
          </div>
        </PaperCard>
      )}
    </div>
  );
}
