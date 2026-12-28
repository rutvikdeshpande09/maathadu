"use client";
import { useRef, useState } from "react";
import { units, phrases, phrasesInUnit } from "@/lib/content";
import { MAX_TURNS, scriptedReply, type AjjiReply } from "@/lib/ajji";
import { useProgress } from "@/lib/useProgress";
import { useSpeechSupported, useListen, LISTEN_MESSAGES } from "@/lib/useSpeech";
import HearButton from "./HearButton";
import KannadaPhrase from "./ui/KannadaPhrase";
import PaperCard from "./ui/PaperCard";
import InkButton from "./ui/InkButton";
import Eyebrow from "./ui/Eyebrow";
import ListenRing from "./ui/ListenRing";

type Line = { who: "ajji" | "learner"; kannada: string; roman?: string; english?: string; source?: "model" | "scripted" };

/**
 * A short practice call, five turns. Ajji only uses words from the unit (plus phrases the learner has already said),
 * and every line is checked on the server before it reaches the screen. If the model is unavailable or breaks the rules,
 * Ajji says a fixed line from the unit instead and the screen says so.
 */
export default function CallAjji() {
  const { progress } = useProgress();
  const [unitId, setUnitId] = useState(units[0].id);
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [started, setStarted] = useState(false);
  const speechOk = useSpeechSupported();
  const logRef = useRef<HTMLOListElement>(null);

  const unitPhrases = phrasesInUnit(unitId);
  const turns = lines.filter((l) => l.who === "learner").length;
  const done = turns >= MAX_TURNS;

  const start = () => {
    const open = scriptedReply(unitPhrases, 0);
    setLines([{ who: "ajji", ...open, source: "scripted" }]);
    setStarted(true); setNote(""); setText("");
  };

  const send = async (said: string) => {
    if (!said.trim() || busy) return;
    setBusy(true); setNote("");
    const history = lines.map((l) => ({ role: l.who, kannada: l.kannada }));
    const learnedIds = phrases.filter((p) => (progress[p.id]?.gotIt ?? 0) > 0).map((p) => p.id);
    try {
      const res = await fetch("/api/ajji", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId, learnedIds, history, learner: said }),
      });
      const data = await res.json();
      if (!res.ok) { setNote(data.error ?? "Something went wrong. Try again."); return; }
      const reply = data.reply as AjjiReply;
      setLines((ls) => [...ls, { who: "learner", kannada: said }, { who: "ajji", ...reply, source: data.source }]);
      setText("");
      setTimeout(() => logRef.current?.lastElementChild?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
    } catch {
      setNote("Ajji could not be reached. Check your connection and try again.");
    } finally { setBusy(false); }
  };

  const listen = useListen((c) => { if (c[0]) send(c[0]); });
  const listening = listen.state === "listening";

  if (!started) {
    return (
      <PaperCard>
        <Eyebrow>Before you call</Eyebrow>
        <p className="m-0 mt-3 max-w-[60ch] text-[18px]">
          Ajji answers in short Kannada, using only words from the unit you pick and phrases you have already said. The call is five turns, then you see a summary.
        </p>
        <label htmlFor="unit" className="mt-6 block text-[17px] font-semibold">Pick a unit</label>
        <select id="unit" value={unitId} onChange={(e) => setUnitId(e.target.value)}
          className="mt-2 block min-h-12 w-full max-w-[420px] rounded-md border border-edge bg-paper px-3 text-[17px] text-ink">
          {units.map((u) => <option key={u.id} value={u.id}>{u.number}. {u.english}</option>)}
        </select>
        <div className="mt-8"><InkButton onClick={start}>Start the call</InkButton></div>
        <p className="m-0 mt-6 max-w-[62ch] text-[14px] text-ink-muted">
          Ajji is an AI, not a person. Her lines are made from words you already know and are checked by the app, but a fluent speaker has not reviewed them.
          What you say is sent to an AI service (Anthropic or Google, depending on how this site is set up) to get her reply, and Maathadu does not keep it.
          The lines are short, have no name or account attached, and if the service is Google&apos;s free one, Google may use them to improve its products.
        </p>
      </PaperCard>
    );
  }

  return (
    <div className="space-y-6">
      <PaperCard>
        <Eyebrow>Call with Ajji · {units.find((u) => u.id === unitId)?.english} · turn {Math.min(turns + 1, MAX_TURNS)} of {MAX_TURNS}</Eyebrow>
        <ol ref={logRef} className="m-0 mt-4 list-none space-y-6 p-0" aria-live="polite" aria-label="Conversation">
          {lines.map((l, i) => (
            <li key={i} className={l.who === "learner" ? "border-l-[3px] border-indigo pl-4" : ""}>
              <p className="m-0 text-[13px] font-medium uppercase tracking-[0.12em] text-ink-muted">{l.who === "ajji" ? "Ajji" : "You"}</p>
              <KannadaPhrase size="lg">{l.kannada}</KannadaPhrase>
              {l.roman && <p className="roman m-0 text-[19px]">{l.roman}</p>}
              {l.english && <p className="m-0 text-[16px] text-ink-muted">{l.english}</p>}
              {l.who === "ajji" && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <HearButton text={l.kannada} label="Hear Ajji" />
                  {l.source === "scripted" && i > 0 && <span className="text-[13px] text-ink-muted">A fixed line from the unit (the AI was not used this time).</span>}
                </div>
              )}
            </li>
          ))}
          {busy && <li><ListenRing state="checking" label="Ajji is thinking…" /></li>}
        </ol>
      </PaperCard>

      {!done ? (
        <PaperCard aria-label="Your turn">
          <Eyebrow>Your turn</Eyebrow>
          <p className="m-0 mt-3 text-[17px] font-semibold">Tap a phrase you can say back to her</p>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">Say it out loud first, then tap it. Or answer in your own Kannada below.</p>
          <ul className="m-0 mt-3 grid list-none gap-3 p-0 md:grid-cols-2">
            {unitPhrases.map((p) => (
              <li key={p.id}>
                <button type="button" disabled={busy || listening} onClick={() => send(p.kannada)}
                  className="block min-h-12 w-full rounded-md border border-edge bg-page px-4 py-3 text-left text-ink shadow-[0_2px_0_var(--rule)] hover:border-ink disabled:text-ink-muted">
                  <span lang="kn" className="kn text-[22px]">{p.kannada}</span>
                  <span className="block text-[14px] text-ink-muted">{p.english}</span>
                </button>
              </li>
            ))}
          </ul>
          <form className="mt-8" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <label htmlFor="own" className="block text-[17px] font-semibold">Or type your own answer, in Kannada letters</label>
            <textarea id="own" lang="kn" rows={2} value={text} maxLength={80} disabled={busy || listening} onChange={(e) => setText(e.target.value)}
              className="kn mt-2 block w-full rounded-md border border-edge bg-paper px-4 py-3 text-[26px] text-ink" />
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <InkButton type="submit" variant="quiet" disabled={!text.trim() || busy || listening}>Send</InkButton>
              {speechOk && (
                <InkButton type="button" variant="quiet" onClick={listening ? listen.stop : listen.start} disabled={busy}>
                  {listening ? "Done speaking" : "Speak your answer"}
                </InkButton>
              )}
              {listening && <ListenRing state="listening" label="Listening…" />}
            </div>
            {speechOk && <p className="m-0 mt-3 max-w-[62ch] text-[14px] text-ink-muted">If you press Speak, your browser sends your voice to its speech service (in Chrome, that is Google). Maathadu never records or keeps it.</p>}
            {listen.error && <p role="alert" className="m-0 mt-3 text-[16px]">{LISTEN_MESSAGES[listen.error]}</p>}
          </form>
          {note && <p role="alert" className="m-0 mt-4 text-[16px]">{note}</p>}
        </PaperCard>
      ) : (
        <PaperCard aria-label="Call summary">
          <Eyebrow>That was a good call</Eyebrow>
          <h2 className="serif m-0 mt-2 text-[28px] font-medium">What you said to Ajji</h2>
          <ul className="m-0 mt-4 list-none divide-y divide-rule border-y border-rule p-0">
            {lines.filter((l) => l.who === "learner").map((l, i) => (
              <li key={i} className="py-3"><KannadaPhrase as="span" size="md">{l.kannada}</KannadaPhrase></li>
            ))}
          </ul>
          <p className="m-0 mt-4 max-w-[60ch] text-[17px]">Now try the same words with a real Ajji or Ajja. Even one sentence on a call is a win.</p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <InkButton onClick={start}>Call again</InkButton>
            <InkButton href="/" variant="text">Back to today</InkButton>
          </div>
        </PaperCard>
      )}
    </div>
  );
}
