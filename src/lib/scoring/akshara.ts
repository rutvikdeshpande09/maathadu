const VIRAMA = 0x0ccd;
const VOWEL_SIGNS: Record<number, string> = {
  0x0cbe: "ಆ", 0x0cbf: "ಇ", 0x0cc0: "ಈ", 0x0cc1: "ಉ", 0x0cc2: "ಊ", 0x0cc3: "ಋ", 0x0cc4: "ೠ",
  0x0cc6: "ಎ", 0x0cc7: "ಏ", 0x0cc8: "ಐ", 0x0cca: "ಒ", 0x0ccb: "ಓ", 0x0ccc: "ಔ",
};
const isConsonant = (c: number) => (c >= 0x0c95 && c <= 0x0cb9) || c === 0x0cde;
const isIndepVowel = (c: number) => c >= 0x0c85 && c <= 0x0c94;
const isSign = (c: number) => c in VOWEL_SIGNS;
const isModifier = (c: number) => c === 0x0c81 || c === 0x0c82 || c === 0x0c83 || c === 0x0cbc || c === 0x0cd5 || c === 0x0cd6;

/** Split a (compact, normalised) string into aksharas: consonant clusters with their vowel sign or modifier. */
export function splitAksharas(text: string): string[] {
  const out: string[] = [];
  let cur = "";
  let prev = 0;
  for (const ch of Array.from(text)) {
    const c = ch.codePointAt(0)!;
    const startsNew = isIndepVowel(c) || (isConsonant(c) && prev !== VIRAMA) || !(c >= 0x0c80 && c <= 0x0cff);
    if (startsNew && cur) { out.push(cur); cur = ""; }
    cur += ch;
    prev = c;
  }
  if (cur) out.push(cur);
  return out;
}

/** Phoneme-level symbols for one akshara: consonant letters and independent-vowel letters. Inherent "ಅ" is explicit. */
export function phonemes(akshara: string): string[] {
  const out: string[] = [];
  let pendingVowel = false;
  const flush = () => { if (pendingVowel) { out.push("ಅ"); pendingVowel = false; } };
  for (const ch of Array.from(akshara)) {
    const c = ch.codePointAt(0)!;
    if (isIndepVowel(c)) { flush(); out.push(ch); }
    else if (isConsonant(c)) { flush(); out.push(ch); pendingVowel = true; }
    else if (c === VIRAMA) { pendingVowel = false; }
    else if (isSign(c)) { pendingVowel = false; out.push(VOWEL_SIGNS[c]); }
    else if (c === 0x0c82) { flush(); out.push("ಂ"); }
    else if (c === 0x0c83) { flush(); out.push("ಃ"); }
    else if (isModifier(c)) { /* candrabindu, nukta, length marks: ignored */ }
    else { flush(); out.push(ch); }
  }
  flush();
  return out;
}
