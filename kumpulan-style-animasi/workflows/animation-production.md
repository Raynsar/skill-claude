# Workflow — Animation Production (7 stage)

Buat folder proyek di working directory user, mis. `./<judul-kebab>/`, berisi `brief.md`, `storyboard.md`, `scene.html`, `stills/`, `out/`.

## Pilih pipeline dulu (jujur ke user)
| Pipeline | Hasil nyata | Cocok untuk |
|---|---|---|
| **A. Code-render** | File **MP4 sungguhan** dengan durasi tepat, dirender dari kode canvas lewat `tools/render/render.mjs` (butuh Node, ffmpeg, dan Chrome atau Edge) | Style flat/vector (S01 sangat cocok), **S03 (mode 3D `Stick3D`)**. Style painterly (S02) hanya pendekatan sederhana |
| **B. Prompt package** | Storyboard + prompt gambar per shot + prompt image-to-video + negative, siap ditempel ke generator eksternal | Semua style, terutama yang painterly/rendered (S02) |
| **C. Generator tool** | Gambar/video dari tool generator yang memang terhubung di sesi | Hanya kalau tool-nya ada. Cek dulu, jangan berasumsi |

Kalau user tidak menyebut pipeline, usulkan yang terbaik menurut `best_pipeline` di registry. Jangan pernah menyebut sudah membuat video jika hanya membuat prompt.

## Stage 1 — Concept
Kumpulkan dan catat di `brief.md`: ide/logline, genre, style ID, durasi (detik), rasio (**9:16** 1080×1920 atau **16:9** 1920×1080, tanyakan bila belum disebut), fps (default 30), karakter, lokasi, audio (file musik/VO dari user bila ada).

## Stage 2 — Character development
Untuk setiap karakter, pakai yang sudah terdaftar atau buat baru lewat `character-consistency.md`. Kunci identitasnya sebelum storyboard.

## Stage 3 — Environment development
Isi `templates/environment-template.md` per lokasi, mengikuti `environment-design.md` style.

## Stage 4 — Storyboarding
Isi `templates/storyboard-template.md`. Jumlah durasi shot **harus sama persis** dengan durasi total. Tunjukkan storyboard ke user untuk persetujuan sebelum produksi kalau durasinya > 15 detik atau ceritanya kompleks.

## Safe zone platform (WAJIB untuk 9:16)
Video 9:16 diunggah ke TikTok, Reels, atau Shorts. Aplikasinya menimpa tepi video dengan UI: tab dan status bar di atas, tombol like/komentar/share di kanan, nama akun, caption, musik, dan kolom komentar di bawah. Teks atau elemen penting di area itu **pasti tertutup** (pernah terjadi: subtitle di y≈1665 tertutup nama akun dan caption di TikTok).

Untuk kanvas 1080×1920:
| Zona | Area | Aturan |
|---|---|---|
| Atas | y < 260 | Jangan taruh teks, tag, atau wajah. Hanya latar (langit, dinding). |
| Bawah | y > 1400 | Jangan taruh subtitle, teks, atau wajah. Boleh untuk kaki, lantai, dan latar. |
| Kanan | x > 900 **hanya untuk y 800–1400** (kolom tombol like/komentar/share) | Jangan taruh teks atau wajah di situ. Di atas y 800 sisi kanan kosong, jadi aman. |
| Kiri/kanan | x < 60, x > 1020 | Margin. |
| **Aman atas** | **x 60–1020, y 260–800** | Band subtitle dan judul. **Wajib rata tengah di x = 540** supaya terlihat simetris di HP. |
| **Aman bawah** | **x 60–900, y 800–1400** | Wajah karakter, kartu, angka penting. |

- **Subtitle**: kotak lebar 840 px **di tengah layar (x 120–960, center x = 540)**, font ±50 px, maksimal 3 baris, di band atas (kotak mulai ≈ y 300). Jangan geser ke kiri hanya untuk menghindari tombol kanan, karena tombolnya baru mulai di y ≈ 800 (pernah terjadi: subtitle center x 480 terlihat "kurang tengah" di HP). Bila memakai band bawah, kotak harus muat di x 60–900 dan berakhir ≤ y 1400. Jangan pernah di y > 1400.
- **Tag/judul shot**: center x = 540, center y antara 300 dan 760.
- **Karakter**: kepala dan badan di zona aman. Bila subtitle di band atas, taruh karakter di bawahnya (kepala mulai ≥ y 720). Bila subtitle di band bawah, taruh karakter di atasnya.
- Untuk 16:9 (YouTube) tidak ada overlay besar; cukup hindari 120 px terbawah (progress bar).
- Saat review stills, nyalakan `SHOW_SAFE = true` di `scene.html` (garis panduan safe zone) dan pastikan tidak ada teks atau wajah di luar kotak. Matikan lagi (`false`) sebelum render final.

## Stage 5 — Visual generation
- Pipeline B/C: tulis prompt per shot (identitas karakter verbatim + aksi + kamera + environment + STYLE LOCK + negative).
- Pipeline A: bangun `scene.html` dari `templates/scene-template.html` (style 2D) atau **`templates/scene-3d-template.html` (S03 / dunia 3D)**. Untuk 3D: satu `Stick3D.stage` per lokasi, karakter dari `Stick3D.character(spec)`, kamera `S.cam`, dan `S.render(t,{grade})` mengembalikan ctx 2D untuk caption. API lengkap ada di komentar atas `tools/render/stick3d.js`. Render 3D jauh lebih lambat (WebGL software), jadi review dengan `--stills` dulu dan pakai `renderScale` 0.5–0.75 untuk draft:
  - set `SCENE = {width, height, fps, duration}` sesuai brief
  - definisikan setiap karakter **sekali** sebagai fungsi gambar (Identity Lock dalam kode: hex dan proporsi H dari style)
  - definisikan environment per lokasi sebagai fungsi berlapis (sesuai urutan lapisan di environment-design.md)
  - `renderFrame(t)` harus deterministik (tanpa `Math.random` dan tanpa waktu nyata; gunakan `Anim.rand(seed)`)
- Render stills untuk review dulu:
  ```bash
  node "$SKILL/tools/render/render.mjs" scene.html --stills stills
  ```
  Lihat stills dengan Read tool dan cocokkan dengan gambar referensi style serta checklist `style.md`. Perbaiki sampai mirip.

## Stage 6 — Animation
- Pipeline A: animasikan dengan helper `Anim` (kf, prog, blink, bob, talk, camera, playScenes) dan ikuti aturan gerak di `character-design.md` style. Render:
  ```bash
  node "$SKILL/tools/render/render.mjs" scene.html out/<judul>.mp4 [--music musik.mp3] [--vo vo.wav]
  ```
  Untuk iterasi cepat gunakan `--from 0 --to 3`, dan `--no-audio` bila hanya mengecek gambar.
- Pipeline B: tulis prompt image-to-video per shot (template ada di `prompt.md` style), plus durasi per shot dan instruksi transisi untuk editing.

## Stage 6b — Sound design (SFX, ambience, musik, VO)
Ikuti `workflows/sound-design.md`. Pilih SFX dari `styles/<slug>/sound-design.md`, lakukan spotting dari storyboard, lalu tulis `window.AUDIO` di scene. `render.mjs` mencampurnya otomatis (ducking musik di bawah VO, loudness −14 LUFS) dan menulis `<judul>.cues.csv`. Pipeline B: `tools/audio/mix.mjs --video … --cues cues.json`.

## Stage 7 — Quality control
- Durasi: `ffprobe -v error -show_entries format=duration -of csv=p=0 out/<judul>.mp4` harus sama dengan rencana (±1 frame).
- Stills di 0/25/50/75/100% dan di setiap titik transisi: cocokkan dengan checklist style + QC karakter.
- Safe zone (9:16): stills dengan `SHOW_SAFE = true` menunjukkan semua subtitle, tag, dan wajah di dalam kotak x 60–900, y 260–1400.
- Kontinuitas: posisi karakter dan arah pandang konsisten antar shot (aturan 180°), tidak ada flicker atau lompatan warna.
- Audio: stream audio ada dengan durasi = video, loudness sekitar −14 LUFS (`ebur128`), tidak ada peringatan "audio tidak ditemukan" saat render.
- Laporkan ke user: path file, durasi, resolusi, apa yang sudah diverifikasi, dan apa yang belum.

## Sampul / cover (template tetap untuk semua konten)
Setiap video mendapat 1 PNG sampul 1080×1920 yang dibuat dengan `templates/cover-template.js` (`coverTemplate()`), memakai style dan karakter yang sama dengan videonya.
- Semua elemen penting di **area tengah 1080×1440 (y 240–1680)**, karena grid profil TikTok memotong atas dan bawah.
- Visual utama di bagian atas area tengah (y 260–1120). Label nomor kasus + judul di **sepertiga bawah** (judul berakhir ±y 1580).
- Judul: 2–3 baris, sans-serif tebal (`SANS`), HURUF KAPITAL, putih dengan bayangan gelap. Label: `KASUS #NN` di kotak merah tua `#8E2E28`, tepat di atas judul.
- Latar gelap dengan cahaya hangat. **Tidak ada teks lain** di sampul (papan nama, label, angka, dan sebagainya tidak boleh ada di visual).
- Penamaan: `Content NN — <Judul> (<tahun>) - Cover.png`. Cek dengan overlay area tengah sebelum dikirim.
