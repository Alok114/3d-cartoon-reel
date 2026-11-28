---
name: 3d-cartoon-reel
description: Make a viral-style 3D voxel cartoon reel (9:16, ~35–45 s) where a blocky YOU character and an orange AI block buddy talk through any topic, with a proof-reels hook above their heads, word-by-word captions, step chips, UI cards, two ElevenLabs voices, music and SFX, all rendered from code on the user's laptop. Use when someone asks for a "3D cartoon reel", "voxel reel", "cartoon dialogue reel", "Claude cartoon reel", or a reel "like heyalok's 3D cartoon videos".
---

# Voxel Cartoon Reel

You make a finished MP4 reel: a voxel version of the user and a Claude-orange block buddy have a quick dialogue about the user's topic. The look and edit grammar copy two reels that went viral for @heyalok.ai (see `examples/` in the repo). Everything is rendered locally from `template/comp.html` (Three.js) by headless Chrome. The voices come from ElevenLabs.

**You do the work. The user answers a few questions and approves the script.** Never make them edit code.

## 0. Before anything: set up and connect ElevenLabs

1. You run every command yourself; the user never has to open a terminal. Copy the `template/` folder that sits next to this SKILL.md (the skill's base directory, wherever it was installed: uploaded in Claude Desktop, or cloned into `~/.claude/skills/3d-cartoon-reel`) into a new project folder in the user's working directory, then install and check:
   ```bash
   cp -R "<skill base dir>/template" ./reel-<topic-slug> && cd ./reel-<topic-slug> && npm install && node scripts/doctor.mjs
   ```
   Fix every ❌ that `doctor` prints (it gives the install command for ffmpeg / Chrome / Node per OS). Ask before installing anything system-wide. If you have no shell or local filesystem at all (plain chat), tell the user this skill needs the **Code** tab of Claude Desktop (or Claude Code) because it renders video on their computer.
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

## 2b. The hook: the first 3 seconds must POP

This is the most important part of the reel, and it's what made the originals go viral.
- **Proof reels play in phone cards ABOVE the characters' heads** for the first ~3–4 s, with a white stat pill under them (real likes / views / subscribers). Use 3 cards when you have 3 clips, otherwise 2. They come back in the last second so the reel loops.
- **The clips must be bright, colorful, full-frame footage**: a colorful 3D character, a sunny scene, a vivid result, the tool's output at its best. The scene behind the characters is dark navy, so the phones are the only colour on screen and must jump out.
- **Never** put dark, mostly-navy footage, a screen recording of a dark UI, or a shrunken copy of another voxel reel in the phones. It reads as "nothing happening" and people scroll.
- Start each clip on its most colorful, most moving moment (`ffmpeg -ss <best second>`), not on a title card or a black frame. Check the hook frame in the stills before rendering. If it isn't the most colorful frame of the reel, swap the clips.
- If the clips show other creators' work, credit their real handle on the card and word the line honestly ("reels like these", not "my reels").

## 2c. Be creative, not template-y

Each reel needs its own idea. Before writing, decide:
- **One visual twist for this topic.** Give the character an outfit for the topic (chef apron, graduation gown, hoodie), use a `theme` colour mood that fits (sunset orange for money, green for growth, red for urgent news), make the shirt colour change on a punchline, add a stamp that lands a joke ("SCAM?", "FREE", "$0").
- **Cards that show, not tell.** Turn every step into something visible: a typing prompt with the real prompt, a price getting crossed out, a counter racing up, a real screenshot. If a line has nothing to show, give it a reaction face instead.
- **A naive YOU, a confident buddy.** The fun comes from YOU being surprised or doubtful ("wait, that's free?") and the buddy snapping back. Write at least one line that makes people smile.
- **Your own words.** Never copy another reel's script; copy the idea and the edit rhythm only.

## 3. Write the script (then get approval)

Read `references/script-formula.md` and follow it exactly. You write `reel.json` (schema: `references/reel-json.md`):
- 10–14 lines, 95–130 words total → 35–45 s after the 1.1× speed-up.
- Line 0 = the hook (YOU): topic in the first words + a hard number or result, while the proof reels play above their heads.
- Lines 1–2: the snapback ("people charge for this / I'll show you free" style).
- 3–5 numbered steps spoken mostly by the buddy; YOU interrupts once with a naive question.
- Last line (YOU): `Comment <KEYWORD> and I'll send you …`.
- Give each line its `chip`, `step`, `face`, and a `card` where something can be shown (terminal typing, list, price + stamp, counter, image, voices). Add one `"build": true` line (the world assembling block by block) and one `"shirt"` colour change for a playful moment.

Show the user the script as a simple YOU/CLAUDE table and wait for "ok" (small edits are fine to apply directly).

## 4. Make the voices (energetic, never flat)

The voices must sound **excited and fast**, like a friend who can't wait to show you something. Flat, sleepy delivery kills these reels. Two rules make the difference:
- Use an expressive model (`eleven_v4`, or `eleven_v3`) with the style tag `[confident, fast-paced, energetic explainer tone]` plus one emotion tag per line (`[excited]`, `[surprised]`, `[playful]`, `[curious]`). Put a per-line tag in reel.json as `"tag": "excited"`.
- Prefer **one take per speaker** with all of that speaker's lines, separated by blank lines. Short single-line takes tend to come out lazy and low.

**A. API key route**
```bash
node scripts/tts.mjs voices        # pick ids → put them in reel.json voice.you / voice.buddy
node scripts/tts.mjs               # per-line takes with the style + emotion tags and word timestamps
```
**B. Connector route** (no API key):
1. `creative_create_flow` once. Then, for each speaker, one `creative_generate_speech` call (`generations_count: 1`, model `eleven_v4` or the newest expressive one, voice id only from `creative_list_voices` or the user) with text like:
   ```
   [confident, fast-paced, energetic explainer tone] [excited] First line of this speaker!

   [playful] Their second line.

   [surprised] Wait. Their third line?
   ```
2. Take the `pending[].generation_id` from each result, call `creative_get_generations` for the `full_res_url`, and download with curl to `audio/you_take.mp3` / `audio/buddy_take.mp3`.
3. Split each take into its lines:
   ```bash
   node scripts/split-take.mjs A audio/you_take.mp3
   node scripts/split-take.mjs C audio/buddy_take.mp3
   ```
   It prints every pause it found and where it cut. Check each part's length against its text (about 0.07 s per character after the cut). If a cut is wrong (a line with a sentence break inside), rerun with `--cuts t1,t2,…` using the printed pause times.
   If a take can't be split cleanly, generate that speaker's lines one per call instead (same tags), saved straight to `audio/lines/NN.mp3`.

Then:
```bash
node scripts/build-audio.mjs       # trims, speeds 1.1×, loudness-matches, joins → audio/vo.wav + build/data.js
node scripts/sounds.mjs            # free synthesized SFX + music bed (offline)
node scripts/sounds.mjs --eleven   # optional: ElevenLabs SFX + music instead (API key route)
```
Check the printed word lines: each line's words must match the script. If a line sounds wrong or flat, regenerate just that line with a stronger tag (`node scripts/tts.mjs 4`, or one connector call) and rerun build-audio. If the user says their voice sounds lazy or low, regenerate their speaker as one energetic take; don't just turn the volume up.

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
