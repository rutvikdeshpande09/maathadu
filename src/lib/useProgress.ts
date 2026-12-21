"use client";
import { useMemo, useSyncExternalStore } from "react";
import { dayKey, type Progress } from "./progress";

const KEY = "maathadu.progress.v1";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
};
const getSnapshot = () => localStorage.getItem(KEY) ?? "{}";

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => "{}");
  const progress = useMemo<Progress>(() => { try { return JSON.parse(raw); } catch { return {}; } }, [raw]);
  const save = (p: Progress) => { localStorage.setItem(KEY, JSON.stringify(p)); listeners.forEach((l) => l()); };
  return { progress, save };
}

/** True when the browser has a Kannada speech-synthesis voice. Hides "Hear it" otherwise rather than reading letters aloud. */
export function useHasKnVoice() {
  return useSyncExternalStore(
    (cb) => { if (!("speechSynthesis" in window)) return () => {}; speechSynthesis.addEventListener("voiceschanged", cb); return () => speechSynthesis.removeEventListener("voiceschanged", cb); },
    () => "speechSynthesis" in window && speechSynthesis.getVoices().some((v) => /^kn/i.test(v.lang)),
    () => false,
  );
}

/** Today's date key, available only on the client; "" during prerender so pages show a skeleton first. */
export function useToday(): string {
  return useSyncExternalStore(() => () => {}, () => dayKey(), () => "");
}
