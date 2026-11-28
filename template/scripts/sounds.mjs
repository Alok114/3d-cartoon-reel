// Sound kit: SFX (whoosh, pop, click, chime, impact, typing, riser, glitch, coin) + a music bed.
//   node scripts/sounds.mjs             synthesize any missing file in sfx/ (free, offline, no key)
//   node scripts/sounds.mjs --eleven    regenerate them with ElevenLabs sound effects + music (needs ELEVENLABS_API_KEY)
//   node scripts/sounds.mjs --music "upbeat playful lo-fi, 100 bpm"   only (re)make the music bed with ElevenLabs
import { p, fs, loadEnv } from './lib.mjs';

const SR = 44100;
fs.mkdirSync(p('sfx'), { recursive: true });
function wav(file, data) {   // mono float → 16-bit wav
  const b = Buffer.alloc(44 + data.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + data.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, data[i])) * 32000), 44 + i * 2);
  fs.writeFileSync(file, b);
}
let seed = 7; const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
const buf = s => new Float32Array(Math.round(s * SR));
const norm = (a, pk = .9) => { let m = 0; for (const x of a) m = Math.max(m, Math.abs(x)); for (let i = 0; i < a.length; i++) a[i] *= pk / (m || 1); return a; };

const SYN = {
  whoosh() { const a = buf(.6); let lp = 0, bp = 0; for (let i = 0; i < a.length; i++) { const t = i / SR, k = t / .6;
      const f = 300 + 3500 * Math.sin(Math.PI * k) ** 2, c = 2 * Math.sin(Math.PI * f / SR); lp += c * bp; bp += c * (noise() - lp - .6 * bp);
      a[i] = bp * Math.sin(Math.PI * k) ** 1.5; } return norm(a, .8); },
  pop() { const a = buf(.16); for (let i = 0; i < a.length; i++) { const t = i / SR, f = 900 - 3000 * t; a[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 38); } return norm(a, .85); },
  click() { const a = buf(.06); for (let i = 0; i < a.length; i++) { const t = i / SR; a[i] = (noise() * .5 + Math.sin(2 * Math.PI * 2400 * t)) * Math.exp(-t * 160); } return norm(a, .8); },
  chime() { const a = buf(1.4); for (let i = 0; i < a.length; i++) { const t = i / SR;
      a[i] = [1318.5, 1568, 1975.5, 2637].reduce((s, f, k) => s + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * (3 + k)) * (t > k * .06 ? 1 : 0), 0); } return norm(a, .7); },
  impact() { const a = buf(.9); let lp = 0; for (let i = 0; i < a.length; i++) { const t = i / SR; lp += .08 * (noise() - lp);
      a[i] = Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-t * 18)) * t) * Math.exp(-t * 5) + lp * 3 * Math.exp(-t * 14); } return norm(a, .95); },
  typing() { const a = buf(3); for (let k = 0; k < 34; k++) { const s = Math.floor((k * .085 + (noise() + 1) * .02) * SR), f = 1800 + (noise() + 1) * 900;
      for (let i = 0; i < SR * .03 && s + i < a.length; i++) { const t = i / SR; a[s + i] += (noise() * .6 + Math.sin(2 * Math.PI * f * t)) * Math.exp(-t * 220); } } return norm(a, .6); },
  riser() { const a = buf(1.2); let lp = 0; for (let i = 0; i < a.length; i++) { const t = i / SR, k = t / 1.2; lp += (.02 + .3 * k) * (noise() - lp);
      a[i] = (lp * .8 + Math.sin(2 * Math.PI * (200 + 900 * k * k) * t) * .3) * k * k; } return norm(a, .75); },
  glitch() { const a = buf(.35); for (let i = 0; i < a.length; i++) { const t = i / SR, sq = Math.sign(Math.sin(2 * Math.PI * (Math.floor(t * 40) % 3 ? 180 : 620) * t));
      a[i] = (sq * .6 + noise() * .4) * (Math.floor(t * 60) % 2 ? 1 : .2); } return norm(a, .6); },
  coin() { const a = buf(.5); for (let i = 0; i < a.length; i++) { const t = i / SR, f = t < .08 ? 988 : 1319; a[i] = Math.sign(Math.sin(2 * Math.PI * f * t)) * .5 * Math.exp(-t * 7); } return norm(a, .5); },
  // 16 s loop, 100 bpm: soft chords (I–V–vi–IV), plucks, kick and hats. Ducked under the voices in the mix.
  music() { const bpm = 100, beat = 60 / bpm, a = buf(beat * 32);
    const chords = [[261.6, 329.6, 392], [196, 246.9, 293.7], [220, 261.6, 329.6], [174.6, 220, 261.6]];
    for (let i = 0; i < a.length; i++) { const t = i / SR, bar = Math.floor(t / (beat * 4)) % 4, ch = chords[bar], bt = t % beat, eighth = t % (beat / 2);
      let s = ch.reduce((x, f) => x + Math.sin(2 * Math.PI * f * t) * .12 + Math.sin(2 * Math.PI * f * 2 * t) * .03, 0);
      const step = Math.floor(t / (beat / 2)) % 8, pf = ch[[0, 1, 2, 1, 0, 2, 1, 2][step]] * 2;
      s += Math.sin(2 * Math.PI * pf * eighth) * Math.exp(-eighth * 9) * .22;
      s += Math.sin(2 * Math.PI * (50 + 80 * Math.exp(-bt * 30)) * bt) * Math.exp(-bt * 9) * .8;
      if (Math.floor(t / (beat / 2)) % 2) s += noise() * Math.exp(-eighth * 60) * .12;
      s += Math.sin(2 * Math.PI * ch[0] / 2 * t) * .18;
      a[i] = s; }
    const fade = SR * .01; for (let i = 0; i < fade; i++) { a[i] *= i / fade; a[a.length - 1 - i] *= i / fade; }
    return norm(a, .7); },
};
const PROMPTS = {
  whoosh: 'fast cinematic whoosh swish transition, short', pop: 'cute cartoon bubble pop, short UI sound', click: 'soft mouse click UI tap',
  chime: 'bright magical success chime ding', impact: 'deep punchy cinematic impact hit with boom', typing: 'fast mechanical keyboard typing, 3 seconds',
  riser: 'short tension riser swell building up, 1 second', glitch: 'digital glitch stutter sound effect, short', coin: 'video game coin collect sound',
};

const args = process.argv.slice(2);
const eleven = args.includes('--eleven'), mi = args.indexOf('--music');
if (eleven || mi >= 0) {
  const KEY = loadEnv(); if (!KEY) { console.error('No ELEVENLABS_API_KEY in .env, keeping the synthesized kit.'); process.exit(2); }
  const H = { 'xi-api-key': KEY, 'Content-Type': 'application/json' };
  if (eleven) for (const [k, prompt] of Object.entries(PROMPTS)) {
    const r = await fetch('https://api.elevenlabs.io/v1/sound-generation', { method: 'POST', headers: H,
      body: JSON.stringify({ text: prompt, duration_seconds: k === 'typing' ? 3 : k === 'chime' || k === 'riser' ? 1.5 : .8, prompt_influence: .5 }) });
    if (!r.ok) { console.warn(k, 'failed', r.status, (await r.text()).slice(0, 160)); continue; }
    fs.writeFileSync(p(`sfx/${k}.mp3`), Buffer.from(await r.arrayBuffer())); fs.rmSync(p(`sfx/${k}.wav`), { force: true }); console.log('eleven sfx', k);
  }
  const prompt = mi >= 0 && args[mi + 1] ? args[mi + 1] : 'upbeat playful lo-fi hip hop instrumental for a cartoon explainer reel, light plucks, soft drums, 100 bpm, no vocals';
  const r = await fetch('https://api.elevenlabs.io/v1/music', { method: 'POST', headers: H, body: JSON.stringify({ prompt, music_length_ms: 30000, force_instrumental: true }) });
  if (r.ok) { fs.writeFileSync(p('sfx/music.mp3'), Buffer.from(await r.arrayBuffer())); fs.rmSync(p('sfx/music.wav'), { force: true }); console.log('eleven music bed'); }
  else console.warn('music failed (ElevenLabs music needs a paid plan):', r.status, (await r.text()).slice(0, 200), '→ keeping synthesized bed');
}
for (const [k, fn] of Object.entries(SYN)) {
  if (fs.existsSync(p(`sfx/${k}.wav`)) || fs.existsSync(p(`sfx/${k}.mp3`))) continue;
  wav(p(`sfx/${k}.wav`), fn()); console.log('synth', k);
}
console.log('sound kit ready in sfx/');
