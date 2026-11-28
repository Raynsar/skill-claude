#!/usr/bin/env node
// SFX library tool.
//   node sfx.mjs build [--force]     synthesize the built-in SFX set into sfx/builtin/ (ffmpeg, royalty-free)
//   node sfx.mjs list                list every available SFX name (user library + builtin)
//   node sfx.mjs resolve <name>      print the file a name resolves to
// Name resolution order (first match wins): <scene dir>/sfx/, sfx/library/** (user files), sfx/builtin/.
// A name may include a sub-folder ("western/revolver-cock") or be a direct file path.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SKILL = path.resolve(HERE, '..', '..');
export const BUILTIN = path.join(SKILL, 'sfx', 'builtin');
export const LIBRARY = path.join(SKILL, 'sfx', 'library');
const EXT = ['.wav', '.mp3', '.ogg', '.m4a', '.flac', '.aac'];
const SR = 48000;

// name → [duration seconds, aevalsrc expression, extra filters, description]
// Expressions use t (seconds); NOISE = deterministic white noise in -1..1. Phase of sweeps = 2π∫f dt.
export const RECIPES = {
  // UI / motion graphics
  'pop':            [0.16, '0.8*sin(2*PI*(700*t+60*(1-exp(-t*40))))*exp(-t*28)', '', 'pop kartun (muncul/ekspresi berubah)'],
  'pop-soft':       [0.18, '0.6*sin(2*PI*(420*t+30*(1-exp(-t*30))))*exp(-t*22)', 'lowpass=f=2500', 'pop lembut'],
  'click':          [0.04, '0.9*NOISE*exp(-t*350)', 'highpass=f=1500', 'klik UI'],
  'blip':           [0.12, '0.35*sgn(sin(2*PI*880*t))*exp(-t*25)', 'lowpass=f=6000', 'blip teks muncul'],
  'ding':           [1.4, '0.45*(sin(2*PI*1320*t)+0.5*sin(2*PI*2640*t)+0.25*sin(2*PI*3960*t))*exp(-t*3.5)', '', 'ding / ide / benar'],
  'sparkle':        [0.6, '0.4*sin(2*PI*1200*pow(2,floor(t/0.07)/4)*t)*exp(-mod(t,0.07)*25)*(1-t/0.6)', '', 'kilau / magic'],
  'error':          [0.45, '0.35*sgn(sin(2*PI*110*t))*(1-0.2*sgn(sin(2*PI*8*t)))', 'lowpass=f=1800,afade=t=out:st=0.35:d=0.1', 'buzz salah'],
  'typing':         [1.2, '0.7*NOISE*exp(-mod(t+0.03*sin(t*37),0.105)*320)', 'bandpass=f=3000:width_type=h:w=2500', 'ketikan keyboard (loop-able)'],
  'tick':           [0.05, '0.8*sin(2*PI*2600*t)*exp(-t*160)', '', 'tik jam / hitung mundur'],
  'counter':        [1.0, '0.3*sin(2*PI*1800*t)*exp(-mod(t,0.05)*120)', '', 'angka berjalan (loop-able)'],
  'cash':           [0.9, '0.4*(sin(2*PI*2093*t)*lt(t,0.12)+sin(2*PI*2637*t)*gte(t,0.12))*exp(-mod(t,0.12)*6)+0.3*NOISE*exp(-t*40)', '', 'ka-ching uang'],
  // transitions
  'whoosh':         [0.65, '0.9*NOISE*pow(sin(PI*t/0.65),2)', 'bandpass=f=900:width_type=h:w=1400,volume=2.2', 'whoosh ganti shot'],
  'whoosh-fast':    [0.32, '0.9*NOISE*pow(sin(PI*t/0.32),2)', 'bandpass=f=1500:width_type=h:w=2000,volume=2', 'whoosh cepat'],
  'swipe':          [0.25, '0.8*NOISE*pow(sin(PI*t/0.25),3)', 'highpass=f=2000,volume=1.6', 'swipe tipis'],
  'riser':          [2.0, '0.35*sin(2*PI*(200*t+300*t*t))*t/2+0.25*NOISE*pow(t/2,2)', 'highpass=f=150', 'riser tegang menuju momen'],
  'impact':         [0.9, '0.9*sin(2*PI*(45*t+(80/6)*(1-exp(-t*6))))*exp(-t*5)+0.5*NOISE*exp(-t*30)', 'lowpass=f=4000', 'hantaman / reveal'],
  'boom':           [1.6, '0.95*sin(2*PI*(38*t+(60/4)*(1-exp(-t*4))))*exp(-t*2.5)+0.4*NOISE*exp(-t*8)', 'lowpass=f=900', 'boom sinematik'],
  // cartoon acting
  'boing':          [0.8, '0.5*sin(2*PI*(220*t-(80/(2*PI*12))*cos(2*PI*12*t)*exp(-t*3)))*exp(-t*3)', '', 'boing pegas'],
  'slide-up':       [0.7, '0.4*sin(2*PI*(400*t+643*t*t))*min(1,t*30)*min(1,(0.7-t)*30)', '', 'slide whistle naik'],
  'slide-down':     [0.7, '0.4*sin(2*PI*(1300*t-643*t*t))*min(1,t*30)*min(1,(0.7-t)*30)', '', 'slide whistle turun'],
  'thud':           [0.3, '0.9*sin(2*PI*(60*t+(90/20)*(1-exp(-t*20))))*exp(-t*14)+0.4*NOISE*exp(-t*60)', 'lowpass=f=700', 'jatuh / gedebuk'],
  'footstep':       [0.14, '0.9*NOISE*exp(-t*55)', 'lowpass=f=600,volume=1.8', 'langkah kaki'],
  'gulp':           [0.25, '0.5*sin(2*PI*(500*t-900*t*t))*exp(-t*12)', 'lowpass=f=2000', 'menelan / gugup'],
  'question':       [0.5, '0.35*sin(2*PI*(500*t+500*t*t))*exp(-t*4)', '', 'nada tanya / bingung'],
  // western / storybook
  'revolver-cock':  [0.35, '0.9*NOISE*(exp(-t*300)+exp(-max(0,t-0.14)*260)*gte(t,0.14))', 'bandpass=f=2500:width_type=h:w=3000', 'kokang revolver'],
  'gunshot':        [0.9, '0.95*NOISE*exp(-t*18)+0.7*sin(2*PI*(55*t))*exp(-t*9)', 'lowpass=f=5000', 'tembakan kartun'],
  'spur-jingle':    [0.5, '0.25*(sin(2*PI*4100*t)+sin(2*PI*5300*t))*exp(-mod(t,0.25)*18)', 'highpass=f=3000', 'taji sepatu koboi'],
  'door-creak':     [1.2, '0.3*sgn(sin(2*PI*(90+40*sin(2*PI*1.3*t))*t))*sin(PI*t/1.2)', 'bandpass=f=700:width_type=h:w=600,volume=1.5', 'pintu berderit'],
  // ambience (loop-able, use {loop:true})
  'amb-wind':       [10, '0.5*NOISE*(0.6+0.4*sin(2*PI*0.13*t))', 'lowpass=f=500,volume=1.2', 'angin lembut (loop)'],
  'amb-crickets':   [10, '0.12*sin(2*PI*4300*t)*gt(sin(2*PI*28*t),0)*gt(sin(2*PI*0.9*t+sin(t)),0.2)+0.06*sin(2*PI*3900*t)*gt(sin(2*PI*31*t),0)*gt(sin(2*PI*0.7*t+2),0.3)', '', 'jangkrik malam (loop)'],
  'amb-birds':      [10, '0.15*sin(2*PI*(2600+700*sin(2*PI*9*t))*t)*gt(sin(2*PI*0.6*t),0.85)+0.1*sin(2*PI*(3400+500*sin(2*PI*13*t))*t)*gt(sin(2*PI*0.37*t+1),0.9)', '', 'burung sawah/pagi (loop)'],
  'amb-room':       [10, '0.15*NOISE', 'lowpass=f=300,highpass=f=40', 'room tone interior (loop)'],
};

function ff(args) {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr || 'ffmpeg failed');
}

export function build(force = false) {
  fs.mkdirSync(BUILTIN, { recursive: true });
  fs.mkdirSync(LIBRARY, { recursive: true });
  let n = 0;
  for (let [name, [d, expr, extra]] of Object.entries(RECIPES)) {
    const out = path.join(BUILTIN, name + '.wav');
    if (!force && fs.existsSync(out)) continue;
    expr = expr.replace(/NOISE/g, `(2*mod(abs(sin(t*${SR}*12.9898+78.233)*43758.5453),1)-1)`);
    const fade = d >= 5 ? `,afade=t=in:d=0.5,afade=t=out:st=${d - 0.5}:d=0.5` : `,afade=t=out:st=${Math.max(0, d - 0.02)}:d=0.02`;
    const chain = ['aformat=sample_fmts=fltp', extra, 'alimiter=limit=0.89'].filter(Boolean).join(',') + fade;
    ff(['-f', 'lavfi', '-i', `aevalsrc='${expr}':s=${SR}:d=${d}`, '-af', chain, '-ac', '1', '-c:a', 'pcm_s16le', out]);
    n++;
  }
  return n;
}

function walk(dir, base = dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, acc);
    else if (EXT.includes(path.extname(e.name).toLowerCase())) acc.push(path.relative(base, p).replace(/\\/g, '/'));
  }
  return acc;
}

export function resolve(name, sceneDir) {
  if (!name) return null;
  if (fs.existsSync(name) && fs.statSync(name).isFile()) return path.resolve(name);
  if (sceneDir && fs.existsSync(path.join(sceneDir, name)) && fs.statSync(path.join(sceneDir, name)).isFile()) return path.join(sceneDir, name);
  const stem = name.replace(/\.(wav|mp3|ogg|m4a|flac|aac)$/i, '').replace(/\\/g, '/').toLowerCase();
  const roots = [sceneDir && path.join(sceneDir, 'sfx'), LIBRARY, BUILTIN].filter(Boolean);
  for (const root of roots) {
    const files = walk(root);
    const exact = files.find((f) => f.toLowerCase().replace(/\.[^.]+$/, '') === stem);
    if (exact) return path.join(root, exact);
    const base = files.find((f) => path.basename(f).toLowerCase().replace(/\.[^.]+$/, '') === path.basename(stem));
    if (base) return path.join(root, base);
  }
  if (RECIPES[stem]) { build(); return path.join(BUILTIN, stem + '.wav'); }
  return null;
}

export function list() {
  const user = walk(LIBRARY).map((f) => ({ name: f.replace(/\.[^.]+$/, ''), src: 'library', desc: '' }));
  const builtin = Object.entries(RECIPES).map(([k, v]) => ({ name: k, src: 'builtin', desc: v[3] }));
  return [...user, ...builtin];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'build') console.log(`built ${build(process.argv.includes('--force'))} file(s) in ${BUILTIN}`);
  else if (cmd === 'list') {
    for (const s of list()) console.log(`${s.src.padEnd(8)} ${s.name.padEnd(22)} ${s.desc}`);
  } else if (cmd === 'resolve') console.log(resolve(arg, process.cwd()) || 'NOT FOUND');
  else console.log('node sfx.mjs build [--force] | list | resolve <name>');
}
