---
name: kumpulan-style-animasi
description: Perpustakaan style animasi pribadi milik user. Gunakan setiap kali user ingin (1) menambah/menganalisis/menyimpan style baru dari gambar referensi, (2) menampilkan, membandingkan, memodifikasi, atau menggabungkan style, (3) membuat karakter, character sheet, storyboard, prompt gambar/video, atau animasi/video berdurasi tertentu (9:16 atau 16:9) memakai salah satu style tersimpan, atau (4) menjaga konsistensi karakter antar-scene. Pemicu umum - "tampilkan semua style", "tambahkan style baru dari gambar ini", "gunakan style nomor 2", "buat storyboard", "buat animasi pendek", "bandingkan style 1 dan 2", "character reference sheet", "pertahankan karakter ini".
---

# Kumpulan Style Animasi

Library visual identity milik user: setiap gambar referensi bisa menjadi **style** baru yang tersimpan permanen, bisa dipanggil, diterapkan, direvisi, dibandingkan, dan (hanya bila diminta) digabung. Bekerjalah seperti Art Director studio animasi: bedah DNA visual, tulis aturannya, lalu terapkan dengan disiplin.

Bahasa: balas dalam bahasa yang dipakai user (biasanya Bahasa Indonesia). Isi dokumen style boleh campuran; prompt generator ditulis dalam Bahasa Inggris.

## Lokasi & peta isi

Root skill: folder tempat file ini berada (`~/.claude/skills/kumpulan-style-animasi/`). Sebut root ini `$SKILL`.

| Path | Isi |
|---|---|
| `registry.json` | Sumber kebenaran: daftar style (ID, slug, nama, versi, status) dan karakter. **Selalu baca ini dulu.** |
| `styles/<slug>/` | Satu folder per style: `style.md` (ringkasan + consistency rules), `visual-dna.md`, `character-design.md`, `color-palette.md`, `lighting-shading.md`, `environment-design.md`, `prompt.md`, `negative-prompt.md`, `sound-design.md` (palet SFX/musik), `references/` |
| `characters/<CHAR-ID>/character.md` | Character Identity Lock per karakter (terikat ke satu Style ID) |
| `templates/` | Template kosong untuk style, karakter, environment, storyboard, animasi, scene HTML |
| `workflows/` | Prosedur langkah demi langkah per fitur (baca yang relevan sebelum mengerjakan) |
| `tools/library.mjs` | CLI: `list`, `show`, `validate`, `new-style`, `new-version`, `new-character`, `mix-check` |
| `tools/render/` | Renderer animasi berbasis kode (canvas → MP4 via ffmpeg, audio otomatis dicampur). Mode 3D otomatis aktif bila scene memakai `Stick3D` (Three.js + `stick3d.js`: dunia 3D toon, garis tinta, karakter stick billboard, kamera, grading, caption) |
| `tools/audio/` | `sfx.mjs` (list/build/resolve SFX), `mix.mjs` (campur SFX + musik + VO ke video, ducking, loudness −14 LUFS, cue sheet) |
| `sfx/builtin/` · `sfx/library/` | 32 SFX sintesis bawaan · koleksi SFX pribadi user (menang atas bawaan bila namanya sama) |

CLI: `node "$SKILL/tools/library.mjs" <perintah>` (Node ≥ 18).

## Peta perintah user → workflow

| User bilang | Lakukan |
|---|---|
| "Tampilkan semua style" | `library.mjs list`, sajikan tabel ID/nama/deskripsi/ciri utama/path referensi |
| "Tambahkan style baru dari gambar ini", "Analisis dan simpan gambar ini" | `workflows/analyze-reference.md` lalu `workflows/create-style.md` |
| "Gunakan style X", "Buat … dengan style nomor N" | `workflows/apply-style.md` |
| "Bandingkan style 1 dan 2" | Baca kedua folder, buat tabel per dimensi (lihat bagian Compare di `workflows/apply-style.md`) |
| "Ubah / buat versi alternatif style N" | `workflows/create-style.md` bagian *Modify* → `library.mjs new-version` (style asli tidak disentuh) |
| "Gabungkan X style 1 dengan Y style 2" | `workflows/apply-style.md` bagian *Mixing* (hanya atas permintaan eksplisit) |
| "Buat karakter / character sheet / ekspresi", "Pertahankan karakter ini" | `workflows/character-consistency.md` |
| "Buat storyboard / animasi / video N detik" | `workflows/animation-production.md` |
| "Tambahin sound effect / musik / VO", "daftar SFX", "pasang suara ke video ini" | `workflows/sound-design.md` |

Penomoran: "style nomor 2" = `S02`. Nama atau slug juga diterima (pencocokan longgar terhadap `name`/`slug`/`aliases` di registry).

## Aturan wajib

1. **Analisis gambar yang sebenarnya.** Deskripsi dari user adalah hipotesis; dokumentasikan apa yang benar-benar terlihat, dan catat bila ada perbedaan.
2. **Abaikan overlay non-artwork**: watermark, judul video, tombol/pil UI, timestamp, border panel, logo platform. Jangan masukkan ke prompt.
3. **Satu style = satu identitas.** Saat menerapkan style, baca hanya folder style tersebut. Jangan pinjam warna, proporsi, atau rendering dari style lain kecuali user eksplisit meminta mixing.
4. **Jangan menimpa.** Style dan karakter yang ada tidak pernah diedit di tempat tanpa persetujuan eksplisit; revisi = versi baru (`S01-v2`, folder `<slug>--v2`).
5. **Character Identity Lock**: karakter yang sudah dikunci hanya boleh berubah pose, ekspresi, gerak, kamera, dan cahaya. Wajah, proporsi, warna, pakaian, dan aksesoris tetap.
6. **Jujur soal kemampuan.** Claude tidak bisa membuat gambar raster atau video generatif secara langsung. Yang bisa dihasilkan:
   - **Prompt siap pakai** (master + negative + per-shot) untuk generator gambar/video eksternal.
   - **Animasi berbasis kode** (vector/canvas) yang dirender jadi MP4 sungguhan lewat `tools/render`. Paling cocok untuk style flat/vector; style painterly hanya bisa didekati.
   - **Gambar lewat tool generator** hanya bila tool semacam itu memang tersedia dan terhubung di sesi.
   Jangan pernah mengklaim telah membuat video atau gambar yang tidak benar-benar dibuat.
7. **Rasio default**: tanyakan 9:16 (1080×1920, untuk Reels/TikTok/Shorts) atau 16:9 (1920×1080, untuk YouTube) bila user belum menyebutkan. Default fps 30.
8. Setiap kali menambah atau mengubah style/karakter, jalankan `library.mjs validate` sesudahnya dan laporkan hasilnya.
