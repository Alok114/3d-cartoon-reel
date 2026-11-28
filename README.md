<div align="center">

<img src="examples/banner.jpg" alt="3D Cartoon Reel: you and an AI block buddy, made by Claude" width="100%">

# 🧊 3D Cartoon Reel

### Type a topic. Get a finished, voiced, viral-style 3D cartoon reel.

A **Claude Code skill** that turns any topic into a 9:16 reel where a blocky version of **you** and a little orange **AI buddy** talk it through: proof clips above their heads, word-by-word captions, step chips, animated cards, two real voices, music and sound effects. Rendered from code, on your own laptop.

[![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-d97757?style=for-the-badge&logo=anthropic&logoColor=white)](#-install)
[![ElevenLabs](https://img.shields.io/badge/voices-ElevenLabs-111111?style=for-the-badge)](https://elevenlabs.io)
[![Three.js](https://img.shields.io/badge/3D-Three.js-049ef4?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![9:16](https://img.shields.io/badge/format-1080×1920_·_30fps-ffd60a?style=for-the-badge)](#)

**[▶ Watch the examples](#-made-with-it)** · **[⚡ Install in 1 minute](#-install)** · **[🎬 How it works](#-how-it-works)**

</div>

---

## 🎥 Made with it

These are real reels from [@heyalok.ai](https://instagram.com/heyalok.ai). The first two went viral and are the style this skill copies. The third one was **made start to finish by this skill**.

<table>
<tr>
<td align="center" width="33%">
<a href="examples/01-claude-3d-cartoon.mp4"><img src="examples/preview-01.gif" width="100%" alt="Claude 3D cartoon reel"></a><br>
<b>The original</b><br><sub>"Claude made these. People charge for it."</sub><br>
<a href="examples/01-claude-3d-cartoon.mp4">▶ watch with sound</a>
</td>
<td align="center" width="33%">
<a href="examples/02-cartoon-shorts.mp4"><img src="examples/preview-02.gif" width="100%" alt="Cartoon shorts reel"></a><br>
<b>3 reels above the heads</b><br><sub>The hook format that went viral again</sub><br>
<a href="examples/02-cartoon-shorts.mp4">▶ watch with sound</a>
</td>
<td align="center" width="33%">
<a href="examples/03-made-with-this-skill.mp4"><img src="examples/preview-03.gif" width="100%" alt="Reel made with this skill"></a><br>
<b>Made by this skill ✨</b><br><sub>Script, voices, SFX, render: all automatic</sub><br>
<a href="examples/03-made-with-this-skill.mp4">▶ watch with sound</a>
</td>
</tr>
</table>

---

## ✨ What you get

<table>
<tr><td>🪞</td><td><b>Your voxel twin</b></td><td>Skin tone, hair, beard, glasses, long hair, outfit: built from a one-line description.</td></tr>
<tr><td>🟧</td><td><b>The AI buddy</b></td><td>The orange block with ^ ^ eyes that hops when it talks. Any colour, any name.</td></tr>
<tr><td>📱</td><td><b>Proof-reels hook</b></td><td>Real clips play in phone cards <i>above the characters' heads</i> for the first seconds, with a live stat pill. The opener that made these reels go viral.</td></tr>
<tr><td>🎙️</td><td><b>Two real voices</b></td><td>ElevenLabs: your own voice clone (or a library voice) + a bright buddy voice. Mouths move with the audio.</td></tr>
<tr><td>💬</td><td><b>Word-by-word captions</b></td><td>Every spoken word pops on screen, max 3 at a time, numbers and keywords in yellow.</td></tr>
<tr><td>🎬</td><td><b>A cut on every line</b></td><td>Hook, wide, close-ups, orbit and CTA camera moves, picked automatically.</td></tr>
<tr><td>🃏</td><td><b>Animated cards</b></td><td>Typing terminals, lists, price + FREE stamps, counters, screenshots, live voice meters.</td></tr>
<tr><td>🧱</td><td><b>"Built block by block"</b></td><td>The whole world flies in from the sky on the line you choose.</td></tr>
<tr><td>🔊</td><td><b>Music + SFX on every beat</b></td><td>Whooshes, pops, typing, impacts, chimes, ducked music bed. Free synthesized kit, or ElevenLabs SFX/music.</td></tr>
<tr><td>📣</td><td><b>Comment-keyword CTA</b></td><td>Big keyword card, confetti, a wave goodbye, and a loop back to frame one.</td></tr>
<tr><td>📝</td><td><b>Caption pack</b></td><td>6–10 title options + a ready-to-post caption with hashtags.</td></tr>
</table>

---

## ⚡ Install

### Option 1 · Claude Desktop (no terminal, 30 seconds)

1. **Download** [`3d-cartoon-reel.zip`](https://github.com/Alok114/3d-cartoon-reel/releases/latest/download/3d-cartoon-reel.zip). Keep it zipped.
2. Open **Claude Desktop → Plugins → Upload a plugin**.
3. **Drag the zip in** and click **Upload**.
4. Open the **Code** tab, pick any folder, and type:
   ```
   make a 3D cartoon reel about <your topic>
   ```

That's it. ☕ Claude checks your computer and sets up anything missing itself.

### Option 2 · Claude Code CLI

```bash
git clone https://github.com/Alok114/3d-cartoon-reel ~/.claude/skills/3d-cartoon-reel
```

### What it uses (Claude checks and sets these up for you)

| Need | Why |
|------|-----|
| [Claude Desktop](https://claude.ai/download) (Code tab) or [Claude Code](https://claude.com/claude-code) | runs the skill on your computer |
| Node.js 18+, ffmpeg, Google Chrome | build, render and mix the video |
| ElevenLabs account | the two voices ([elevenlabs.io](https://elevenlabs.io), the free tier works for a test) |
| yt-dlp *(optional)* | grabs proof clips for the hook |

---

## 🎬 How it works

```mermaid
flowchart LR
    A[💡 You give a topic] --> B[❓ Claude asks 5 quick things<br/>proof · your look · voices · keyword]
    B --> C[🔎 Searches the web<br/>real clips, numbers, logos]
    C --> D[✍️ Writes the dialogue<br/>hook → snapback → steps → CTA]
    D --> E{👍 You approve}
    E --> F[🎙️ ElevenLabs voices<br/>both characters]
    F --> G[🖼️ Contact sheet<br/>Claude checks every shot]
    G --> H[🎞️ Renders 1,300 frames<br/>Three.js in headless Chrome]
    H --> I[🔊 Mix: voice + music + SFX]
    I --> J[✅ out/reel.mp4<br/>+ thumbnail + caption]
```

<details>
<summary><b>🔌 Connecting ElevenLabs</b> (the skill walks you through it)</summary>

Pick one:

- **API key (fully automatic).** elevenlabs.io → Profile → **API Keys** → create a key. In your reel folder create a file called `.env` with:
  ```
  ELEVENLABS_API_KEY=your_key_here
  ```
  The key stays on your computer. Don't paste it into the chat.
- **ElevenLabs connector in Claude.** Settings → Connectors → ElevenLabs → Connect. Claude generates each line through the connector and downloads it.

Music via ElevenLabs needs a paid plan. Without it, the skill uses its own synthesized music bed and SFX kit (free, offline).
</details>

<details>
<summary><b>🧠 The script formula</b></summary>

Every reel follows the same beats ([full guide](references/script-formula.md)):

1. **Hook (you):** the topic + a hard number, while the proof reels play above both heads.
2. **Lean (buddy):** the pain or the price ("people charge $297 for this").
3. **Snapback (you):** "so I'll show you free."
4. **3–5 steps (buddy)**, with one naive interrupt from you ("wait, is this AI video?").
5. **Proof:** "this exact reel was made that way."
6. **CTA (you):** "Comment GUIDE and I'll send you…"

10–14 lines, 95–130 words, 35–45 seconds.
</details>

<details>
<summary><b>🎨 Make it yours</b></summary>

Everything lives in one file, `reel.json` ([reference](references/reel-json.md)): your character's look, the buddy's colour and name, theme colours, the hook clips and stats, and every line with its chip, face, card and camera. Claude edits it for you, so just say things like:

- *"make my character have long hair and glasses"*
- *"turn the buddy green and call it ROBO"*
- *"add a price card with $199 crossed out on line 2"*
- *"use a sunset theme"*
- *"make my shirt turn yellow when Claude says 'just tell me'"*
</details>

<details>
<summary><b>🗂️ What's inside</b></summary>

```
3d-cartoon-reel/
├── SKILL.md                  ← what Claude follows, step by step
├── references/
│   ├── script-formula.md     ← hook → snapback → steps → CTA
│   ├── assets.md             ← finding clips, numbers & logos honestly
│   └── reel-json.md          ← every option, every card type
├── template/                 ← copied into each new reel project
│   ├── comp.html             ← the whole 3D scene + edit (Three.js)
│   ├── reel.json             ← example reel
│   ├── scripts/
│   │   ├── doctor.mjs        ← checks your setup
│   │   ├── tts.mjs           ← ElevenLabs voices (energetic tags) + word timings
│   │   ├── split-take.mjs    ← cuts one energetic take into lines
│   │   ├── build-audio.mjs   ← trims, speeds up, syncs captions & mouths
│   │   ├── sounds.mjs        ← SFX kit + music bed
│   │   ├── render.mjs        ← stills, contact sheet, video, thumbnail
│   │   └── mix.mjs           ← ducked music + SFX + loudness → final mp4
│   ├── lib/three.module.min.js
│   └── fonts/                ← Inter + Poppins
└── examples/                 ← the reels above
```
</details>

<details>
<summary><b>🛠️ Run it by hand</b> (no chat needed)</summary>

```bash
cp -R ~/.claude/skills/3d-cartoon-reel/template my-reel && cd my-reel
npm install && node scripts/doctor.mjs
# edit reel.json, add ELEVENLABS_API_KEY to .env, put clips in clips/
node scripts/tts.mjs voices          # find your voice ids
node scripts/tts.mjs                 # voice every line
node scripts/build-audio.mjs         # sync captions + mouths
node scripts/sounds.mjs              # SFX + music
node scripts/render.mjs stills       # check build/sheet.jpg
npm run video                        # → out/<name>.mp4
```
</details>

---

## ❓ FAQ

**Is this AI video?** No. Every frame is real 3D geometry written in code and rendered on your machine, so it never morphs, glitches or changes faces between shots.

**How long does it take?** About 10–15 minutes from topic to MP4, mostly the render (3–5 min for 40 s).

**Can I use it for clients?** Yes. Swap the buddy for a brand mascot colour, change the theme, and use the client's voice.

**Does it need the internet?** Only for research, clips and ElevenLabs. Rendering is fully local.

**Can I change the language?** Yes. Write the lines in any language ElevenLabs speaks and pick a matching voice.

---

<div align="center">

Made with 🧡 by **[@heyalok.ai](https://instagram.com/heyalok.ai)** · because so many of you asked.

If you post a reel made with this, tag me. I'd love to see it.

<sub>Not affiliated with Anthropic or ElevenLabs. "Claude" is a trademark of Anthropic. The example reels are © @heyalok.ai and are included only as reference outputs.</sub>

</div>
