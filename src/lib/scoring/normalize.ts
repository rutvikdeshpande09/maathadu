/** Normalise recognizer or target text before comparison. */
export function normalize(input: string): string {
  return input
    .normalize("NFC")
    .replace(/[​-‍⁠﻿]/g, "") // ZWSP, ZWNJ, ZWJ, word joiner, BOM
    .replace(/[\p{P}\p{S}]/gu, "") // punctuation and symbols (includes ? ! . , ।)
    .replace(/\s+/g, " ")
    .trim();
}

/** Same as normalize, then drop spaces: alignment ignores word boundaries. */
export function compact(input: string): string {
  return normalize(input).replace(/\s/g, "");
}
