# Script formula (the part that makes it go viral)

The reel is a fast two-voice dialogue. **YOU** (the creator's voxel twin) asks the naive questions and reacts. **The buddy** (the orange block, "CLAUDE" by default) explains. Write your own lines for every topic; never copy another creator's script.

## Length
- 10–14 lines, 95–130 spoken words → 35–45 s after the 1.1× speed-up.
- Most lines 5–14 words. One idea per line. A new line = a new camera cut, so short lines keep the cuts under ~3 s.

## Structure

| # | Who | Job | Example |
|---|-----|-----|---------|
| 0 | YOU | **Hook.** Topic in the first 3 words + a hard number or result. The proof reels play above both heads while this line runs. | "These 3D cartoon reels are getting ninety thousand likes." |
| 1 | BUDDY | **Lean.** Pain, price or surprise that raises the stakes. | "And people are charging two hundred dollars to teach it." |
| 2 | YOU | **Snapback.** Pull the other way and promise the payoff. | "So I'll show you free, in five steps." |
| 3–8 | BUDDY (mostly) | **Steps.** "Step one. …" Each step = one concrete action + what it gives you. 3–5 steps. | "Step two. Paste this prompt and it writes the whole script." |
| ~6 | YOU | **Naive interrupt** once, mid-steps. Keeps it a conversation. | "Wait, is this an AI video?" |
| n-2 | YOU | **Doubt / last question.** | "And I never touch the code?" |
| n-1 | BUDDY | **Proof / punchline.** Ideally "this reel was made with it". | "Never. This exact reel was made that way." |
| n | YOU | **CTA.** Always this shape. | "Comment GUIDE and I'll send you the full setup." |

## The Triple Hook check (do it before showing the script)
1. **Context:** does the first line name the topic, matching what's on screen (the proof reels)?
2. **Lean:** is there a real number, result, price or pain in lines 0–1?
3. **Snapback:** does line 2 flip it ("…but you don't need any of that", "…so I'll give it free")? Is that loop closed by the CTA?

## Voice and words
- Write how people talk: contractions, short words, no "leverage / unlock / game-changer".
- Numbers spelled the way they should be said ("ninety thousand", "two hundred dollars"); the captions still highlight them.
- YOU sounds curious or excited; the buddy sounds bright and confident. No emotion tags needed; keep delivery straight and quick.
- Don't promise income or results you can't show. Say "people charge for this", not "you'll make $10k".

## Per-line extras in reel.json
- `chip`: the top label, 2–5 words, one word wrapped in `<b>` goes yellow. Steps: `"Step 2 · <b>two voices</b>"`.
- `step`: the step number for the progress dashes (repeat the number on non-step lines that belong to it).
- `face` (YOU): neutral, happy, excited, surprised, sad, annoyed, think.
- `buddyEyes`: "open" when the buddy is surprised; default is the happy ^ ^.
- `card`: something to SEE for that line (see reel-json.md). Aim for a card on ~70% of lines.
- `build: true` on the line that says the world/scene/code is built (blocks fly in from the sky).
- `shirt: "#ffc800"` on the "just tell it what to change" type line (the shirt changes colour live).
- `highlight` (top level): words that always go yellow in captions.

## CTA keyword
One word, all caps, easy to type: GUIDE, CLAUDE, SKILL, PROMPT, LINK. It appears in the last line, the CTA card and the caption's first line.
