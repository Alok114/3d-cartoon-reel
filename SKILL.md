---
name: 3d-cartoon-reel
description: Make a viral-style 3D voxel cartoon reel (9:16, ~35–45 s) where a blocky YOU character and an orange AI block buddy talk through any topic, with a proof-reels hook above their heads, word-by-word captions, step chips, UI cards, two ElevenLabs voices, music and SFX, all rendered from code on the user's laptop. Use when someone asks for a "3D cartoon reel", "voxel reel", "cartoon dialogue reel", "Claude cartoon reel", or a reel "like heyalok's 3D cartoon videos".
---

# Voxel Cartoon Reel

You make a finished MP4 reel: a voxel version of the user and a Claude-orange block buddy have a quick dialogue about the user's topic. The look and edit grammar copy two reels that went viral for @heyalok.ai (see `examples/` in the repo). Everything is rendered locally from `template/comp.html` (Three.js) by headless Chrome. The voices come from ElevenLabs.

**You do the work. The user answers a few questions and approves the script.** Never make them edit code.

## 0. Before anything: set up and connect ElevenLabs

1. Copy the template into a new project folder in the user's working directory and install:
   ```bash
   cp -R ~/.claude/skills/3d-cartoon-reel/template ./reel-<topic-slug> && cd ./reel-<topic-slug> && npm install && node scripts/doctor.mjs
   ```
   Fix every ❌ that `doctor` prints (it gives the install command for ffmpeg / Chrome / Node per OS). Ask before installing anything system-wide.
2. **Audio needs ElevenLabs.** Check, in this order:
   - **API key route (best, fully automatic):** `doctor` shows ✅ for the key. If not, ask the user:
     > "To make the voices, music and sound effects I need your ElevenLabs account. Easiest: open elevenlabs.io → your profile → **API Keys** → create one, then make a file called `.env` in `<project path>` containing `ELEVENLABS_API_KEY=your_key`. Tell me when it's saved."
     Let the user create the file themselves. Never ask them to paste the key into the chat, and never print it.
   - **Connector route:** if the user prefers, or tools named like `creative_generate_speech` / `creative_list_voices` (ElevenLabs connector) are available, use those (see step 4B). If neither exists, tell the user: "Connect ElevenLabs in Claude: Settings → Connectors → ElevenLabs → Connect (or add `https://api.elevenlabs.io/v1/mcp` as a custom connector)," and wait.
   - Do not continue to the voice step without one of the two. You can write the script meanwhile.

## 1. Ask about the topic (one short round)

Ask these together (use the question tool if you have it). Offer sensible defaults so they can just say "go":
1. **Topic**: what is the reel about? (a tool, an AI trick, a money method, news, a how-to…). If they give a link or a product name, research it on the web first.
2. **Proof for the hook**: do they have 2–3 reels/clips/screenshots that show the result (their own or the tool's)? If not, you will search the internet for them.
3. **Their character**: skin tone, hair colour, beard yes/no, glasses yes/no, long hair yes/no, shirt colour. A selfie description is enough.
4. **Voices**: their own ElevenLabs voice clone (if any), or pick a library voice for them. The buddy gets a bright, playful voice.
5. **Comment keyword + handle**: e.g. `GUIDE` and `@theirhandle` (what viewers comment to get the freebie).

## 2. Research and gather assets (search the internet, ask only when you must)

Read `references/assets.md`. In short:
- **Search the web yourself** for everything you need: the real product page, real numbers (followers, likes, users, prices, launch dates), official logos, screenshots, demo clips. Cite where every number came from in your notes.
- Download proof clips with `yt-dlp` into `clips/` (6–8 s, 720p max). Images go in `clips/` too.
- **Ask the user** only for things you can't get yourself: their own reels or screenshots of their stats, private dashboards, their logo, anything behind a login.
- Never invent numbers. If a stat can't be verified, leave the stat pill out.
- Never claim a creator used a tool unless that creator says so publicly.

## 3. Write the script (then get approval)

Read `references/script-formula.md` and follow it exactly. You write `reel.json` (schema: `references/reel-json.md`):
- 10–14 lines, 95–130 words total → 35–45 s after the 1.1× speed-up.
- Line 0 = the hook (YOU): topic in the first words + a hard number or result, while the proof reels play above their heads.
- Lines 1–2: the snapback ("people charge for this / I'll show you free" style).
- 3–5 numbered steps spoken mostly by the buddy; YOU interrupts once with a naive question.
- Last line (YOU): `Comment <KEYWORD> and I'll send you …`.
- Give each line its `chip`, `step`, `face`, and a `card` where something can be shown (terminal typing, list, price + stamp, counter, image, voices). Add one `"build": true` line (the world assembling block by block) and one `"shirt"` colour change for a playful moment.

Show the user the script as a simple YOU/CLAUDE table and wait for "ok" (small edits are fine to apply directly).

## 4. Make the voices

**A. API key route**
```bash
node scripts/tts.mjs voices        # pick ids → put them in reel.json voice.you / voice.buddy
node scripts/tts.mjs               # one mp3 + word timestamps per line in audio/lines/
```
**B. Connector route** (no API key): for each line `i`, call the ElevenLabs speech tool with that line's text, the chosen voice id (only from the voice-list tool or the user), model `eleven_v4` (or the newest offered), `generations_count: 1`, all on one flow (`creative_create_flow` first; fire all lines in parallel). Each result lists `pending[].generation_id`: keep them in line order. Then call `creative_get_generations` (up to 4 ids per call) to get each `full_res_url` and download it with curl to `audio/lines/NN.mp3` (NN = two-digit line index, `00`, `01`, …). Word timings are estimated automatically from the audio.

Then:
```bash
node scripts/build-audio.mjs       # trims, speeds 1.1×, loudness-matches, joins → audio/vo.wav + build/data.js
node scripts/sounds.mjs            # free synthesized SFX + music bed (offline)
node scripts/sounds.mjs --eleven   # optional: ElevenLabs SFX + music instead (API key route)
```
Check the printed word lines: each line's words must match the script. If a line sounds wrong, regenerate just that line (`node scripts/tts.mjs 4`, or one connector call) and rerun build-audio.

## 5. Look before you render

```bash
node scripts/render.mjs stills     # one frame per line → build/sheet.jpg
```
Open `build/sheet.jpg` and actually look at it. Check: the hook phones sit above the heads, nothing covers a face, cards fit inside the frame, captions are readable, chips match the step, the CTA shows the keyword. Fix in `reel.json` (or `comp.html` for anything custom), rerun stills. Repeat until clean.

## 6. Render, mix, deliver

```bash
node scripts/render.mjs sfx && node scripts/render.mjs video && node scripts/mix.mjs
node scripts/render.mjs thumb      # thumbnail.jpg from the hook frame
```
Rendering takes ~3–5 min for a 40 s reel. The final file is `out/<output>.mp4` (1080×1920, 30 fps, -14 LUFS).

Hand over: the MP4, the thumbnail, and a `caption.md` with
- 6–10 title options (Shorts titles under 60 characters with the keyword and a number, plus cover-text hooks), one marked as the pick;
- the caption: `Comment "KEYWORD" and I'll send you …👇` → `Save this before you forget it:` → one `item: benefit` per line → one "how" line → one nudge line → `Follow <handle> for …` → ~10 hashtags.

Offer to make the freebie (a simple guide page) the keyword promises.

## Rules that keep it looking like the original

- Cut on every line (auto). Never hold one shot longer than ~3 s.
- Every spoken word appears as a caption, max 3 words at a time; numbers and keywords go yellow (`highlight`).
- Proof reels above the heads in the first seconds; they come back in the last second so the reel loops.
- SFX on every beat is automatic (whoosh per cut, pop per chip/list item, typing, impact on stamps, chime on the CTA). Don't remove them.
- Keep the buddy orange and blocky with ^ ^ eyes. Keep the disclaimer "Not affiliated with Anthropic" when the buddy is called Claude.
- Change the world per topic through `theme` colours, card content and the character's outfit, not by rebuilding the scene.

## Troubleshooting

- `renderFrame is not a function` / blank frames → open `comp.html` in Chrome with DevTools to see the JS error; usually a typo in `reel.json` HTML strings.
- Black phone cards → the clip path in `hook.phones[].src` is wrong or not H.264. Re-encode: `ffmpeg -i in.mp4 -t 8 -an -vf scale=540:-2 -c:v libx264 clips/proof1.mp4`.
- ElevenLabs 401 → wrong key in `.env`. 402 / quota → out of credits, tell the user.
- Music endpoint fails → it needs a paid ElevenLabs plan; the synthesized bed is used automatically.
- Mouth doesn't move → `build/data.js` is stale; rerun `build-audio.mjs`.
