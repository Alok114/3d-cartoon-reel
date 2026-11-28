# Assets: search the internet first, ask the user only when you must

## What the reel needs
| Asset | Where it goes | How to get it |
|-------|---------------|---------------|
| 1–3 proof clips (6–8 s) for the hook | `clips/proofN.mp4`, `hook.phones` | The tool's official demo, a launch video, a public reel showing the result, or the user's own reels |
| Real stat(s) for the hook pill | `hook.stats` | The tool's site, press, the creator's public profile, or the user's screenshot |
| Screenshots / logos for cards | `clips/*.png`, `card.type: "image"` | Official site, press kit, Wikimedia Commons, Simple Icons |
| Facts for the script | your notes | Official docs, launch posts, reputable news |

**Hook clips must be colorful.** Pick footage that is bright and saturated and has a clear subject: a colorful 3D character, a vivid scene, a striking result. Skip dark UIs, mostly-blue/navy footage, talking heads in dim rooms, and copies of other voxel reels (they vanish against the navy scene). Start each clip at its most colorful, moving second. When you have several candidates, grab one frame of each (`ffmpeg -ss 2 -i clip.mp4 -frames:v 1 f.jpg`) and look at them before choosing.

## Search it yourself
- Use web search and fetch tools. Prefer official sources (the product's site, docs, blog, YouTube/X/IG account).
- Clips from YouTube / X / Instagram / TikTok with yt-dlp (update it first if it fails: `pip install -U yt-dlp` or `brew upgrade yt-dlp`):
  ```bash
  yt-dlp -f "bv*[height<=720][ext=mp4]+ba/b[height<=720]" --download-sections "*00:00:05-00:00:13" -o clips/raw1.%(ext)s "<url>"
  ffmpeg -y -i clips/raw1.mp4 -t 8 -an -vf "scale=540:-2" -c:v libx264 -crf 22 clips/proof1.mp4
  ```
  Vertical clips look best in the phone cards; for 16:9 sources crop the centre: `-vf "crop=ih*9/16:ih,scale=540:-2"`.
- Logos: `https://cdn.simpleicons.org/<brand>` (SVG) or the brand's press kit. Screenshots: take them in the browser tool at 1080 px wide.
- Keep a `sources.md` in the project: every number and clip with its URL.

## Ask the user when
- The proof is theirs (their own reels, their analytics, their earnings).
- It's behind a login or paywall.
- You found nothing reliable for a number: ask, or drop the stat pill.
- You need a brand asset they own (their logo, product UI).
Phrase it as a short checklist: "I need: 1) … 2) …. I'll search for everything else."

## Honesty rules
- Never invent or round up numbers. Show exactly what the source shows ("91.4K likes").
- Never say a creator made their content with a tool unless they publicly said so. "Reels like these" is fine.
- Blur emails, phone numbers and other personal info in any screenshot.
- Prefer clips the user is allowed to use (their own, official promo material). Keep borrowed clips short (a few seconds) and credit the handle on the phone card.
