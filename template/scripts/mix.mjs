// Final mix + mux: voices (compressed) + music bed (ducked under the voices) + SFX cues → out/<name>.mp4
//   node scripts/mix.mjs [name]
// Needs build/silent.mp4 (render.mjs video), build/sfx.json (render.mjs sfx), audio/vo.wav, sfx/*.
import { p, fs, ff, readReel } from './lib.mjs';

const R = readReel(), M = R.mix || {};
const END = +fs.readFileSync(p('build/data.js'), 'utf8').match(/window\.DUR=([\d.]+)/)[1];
const cues = JSON.parse(fs.readFileSync(p('build/sfx.json'), 'utf8'));
const find = k => ['wav', 'mp3'].map(x => p(`sfx/${k}.${x}`)).find(f => fs.existsSync(f));
const SFX_GAIN = M.sfx ?? .5, MUSIC_GAIN = M.music ?? .22;
const music = find('music');
const files = [...new Set(cues.map(c => c.f))].filter(f => find(f));
const inputs = ['-i', p('audio/vo.wav')];
if (music) inputs.push('-stream_loop', '-1', '-i', music);
files.forEach(f => inputs.push('-i', find(f)));
const base = music ? 2 : 1;
const fc = [`[0:a]aresample=48000,apad=whole_dur=${END},highpass=f=80,acompressor=threshold=0.1:ratio=3:attack=5:release=120:makeup=1.5,asplit=2[voice][key]`];
const mixIn = ['[voice]'];
if (music) {
  fc.push(`[1:a]aresample=48000,volume=${MUSIC_GAIN},afade=t=in:d=0.3,afade=t=out:st=${(END - 1.2).toFixed(2)}:d=1.2[mus]`,
    '[mus][key]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[duck]');
  mixIn.push('[duck]');
}
const labels = [];
files.forEach((f, fi) => {
  const mine = cues.filter(c => c.f === f && c.t >= 0 && c.t < END);
  if (!mine.length) return;
  fc.push(`[${base + fi}:a]aresample=48000,asplit=${mine.length}` + mine.map((_, k) => `[${f}${k}]`).join(''));
  mine.forEach((c, k) => {
    const ms = Math.max(0, Math.round(c.t * 1000));
    const trim = c.d ? `,atrim=0:${c.d.toFixed(2)},afade=t=out:st=${Math.max(0, c.d - .15).toFixed(2)}:d=0.15` : '';
    fc.push(`[${f}${k}]volume=${(c.v * SFX_GAIN).toFixed(3)}${trim},adelay=${ms}|${ms}[s_${f}${k}]`); labels.push(`[s_${f}${k}]`);
  });
});
if (labels.length) { fc.push(labels.join('') + `amix=inputs=${labels.length}:normalize=0[fx]`); mixIn.push('[fx]'); }
fc.push(`${mixIn.join('')}amix=inputs=${mixIn.length}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]`);
ff(...inputs, '-filter_complex', fc.join(';'), '-map', '[out]', '-t', END.toFixed(2), '-ac', '2', p('build/mix.wav'));

const name = (process.argv[2] || R.output || (R.title || 'voxel-reel')).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-');
fs.mkdirSync(p('out'), { recursive: true });
const outF = p(`out/${name}.mp4`);
ff('-i', p('build/silent.mp4'), '-i', p('build/mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', outF);
console.log(`done → ${outF} (${labels.length} sfx, music: ${music ? 'yes' : 'none'})`);
