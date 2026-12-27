# Feasibility spike: speech in and out for Kannada

Status: **partly verified.** Vendor claims below come from web searches (sources at the bottom) and are not tested by me. Browser behaviour is **untested**: the spike page needs a real microphone, which I do not have. Nothing here should be treated as a pass until the hand tests in section 3 are done.

## 1. What is known (from docs, not from testing)

| Capability | Option | Kannada (kn-IN) | Confidence |
|---|---|---|---|
| Recognition | Web Speech API (Chrome) | Commonly used with `lang="kn-IN"`; no official language list found | Unknown until tested |
| Recognition | Google Cloud STT v2, `chirp_3` | Listed, launch stage **Preview**; page versions disagree on streaming vs batch | Medium. Verify with the locations API |
| Recognition | Azure AI Speech | `kn-IN` appears in the STT locale table; real-time column not confirmed | Low-medium. Verify on the live table |
| Synthesis | `speechSynthesis` (browser) | Depends on OS voices; often no Kannada voice on desktop | Unknown until tested |
| Synthesis | Google Cloud TTS, Chirp 3: HD | `kn-IN` listed (added March 2025). Not seen for Standard/WaveNet/Neural2 | Medium-high |
| Synthesis | Azure neural TTS | Two Kannada voices listed (Gagan, Sapna), in a 2022 post | Medium. Verify in Voice Gallery |

Prices found (not verified against vendor pages, so confirm before relying on them):
- Google Chirp 3 HD TTS: $30 per 1M characters (Google pricing page).
- Google Chirp 3 STT: about $0.016 per minute (third-party reseller figure only; Google's own page not found).
- Azure: per-hour STT and per-character TTS; the cached pages showed no numbers.

Rough cost at demo scale: a kid practicing 10 minutes a day is about $0.16/day on STT at the reseller rate. A hackathon demo costs cents. A free tier probably covers it, but I have not confirmed that.

Privacy note: any cloud option sends the child's audio to a vendor. Web Speech API in Chrome also sends audio to Google unless on-device recognition is available for kn-IN (Chrome 130+ language packs; the spike page checks this). The first-screen audio notice must say which one is in use.

## 2. Likely outcome (a guess, to be confirmed by tests)

Web Speech `kn-IN` may return usable Kannada script in desktop Chrome but is unreliable on iPhone Safari and varies on Android. Browser TTS very likely lacks a Kannada voice on iOS and many desktops. If so, the likely path is:

- **Recognition:** Google Cloud STT (`chirp_3`, kn-IN) behind a server route, or Azure, whichever passes the clip test.
- **Synthesis:** Google Chirp 3: HD `kn-IN` voice behind a server route, with audio cached per phrase (phrases are fixed, so pre-generating them at build time costs almost nothing and avoids latency).
- **Fallback if STT is poor on short child speech:** shadowing mode, comparing the learner's waveform/pitch contour to a reference clip. No transcript, so no akshara-level feedback; Step 4 scoring would be reduced to timing and pitch.

I will not pick one until you have tested. Decision needed from you after section 3.

## 3. What you must test by hand

Run the spike (`spike/index.html`) from `http://localhost` or an https URL, since the Web Speech API needs a secure context.

```
cd ~/maathadu && python3 -m http.server 8765 --directory spike
# open http://localhost:8765 in Chrome
```

**Chrome desktop** (about 10 minutes)
1. Press "Check on-device kn-IN" and note the result.
2. For each of the 8 phrases: say it 3 times at normal pace, then once slowly. Note whether the heard text is correct Kannada script.
3. Specifically try ತಾತ vs ಟಾಟಾ and ಹೊಳೆ: does the recognizer keep the contrast, or normalize it?
4. Press "List voices": are there any `kn-IN` voices? Press "Speak": does it speak Kannada, or read the script letter by letter?
5. "Copy results as JSON" and paste it to me.

**Android Chrome**: open the page over https (deploy it, or use `chrome://inspect` port forwarding for localhost). Same steps. Also note whether it asks for the microphone each time.

**iPhone Safari**: same steps. Expect `webkitSpeechRecognition` to be present but possibly unreliable for kn-IN; note any error text. Check voices under Settings > Accessibility > Spoken Content > Voices for Kannada.

Record: phrase, what the recognizer returned, and whether it matches the target.

## 4. Decision for you

After the tests, choose one:
- **A.** Web Speech API for recognition, plus Chirp 3 HD for audio. No STT cost, but audio goes to Google via the browser, and iOS may fail.
- **B.** Google Cloud STT `chirp_3` and Chirp 3 HD TTS via server routes. One vendor, cents per demo, needs a Google Cloud key and billing enabled. Same vendor for both, so the privacy notice stays simple.
- **C.** Azure Speech for both. Worth testing if Google fails on short child speech. Also has a pronunciation-assessment feature, but I have not confirmed it supports kn-IN.
- **D.** Shadowing with waveform comparison, if recognition is poor everywhere.

I lean toward B if Chrome testing shows Web Speech is weak, but that is a guess until your results are in.

## Sources
- Google Chirp 3 STT: https://docs.cloud.google.com/speech-to-text/docs/models/chirp-3
- Google TTS voices / Chirp 3 HD: https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd
- Google TTS pricing: https://cloud.google.com/text-to-speech/pricing
- Azure language support: https://learn.microsoft.com/azure/ai-services/speech-service/language-support
- Azure Kannada voices (2022): https://techcommunity.microsoft.com/t5/azure-ai-blog/azure-cognitive-services-releases-new-languages-and-voices-for/ba-p/3177458
- Web Speech support: https://caniuse.com/speech-recognition
- Chirp 3 STT price (reseller, unverified): https://openrouter.ai/models/google/chirp-3

## 5. Decision (Dec 27, 2026): Option A

Hand test on Chrome 159 / macOS: SR and TTS present, on-device kn-IN unavailable (audio goes to Google via the browser), voice "Soumya" (kn-IN, local) present.
24 attempts over 8 phrases: 20 exact, 4 misses, all on retroflex/dental or ಳ/ಲ words (ಟಾಟಾ→ತಟ twice, ಹೊಳೆ→ಹೋಳಿ once; one more near-miss resolved by alternatives). The confidence value was constant (0.8388), so it is NOT used.
The target appeared in the alternatives list in several misses, so scoring accepts any of the top 5 guesses (`pickBest`). Feedback on the hard contrasts is worded as a hint, not a grade.
Still untested: Android Chrome, iPhone Safari. Where the Web Speech API is missing, the page falls back to typing and says so.

## 6. Hand-test finding (Dec 27): the microphone cannot hear ನ/ಣ or ಲ/ಳ

Saying the dental sound instead of the retroflex one (and the reverse) was still accepted. The recognizer picks the likeliest real word, so the exact sound is hidden. Typed text does expose the difference, speech does not.
Change: for the four cued pairs (ತ/ಟ, ದ/ಡ, ನ/ಣ, ಲ/ಳ) speech substitutions are ignored in scoring (`speechBlindPairs`), and the app shows "Listen and compare" (`ListenCompare`): hear both sounds, say the phrase's word, and pick "first / second / not sure". Nothing is scored or saved there. The card appears only when the phrase has the retroflex sound.
