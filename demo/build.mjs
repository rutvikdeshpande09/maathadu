// Renders the demo video from the LIVE site: records each scene with Playwright, narrates with the macOS voice (`say`),
// burns in English captions (an overlay in the page), and joins the scenes with ffmpeg.
//   cd demo && npm i && node build.mjs            (BASE=http://localhost:3123 to record a local build)
import { chromium } from "playwright";
import ffmpegPath from "ffmpeg-static";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE ?? "https://maathadu.xyz";
const VOICE = process.env.VOICE ?? "Samantha";
const RATE = process.env.RATE ?? "168";
const W = 1280, H = 720;
const work = join(import.meta.dirname, "work"), out = join(import.meta.dirname, "out");
rmSync(work, { recursive: true, force: true }); mkdirSync(work, { recursive: true }); mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const BANNER = "Maathadu · High school division · Cosmo Hacks 2026 · Theme: Tech for Student or Community Life";

/** Each scene: narration text, a path to open, and steps [fraction of the scene, async (page) => ...]. */
const scenes = [
  { path: "/", banner: true,
    text: "This is Maathadu, our entry in the high school division of Cosmo Hacks 2026, for the theme: Tech for Student or Community Life. A quick disclosure. This project was built with AI assistance, and it uses an AI model inside the app. I will point out exactly where.",
    steps: [[0.55, (p) => scrollTo(p, 260)]] },
  { path: "/", banner: true,
    text: "Many kids understand Kannada at home, but freeze when they have to speak it to a grandparent. Maathadu is a quiet place to practice that. There are no accounts, no emails, and no names.",
    steps: [[0.1, (p) => scrollTo(p, 0)], [0.6, (p) => scrollTo(p, 620)]] },
  { path: "/",
    text: "The first screen says where your voice goes. If you press Speak, your browser sends your voice to its speech service, which in Chrome is Google. Maathadu never records it or keeps it, and you can always type instead.",
    steps: [[0.05, (p) => p.locator("#privacy").scrollIntoViewIfNeeded()], [0.1, (p) => scrollTo(p, 420)]] },
  { path: "/practice/u2p5",
    text: "Each phrase shows Kannada, roman letters, and English. You can hear it with your device's Kannada voice, then say it. In Chrome you press Speak. On other browsers, you type your answer.",
    steps: [[0.4, (p) => p.getByRole("button", { name: "Roman letters" }).click()], [0.6, (p) => p.getByRole("button", { name: "Roman letters" }).click()], [0.8, (p) => scrollTo(p, 480)]] },
  { path: "/practice/u2p5",
    text: "Feedback is about each sound, in plain words. Here the learner typed a plain n where the phrase has a retroflex n, so that sound is marked try again, with a tip. There is never a score or a red cross.",
    steps: [[0.1, (p) => scrollTo(p, 420)], [0.2, (p) => p.locator("#said").fill("ನನಗೆ ಒಬ್ಬ ಅನ್ನ ಇದ್ದಾನೆ")], [0.4, (p) => p.getByRole("button", { name: "Check what I typed" }).click()], [0.55, (p) => scrollTo(p, 120)], [0.7, (p) => scrollTo(p, 520)]] },
  { path: "/practice/u2p5", fill: true,
    text: "We tested the speech recognizer and found it cannot hear the difference between pairs like n and retroflex n. So the app does not pretend it can. It asks you to listen to both sounds, with a tongue sketch, say the word, and tell it which one yours sounded like.",
    steps: [[0.25, (p) => p.locator("[aria-label='Listen and compare']").scrollIntoViewIfNeeded()], [0.5, (p) => scrollTo(p, 1500)], [0.8, (p) => p.getByRole("button", { name: "the second sound" }).click()]] },
  { path: "/call-ajji",
    text: "Call Ajji is a five turn conversation with an AI grandmother. She only uses words from the unit you pick. The app checks every reply against that word list, and if the AI fails or breaks the rules, she says a fixed line instead, and the screen tells you.",
    steps: [[0.25, (p) => p.selectOption("#unit", "u3")], [0.4, (p) => p.getByRole("button", { name: "Start the call" }).click()], [0.62, (p) => p.locator("ul button").nth(2).click()], [0.8, (p) => scrollTo(p, 380)]] },
  { path: "/teacher",
    text: "Teachers get a class view with no server. Learners make a short code with a nickname and counts, and the teacher pastes the codes in. It adds them up in the browser, and nothing is uploaded. This is an invented example class.",
    steps: [[0.3, (p) => p.getByRole("button", { name: "See an example class" }).click()], [0.6, (p) => scrollTo(p, 700)]] },
  { path: "/print",
    text: "There is also a one page sheet for the fridge, so the family can practice together.",
    steps: [] },
  { path: "/units",
    text: "Here is what we measured. The recognizer got twenty of twenty four test attempts right, it does not work for Kannada on iPhone Safari so typing is the fallback, and every Kannada phrase is still an AI draft that a fluent teacher needs to check. The README lists all of these limits. Thank you.",
    steps: [] },
];

async function scrollTo(p, y) { await p.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y); }

const ff = (...a) => execFileSync(ffmpegPath, ["-y", "-hide_banner", "-loglevel", "error", ...a]);
const sentences = (t) => t.match(/[^.!?:]+[.!?:]?\s*/g).map((s) => s.trim()).filter(Boolean);

const browser = await chromium.launch();
const clips = [];
const srt = [];
let clock = 0;
const stamp = (s) => { const ms = Math.round(s * 1000); const f = (n, l = 2) => String(n).padStart(l, "0"); return `${f(Math.floor(ms / 3600000))}:${f(Math.floor(ms / 60000) % 60)}:${f(Math.floor(ms / 1000) % 60)},${f(ms % 1000, 3)}`; };

for (let i = 0; i < scenes.length; i++) {
  const sc = scenes[i], tag = String(i + 1).padStart(2, "0");
  const aiff = join(work, `${tag}.aiff`);
  execFileSync("say", ["-v", VOICE, "-r", RATE, "-o", aiff, sc.text]);
  const info = execFileSync("afinfo", [aiff]).toString();
  const dur = parseFloat(/estimated duration: ([\d.]+)/.exec(info)[1]);
  const total = dur + 0.7;

  const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: work, size: { width: W, height: H } }, reducedMotion: "no-preference" });
  const t0 = Date.now();
  const page = await ctx.newPage();
  await page.goto(BASE + sc.path, { waitUntil: "networkidle" });
  if (sc.fill) { // the compare card only exists after an answer
    await page.locator("#said").fill("ನನಗೆ ಒಬ್ಬ ಅಣ್ಣ ಇದ್ದಾನೆ");
    await page.getByRole("button", { name: "Check what I typed" }).click();
    await page.waitForSelector("[aria-label='Listen and compare']");
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  const caps = sentences(sc.text);
  const weights = caps.map((c) => c.length), sum = weights.reduce((a, b) => a + b, 0);
  await page.evaluate(({ banner, bannerText }) => {
    const mk = (id, css) => { const d = document.createElement("div"); d.id = id; d.style.cssText = css; document.body.appendChild(d); return d; };
    mk("__cap", "position:fixed;left:0;right:0;bottom:0;z-index:99999;padding:18px 60px 22px;background:rgba(14,12,10,.92);color:#F2EADB;font:500 26px/1.35 Inter,system-ui,sans-serif;text-align:center;border-top:1px solid #3A332C");
    document.body.style.paddingBottom = "130px";
    if (banner) { document.body.style.paddingTop = "48px"; }
    if (banner) { const b = mk("__ban", "position:fixed;left:0;right:0;top:0;z-index:99999;padding:12px 24px;background:#F2EADB;color:#1A1714;font:600 18px Inter,system-ui,sans-serif;text-align:center"); b.textContent = bannerText; }
  }, { banner: !!sc.banner, bannerText: BANNER });
  const ready = (Date.now() - t0) / 1000;

  // captions, timed by sentence length
  let acc = 0;
  const timers = caps.map((c, k) => { const at = (acc / sum) * dur; acc += weights[k]; return [at, c]; });
  const start = Date.now();
  const runCaps = (async () => { for (const [at, c] of timers) { const wait = at * 1000 - (Date.now() - start); if (wait > 0) await sleep(wait); await page.evaluate((t) => { document.getElementById("__cap").textContent = t; }, c).catch(() => {}); } })();
  srt.push(...timers.map(([at, c], k) => { const end = k + 1 < timers.length ? timers[k + 1][0] : dur; return `${srt.length + k + 1}\n${stamp(clock + at)} --> ${stamp(clock + end)}\n${c}\n`; }));
  const runSteps = (async () => { for (const [frac, fn] of sc.steps) { const wait = frac * dur * 1000 - (Date.now() - start); if (wait > 0) await sleep(wait); await fn(page).catch((e) => console.log("step failed", tag, e.message.split("\n")[0])); } })();
  await sleep(total * 1000);
  await Promise.all([runCaps, runSteps]);
  await page.screenshot({ path: join(work, `${tag}.png`) });
  const vpath = await page.video().path();
  await ctx.close();

  const clip = join(work, `${tag}.mp4`);
  ff("-ss", ready.toFixed(2), "-i", vpath, "-i", aiff, "-t", total.toFixed(2),
     "-vf", `scale=${W}:${H},fps=30`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
     "-af", "apad", "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2", clip);
  clips.push(clip);
  clock += total;
  console.log(`scene ${tag}: ${total.toFixed(1)}s`);
}
await browser.close();

writeFileSync(join(work, "list.txt"), clips.map((c) => `file '${c}'`).join("\n"));
const final = join(out, "maathadu-demo.mp4");
ff("-f", "concat", "-safe", "0", "-i", join(work, "list.txt"), "-c", "copy", "-movflags", "+faststart", final);
writeFileSync(join(out, "maathadu-demo.srt"), srt.join("\n"));
console.log(`done: ${final}  (${clock.toFixed(0)}s)`);
