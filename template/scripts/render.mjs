// Render comp.html frame by frame in headless Chrome.
//   node scripts/render.mjs stills [t1 t2 ...]   JPG stills into build/st/ (default: one per line + CTA) + build/sheet.jpg
//   node scripts/render.mjs video                silent build/silent.mp4
//   node scripts/render.mjs sfx                  SFX cue list → build/sfx.json
//   node scripts/render.mjs thumb [t]            thumbnail.jpg (default t = 1.6 s, the hook frame)
import { p, fs, spawn, findChrome, ff } from './lib.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

let puppeteer, exe = findChrome();
try { puppeteer = require('puppeteer-core'); } catch { }
if (!puppeteer || !exe) { try { puppeteer = require('puppeteer'); exe = undefined; } catch { } }
if (!puppeteer) { console.error('Run `npm install` in this folder first (installs puppeteer-core).'); process.exit(2); }
if (exe === null) { console.error('No Chrome/Edge found. Install Google Chrome or set CHROME_PATH.'); process.exit(2); }

const FPS = 30;
const [mode = 'stills', ...rest] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: exe, headless: true,
  args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--force-color-profile=srgb', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
await page.goto('file://' + p('comp.html'));
const info = await page.evaluate(() => window.ready);
if (!info) { console.error('comp.html did not load (check build/data.js exists: run build-audio first).'); process.exit(1); }

if (mode === 'sfx') {
  fs.writeFileSync(p('build/sfx.json'), JSON.stringify(info.sfx, null, 1));
  console.log('wrote build/sfx.json', info.sfx.length, 'cues');
} else if (mode === 'stills' || mode === 'thumb') {
  let times = rest.map(Number);
  if (mode === 'thumb') times = [times[0] ?? 1.6];
  else if (!times.length) times = await page.evaluate(() => [1.6, ...window.LINES.slice(1).map(l => +((l.start + l.end) / 2).toFixed(2)), +(window.DUR - 1).toFixed(2)]);
  fs.mkdirSync(p('build/st'), { recursive: true });
  const files = [];
  for (const t of times) {
    await page.evaluate(t => window.renderFrame(t), t);
    const f = mode === 'thumb' ? p('thumbnail.jpg') : p(`build/st/t${t.toFixed(2).padStart(6, '0')}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); files.push(f);
  }
  if (mode === 'stills' && files.length > 1) {   // contact sheet, 6 per row
    const cols = Math.min(6, files.length), rows = Math.ceil(files.length / cols);
    ff(...files.flatMap(f => ['-i', f]), '-filter_complex',
      files.map((_, i) => `[${i}]scale=270:480[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') +
      `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join('|')}:fill=black`, p('build/sheet.jpg'));
    console.log('wrote', files.length, 'stills + build/sheet.jpg (', cols, 'x', rows, ')');
  } else console.log('wrote', files.join(', '));
} else if (mode === 'video') {
  const n = Math.floor(info.duration * FPS);
  const ffp = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', p('build/silent.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    await page.evaluate(t => window.renderFrame(t), f / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ffp.stdin.write(buf)) await new Promise(r => ffp.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ffp.stdin.end(); await new Promise(r => ffp.on('close', r));
  console.log('wrote build/silent.mp4. next: node scripts/mix.mjs');
}
await browser.close();
