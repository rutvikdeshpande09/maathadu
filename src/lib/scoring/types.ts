export type Contrast = {
  id: string;
  pair: [string, string];
  label: string;
  description: string;
  drills: { kannada: string; roman: string; english: string; side: "a" | "b" }[];
  cue?: { a: string; b: string; diagram: "dental-retroflex" };
  verified: boolean;
};

export type Mismatch = {
  kind: "sub" | "ins" | "del";
  /** index of the target akshara (for ins: the index it was inserted before) */
  index: number;
  target: string | null; // target phoneme (null for ins)
  heard: string | null; // heard phoneme (null for del)
  /** id of the known contrast, if this substitution matches one */
  contrastId: string | null;
};

export type AksharaResult = { text: string; status: "ok" | "off"; contrastId: string | null };

export type ScoreResult = {
  aksharas: AksharaResult[];
  mismatches: Mismatch[];
  /** mismatches that survive recognizer-noise filtering */
  flagged: Mismatch[];
  /** "got it" when nothing is flagged, otherwise "again" */
  verdict: "got it" | "again";
};

export type NoisePair = { target: string; heard: string };
