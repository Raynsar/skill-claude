// Render a canvas scene (HTML) to a real MP4, frame by frame, deterministically.
//
// Scene contract (see templates/scene-template.html):
//   <canvas id="c"></canvas>
//   window.SCENE = { width, height, fps, duration }   // duration in seconds
//   window.renderFrame = (t) => { ... }               // synchronously draws time t onto #c
//   (optional) window.sceneReady = Promise            // awaited before rendering (images/fonts)
//   (optional) window.AUDIO = { sfx: [[t, 'pop', {vol}]...], music: {file, vol}, vo: [{file, start}], lufs: -14 }
//              (or just window.SFX = [[t, name, opts]...]) — mixed by tools/audio/mix.mjs after the video render
//   window.Anim (helpers from anim.js) is injected automatically.
//
// Usage:
//   node render.mjs <scene.html> <out.mp4> [--music m.mp3] [--vo vo.wav] [--no-audio] [--from 0] [--to 5] [--crf 18]
//   node render.mjs <scene.html> --stills <dir> [--at 0,2.5,7]
//   (--audio is an alias of --music)
// Output: out.mp4 (+ out.cues.csv cue sheet when the scene has audio cues)
// Requires: Node >= 18, ffmpeg on PATH, Chrome or Edge (or CHROME_PATH).

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { normalise, mix, writeCueSheet } from '../audio/mix.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let puppeteer;
try { puppeteer = (await import('puppeteer-core')).default; } catch {
  console.log('Installing puppeteer-core (first run)...');
  const r = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--silent'], { cwd: HERE, stdio: 'inherit', shell: true });
  if (r.status !== 0) { console.error('npm install failed in ' + HERE); process.exit(1); }
  puppeteer = (await import('puppeteer-core')).default;
}

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const scenePath = path.resolve(args[0] || '');
if (!args[0] || !fs.existsSync(scenePath)) {
  console.error('Usage: node render.mjs <scene.html> <out.mp4> [--audio f] [--from s] [--to s] | --stills <dir> [--at 0,1,2]');
  process.exit(1);
}

const exe = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean).find((p) => fs.existsSync(p));
if (!exe) { console.error('Chrome/Edge tidak ditemukan. Set CHROME_PATH.'); process.exit(1); }

// 3D mode: scenes that use Stick3D / THREE get Three.js + the stick3d kit injected, and WebGL enabled.
const sceneSrc = fs.readFileSync(scenePath, 'utf8');
const is3D = /\bStick3D\b|\bTHREE\./.test(sceneSrc);
const GL_MODE = process.env.S3D_GL || 'gpu';   // 'gpu' (hardware, fast) or 'swiftshader' (software, slow but always works)
const glArgs = !is3D ? [] : GL_MODE === 'swiftshader'
  ? ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  : ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-gpu', '--enable-gpu-rasterization', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
const browser = await puppeteer.launch({ executablePath: exe, headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', ...glArgs] });
const page = await browser.newPage();
let sceneErr = null;
page.on('pageerror', (e) => { sceneErr = e.message; console.error('[scene error]', e.message); });
page.on('console', (m) => { if (m.type() === 'error') console.error('[scene console]', m.text()); });
await page.evaluateOnNewDocument(fs.readFileSync(path.join(HERE, 'anim.js'), 'utf8'));
if (is3D) {
  let threeSrc;
  try { threeSrc = fs.readFileSync(path.join(HERE, 'node_modules', 'three', 'build', 'three.min.js'), 'utf8'); } catch {
    console.log('Installing three (first 3D render)...');
    spawnSync('npm', ['install', '--no-audit', '--no-fund', '--silent'], { cwd: HERE, stdio: 'inherit', shell: true });
    threeSrc = fs.readFileSync(path.join(HERE, 'node_modules', 'three', 'build', 'three.min.js'), 'utf8');
  }
  // silence the r150+ "build/three.min.js deprecated" console warning
  await page.evaluateOnNewDocument('(function(){const w=console.warn;console.warn=function(...a){if(String(a[0]).includes("three.min.js"))return;w.apply(console,a)}})();' + threeSrc);
  await page.evaluateOnNewDocument(fs.readFileSync(path.join(HERE, 'stick3d.js'), 'utf8'));
}
await page.goto(pathToFileURL(scenePath).href, { waitUntil: 'load' });
await page.evaluate(async () => { if (window.sceneReady) await window.sceneReady; if (document.fonts) await document.fonts.ready; });
if (is3D && sceneErr && /webgl/i.test(sceneErr)) console.error(`WebGL gagal di mode ${GL_MODE}. Coba lagi dengan env S3D_GL=${GL_MODE === 'gpu' ? 'swiftshader' : 'gpu'}.`);
const S = await page.evaluate(() => window.SCENE);
if (!S || !S.width || !S.height || !S.fps || !S.duration) { console.error('window.SCENE {width,height,fps,duration} tidak lengkap'); await browser.close(); process.exit(1); }
await page.evaluate((S) => { const c = document.getElementById('c'); c.width = S.width; c.height = S.height; }, S);

const grab = (t) => page.evaluate((t) => {
  window.renderFrame(t);
  return document.getElementById('c').toDataURL('image/png').split(',')[1];
}, t);

const stillsDir = opt('stills');
if (stillsDir) {
  fs.mkdirSync(stillsDir, { recursive: true });
  const last = S.duration - 1 / S.fps;
  const times = (opt('at') || [0, S.duration * 0.25, S.duration * 0.5, S.duration * 0.75, last].join(',')).split(',').map(Number);
  for (const t of times) {
    const f = path.join(stillsDir, `still_${t.toFixed(2)}s.png`);
    fs.writeFileSync(f, Buffer.from(await grab(t), 'base64'));
    console.log('wrote', f);
  }
  await browser.close();
  process.exit(sceneErr ? 1 : 0);
}

if (!args[1] || args[1].startsWith('--')) { console.error('Output .mp4 path missing'); await browser.close(); process.exit(1); }
const out = path.resolve(args[1]);
fs.mkdirSync(path.dirname(out), { recursive: true });
const from = Number(opt('from', 0));
const to = Number(opt('to', S.duration));
const total = Math.round((to - from) * S.fps);

// ---- audio cues from the scene (+ CLI overrides) ----
const rawAudio = await page.evaluate(() => {
  const a = window.AUDIO ? JSON.parse(JSON.stringify(window.AUDIO)) : {};
  if (!a.sfx && window.SFX) a.sfx = JSON.parse(JSON.stringify(window.SFX));
  return a;
});
const musicArg = opt('music') || opt('audio');
if (musicArg) rawAudio.music = { ...(rawAudio.music || {}), file: path.resolve(musicArg) };
if (opt('vo')) rawAudio.vo = [{ file: path.resolve(opt('vo')), start: 0 }];
const audio = args.includes('--no-audio') ? null : normalise(rawAudio, path.dirname(scenePath), from);
if (audio?.missing.length) console.warn('WARN audio tidak ditemukan: ' + audio.missing.join(', '));
const hasAudio = audio && (audio.sfx.length || audio.music || audio.vo.length);
const videoOut = hasAudio ? out.replace(/\.mp4$/i, '') + '.video-only.mp4' : out;

const ff = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(S.fps), '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(opt('crf', 18)), '-preset', 'medium',
  '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-r', String(S.fps), '-movflags', '+faststart', videoOut];
const proc = spawn('ffmpeg', ff, { stdio: ['pipe', 'ignore', 'pipe'] });
let ffErr = ''; proc.stderr.on('data', (d) => { ffErr += d; });
const done = new Promise((res) => proc.on('close', res));

const t0 = Date.now();
for (let i = 0; i < total; i++) {
  const buf = Buffer.from(await grab(from + i / S.fps), 'base64');
  if (!proc.stdin.write(buf)) await new Promise((r) => proc.stdin.once('drain', r));
  if (i % S.fps === 0) process.stdout.write(`\rframe ${i}/${total}`);
}
proc.stdin.end();
const code = await done;
await browser.close();
if (code !== 0) { console.error('\nffmpeg gagal:\n' + ffErr.slice(-2000)); process.exit(1); }
if (hasAudio) {
  console.log('');
  try {
    mix({ video: videoOut, audio, out, duration: total / S.fps });
    writeCueSheet(audio, out.replace(/\.mp4$/i, '') + '.cues.csv');
    fs.unlinkSync(videoOut);
  } catch (e) { console.error(e.message + `\nVideo tanpa audio tetap tersimpan: ${videoOut}`); process.exit(1); }
}
console.log(`\nSelesai: ${out} — ${total} frame, ${(total / S.fps).toFixed(2)} s, ${S.width}x${S.height}@${S.fps} (render ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (sceneErr) process.exit(1);
