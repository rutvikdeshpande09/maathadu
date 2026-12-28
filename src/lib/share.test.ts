import { describe, it, expect } from "vitest";
import { buildReport, encodeReport, decodeReport, decodeMany, summarize, cleanNickname, sampleReports } from "./share";
import type { Progress } from "./progress";

const prog: Progress = {
  a: { box: 2, due: "2027-01-02", last: "2027-01-01", gotIt: 2, recent: [["l-ll"], ["l-ll"], []] },
  b: { box: 1, due: "2027-01-05", last: "2027-01-01", gotIt: 0, recent: [["dental-retroflex-n"]] },
};

describe("report", () => {
  const r = buildReport(prog, 60, "  Anvi!! ", "Saturday School 2", "2027-01-03");
  it("counts phrases said", () => expect(r.said).toBe(1));
  it("counts due reviews", () => expect(r.due).toBe(1));
  it("ranks the tricky sounds by frequency", () => expect(r.tricky[0]).toBe("l-ll"));
  it("cleans the nickname", () => expect(r.n).toBe("Anvi"));
  it("round-trips through a code", () => expect(decodeReport(encodeReport(r))).toEqual(r));
  it("a code is plain ASCII", () => expect(/^[\x20-\x7e]+$/.test(encodeReport(r))).toBe(true));
});

describe("decode is strict", () => {
  it("rejects text without the prefix", () => expect(decodeReport("hello")).toBeNull());
  it("rejects bad base64", () => expect(decodeReport("MT1.@@@")).toBeNull());
  it("rejects wrong shape", () => expect(decodeReport("MT1." + btoa('{"v":1}'))).toBeNull());
  it("rejects a huge input", () => expect(decodeReport("MT1." + "A".repeat(700))).toBeNull());
  it("re-cleans a nickname that was tampered with", () => {
    const bad = "MT1." + btoa(JSON.stringify({ v: 1, n: "<b>x</b>", c: "", said: 1, total: 5, due: 0, days: 1, tricky: [] }));
    expect(decodeReport(bad)!.n).toBe("bxb");
  });
  it("rejects a tricky id that is not an id", () => {
    const bad = "MT1." + btoa(JSON.stringify({ v: 1, n: "a", c: "", said: 1, total: 5, due: 0, days: 1, tricky: ["<script>"] }));
    expect(decodeReport(bad)).toBeNull();
  });
  it("decodeMany counts bad lines", () => {
    const good = encodeReport(sampleReports(60)[0]);
    const m = decodeMany(`${good}\nnonsense\n\n${good}`);
    expect(m.reports.length).toBe(2);
    expect(m.bad).toBe(1);
  });
});

describe("summarize", () => {
  const s = summarize(sampleReports(60));
  it("counts learners", () => expect(s.learners).toBe(6));
  it("counts who practised this week", () => expect(s.practisedThisWeek).toBe(5));
  it("finds the most common tricky sound", () => expect(s.tricky[0]).toEqual({ id: "dental-retroflex-n", learners: 3 }));
  it("handles an empty class", () => expect(summarize([]).averageSaid).toBe(0));
  it("cleanNickname drops symbols", () => expect(cleanNickname("a-b_c")).toBe("abc"));
});
