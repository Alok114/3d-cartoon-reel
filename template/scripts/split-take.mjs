// Split one long take (all of one speaker's lines, separated by blank lines / pauses)
// into per-line files audio/lines/NN.mp3 for that speaker's lines in reel.json.
//   node scripts/split-take.mjs A audio/you_take.mp3
//   node scripts/split-take.mjs C audio/buddy_take.mp3
// One take per speaker keeps the energy consistent (per-line takes often sound flat).
import { readReel, p, fs, ff, decode } from './lib.mjs';

const [sp, take] = process.argv.slice(2);
if (!sp || !take || !fs.existsSync(take)) { console.error('usage: node scripts/split-take.mjs A|C <take.mp3>'); process.exit(2); }
const R = readReel();
const idx = R.lines.map((l, i) => l.sp === sp ? i : -1).filter(i => i >= 0);
const a = decode(take), rate = 16000, w = rate * .02, th = Math.pow(10, -40 / 20);
// voiced flags per 20 ms
const v = []; for (let i = 0; i + w <= a.length; i += w) { let m = 0; for (let j = i; j < i + w; j++) m = Math.max(m, Math.abs(a[j])); v.push(m > th); }
// silent runs between speech
const gaps = []; let s = -1;
const first = v.indexOf(true), last = v.lastIndexOf(true);
for (let i = first; i <= last; i++) { if (!v[i] && s < 0) s = i; if (v[i] && s >= 0) { gaps.push({ s, e: i, len: i - s }); s = -1; } }
// Pick the N-1 cut points: long pauses near where each line should end (by letter count).
// Plain "longest pauses" fails when a line has a sentence break inside it.
const need = idx.length - 1, cand = gaps.filter(g => g.len >= 6);   // pauses >= 120 ms
if (cand.length < need) { console.error(`found ${cand.length + 1} parts, need ${idx.length}. Make sure each line is separated by a pause.`); process.exit(1); }
const chars = idx.map(i => R.lines[i].text.replace(/\[[^\]]*\]/g, '').length + 8), tot = chars.reduce((x, y) => x + y, 0);
const spanS = (last - first) * .02; let acc = 0;
const expect = chars.slice(0, -1).map(c => (acc += c, first * .02 + spanS * acc / tot));
const score = (g, k) => g.len * .02 * 4 - Math.abs((g.s + g.e) / 2 * .02 - expect[k]) * 3;
const dp = Array.from({ length: need }, () => Array(cand.length).fill(-1e9)), from = Array.from({ length: need }, () => Array(cand.length).fill(-1));
for (let j = 0; j < cand.length; j++) dp[0][j] = score(cand[j], 0);
for (let k = 1; k < need; k++) for (let j = k; j < cand.length; j++) for (let q = k - 1; q < j; q++) {
  const v2 = dp[k - 1][q] + score(cand[j], k); if (v2 > dp[k][j]) { dp[k][j] = v2; from[k][j] = q; } }
let jj = dp[need - 1].indexOf(Math.max(...dp[need - 1])); let cuts = [];
for (let k = need - 1; k >= 0; k--) { cuts.unshift(cand[jj]); jj = from[k][jj]; }
// Manual override: --cuts 3.5,7.4,9.5 (seconds where each line ends). Pauses near those times are used.
const ci = process.argv.indexOf('--cuts');
if (ci > 0) cuts = process.argv[ci + 1].split(',').map(Number).map(t => cand.reduce((b, g) => Math.abs(g.s * .02 - t) < Math.abs(b.s * .02 - t) ? g : b));
console.log('pauses:', cand.map(g => `${(g.s * .02).toFixed(2)}s(${(g.len * .02).toFixed(2)})`).join(' '), '\ncuts at:', cuts.map(g => (g.s * .02).toFixed(2)).join(', '));
const bounds = [first * .02, ...cuts.flatMap(c => [c.s * .02 + .08, c.e * .02 - .06]), (last + 1) * .02 + .1];
idx.forEach((li, k) => {
  const st = Math.max(0, bounds[k * 2] - .05), en = bounds[k * 2 + 1];
  const nn = String(li).padStart(2, '0');
  ff('-ss', st.toFixed(3), '-to', en.toFixed(3), '-i', take, '-c:a', 'libmp3lame', '-q:a', '2', p(`audio/lines/${nn}.mp3`));
  fs.rmSync(p(`audio/lines/${nn}.json`), { force: true });
  console.log(nn, `${st.toFixed(2)}-${en.toFixed(2)}s`, '·', R.lines[li].text.slice(0, 60));
});
console.log(`split ${idx.length} lines for ${sp}. Check each one matches its text, then run build-audio.`);
