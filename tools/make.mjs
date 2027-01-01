#!/usr/bin/env node
// node tools/make.mjs <video folder> [--stills 1,2.5,...] [--draft]
// Checks the story, speaks it, mixes sound, draws it and checks the finished file.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { checkStory } from './lib/story.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), flag = (n) => args.includes(n), dir = path.resolve(args[0] ?? '');
const stop = (msg) => { console.error(`STOPPED: ${msg}`); process.exit(1); };
if (!args[0] || !fs.existsSync(`${dir}/story.json`)) stop('Give a video folder that has story.json and scene.js.');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8')), out = `${dir}/build`, py = `${root}/.venv/bin/python`;
const run = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { stdio: 'inherit', cwd: root, ...o }); if (r.status !== 0) stop(`${path.basename(cmd)} ${a[0]} failed.`); return r; };
const say = (cmd, a) => spawnSync(cmd, a, { encoding: 'utf8' });
fs.mkdirSync(out, { recursive: true });

// 1. story
const story = read(`${dir}/story.json`), id = path.basename(dir);
const history = read(`${root}/data/history.json`).filter((h) => h.id !== id);
const problems = checkStory(story, history);
if (problems.length) stop(`the story needs changes:\n- ${problems.join('\n- ')}`);
console.log('story: OK');

// 2. voice, reused until the words change
const spoken = JSON.stringify([story.lines.map((l) => [l.say, l.speak, l.gap, l.speed]), story.voice, story.speed, story.tail]);
const keep = `${dir}/voice`, same = (p) => fs.existsSync(`${p}/spoken.txt`) && fs.readFileSync(`${p}/spoken.txt`, 'utf8') === spoken;
// The approved voice is saved with the video, so a remake on another machine sounds and moves the same.
if (same(keep)) { fs.copyFileSync(`${keep}/voice.flac`, `${out}/voice.wav`); for (const f of ['timing.json', 'spoken.txt']) fs.copyFileSync(`${keep}/${f}`, `${out}/${f}`); }
if (!fs.existsSync(`${out}/spoken.txt`) || fs.readFileSync(`${out}/spoken.txt`, 'utf8') !== spoken) {
  run(py, ['tools/voice.py', `${dir}/story.json`, out]); fs.writeFileSync(`${out}/spoken.txt`, spoken);
}
if (!same(keep)) {
  fs.mkdirSync(keep, { recursive: true }); run('ffmpeg', ['-v', 'error', '-y', '-i', `${out}/voice.wav`, '-c:a', 'flac', `${keep}/voice.flac`]);
  for (const f of ['timing.json', 'spoken.txt']) fs.copyFileSync(`${out}/${f}`, `${keep}/${f}`);
}
const timing = read(`${out}/timing.json`);
console.log(`length: ${timing.duration}s`);
if (timing.duration < 20 || timing.duration > 45) stop(`the voice runs ${timing.duration}s. Shorts here are 20-45s, so change the script.`);

// 3. sound and page
run(py, ['tools/sound.py', `${dir}/story.json`, out]);
await build({ entryPoints: [`${dir}/scene.js`], bundle: true, minify: true, outfile: `${out}/page/scene.js`, define: { STORY: JSON.stringify(story), TIMING: JSON.stringify(timing) }, alias: { kit: `${root}/kit` }, logLevel: 'error' }).catch(() => stop('scene.js has an error, shown above.'));
const font = fs.readFileSync(`${root}/node_modules/@fontsource/montserrat/files/montserrat-latin-900-normal.woff2`).toString('base64');
fs.writeFileSync(`${out}/page/index.html`, fs.readFileSync(`${root}/kit/page.html`, 'utf8').replace('{{FONT}}', font).replace('{{DURATION}}', timing.duration));

// 4. stills for a quick look; also proves every shot draws without an error
const { chromium } = createRequire(import.meta.url)('playwright');
const { planShots } = await import('../kit/play.js').catch(() => ({}));
async function openPage() {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = [];
  const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (e) => errors.push(e.message)); page.setDefaultTimeout(30000);
  await page.goto(`file://${out}/page/index.html`);
  await page.evaluate(() => document.fonts.load('900 40px Kit').then(() => new Promise((r) => setTimeout(r, 100))));
  await page.evaluate(() => { window.__timelines.main.seek(0.5); }); // so frame 0 is drawn again with the font loaded
  // Braces matter: returning the timeline would make the browser copy it out, which never ends.
  const shoot = async (t, opts) => { await page.evaluate((x) => { window.__timelines.main.seek(x); }, t); if (errors.length) throw new Error(errors[0]); return page.screenshot(opts); };
  if (errors.length) { await b.close(); stop(`the scene failed: ${errors[0]}`); }
  return { b, shoot };
}
async function stills(times, file) {
  fs.rmSync(`${out}/stills`, { recursive: true, force: true }); fs.mkdirSync(`${out}/stills`);
  const { b, shoot } = await openPage();
  try { for (const [i, t] of times.entries()) await shoot(t, { path: `${out}/stills/${String(i).padStart(3, '0')}.png` }); } catch (e) { await b.close(); stop(`the scene failed: ${e.message}`); }
  await b.close();
  const cols = Math.min(6, times.length);
  run('ffmpeg', ['-v', 'error', '-y', '-i', `${out}/stills/%03d.png`, '-vf', `scale=320:-1,tile=${cols}x${Math.ceil(times.length / cols)}:padding=6`, '-frames:v', '1', file]);
}
const at = args.indexOf('--stills');
if (at > 0 || flag('--draft')) {
  const times = at > 0 && args[at + 1] && !args[at + 1].startsWith('--') ? args[at + 1].split(',').map(Number) : planShots(story, timing).flatMap((s) => [s.start + (s.end - s.start) * 0.2, s.start + (s.end - s.start) * 0.8]);
  await stills(times, `${out}/sheet.png`);
  console.log(`stills: ${out}/sheet.png`); process.exit(0);
}

// 5. video: each browser draws its own stretch of frames
const FPS = 30, total = Math.round(timing.duration * FPS), workers = Math.max(1, Math.min(4, os.cpus().length - 1)), began = Date.now();
const frames = `${out}/frames`; fs.rmSync(frames, { recursive: true, force: true }); fs.mkdirSync(frames);
await Promise.all(Array.from({ length: workers }, async (_, n) => {
  const { b, shoot } = await openPage(), from = Math.floor(total * n / workers), to = Math.floor(total * (n + 1) / workers);
  for (let f = from; f < to; f++) await shoot(f / FPS, { path: `${frames}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95 });
  await b.close();
})).catch((e) => stop(`drawing failed: ${e.message}`));
console.log(`drew ${total} frames in ${Math.round((Date.now() - began) / 1000)}s`);
run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', `${frames}/%05d.jpg`, '-i', `${out}/mix.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', `${dir}/final.mp4`]);
fs.rmSync(frames, { recursive: true, force: true });

// 6. check the finished file
const probe = JSON.parse(say('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', `${dir}/final.mp4`]).stdout);
const v = probe.streams.find((s) => s.codec_type === 'video'), a = probe.streams.find((s) => s.codec_type === 'audio'), bad = [];
if (v?.width !== 1080 || v?.height !== 1920) bad.push(`size is ${v?.width}x${v?.height}`);
if (Math.abs(probe.format.duration - timing.duration) > 0.3) bad.push(`length is ${probe.format.duration}s, expected ${timing.duration}s`);
if (!a) bad.push('no sound');
const scan = say('ffmpeg', ['-i', `${dir}/final.mp4`, '-vf', 'blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.0005:d=1.2', '-af', 'ebur128', '-f', 'null', '-']).stderr;
if (/black_start/.test(scan)) bad.push('has black frames');
if (/freeze_start/.test(scan)) bad.push(`picture freezes at ${scan.match(/freeze_start: ([\d.]+)/)[1]}s`);
const flash = say(py, ['-I', `${root}/tools/flash.py`, `${dir}/final.mp4`]); if (flash.status) bad.push(flash.stderr.trim());
const lufs = Number(scan.match(/I:\s+(-?[\d.]+) LUFS/g)?.at(-1)?.match(/-?[\d.]+/)[0]);
if (!(lufs > -17 && lufs < -12)) bad.push(`loudness is ${lufs} LUFS, expected about -14`);
if (bad.length) stop(`final.mp4 was made but failed its check: ${bad.join('; ')}`);
fs.writeFileSync(`${dir}/script.txt`, `${story.lines.map((l) => l.say).join('\n')}\n`);
console.log(`DONE: ${dir}/final.mp4 (${probe.format.duration}s, ${(probe.format.size / 1e6).toFixed(1)} MB, ${lufs} LUFS)`);
