"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/* Minimal typings: the Web Speech API is not in lib.dom for all TS versions. */
type Alt = { transcript: string };
type Res = { length: number; [i: number]: Alt };
type RecEvent = { results: { length: number; [i: number]: Res } };
type Rec = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};
type RecCtor = new () => Rec;
const ctor = (): RecCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/** True when this browser can listen. False on the server and in browsers without the Web Speech API. */
export function useSpeechSupported() {
  return useSyncExternalStore(() => () => {}, () => ctor() !== null, () => false);
}

export type ListenState = "idle" | "listening" | "error";
export type ListenError = "denied" | "no-speech" | "no-mic" | "network" | "timeout" | "other";

/**
 * One-shot listening in Kannada. The audio is handled by the browser's speech service only:
 * this code never records, buffers or uploads sound. It receives text guesses and nothing else.
 */
export function useListen(onHeard: (candidates: string[]) => void) {
  const [state, setState] = useState<ListenState>("idle");
  const [error, setError] = useState<ListenError | null>(null);
  const rec = useRef<Rec | null>(null);
  const cb = useRef(onHeard);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  useEffect(() => { cb.current = onHeard; });
  useEffect(() => () => { clear(); rec.current?.abort(); }, []);

  const start = useCallback(() => {
    const C = ctor();
    if (!C) return;
    rec.current?.abort();
    const r = new C();
    r.lang = "kn-IN";
    r.continuous = false;
    r.interimResults = false;
    r.maxAlternatives = 5;
    let got = false;
    let failed = false;
    r.onresult = (e) => {
      const first = e.results[0];
      const out: string[] = [];
      for (let i = 0; i < first.length; i++) out.push(first[i].transcript);
      got = true;
      clear();
      cb.current(out);
    };
    r.onerror = (e) => {
      failed = true;
      clear();
      setError(
        e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied"
        : e.error === "no-speech" ? "no-speech"
        : e.error === "audio-capture" ? "no-mic"
        : e.error === "network" ? "network" : "other",
      );
      setState("error");
    };
    r.onend = () => {
      clear();
      if (!got && !failed) { setError("no-speech"); setState("error"); }
      else if (got) setState("idle");
    };
    rec.current = r;
    setError(null);
    setState("listening");
    // Some browsers (iPhone Safari with Kannada) accept start() and then never answer. Do not leave the learner waiting.
    clear();
    timer.current = setTimeout(() => {
      if (!got && !failed) { failed = true; r.abort(); setError("timeout"); setState("error"); }
    }, 15000);
    try { r.start(); } catch { setError("other"); setState("error"); }
  }, []);

  const stop = useCallback(() => rec.current?.stop(), []);
  const reset = useCallback(() => { setState("idle"); setError(null); }, []);
  return { state, error, start, stop, reset };
}

export const LISTEN_MESSAGES: Record<ListenError, string> = {
  denied: "The microphone is blocked. Allow it in your browser's site settings, or type your answer instead.",
  "no-speech": "I did not hear anything. Press Speak and try again, a little closer to the microphone.",
  "no-mic": "No microphone was found on this device. You can type your answer instead.",
  network: "The speech service could not be reached. Check your connection, or type your answer instead.",
  timeout: "This device did not start listening, which can happen with Kannada on some phones. Please type your answer instead.",
  other: "Listening did not work this time. Try again, or type your answer instead.",
};
