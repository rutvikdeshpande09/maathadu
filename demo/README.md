# Demo video

Records the live site, narrates with the macOS voice, adds English captions, and joins the scenes.

```bash
cd demo
npm install
node build.mjs            # BASE=http://localhost:3000 node build.mjs  to record a local build
```
Output: `demo/out/maathadu-demo.mp4` and `maathadu-demo.srt`. Edit the `scenes` array in `build.mjs` to change the script. Needs macOS (`say`, `afinfo`).
Re-run it after adding `ANTHROPIC_API_KEY` to Vercel so the Call Ajji scene shows a model reply instead of a fixed line.
