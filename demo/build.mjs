// Renders the demo video from the LIVE site: records each scene with Playwright, narrates with a neural voice (edge-tts),
// burns in English captions (an overlay in the page), and joins the scenes with ffmpeg.
//   cd demo && npm i && node build.mjs            (BASE=http://localhost:3123 to record a local build)
import { chromium } from "playwright";
import ffmpegPath from "ffmpeg-static";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE ?? "https://maathadu.xyz";
// Voice: a Microsoft neural voice through edge-tts (free, no key). Set VOICE=say:Samantha to use the macOS voice instead.
const VOICE = process.env.VOICE ?? "en-US-AndrewMultilingualNeural";
const RATE = process.env.RATE ?? "-4%";
const W = 1280, H = 720;
const work = join(import.meta.dirname, "work"), out = join(import.meta.dirname, "out");
rmSync(work, { recursive: true, force: true }); mkdirSync(work, { recursive: true }); mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The narration is in script.txt: one block per scene, blocks separated by a blank line. It is spoken exactly as written.
const script = readFileSync(join(import.meta.dirname, "script.txt"), "utf8").trim().split(/\n\s*\n/).map((t) => t.replace(/\s+/g, " ").trim());

const BANNER = "Maathadu · High school division · Cosmo Hacks 2026 · Theme: Tech for Student or Community Life";

/** Each scene: narration text, a path to open, and steps [fraction of the scene, async (page) => ...]. */
const scenes = [
  { path: "/", banner: true,
    text: "",
    steps: [[0.55, (p) => scrollTo(p, 260)]] },
  { path: "/", banner: true,
    text: "",
    steps: [[0.1, (p) => scrollTo(p, 0)], [0.6, (p) => scrollTo(p, 620)]] },
  { path: "/",
    text: "",
    steps: [[0.05, (p) => p.locator("#privacy").scrollIntoViewIfNeeded()], [0.1, (p) => scrollTo(p, 420)]] },
  { path: "/practice/u2p5",
    text: "",
    steps: [[0.4, (p) => p.getByRole("button", { name: "Roman letters" }).click()], [0.6, (p) => p.getByRole("button", { name: "Roman letters" }).click()], [0.8, (p) => scrollTo(p, 480)]] },
  { path: "/practice/u2p5",
    text: "",
    steps: [[0.1, (p) => scrollTo(p, 420)], [0.2, (p) => p.locator("#said").fill("ನನಗೆ ಒಬ್ಬ ಅನ್ನ ಇದ್ದಾನೆ")], [0.4, (p) => p.getByRole("button", { name: "Check what I typed" }).click()], [0.55, (p) => scrollTo(p, 120)], [0.7, (p) => scrollTo(p, 520)]] },
  { path: "/practice/u2p5", fill: true,
    text: "",
    steps: [[0.25, (p) => p.locator("[aria-label='Listen and compare']").scrollIntoViewIfNeeded()], [0.5, (p) => scrollTo(p, 1500)], [0.8, (p) => p.getByRole("button", { name: "the second sound" }).click()]] },
  { path: "/call-ajji",
    text: "",
    steps: [[0.25, (p) => p.selectOption("#unit", "u3")], [0.4, (p) => p.getByRole("button", { name: "Start the call" }).click()], [0.62, (p) => p.locator("ul button").nth(2).click()], [0.8, (p) => scrollTo(p, 380)]] },
  { path: "/teacher",
    text: "",
    steps: [[0.3, (p) => p.getByRole("button", { name: "See an example class" }).click()], [0.6, (p) => scrollTo(p, 700)]] },
  { path: "/print",
    text: "",
    steps: [] },
  { path: "/units",
    text: "",
    steps: [] },
];

async function scrollTo(p, y) { await p.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y); }

const ff = (...a) => execFileSync(ffmpegPath, ["-y", "-hide_banner", "-loglevel", "error", ...a]);
const sentences = (t) => t.match(/[^.!?:]+[.!?:]?\s*/g).map((s) => s.trim()).filter(Boolean);

if (script.length !== scenes.length) throw new Error(`script.txt has ${script.length} blocks but there are ${scenes.length} scenes`);
// The words are spoken exactly as written in script.txt. Two display/pronunciation touches only: the app name is always said
// "Maathaadu" (as the author asked) and shown as "Maathadu" in captions; "kannada" is capitalised in captions.
scenes.forEach((sc, i) => { sc.spoken = script[i].replace(/Maath?aadu/g, "Maathaadu"); sc.text = script[i].replace(/Maath?aadu/g, "Maathadu").replace(/\bkannada\b/g, "Kannada"); });

const browser = await chromium.launch();
const clips = [];
const srt = [];
let clock = 0;
const stamp = (s) => { const ms = Math.round(s * 1000); const f = (n, l = 2) => String(n).padStart(l, "0"); return `${f(Math.floor(ms / 3600000))}:${f(Math.floor(ms / 60000) % 60)}:${f(Math.floor(ms / 1000) % 60)},${f(ms % 1000, 3)}`; };

for (let i = 0; i < scenes.length; i++) {
  const sc = scenes[i], tag = String(i + 1).padStart(2, "0");
  const aiff = join(work, `${tag}.${VOICE.startsWith("say:") ? "aiff" : "mp3"}`);
  if (VOICE.startsWith("say:")) execFileSync("say", ["-v", VOICE.slice(4), "-o", aiff, sc.spoken]);
  else for (let attempt = 1; ; attempt++) { // the online voice service can drop a request; retry before giving up
    try { execFileSync(join(import.meta.dirname, ".venv/bin/edge-tts"), ["--voice", VOICE, `--rate=${RATE}`, "--text", sc.spoken, "--write-media", aiff], { stdio: "pipe" }); break; }
    catch (e) { if (attempt >= 4) throw e; await sleep(2000 * attempt); }
  }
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
