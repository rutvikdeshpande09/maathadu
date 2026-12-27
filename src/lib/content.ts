import { z } from "zod";
import phrasesJson from "../../content/phrases.json";
import unitsJson from "../../content/units.json";
import contrastsJson from "../../content/contrasts.json";
import noiseJson from "../../content/recognizer-noise.json";
import { buildContrastMap, cuedNoise } from "./scoring";

const Phrase = z.object({
  id: z.string(), kannada: z.string(), roman: z.string(), english: z.string(),
  unit: z.string(), notes: z.string(), verified: z.boolean(),
});
const Unit = z.object({ id: z.string(), number: z.number(), kannada: z.string(), english: z.string(), verified: z.boolean() });
const Contrast = z.object({
  id: z.string(), pair: z.tuple([z.string(), z.string()]), label: z.string(), description: z.string(),
  drills: z.array(z.object({ kannada: z.string(), roman: z.string(), english: z.string(), side: z.enum(["a", "b"]) })),
  cue: z.object({ a: z.string(), b: z.string(), diagram: z.literal("dental-retroflex") }).optional(),
  verified: z.boolean(),
});
const Noise = z.object({ pairs: z.array(z.object({ target: z.string(), heard: z.string() })) });

export const phrases = z.array(Phrase).parse(phrasesJson);
export const units = z.array(Unit).parse(unitsJson);
export const contrasts = z.array(Contrast).parse(contrastsJson);
export const noise = Noise.parse(noiseJson).pairs;
export const contrastMap = buildContrastMap(contrasts);
/** Pairs the microphone cannot tell apart. Ignored when scoring speech, and handled by ear in ListenCompare. */
export const speechBlindPairs = cuedNoise(contrasts);

export const phraseById = (id: string) => phrases.find((p) => p.id === id);
export const unitById = (id: string) => units.find((u) => u.id === id);
export const phrasesInUnit = (unitId: string) => phrases.filter((p) => p.unit === unitId);
export const contrastById = (id: string) => contrasts.find((c) => c.id === id);
