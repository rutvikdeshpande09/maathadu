import { describe, it, expect } from "vitest";
import contrasts from "../../../content/contrasts.json";
import {
  normalize, compact, splitAksharas, phonemes, alignSeq, editDistance,
  buildContrastMap, scorePhrase, detectPatterns, buildDrill, sideOf,
  type Contrast, type Mismatch,
} from "./index";

const C = contrasts as Contrast[];
const map = buildContrastMap(C);
const score = (t: string, h: string, noise = []) => scorePhrase(t, h, map, noise);

describe("normalize", () => {
  it("applies NFC", () => expect(normalize("é")).toBe("é"));
  it("strips ZWJ and ZWNJ", () => expect(normalize("ಕ‍ಕ‌")).toBe("ಕಕ"));
  it("strips ASCII punctuation", () => expect(normalize("ಹೇಗಿದ್ದೀರಾ?")).toBe("ಹೇಗಿದ್ದೀರಾ"));
  it("strips the danda", () => expect(normalize("ನಮಸ್ಕಾರ।")).toBe("ನಮಸ್ಕಾರ"));
  it("collapses whitespace", () => expect(normalize("  ಶುಭ   ರಾತ್ರಿ ")).toBe("ಶುಭ ರಾತ್ರಿ"));
  it("compact drops spaces", () => expect(compact("ಶುಭ ರಾತ್ರಿ")).toBe("ಶುಭರಾತ್ರಿ"));
  it("empty input stays empty", () => expect(normalize("")).toBe(""));
});

describe("aksharas", () => {
  it("splits a simple word", () => expect(splitAksharas("ನಮಸ್ಕಾರ")).toEqual(["ನ", "ಮ", "ಸ್ಕಾ", "ರ"]));
  it("keeps a conjunct with its vowel sign", () => expect(splitAksharas("ಅಜ್ಜಿ")).toEqual(["ಅ", "ಜ್ಜಿ"]));
  it("treats an independent vowel as its own akshara", () => expect(splitAksharas("ಆಟ")).toEqual(["ಆ", "ಟ"]));
  it("attaches anusvara", () => expect(splitAksharas("ತಂದೆ")).toEqual(["ತಂ", "ದೆ"]));
  it("handles a word-final virama", () => expect(splitAksharas("ಲ್")).toEqual(["ಲ್"]));
  it("phonemes: inherent vowel is explicit", () => expect(phonemes("ತ")).toEqual(["ತ", "ಅ"]));
  it("phonemes: vowel sign maps to its vowel", () => expect(phonemes("ತಾ")).toEqual(["ತ", "ಆ"]));
  it("phonemes: conjunct yields both consonants", () => expect(phonemes("ಜ್ಜಿ")).toEqual(["ಜ", "ಜ", "ಇ"]));
  it("phonemes: bare final consonant has no vowel", () => expect(phonemes("ಲ್")).toEqual(["ಲ"]));
});

describe("alignment", () => {
  it("identical strings give distance 0", () => expect(editDistance("ನಮಸ್ಕಾರ", "ನಮಸ್ಕಾರ")).toBe(0));
  it("one insertion is distance 1", () => expect(editDistance("abc", "abxc")).toBe(1));
  it("alignSeq is deterministic", () => {
    expect(alignSeq(["a", "b"], ["b", "a"])).toEqual(alignSeq(["a", "b"], ["b", "a"]));
  });
  it("perfect repeat is 'got it'", () => {
    const r = score("ನಮಸ್ಕಾರ", "ನಮಸ್ಕಾರ");
    expect(r.verdict).toBe("got it");
    expect(r.aksharas.every((a) => a.status === "ok")).toBe(true);
  });
  it("ignores word spacing differences", () => expect(score("ಶುಭ ರಾತ್ರಿ", "ಶುಭರಾತ್ರಿ").verdict).toBe("got it"));
  it("ignores trailing punctuation", () => expect(score("ಹೇಗಿದ್ದೀರಾ?", "ಹೇಗಿದ್ದೀರಾ").verdict).toBe("got it"));
  it("empty heard text marks every akshara off and says again", () => {
    const r = score("ನಮಸ್ಕಾರ", "");
    expect(r.verdict).toBe("again");
    expect(r.aksharas.every((a) => a.status === "off")).toBe(true);
  });
  it("an extra heard akshara is an insertion", () => {
    const r = score("ನಮಸ್ಕಾರ", "ನಮಸ್ಕಾರಾ");
    expect(r.mismatches.some((m) => m.kind === "ins" || m.kind === "sub")).toBe(true);
    expect(r.verdict).toBe("again");
  });
});

describe("contrast detection", () => {
  it("dental ತ vs retroflex ಟ", () => {
    const r = score("ತಲೆ", "ಟಲೆ");
    expect(r.flagged[0]).toMatchObject({ kind: "sub", target: "ತ", heard: "ಟ", contrastId: "dental-retroflex-t" });
  });
  it("is symmetric: ಟ heard as ತ", () => {
    expect(score("ಊಟ", "ಊತ").flagged[0].contrastId).toBe("dental-retroflex-t");
  });
  it("ದ vs ಡ", () => expect(score("ದಿನ", "ಡಿನ").flagged[0].contrastId).toBe("dental-retroflex-d"));
  it("ನ vs ಣ", () => expect(score("ನೀರು", "ಣೀರು").flagged[0].contrastId).toBe("dental-retroflex-n"));
  it("ಕ vs ಖ", () => expect(score("ಕಾಲು", "ಖಾಲು").flagged[0].contrastId).toBe("k-kh"));
  it("ಗ vs ಘ", () => expect(score("ಗಾಳಿ", "ಘಾಳಿ").flagged[0].contrastId).toBe("g-gh"));
  it("short ಅ vs long ಆ via independent vowel", () => {
    expect(score("ಅಮ್ಮ", "ಆಮ್ಮ").flagged[0].contrastId).toBe("a-aa");
  });
  it("short vs long vowel via vowel sign: ತಿ vs ತೀ", () => {
    expect(score("ತಿಂಡಿ", "ತೀಂಡಿ").flagged[0].contrastId).toBe("i-ii");
  });
  it("short ಉ vs long ಊ", () => expect(score("ಉಪ್ಪು", "ಊಪ್ಪು").flagged[0].contrastId).toBe("u-uu"));
  it("ಲ vs ಳ", () => expect(score("ಮಳೆ", "ಮಲೆ").flagged[0].contrastId).toBe("l-ll"));
  it("an unknown substitution is flagged without a contrast", () => {
    const r = score("ನಮಸ್ಕಾರ", "ನಮಸ್ಕಾಲ");
    expect(r.verdict).toBe("again");
    expect(r.flagged[0].contrastId).toBeNull();
  });
  it("marks only the off akshara", () => {
    const r = score("ತಲೆ", "ಟಲೆ");
    expect(r.aksharas.map((a) => a.status)).toEqual(["off", "ok"]);
    expect(r.aksharas[0].contrastId).toBe("dental-retroflex-t");
  });
});

describe("recognizer noise", () => {
  it("a known noise pair is not flagged and the phrase passes", () => {
    const r = score("ತಲೆ", "ಟಲೆ", [{ target: "ತ", heard: "ಟ" }] as never);
    expect(r.flagged).toHaveLength(0);
    expect(r.verdict).toBe("got it");
    expect(r.aksharas[0].status).toBe("ok");
  });
  it("noise is directional: the reverse mismatch is still flagged", () => {
    const r = score("ಊಟ", "ಊತ", [{ target: "ತ", heard: "ಟ" }] as never);
    expect(r.verdict).toBe("again");
  });
  it("raw mismatches are still reported for the eval", () => {
    const r = score("ತಲೆ", "ಟಲೆ", [{ target: "ತ", heard: "ಟ" }] as never);
    expect(r.mismatches).toHaveLength(1);
  });
});

describe("patterns (2 of 3 attempts)", () => {
  const m = (contrastId: string | null): Mismatch => ({ kind: "sub", index: 0, target: "ತ", heard: "ಟ", contrastId });
  it("one mismatch in one attempt is not a pattern", () => expect(detectPatterns([[m("a")]])).toEqual([]));
  it("same contrast in 2 of 3 attempts is a pattern", () => {
    expect(detectPatterns([[m("a")], [], [m("a")]])).toEqual(["a"]);
  });
  it("different contrasts do not combine", () => expect(detectPatterns([[m("a")], [m("b")], []])).toEqual([]));
  it("only the last 3 attempts count", () => {
    expect(detectPatterns([[m("a")], [], [], [m("a")]])).toEqual([]);
  });
  it("two mismatches of one contrast in a single attempt count once", () => {
    expect(detectPatterns([[m("a"), m("a")], [], []])).toEqual([]);
  });
  it("mismatches without a contrast are ignored", () => expect(detectPatterns([[m(null)], [m(null)]])).toEqual([]));
});

describe("drills and content", () => {
  it("every contrast has 6+ drill words on both sides", () => {
    for (const c of C) {
      expect(c.drills.length).toBeGreaterThanOrEqual(6);
      expect(c.drills.some((d) => d.side === "a") && c.drills.some((d) => d.side === "b")).toBe(true);
    }
  });
  it("all content is flagged unverified", () => expect(C.every((c) => c.verified === false)).toBe(true));
  it("drill starts with the missed side and alternates", () => {
    const c = C.find((x) => x.id === "dental-retroflex-t")!;
    const d = buildDrill(c, "a", 4);
    expect(d.map((x) => x.side)).toEqual(["a", "b", "a", "b"]);
  });
  it("sideOf maps phoneme to side", () => {
    const c = C.find((x) => x.id === "dental-retroflex-t")!;
    expect(sideOf(c, "ತ")).toBe("a");
    expect(sideOf(c, "ಟ")).toBe("b");
  });
});

import { pickBest } from "./index";

describe("pickBest (recognizer alternatives)", () => {
  it("returns null with no candidates", () => expect(pickBest("ಟಾಟಾ", [], map)).toBeNull());
  it("ignores blank candidates", () => expect(pickBest("ಟಾಟಾ", ["", "  "], map)).toBeNull());
  it("top guess correct: no alternative used", () => {
    const p = pickBest("ಟಾಟಾ", ["ಟಾಟಾ", "ತಟ"], map)!;
    expect(p.result.verdict).toBe("got it");
    expect(p.usedAlternative).toBe(false);
  });
  it("target in the alternatives counts as correct", () => {
    const p = pickBest("ಟಾಟಾ", ["ತಟ", "ಟಾಟಾ", "ಪಾಠ"], map)!;
    expect(p.result.verdict).toBe("got it");
    expect(p.usedAlternative).toBe(true);
    expect(p.heard).toBe("ಟಾಟಾ");
  });
  it("no match anywhere: scores the top guess", () => {
    const p = pickBest("ಟಾಟಾ", ["ತಟ", "ಪಾಠ"], map)!;
    expect(p.result.verdict).toBe("again");
    expect(p.heard).toBe("ತಟ");
    expect(p.usedAlternative).toBe(false);
  });
  it("ignores punctuation in the target", () => {
    expect(pickBest("ಹೇಗಿದ್ದೀರಾ?", ["ಹೇಗಿದ್ದೀರಾ"], map)!.result.verdict).toBe("got it");
  });
});

import { soundsInPhrase, cuedNoise } from "./index";

describe("soundsInPhrase / cuedNoise", () => {
  it("finds retroflex ಣ and dental ನ in ಅಣ್ಣ phrase", () => {
    const s = soundsInPhrase("ನನಗೆ ಒಬ್ಬ ಅಣ್ಣ ಇದ್ದಾನೆ", C).find((x) => x.contrast.id === "dental-retroflex-n")!;
    expect(s.words.b).toEqual(["ಅಣ್ಣ"]);
    expect(s.words.a).toEqual(["ನನಗೆ", "ಇದ್ದಾನೆ"]);
    expect(s.focus).toBe("b");
  });
  it("finds ಳ in ಇದ್ದಾಳೆ", () => {
    const s = soundsInPhrase("ನನಗೆ ಒಬ್ಬ ಅಕ್ಕ ಇದ್ದಾಳೆ", C).find((x) => x.contrast.id === "l-ll")!;
    expect(s.words.b).toEqual(["ಇದ್ದಾಳೆ"]);
  });
  it("ignores contrasts without a cue (vowel length, aspiration)", () => {
    const ids = soundsInPhrase("ಅಮ್ಮ ಕಾಲು", C).map((x) => x.contrast.id);
    expect(ids).not.toContain("a-aa");
    expect(ids).not.toContain("k-kh");
  });
  it("a phrase with none returns []", () => expect(soundsInPhrase("ಶುಭ", C).length).toBe(0));
  it("a recognizer swap inside a cued pair is ignored, other errors are not", () => {
    const n = cuedNoise(C);
    expect(scorePhrase("ಅಣ್ಣ", "ಅನ್ನ", map, n).verdict).toBe("got it");
    expect(scorePhrase("ಅಣ್ಣ", "ಅಕ್ಕ", map, n).verdict).toBe("again");
  });
});
