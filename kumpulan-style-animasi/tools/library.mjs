#!/usr/bin/env node
// Style library manager for kumpulan-style-animasi.
// Usage: node library.mjs <command> [args]
//   list                                   daftar style + karakter
//   show <id|slug|nama|nomor>              detail satu style
//   validate                               cek integritas library (exit 1 bila error)
//   new-style <slug> "<Nama>" ["<deskripsi>"]   scaffold style baru (status draft)
//   new-version <id|slug> "<ringkasan perubahan>" salin style jadi versi baru (asli tidak disentuh)
//   new-character <STYLE_ID> "<Nama>"      scaffold Character Identity Lock
//   set-status <id> <draft|active|archived|locked>   ubah status style/karakter
//   mix-check <file> [STYLE_ID]            pastikan prompt non-mix hanya memakai satu STYLE LOCK

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REG = path.join(ROOT, 'registry.json');
const REQUIRED = ['style.md', 'sound-design.md', 'visual-dna.md', 'character-design.md', 'color-palette.md',
  'lighting-shading.md', 'environment-design.md', 'prompt.md', 'negative-prompt.md'];
const IMG = /\.(png|jpe?g|webp|gif|bmp)$/i;
const today = () => new Date().toISOString().slice(0, 10);

const load = () => JSON.parse(fs.readFileSync(REG, 'utf8'));
const save = (r) => fs.writeFileSync(REG, JSON.stringify(r, null, 2) + '\n');
const die = (m) => { console.error('ERROR: ' + m); process.exit(1); };
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function resolveStyle(reg, q) {
  if (!q) die('style query kosong');
  const n = norm(q);
  const num = n.match(/^(?:s|style|style nomor|nomor|no)?\s*0*(\d+)$/);
  const byId = (id) => reg.styles.find((s) => s.id.toLowerCase() === id.toLowerCase());
  if (byId(q)) return byId(q);
  if (num) { const s = byId('S' + num[1].padStart(2, '0')); if (s) return s; }
  const hits = reg.styles.filter((s) =>
    norm(s.slug) === n || norm(s.name) === n || (s.aliases || []).some((a) => norm(a) === n));
  if (hits.length === 1) return hits[0];
  const fuzzy = reg.styles.filter((s) => [s.slug, s.name, ...(s.aliases || [])].some((a) => norm(a).includes(n)));
  if (fuzzy.length === 1) return fuzzy[0];
  if (fuzzy.length > 1) die(`ambigu: ${fuzzy.map((s) => s.id + ' ' + s.name).join(', ')}`);
  die(`style "${q}" tidak ditemukan`);
}

function splitTemplate() {
  const t = fs.readFileSync(path.join(ROOT, 'templates', 'style-template.md'), 'utf8');
  const out = {};
  for (const m of t.matchAll(/<!-- FILE: (.+?) -->\n([\s\S]*?)<!-- END -->/g)) out[m[1].trim()] = m[2];
  return out;
}
const fill = (s, v) => s.replace(/\{(ID|NAME|SLUG|VERSION|PARENT)\}/g, (_, k) => v[k]);

const cmds = {
  list() {
    const r = load();
    console.log(`Library: ${r.styles.length} style, ${r.characters.length} karakter\n`);
    for (const s of r.styles) {
      console.log(`${s.id.padEnd(7)} ${s.name}  [${s.status}, v${s.version}${s.parent ? ', parent ' + s.parent : ''}]`);
      console.log(`        slug: ${s.slug}`);
      console.log(`        ${s.description}`);
      if (s.key_traits?.length) console.log(`        ciri: ${s.key_traits.join(' · ')}`);
      console.log(`        referensi: ${(s.references || []).join(', ') || '-'}\n`);
    }
    if (r.characters.length) {
      console.log('Karakter:');
      for (const c of r.characters) console.log(`  ${c.id}  ${c.name}  style=${c.style_id}  [${c.status}]  ${c.path}`);
    }
  },

  show(q) {
    const r = load(); const s = resolveStyle(r, q);
    console.log(JSON.stringify(s, null, 2));
    const dir = path.join(ROOT, 'styles', s.slug);
    console.log('\nFolder: ' + dir);
    for (const f of fs.readdirSync(dir)) console.log('  ' + f);
    const chars = r.characters.filter((c) => c.style_id === s.id);
    if (chars.length) console.log('\nKarakter terkunci ke style ini: ' + chars.map((c) => `${c.id} ${c.name}`).join(', '));
  },

  validate() {
    const r = load(); const errs = []; const warns = [];
    const ids = new Set(); const slugs = new Set();
    for (const s of r.styles) {
      const tag = `${s.id} (${s.slug})`;
      for (const k of ['id', 'slug', 'name', 'version', 'status', 'description']) if (s[k] == null || s[k] === '') errs.push(`${tag}: field "${k}" kosong`);
      if (ids.has(s.id)) errs.push(`${tag}: ID duplikat`); ids.add(s.id);
      if (slugs.has(s.slug)) errs.push(`${tag}: slug duplikat`); slugs.add(s.slug);
      const dir = path.join(ROOT, 'styles', s.slug);
      if (!fs.existsSync(dir)) { errs.push(`${tag}: folder tidak ada`); continue; }
      for (const f of REQUIRED) {
        const p = path.join(dir, f);
        if (!fs.existsSync(p) || fs.statSync(p).size < 40) errs.push(`${tag}: ${f} hilang/kosong`);
      }
      const refDir = path.join(dir, 'references');
      const imgs = fs.existsSync(refDir) ? fs.readdirSync(refDir).filter((f) => IMG.test(f)) : [];
      if (!imgs.length) (s.status === 'draft' ? warns : errs).push(`${tag}: belum ada gambar di references/`);
      for (const ref of s.references || []) if (!fs.existsSync(path.join(ROOT, ref))) errs.push(`${tag}: referensi tidak ditemukan: ${ref}`);
      const prompt = fs.existsSync(path.join(dir, 'prompt.md')) ? fs.readFileSync(path.join(dir, 'prompt.md'), 'utf8') : '';
      if (!prompt.includes(`(${s.id})`)) errs.push(`${tag}: prompt.md tidak memuat STYLE LOCK dengan ID (${s.id})`);
      const isMix = String(s.parent || '').includes('+');
      for (const f of ['prompt.md', 'negative-prompt.md']) {
        const p = path.join(dir, f); if (!fs.existsSync(p)) continue;
        const txt = fs.readFileSync(p, 'utf8');
        for (const o of r.styles) {
          if (o.id === s.id || isMix || o.id === s.parent) continue;
          if (txt.includes(`(${o.id})`) || txt.includes(o.slug)) errs.push(`${tag}: ${f} menyebut style lain ${o.id} — kontaminasi`);
        }
      }
      if (s.status === 'active') {
        for (const f of REQUIRED) {
          const p = path.join(dir, f); if (!fs.existsSync(p)) continue;
          const txt = fs.readFileSync(p, 'utf8');
          if (/^> /m.test(txt) || /\{(ID|NAME|SLUG)\}/.test(txt)) warns.push(`${tag}: ${f} masih berisi placeholder template`);
        }
      }
    }
    const cids = new Set();
    for (const c of r.characters) {
      if (cids.has(c.id)) errs.push(`karakter ${c.id}: ID duplikat`); cids.add(c.id);
      if (!ids.has(c.style_id)) errs.push(`karakter ${c.id}: style_id ${c.style_id} tidak terdaftar`);
      if (!fs.existsSync(path.join(ROOT, c.path, 'character.md'))) errs.push(`karakter ${c.id}: character.md tidak ada`);
    }
    for (const d of fs.readdirSync(path.join(ROOT, 'styles'))) if (!slugs.has(d)) warns.push(`folder styles/${d} tidak terdaftar di registry`);
    warns.forEach((w) => console.log('WARN  ' + w));
    errs.forEach((e) => console.log('ERROR ' + e));
    console.log(errs.length ? `\nFAILED: ${errs.length} error, ${warns.length} warning` : `\nOK: ${r.styles.length} style, ${r.characters.length} karakter, ${warns.length} warning`);
    if (errs.length) process.exit(1);
  },

  'new-style'(slug, name, desc = '') {
    if (!slug || !name) die('pakai: new-style <slug> "<Nama>" ["<deskripsi>"]');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) die('slug harus kebab-case huruf kecil');
    const r = load();
    if (r.styles.some((s) => s.slug === slug)) die(`slug ${slug} sudah ada — tidak menimpa`);
    const nums = r.styles.map((s) => parseInt(s.id.slice(1), 10)).filter((n) => !isNaN(n));
    const id = 'S' + String((nums.length ? Math.max(...nums) : 0) + 1).padStart(2, '0');
    const dir = path.join(ROOT, 'styles', slug);
    fs.mkdirSync(path.join(dir, 'references'), { recursive: true });
    const parts = splitTemplate();
    for (const f of REQUIRED) fs.writeFileSync(path.join(dir, f), fill(parts[f] || `# {ID} — ${f}\n`, { ID: id, NAME: name, SLUG: slug, VERSION: 1, PARENT: '-' }));
    r.styles.push({ id, slug, name, aliases: [`style ${parseInt(id.slice(1), 10)}`, `style nomor ${parseInt(id.slice(1), 10)}`],
      version: 1, parent: null, status: 'draft', created: today(), description: desc || '(isi deskripsi)',
      key_traits: [], best_pipeline: '', references: [] });
    save(r);
    console.log(`Dibuat ${id} "${name}" di styles/${slug}/ (status draft). Isi 8 file + references/, lalu set-status ${id} active.`);
  },

  'new-version'(q, summary = '') {
    const r = load(); const base = resolveStyle(r, q);
    const rootId = base.id.split('-v')[0];
    const rootSlug = base.slug.split('--v')[0];
    const siblings = r.styles.filter((s) => s.id === rootId || s.id.startsWith(rootId + '-v'));
    const v = Math.max(...siblings.map((s) => s.version)) + 1;
    const id = `${rootId}-v${v}`; const slug = `${rootSlug}--v${v}`;
    const src = path.join(ROOT, 'styles', base.slug); const dst = path.join(ROOT, 'styles', slug);
    if (fs.existsSync(dst)) die(`${slug} sudah ada — tidak menimpa`);
    fs.cpSync(src, dst, { recursive: true });
    const mdFiles = fs.readdirSync(dst).filter((f) => f.endsWith('.md'));
    for (const f of mdFiles) {
      const p = path.join(dst, f);
      let t = fs.readFileSync(p, 'utf8').split(`(${base.id})`).join(`(${id})`).split(`# ${base.id} `).join(`# ${id} `);
      if (f === 'style.md') {
        t = t.replace(/\| Style ID \| `[^`]+` \|/, `| Style ID | \`${id}\` |`)
          .replace(/\| Slug \| `[^`]+` \|/, `| Slug | \`${slug}\` |`)
          .replace(/\| Versi \| [^|]+\|/, `| Versi | ${v} (parent \`${base.id}\`) |`);
        t += `\n## CHANGELOG\n- v${v} (${today()}), dari ${base.id}: ${summary || '(isi ringkasan perubahan)'}\n`;
      }
      fs.writeFileSync(p, t);
    }
    r.styles.push({ ...base, id, slug, version: v, parent: base.id, status: 'draft', created: today(),
      name: `${base.name} v${v}`, aliases: [`${id.toLowerCase()}`],
      description: `${base.description} [v${v}: ${summary || 'revisi'}]`,
      references: (base.references || []).map((p) => p.replace(`styles/${base.slug}/`, `styles/${slug}/`)) });
    save(r);
    console.log(`Dibuat ${id} di styles/${slug}/ (salinan ${base.id}, status draft). Style asli tidak diubah.`);
  },

  'new-character'(styleQ, name) {
    if (!styleQ || !name) die('pakai: new-character <STYLE_ID> "<Nama>"');
    const r = load(); const s = resolveStyle(r, styleQ);
    const nums = r.characters.map((c) => parseInt(c.id.slice(1), 10)).filter((n) => !isNaN(n));
    const id = 'C' + String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0');
    const rel = `characters/${id}-${name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    const dir = path.join(ROOT, rel);
    fs.mkdirSync(path.join(dir, 'sheet'), { recursive: true });
    const tpl = fs.readFileSync(path.join(ROOT, 'templates', 'character-template.md'), 'utf8');
    fs.writeFileSync(path.join(dir, 'character.md'), tpl.replaceAll('{CHAR_ID}', id).replaceAll('{NAME}', name)
      .replaceAll('{STYLE_ID}', s.id).replaceAll('{DATE}', today()).replace('| Status | draft / locked |', '| Status | draft |'));
    r.characters.push({ id, name, style_id: s.id, status: 'draft', created: today(), path: rel });
    save(r);
    console.log(`Dibuat karakter ${id} "${name}" (style ${s.id}) di ${rel}/character.md`);
  },

  'set-status'(id, status) {
    const ok = ['draft', 'active', 'archived', 'locked'];
    if (!ok.includes(status)) die('status: ' + ok.join('|'));
    const r = load();
    const item = r.styles.find((s) => s.id === id) || r.characters.find((c) => c.id === id);
    if (!item) die(`${id} tidak ditemukan`);
    item.status = status; save(r);
    console.log(`${id} → ${status}`);
  },

  'mix-check'(file, expect) {
    if (!file || !fs.existsSync(file)) die('file tidak ditemukan');
    const txt = fs.readFileSync(file, 'utf8'); const r = load();
    const found = r.styles.filter((s) => txt.includes(`(${s.id})`)).map((s) => s.id);
    const isMix = /STYLE LOCK — MIX/.test(txt);
    console.log(`STYLE LOCK ditemukan: ${found.join(', ') || '-'}${isMix ? ' (MIX eksplisit)' : ''}`);
    if (!isMix && found.length > 1) die('lebih dari satu style tanpa blok MIX eksplisit — kemungkinan kontaminasi');
    if (expect && !isMix && found.length && !found.includes(expect)) die(`prompt tidak memakai ${expect}`);
    console.log('OK');
  },
};

const [cmd, ...rest] = process.argv.slice(2);
if (!cmds[cmd]) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 1 : 0); }
cmds[cmd](...rest);
