import { describe, it, expect } from "vitest";
import { record, pickToday, weekly, addDays, isDue, humanDate, INTERVALS } from "./progress";

const T = "2027-01-04";
describe("leitner review", () => {
  it("intervals are 1, 3, 7, 14 days", () => expect([...INTERVALS]).toEqual([1, 3, 7, 14]));
  it("first success goes to box 1, due tomorrow", () => {
    const p = record({}, "a", true, [], T);
    expect(p.a).toMatchObject({ box: 1, due: "2027-01-05", gotIt: 1 });
  });
  it("repeated success climbs the boxes", () => {
    let p = record({}, "a", true, [], T);
    p = record(p, "a", true, [], "2027-01-05"); expect(p.a.due).toBe("2027-01-08");
    p = record(p, "a", true, [], "2027-01-08"); expect(p.a.due).toBe("2027-01-15");
    p = record(p, "a", true, [], "2027-01-15"); expect(p.a.due).toBe("2027-01-29");
    p = record(p, "a", true, [], "2027-01-29"); expect(p.a.box).toBe(4);
  });
  it("'again' sends the phrase back to box 1", () => {
    let p = record({}, "a", true, [], T);
    p = record(p, "a", true, [], T);
    p = record(p, "a", false, ["x"], T);
    expect(p.a.box).toBe(1);
  });
  it("keeps only the last 3 attempts of flagged contrasts", () => {
    let p = {};
    for (const c of [["a"], ["b"], ["c"], ["d"]]) p = record(p, "x", false, c, T);
    expect((p as never as Record<string, { recent: string[][] }>).x.recent).toEqual([["b"], ["c"], ["d"]]);
  });
  it("addDays crosses month and year", () => expect(addDays("2026-12-31", 1)).toBe("2027-01-01"));
  it("isDue is true for unseen phrases and past due dates", () => {
    expect(isDue(undefined, T)).toBe(true);
    expect(isDue({ box: 1, due: "2027-01-03", last: T, gotIt: 0, recent: [] }, T)).toBe(true);
    expect(isDue({ box: 1, due: "2027-01-05", last: T, gotIt: 0, recent: [] }, T)).toBe(false);
  });
  it("pickToday prefers the oldest due review", () => {
    let p = record({}, "a", true, [], "2027-01-01");
    p = record(p, "b", true, [], "2027-01-02");
    expect(pickToday(["a", "b", "c"], p, T)).toBe("a");
  });
  it("pickToday falls back to the next unseen phrase", () => {
    const p = record({}, "a", true, [], T);
    expect(pickToday(["a", "b"], p, T)).toBe("b");
  });
  it("pickToday returns null when everything is seen and nothing is due", () => {
    const p = record({}, "a", true, [], T);
    expect(pickToday(["a"], p, T)).toBeNull();
  });
  it("weekly counts distinct days and phrases said aloud", () => {
    let p = record({}, "a", true, [], "2027-01-02");
    p = record(p, "b", true, [], "2027-01-03");
    p = record(p, "c", false, ["x"], "2027-01-03");
    expect(weekly(p, T)).toEqual({ days: 2, phrases: 2 });
  });
  it("humanDate says today, yesterday, N days ago", () => {
    expect(humanDate(T, T)).toBe("today");
    expect(humanDate("2027-01-03", T)).toBe("yesterday");
    expect(humanDate("2026-12-31", T)).toBe("4 days ago");
    expect(humanDate("2026-11-01", T)).toBe("2026-11-01");
  });
});
