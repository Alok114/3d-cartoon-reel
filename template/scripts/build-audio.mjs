// Turn audio/lines/NN.(mp3|wav) into one dialogue track + timing data for comp.html.
//   node scripts/build-audio.mjs
// Per line: trim the silence at both ends, speed up by voice.tempo (default 1.1), loudness-match.
// Lines are joined with voice.gap seconds (default 0.1) → audio/vo.wav.
// Writes build/data.js: REEL (reel.json), LINES, WORDS (word timings), ENV (mouth loudness per frame), DUR.
import { readReel, p, fs, ff, dur, decode, run } from './lib.mjs';

const R = readReel(), V = R.voice || {};
const TEMPO = V.tempo ?? 1.1, GAP = V.gap ?? 0.1, TAIL = R.tail ?? 2.2;
fs.mkdirSync(p('build/lines'), { recursive: true });

const stripTags = s => s.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
// Speech span of a file: first and last sample above -40 dBFS (30 ms windows).
function span(a, rate = 16000) {
  const w = Math.round(rate * .03), th = Math.pow(10, -40 / 20); let s = -1, e = 0;
  for (let i = 0; i + w <= a.length; i += w) { let m = 0; for (let j = i; j < i + w; j++) m = Math.max(m, Math.abs(a[j]));
    if (m > th) { if (s < 0) s = i; e = i + w; } }
  return [Math.max(0, s / rate - .04), Math.min(a.length / rate, e / rate + .06)];
}
// Word timings from ElevenLabs character alignment.
function wordsFromAlign(al) {
  const ch = al.characters, st = al.character_start_times_seconds, en = al.character_end_times_seconds, out = []; let cur = null, depth = 0;
  ch.forEach((c, i) => {
    if (c === '[') depth++;
    const inTag = depth > 0; if (c === ']') { depth--; return; }
    if (inTag || /\s/.test(c)) { if (cur) { out.push(cur); cur = null; } return; }
    if (!cur) cur = { w: '', s: st[i], e: en[i] };
    cur.w += c; cur.e = en[i];
  });
  if (cur) out.push(cur);
  return out;
}
// No alignment (connector route): spread the words over the voiced parts by letter count.
function wordsFromEnergy(text, a, rate = 16000) {
  const words = stripTags(text).split(' ').filter(Boolean);
  const w = Math.round(rate * .02), th = Math.pow(10, -38 / 20), voiced = [];
  for (let i = 0; i + w <= a.length; i += w) { let m = 0; for (let j = i; j < i + w; j++) m = Math.max(m, Math.abs(a[j])); voiced.push(m > th); }
  const vt = voiced.map((v, i) => v ? i * .02 : null).filter(x => x != null);
  const weights = words.map(x => Math.max(2, x.replace(/[^\p{L}\p{N}]/gu, '').length + 1)), tot = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  return words.map((x, i) => { const s = vt[Math.floor(acc / tot * (vt.length - 1))] ?? 0; acc += weights[i];
    const e = vt[Math.min(vt.length - 1, Math.floor(acc / tot * (vt.length - 1)))] ?? s + .3; return { w: x, s, e: e + .02 }; });
}

const LINES = [], WORDS = [], parts = [];
let t = 0;
for (const [i, line] of R.lines.entries()) {
  const nn = String(i).padStart(2, '0');
  const src = ['mp3', 'wav', 'm4a'].map(x => p(`audio/lines/${nn}.${x}`)).find(f => fs.existsSync(f));
  if (!src) throw new Error(`missing audio/lines/${nn}.mp3 for line ${i}: "${line.text}"`);
  const raw = decode(src), [a, b] = span(raw);
  const outF = p(`build/lines/${nn}.wav`);
  ff('-ss', a.toFixed(3), '-to', b.toFixed(3), '-i', src, '-ac', '1', '-ar', '48000',
    '-af', `atempo=${TEMPO},loudnorm=I=-16:TP=-1.5:LRA=7,afade=t=in:d=0.02`, outF);
  const d = dur(outF);
  const alF = p(`audio/lines/${nn}.json`);
  let ws = fs.existsSync(alF) ? wordsFromAlign(JSON.parse(fs.readFileSync(alF, 'utf8'))).map(w => ({ ...w, s: (w.s - a) / TEMPO, e: (w.e - a) / TEMPO }))
                             : wordsFromEnergy(line.text, decode(outF));
  ws = ws.filter(w => w.w && !/^\[.*\]$/.test(w.w));
  for (const w of ws) WORDS.push([+(t + Math.max(0, w.s)).toFixed(3), +(t + Math.min(d, w.e)).toFixed(3), w.w, i]);
  LINES.push({ sp: line.sp, start: +t.toFixed(3), end: +(t + d).toFixed(3) });
  parts.push(outF); t += d + (line.pause ?? GAP);
}
// join
ff('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', String(GAP), p('build/gap.wav'));
const list = [];
parts.forEach((f, i) => {
  list.push(`file '${f.replace(/'/g, "'\\''")}'`);
  if (i < parts.length - 1) {
    const pause = R.lines[i].pause ?? GAP;
    if (pause !== GAP) { const g = p(`build/lines/gap${i}.wav`); ff('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', String(pause), g); list.push(`file '${g}'`); }
    else list.push(`file '${p('build/gap.wav')}'`);
  }
});
fs.writeFileSync(p('build/concat.txt'), list.join('\n'));
ff('-f', 'concat', '-safe', '0', '-i', p('build/concat.txt'), '-c:a', 'pcm_s16le', p('audio/vo.wav'));

// mouth envelope: RMS per 1/30 s, normalised to the 90th percentile
const a = decode(p('audio/vo.wav')), hop = 16000 / 30, n = Math.floor(a.length / hop), r = [];
for (let i = 0; i < n; i++) { let s = 0; for (let j = Math.floor(i * hop); j < Math.floor((i + 1) * hop); j++) s += a[j] * a[j]; r.push(Math.sqrt(s / hop)); }
const loud = r.filter(x => x > .01).sort((x, y) => x - y), ref = loud[Math.floor(loud.length * .9)] || .1;
const ENV = r.map(x => +Math.min(1.2, x / ref).toFixed(3));
const DUR = +(LINES[LINES.length - 1].end + TAIL).toFixed(2);
fs.mkdirSync(p('build'), { recursive: true });
fs.writeFileSync(p('build/data.js'), `window.REEL=${JSON.stringify(R)};\nwindow.LINES=${JSON.stringify(LINES)};\nwindow.WORDS=${JSON.stringify(WORDS)};\nwindow.ENV=${JSON.stringify(ENV)};\nwindow.DUR=${DUR};\n`);
for (const [i, l] of LINES.entries()) console.log(String(i).padStart(2), l.sp, l.start.toFixed(2), '→', l.end.toFixed(2), '|', WORDS.filter(w => w[3] === i).map(w => w[2]).join(' '));
console.log(`speech ${t.toFixed(1)} s, reel ${DUR} s. next: node scripts/render.mjs stills`);
