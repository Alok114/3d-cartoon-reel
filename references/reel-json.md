# reel.json reference

Everything the reel shows comes from `reel.json`. `build-audio.mjs` copies it into `build/data.js`, and `comp.html` times every element off the real voice lines, so you never type timestamps.

```jsonc
{
  "title": "…",                       // project name
  "output": "my-reel",                // out/<output>.mp4
  "keyword": "GUIDE",                 // CTA word (also auto-highlighted in captions)
  "handle": "@theirhandle",           // shown on the CTA card
  "disclaimer": "Not affiliated with Anthropic",   // small text on the CTA; "" to hide
  "highlight": ["Claude", "free"],    // caption words that go yellow (numbers always do)
  "steps": 5,                         // number of progress dashes (default: highest line.step)
  "tail": 2.2,                        // seconds after the last word (CTA hold)

  "you":   { "name": "YOU", "skin": "#a8714d", "hair": "#141012", "shirt": "#1c1c22", "pants": "#2b3552",
             "shoes": "#f2f2f2", "badge": "#ffd60a", "beard": true, "glasses": false, "longHair": false, "blush": true },
  "buddy": { "name": "CLAUDE", "color": "#d97757" },
  "theme": { "bg1": "#262c86", "bg2": "#141a5a", "bg3": "#0b0f36", "floor": "#151a52", "grid": "#5a66ff",
             "grid2": "#3a46c8", "fog": "#10154a", "accent": "#ffd60a", "bokeh": true },

  "voice": { "you": "<voice id>", "buddy": "<voice id>", "model": "eleven_v4", "tempo": 1.1, "gap": 0.1,
             "tag": "[confident, fast-paced, energetic explainer tone]" },   // style tag put before every line
  "mix":   { "music": 0.22, "sfx": 0.5 },

  "hook": {
    "phones": [ { "src": "clips/proof1.mp4", "handle": "@creator", "sub": "caption line", "likes": "91.4K", "shares": "3,039", "start": 0 } ],
    "stats":  [ { "icon": "&#9829;", "value": 91.4, "decimals": 1, "suffix": "K", "label": "likes" } ],
    "lines": 1,        // how many opening lines the phones stay for (default 1)
    "statAt": 2.4,     // when the stat pill pops (default: halfway through the hook)
    "loop": true       // phones return in the last 0.7 s so the reel loops
  },
  "cta": { "line1": "COMMENT", "sub": "I'll send you the <b>full guide</b>. Free." },
  "lines": [ … ]
}
```

Skin tone ideas: `#f1c7a5` light, `#d9a57a` medium-light, `#a8714d` medium, `#7a4a2e` deep, `#5a3520` darker.

## A line
```jsonc
{ "sp": "A" | "C",          // A = YOU, C = buddy
  "text": "Step two. …",     // exactly what is spoken
  "chip": "Step 2 · <b>two voices</b>", "step": 2,
  "tag": "excited",          // voice emotion tag for this line (excited, surprised, playful, curious…), v3/v4 models
  "face": "excited",         // YOU: neutral happy excited surprised sad annoyed think (persists until changed)
  "buddyEyes": "open",       // buddy surprised eyes for this line
  "shot": "closeC",          // optional override: hook wide wide2 closeA closeC lowC build cta
  "build": true,             // blocks fly in from the sky at this line
  "shirt": "#ffc800",        // YOU's shirt changes to this colour
  "pause": 0.4,              // extra silence after this line (default voice.gap)
  "sfx": [ { "f": "coin", "at": 0.5, "v": 0.6 } ],   // extra sound cues (files in sfx/)
  "card": { … } }
```
Shots are automatic when `shot` is missing: line 0 = hook, last = cta, `build` lines orbit, YOU lines = close-up of YOU, buddy lines alternate close-up / wide.

## Cards (`line.card`)
A card shows from its line's start to its end. `"span": 2` keeps it for 2 more lines. `"top": 300` moves it.

| type | fields | animation |
|------|--------|-----------|
| `terminal` | `title`, `text` (HTML; `> ` at line start = yellow prompt; spans `a` `c` `s` `kw` `cm` colour code), `done` | types out, then shows `done` |
| `list` | `title`, `items: ["Heading|sub text", …]` (2–4 items) | items slide in one by one with pops |
| `price` | `label`, `title`, `meta`, `price`, `button` | price gets struck through at 55% |
| `stamp` | `text`, `color`, `at` (0–1 through the line) | big rotated stamp slams in with an impact |
| `counter` | `label`, `to`, `unit`, `suffix`, `decimals`, `left`, `done` | counts up with a progress bar |
| `image` | `title`, `src` (clips/…png/jpg), `caption` | fades in |
| `voices` | `title`, `a`, `b` | two live voice meters from the real audio |
| any | `html` | your own HTML inside the card (escape hatch) |

## Going further
For anything the schema can't do (a new prop in the 3D scene, a new card type, a different set), edit `comp.html` directly: the character builders (`YOU`, `BUDDY`), `shot()`, `cards()` and the SFX list are all in one readable file. Rerun `render.mjs stills` after every change.
