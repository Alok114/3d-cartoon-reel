// Check everything the pipeline needs. node scripts/doctor.mjs
import { run, findChrome, loadEnv, p, fs } from './lib.mjs';
const ok = (b, m, fix) => { console.log(`${b ? '✅' : '❌'} ${m}${!b && fix ? `\n    → ${fix}` : ''}`); return b; };
const has = (c, f = '-version') => { try { return run(c, [f], { allowFail: true }).status === 0; } catch { return false; } };
const major = +process.versions.node.split('.')[0];
let good = ok(major >= 18, `Node ${process.versions.node}`, 'Install Node 18+ from nodejs.org');
good = ok(has('ffmpeg') && has('ffprobe'), 'ffmpeg + ffprobe', 'macOS: brew install ffmpeg · Windows: winget install ffmpeg · Linux: apt install ffmpeg') && good;
good = ok(!!findChrome(), 'Chrome / Edge for rendering', 'Install Google Chrome, or set CHROME_PATH') && good;
good = ok(fs.existsSync(p('node_modules/puppeteer-core')), 'puppeteer-core installed', 'Run: npm install') && good;
const key = !!loadEnv();
ok(key, 'ElevenLabs API key in .env (voices, SFX, music)', 'Optional if the ElevenLabs connector is connected in Claude. Otherwise create .env with ELEVENLABS_API_KEY=...');
ok(has('yt-dlp', '--version'), 'yt-dlp (optional: grab proof clips for the hook)', 'macOS: brew install yt-dlp · or: pip install -U yt-dlp');
console.log(good ? '\nReady to build.' : '\nFix the ❌ items first.');
