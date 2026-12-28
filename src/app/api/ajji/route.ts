import Anthropic from "@anthropic-ai/sdk";
import { phrases } from "@/lib/content";
import {
  AjjiRequest, allowedPhrases, vocabularyOf, cleanLearnerInput, validateReply, parseModelJson,
  scriptedReply, buildPrompt, AJJI_PERSONA, MAX_TURNS,
} from "@/lib/ajji";

// Best-effort limiter (per server instance) so a stranger cannot run up the bill.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return Response.json({ error: "slow down" }, { status: 429 });

  const parsed = AjjiRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });
  const { unitId, learnedIds, history, learner } = parsed.data;

  const unitPhrases = phrases.filter((p) => p.unit === unitId);
  if (unitPhrases.length === 0) return Response.json({ error: "unknown unit" }, { status: 400 });
  const clean = cleanLearnerInput(learner);
  if (!clean) return Response.json({ error: "Please answer in Kannada letters." }, { status: 422 });

  const turn = history.filter((h) => h.role === "learner").length;
  if (turn >= MAX_TURNS) return Response.json({ error: "conversation is over" }, { status: 400 });

  const allowed = allowedPhrases(phrases, unitId, learnedIds);
  const vocab = vocabularyOf(allowed);
  const scripted = () => Response.json({ reply: scriptedReply(unitPhrases, turn + 1), source: "scripted" });

  const ask = pickProvider();
  if (!ask) return scripted();

  let prompt = buildPrompt(allowed, history, clean);
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await ask(prompt).catch(() => null);
    if (text === null) break; // timeout, auth or network: use the scripted line
    const reply = parseModelJson(text);
    if (reply) {
      const v = validateReply(reply, vocab);
      if (v.ok) return Response.json({ reply, source: "model" });
      prompt += `\n\nYour last reply used words that are not allowed (${v.offending.join(", ") || v.reason}). Try again using only the allowed words.`;
    }
  }
  return scripted();
}

type Ask = (prompt: string) => Promise<string | null>;

/** Which AI service to use, from environment variables (server only). Anthropic if configured, otherwise Google Gemini, otherwise none. */
function pickProvider(): Ask | null {
  const aKey = process.env.ANTHROPIC_API_KEY, aModel = process.env.ANTHROPIC_MODEL;
  if (aKey && aModel) {
    const client = new Anthropic({ apiKey: aKey, timeout: 15_000, maxRetries: 0 });
    return async (prompt) => {
      const msg = await client.messages.create({ model: aModel, max_tokens: 200, system: AJJI_PERSONA, messages: [{ role: "user", content: prompt }] });
      const block = msg.content.find((b) => b.type === "text");
      return block && block.type === "text" ? block.text : "";
    };
  }
  const gKey = process.env.GEMINI_API_KEY, gModel = process.env.GEMINI_MODEL;
  if (gKey && gModel) {
    const base = process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com";
    return async (prompt) => {
      const res = await fetch(`${base}/v1beta/models/${encodeURIComponent(gModel)}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": gKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: AJJI_PERSONA }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 600, temperature: 0.4, responseMimeType: "application/json" },
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      return data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    };
  }
  return null;
}
