// ElevenLabs voice for every script line, with word timestamps.
//   node scripts/tts.mjs voices        list the voices in your ElevenLabs account (name, id, type)
//   node scripts/tts.mjs               generate audio/lines/NN.mp3 + NN.json for each line in reel.json
//   node scripts/tts.mjs 3 7           regenerate only lines 3 and 7
// Needs ELEVENLABS_API_KEY in .env (the user adds it themselves). Unchanged lines are skipped.
import { readReel, loadEnv, p, fs } from './lib.mjs';

const KEY = loadEnv();
if (!KEY) {
  console.error('No ELEVENLABS_API_KEY. Ask the user to create .env in this folder with:\n  ELEVENLABS_API_KEY=their_key\n(get it at elevenlabs.io → Profile → API keys), or use the ElevenLabs connector route in SKILL.md.');
  process.exit(2);
}
const API = 'https://api.elevenlabs.io/v1';
const H = { 'xi-api-key': KEY, 'Content-Type': 'application/json' };

if (process.argv[2] === 'voices') {
  const r = await fetch(`${API}/voices`, { headers: H });
  if (!r.ok) { console.error(r.status, await r.text()); process.exit(1); }
  const { voices } = await r.json();
  for (const v of voices) console.log(`${v.voice_id}  ${v.category.padEnd(12)} ${v.name}  ${Object.values(v.labels || {}).join(', ')}`);
  process.exit(0);
}

const R = readReel();
const V = R.voice || {};
const ids = { A: V.you, C: V.buddy };
if (!ids.A || !ids.C) { console.error('Set voice.you and voice.buddy (voice ids) in reel.json. Run: node scripts/tts.mjs voices'); process.exit(2); }
const MODELS = [...new Set([V.model, 'eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'].filter(Boolean))];
const only = process.argv.slice(2).map(Number).filter(n => !isNaN(n));
fs.mkdirSync(p('audio/lines'), { recursive: true });

const STYLE = V.tag ?? '[confident, fast-paced, energetic explainer tone]';
async function speak(raw, voice, model, tag) {
  // expressive models (v3/v4) take audio tags: a style tag + the line's emotion keep the delivery energetic
  const expressive = /v3|v4/.test(model);
  const text = expressive ? `${STYLE} ${tag ? `[${tag}] ` : ''}${raw}`.trim() : raw.replace(/\[[^\]]*\]/g, '').trim();
  const body = { text, model_id: model };
  if (!expressive) body.voice_settings = { stability: V.stability ?? .4, similarity_boost: .8, style: V.style ?? .35, use_speaker_boost: true };
  let r = await fetch(`${API}/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: H, body: JSON.stringify(body) });
  if (r.ok) { const j = await r.json(); return { mp3: Buffer.from(j.audio_base64, 'base64'), align: j.alignment || j.normalized_alignment }; }
  const err = await r.text();
  if (r.status === 401 || /quota|credits/i.test(err)) throw Object.assign(new Error(err), { fatal: true });
  // timestamps not available for this model? try the plain endpoint before giving up on the model
  r = await fetch(`${API}/text-to-speech/${voice}?output_format=mp3_44100_128`, { method: 'POST', headers: H, body: JSON.stringify(body) });
  if (r.ok) return { mp3: Buffer.from(await r.arrayBuffer()), align: null };
  throw new Error(`${r.status} ${err.slice(0, 300)}`);
}

let model = null;
for (const [i, line] of R.lines.entries()) {
  if (only.length && !only.includes(i)) continue;
  const nn = String(i).padStart(2, '0'), stamp = `${line.sp}|${line.tag || ''}|${line.text}|${ids[line.sp]}`;
  const txt = p(`audio/lines/${nn}.txt`);
  if (!only.length && fs.existsSync(txt) && fs.readFileSync(txt, 'utf8') === stamp && fs.existsSync(p(`audio/lines/${nn}.mp3`))) { console.log(nn, 'cached'); continue; }
  let res = null;
  for (const m of model ? [model] : MODELS) {
    try { res = await speak(line.text, ids[line.sp], m, line.tag); model = m; break; }
    catch (e) { if (e.fatal) { console.error('ElevenLabs refused:', e.message); process.exit(1); } console.warn(`  model ${m} failed: ${e.message}`); }
  }
  if (!res) { console.error('Could not generate line', i); process.exit(1); }
  fs.writeFileSync(p(`audio/lines/${nn}.mp3`), res.mp3);
  if (res.align) fs.writeFileSync(p(`audio/lines/${nn}.json`), JSON.stringify(res.align)); else fs.rmSync(p(`audio/lines/${nn}.json`), { force: true });
  fs.writeFileSync(txt, stamp);
  console.log(nn, line.sp, model, res.align ? 'timed' : 'no-timestamps', '·', line.text.slice(0, 60));
}
console.log('done. next: node scripts/build-audio.mjs');
