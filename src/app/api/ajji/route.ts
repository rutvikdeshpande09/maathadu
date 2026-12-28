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

  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL;
  if (!key || !model) return scripted();

  const client = new Anthropic({ apiKey: key, timeout: 15_000, maxRetries: 0 });
  let prompt = buildPrompt(allowed, history, clean);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const msg = await client.messages.create({
        model, max_tokens: 200, system: AJJI_PERSONA, messages: [{ role: "user", content: prompt }],
      });
      const block = msg.content.find((b) => b.type === "text");
      const reply = block && block.type === "text" ? parseModelJson(block.text) : null;
      if (reply) {
        const v = validateReply(reply, vocab);
        if (v.ok) return Response.json({ reply, source: "model" });
        prompt += `\n\nYour last reply used words that are not allowed (${v.offending.join(", ") || v.reason}). Try again using only the allowed words.`;
      }
    } catch {
      break; // timeout, auth or network: use the scripted line
    }
  }
  return scripted();
}
