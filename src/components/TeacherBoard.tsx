"use client";
import { useState } from "react";
import { phrases, contrastById } from "@/lib/content";
import { decodeMany, summarize, sampleReports, type Report } from "@/lib/share";
import PaperCard from "./ui/PaperCard";
import InkButton from "./ui/InkButton";
import Eyebrow from "./ui/Eyebrow";

/** Class view built entirely in the browser from codes the learners hand over. Nothing is uploaded or stored. */
export default function TeacherBoard() {
  const [text, setText] = useState("");
  const [reports, setReports] = useState<Report[] | null>(null);
  const [bad, setBad] = useState(0);
  const [sample, setSample] = useState(false);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const m = decodeMany(text);
    setReports(m.reports); setBad(m.bad); setSample(false);
  };
  const loadSample = () => { setReports(sampleReports(phrases.length)); setBad(0); setSample(true); };
  const s = reports ? summarize(reports) : null;

  return (
    <div className="space-y-6">
      <PaperCard as="form" onSubmit={add} aria-label="Paste codes">
        <Eyebrow>Teacher view</Eyebrow>
        <label htmlFor="codes" className="mt-3 block text-[17px] font-semibold">Paste your learners&apos; codes, one on each line</label>
        <textarea id="codes" rows={6} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false}
          className="mt-2 block w-full rounded-md border border-edge bg-paper px-3 py-2 font-mono text-[14px] text-ink" />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <InkButton type="submit" disabled={!text.trim()}>Add up the class</InkButton>
          <InkButton variant="text" onClick={loadSample}>See an example class</InkButton>
        </div>
        <p className="m-0 mt-4 max-w-[62ch] text-[14px] text-ink-muted">
          This page works in your browser only. The codes are not uploaded or saved, and closing the page clears them. Learners use nicknames, so you will need to know who is who.
        </p>
      </PaperCard>

      {s && reports && (
        <>
          {sample && <p className="m-0 border-l-[3px] border-mark pl-4 text-[16px]">This is an invented example class, not real learners.</p>}
          {bad > 0 && <p role="alert" className="m-0 text-[16px]">{bad} line{bad === 1 ? "" : "s"} could not be read, so {bad === 1 ? "it was" : "they were"} skipped. Ask the learner to make a new code.</p>}
          <PaperCard aria-label="Class summary">
            <Eyebrow>The class at a glance</Eyebrow>
            <dl className="m-0 mt-4 grid gap-6 md:grid-cols-4">
              {[["Learners", s.learners], ["Practiced this week", s.practisedThisWeek], ["Average phrases said", s.averageSaid], ["With reviews waiting", s.needReview]].map(([k, v]) => (
                <div key={k as string} className="border-t border-ink pt-3">
                  <dt className="text-[14px] text-ink-muted">{k}</dt>
                  <dd className="serif m-0 text-[36px]">{v}</dd>
                </div>
              ))}
            </dl>
            <h2 className="serif m-0 mt-8 text-[22px] font-medium">Sounds to work on together</h2>
            {s.tricky.length === 0 ? <p className="m-0 mt-2 text-[16px] text-ink-muted">No tricky sounds reported yet.</p> : (
              <ol className="m-0 mt-3 list-none divide-y divide-rule border-y border-rule p-0">
                {s.tricky.map((t) => (
                  <li key={t.id} className="flex flex-wrap items-baseline justify-between gap-3 py-3">
                    <span className="text-[17px]">{contrastById(t.id)?.label ?? t.id}</span>
                    <span className="text-[15px] text-ink-muted">{t.learners} of {s.learners} learners</span>
                  </li>
                ))}
              </ol>
            )}
          </PaperCard>
          <PaperCard aria-label="Each learner">
            <Eyebrow>Each learner</Eyebrow>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-[16px]">
                <caption className="sr-only">Practice summary for each learner</caption>
                <thead><tr className="border-b border-ink text-[14px] text-ink-muted">
                  <th scope="col" className="py-2 pr-4 font-medium">Nickname</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Phrases said</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Days this week</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Reviews waiting</th>
                  <th scope="col" className="py-2 font-medium">Tricky sounds</th>
                </tr></thead>
                <tbody>
                  {reports.map((r, i) => (
                    <tr key={i} className="border-b border-rule">
                      <th scope="row" className="py-3 pr-4 font-medium">{r.n || "No nickname"}</th>
                      <td className="py-3 pr-4">{r.said} of {r.total}</td>
                      <td className="py-3 pr-4">{r.days}</td>
                      <td className="py-3 pr-4">{r.due}</td>
                      <td className="py-3">{r.tricky.map((id) => contrastById(id)?.label ?? id).join(", ") || "None"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PaperCard>
        </>
      )}
    </div>
  );
}
