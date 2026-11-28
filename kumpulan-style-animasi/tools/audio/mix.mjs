#!/usr/bin/env node
// Audio mixer: lays SFX cues, music and voice-over onto a video with ffmpeg.
//   node mix.mjs --video in.mp4 --cues cues.json --out final.mp4 [--music m.mp3] [--vo vo.wav] [--lufs -14]
//   node mix.mjs --cues cues.json --duration 15 --out cues-preview.wav      (audio only, no video)
//
// cues.json (same shape as window.AUDIO in a scene):
// {
//   "sfx":   [[3.0, "whoosh"], [3.5, "pop", {"vol": 0.8}], [0, "amb-crickets", {"loop": true, "vol": 0.3, "dur": 15}]],
//   "music": {"file": "music.mp3", "vol": 0.35, "start": 0, "fadeIn": 1, "fadeOut": 2, "duck": true},
//   "vo":    [{"file": "vo.wav", "start": 0.5, "vol": 1.0}],
//   "lufs":  -14
// }
// SFX options: vol (0..2 linear, default 0.8), loop, dur (seconds), fadeIn, fadeOut, rate (speed/pitch, e.g. 1.2), pan (-1..1).
// Music is ducked automatically under the VO (sidechain, ~10 dB) when duck !== false; duck: <number> = compressor ratio (higher = deeper).

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolve as resolveSfx } from './sfx.mjs';

export function probeDuration(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return parseFloat(r.stdout);
}

const num = (v, d) => (v == null || isNaN(Number(v)) ? d : Number(v));

/** Normalise any accepted cue shape into {sfx:[{t,file,...}], music, vo:[...], lufs}. Paths resolve against baseDir. */
export function normalise(audio = {}, baseDir = process.cwd(), shift = 0) {
  const missing = [];
  const abs = (f) => (f && !path.isAbsolute(f) ? path.resolve(baseDir, f) : f);
  const sfx = [];
  for (const c of audio.sfx || []) {
    const [t, name, o = {}] = Array.isArray(c) ? c : [c.t, c.name || c.file, c];
    const file = resolveSfx(name, baseDir);
    if (!file) { missing.push(name); continue; }
    const tt = num(t, 0) - shift;
    if (tt < 0 && !o.loop) continue;
    sfx.push({ t: Math.max(0, tt), file, name, vol: num(o.vol, 0.8), loop: !!o.loop, dur: o.dur, fadeIn: num(o.fadeIn, 0), fadeOut: num(o.fadeOut, o.loop ? 0.5 : 0), rate: num(o.rate, 1), pan: num(o.pan, 0) });
  }
  const music = audio.music && audio.music.file ? { ...audio.music, file: abs(audio.music.file) } : null;
  const vo = (audio.vo || []).map((v) => (typeof v === 'string' ? { file: abs(v), start: 0 } : { ...v, file: abs(v.file) }))
    .map((v) => ({ ...v, start: num(v.start, 0) - shift }));
  for (const f of [music?.file, ...vo.map((v) => v.file)]) if (f && !fs.existsSync(f)) missing.push(f);
  return { sfx, music, vo, lufs: num(audio.lufs, -14), missing };
}

/** Build and run the ffmpeg mix. video may be null (audio-only output). */
export function mix({ video, audio, out, duration, log = console.log }) {
  const D = duration || (video ? probeDuration(video) : 0);
  if (!D) throw new Error('duration unknown');
  const inputs = []; const chains = []; const buses = [];
  const add = (file, loop) => { inputs.push(...(loop ? ['-stream_loop', '-1'] : []), '-i', file); return inputs.filter((x) => x === '-i').length - 1 + (video ? 1 : 0); };
  const fmt = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';

  audio.sfx.forEach((s, i) => {
    const idx = add(s.file, s.loop);
    const len = s.loop ? num(s.dur, D - s.t) : s.dur;
    const f = [fmt];
    if (s.rate !== 1) f.push(`asetrate=${Math.round(48000 * s.rate)},aresample=48000`);
    if (len) f.push(`atrim=0:${len.toFixed(3)}`);
    if (s.fadeIn) f.push(`afade=t=in:d=${s.fadeIn}`);
    if (s.fadeOut && len) f.push(`afade=t=out:st=${Math.max(0, len - s.fadeOut).toFixed(3)}:d=${s.fadeOut}`);
    if (s.pan) f.push(`pan=stereo|c0=${(1 - Math.max(0, s.pan)).toFixed(2)}*c0|c1=${(1 + Math.min(0, s.pan)).toFixed(2)}*c1`);
    f.push(`volume=${s.vol}`, `adelay=${Math.round(s.t * 1000)}:all=1`);
    chains.push(`[${idx}:a]${f.join(',')}[s${i}]`); buses.push(`[s${i}]`);
  });
  let sfxBus = null;
  if (buses.length) {
    chains.push(`${buses.join('')}amix=inputs=${buses.length}:normalize=0:duration=longest[sfx]`); sfxBus = '[sfx]';
  }

  let voBus = null;
  if (audio.vo.length) {
    const vb = audio.vo.map((v, i) => {
      const idx = add(v.file, false);
      chains.push(`[${idx}:a]${fmt},volume=${num(v.vol, 1)},adelay=${Math.round(Math.max(0, v.start) * 1000)}:all=1[v${i}]`);
      return `[v${i}]`;
    });
    chains.push(`${vb.join('')}amix=inputs=${vb.length}:normalize=0:duration=longest,asplit=2[vo][vosc]`); voBus = '[vo]';
  }

  let musicBus = null;
  if (audio.music) {
    const m = audio.music; const idx = add(m.file, true);
    const st = num(m.start, 0); const len = D - st;
    const f = [fmt, `atrim=0:${len.toFixed(3)}`, `volume=${num(m.vol, 0.35)}`];
    if (num(m.fadeIn, 1)) f.push(`afade=t=in:d=${num(m.fadeIn, 1)}`);
    if (num(m.fadeOut, 2)) f.push(`afade=t=out:st=${Math.max(0, len - num(m.fadeOut, 2)).toFixed(3)}:d=${num(m.fadeOut, 2)}`);
    f.push(`adelay=${Math.round(st * 1000)}:all=1`);
    chains.push(`[${idx}:a]${f.join(',')}[mraw]`);
    if (voBus && m.duck !== false) { chains.push(`[mraw][vosc]sidechaincompress=threshold=0.05:ratio=${typeof m.duck === 'number' ? m.duck : 3}:attack=30:release=450:makeup=1[music]`); }
    else { chains.push('[mraw]anull[music]'); if (voBus) chains.push('[vosc]anullsink'); }
    musicBus = '[music]';
  } else if (voBus) chains.push('[vosc]anullsink');

  const all = [musicBus, voBus, sfxBus].filter(Boolean);
  if (!all.length) { log('audio: tidak ada cue — video tanpa suara'); if (video && video !== out) fs.copyFileSync(video, out); return { D, cues: 0 }; }
  chains.push(`${all.join('')}amix=inputs=${all.length}:normalize=0:duration=longest,apad,atrim=0:${D.toFixed(3)},` +
    `loudnorm=I=${audio.lufs}:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.89[aout]`);

  const args = ['-y', '-loglevel', 'error', ...(video ? ['-i', video] : []), ...inputs,
    '-filter_complex', chains.join(';'),
    ...(video ? ['-map', '0:v', '-c:v', 'copy'] : []), '-map', '[aout]', '-c:a', out.endsWith('.wav') ? 'pcm_s16le' : 'aac', '-b:a', '192k',
    '-t', D.toFixed(3), ...(video ? ['-movflags', '+faststart'] : []), out];
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error('ffmpeg mix gagal:\n' + (r.stderr || '').slice(-3000));
  log(`audio: ${audio.sfx.length} SFX${audio.music ? ' + musik' : ''}${audio.vo.length ? ` + ${audio.vo.length} VO` : ''}, loudness ${audio.lufs} LUFS`);
  return { D, cues: audio.sfx.length };
}

/** Write a human-readable cue sheet (for manual editing in CapCut/Premiere, or Pipeline B). */
export function writeCueSheet(audio, file) {
  const rows = ['waktu,detik,nama,file,volume,loop,catatan'];
  const tc = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  for (const s of [...audio.sfx].sort((a, b) => a.t - b.t)) rows.push([tc(s.t), s.t.toFixed(2), s.name, path.basename(s.file), s.vol, s.loop ? 'ya' : '', ''].join(','));
  if (audio.music) rows.push([tc(num(audio.music.start, 0)), num(audio.music.start, 0), 'MUSIK', path.basename(audio.music.file), num(audio.music.vol, 0.35), 'ya', 'ducking di bawah VO'].join(','));
  for (const v of audio.vo) rows.push([tc(v.start), v.start, 'VO', path.basename(v.file), num(v.vol, 1), '', ''].join(','));
  fs.writeFileSync(file, rows.join('\n') + '\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2); const opt = (n) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : undefined; };
  const cuesFile = opt('cues'); const out = opt('out'); const video = opt('video');
  if (!out || (!cuesFile && !opt('music') && !opt('vo'))) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 17).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }
  if (cuesFile && !fs.existsSync(cuesFile)) { console.error('ERROR: file cue tidak ditemukan: ' + cuesFile); process.exit(1); }
  if (video && !fs.existsSync(video)) { console.error('ERROR: video tidak ditemukan: ' + video); process.exit(1); }
  const raw = cuesFile ? JSON.parse(fs.readFileSync(cuesFile, 'utf8')) : {};
  if (opt('music')) raw.music = { ...(raw.music || {}), file: path.resolve(opt('music')) };
  if (opt('vo')) raw.vo = [{ file: path.resolve(opt('vo')), start: 0 }];
  if (opt('lufs')) raw.lufs = Number(opt('lufs'));
  const audio = normalise(raw, cuesFile ? path.dirname(path.resolve(cuesFile)) : process.cwd());
  if (audio.missing.length) console.warn('WARN tidak ditemukan: ' + audio.missing.join(', '));
  const tmp = video && path.resolve(video) === path.resolve(out) ? out + '.tmp.mp4' : null;
  if (tmp) fs.renameSync(video, tmp);
  mix({ video: tmp || video, audio, out: path.resolve(out), duration: num(opt('duration'), 0) });
  if (tmp) fs.unlinkSync(tmp);
  writeCueSheet(audio, out.replace(/\.[^.]+$/, '') + '.cues.csv');
  console.log('Selesai: ' + out);
}
