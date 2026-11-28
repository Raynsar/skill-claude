# Workflow — Sound Design & SFX

Audio dipasang **di dalam scene** (`window.AUDIO`) dan dicampur otomatis oleh `render.mjs` setelah video selesai dirender. Untuk video dari generator eksternal (Pipeline B), pakai `tools/audio/mix.mjs` dengan file `cues.json`.

## 1. Baca sound design style
Baca `styles/<slug>/sound-design.md` untuk ambience, palet SFX, musik, dan hal yang dihindari. Jangan pakai palet SFX milik style lain (aturan yang sama dengan visual). Kalau style belum punya `sound-design.md`, susun dulu dari mood di `visual-dna.md` dan simpan.

## 2. Spotting (tentukan di mana SFX dipasang)
Ambil momen dari storyboard dan timeline animasi:
| Kejadian visual | SFX default | Waktu |
|---|---|---|
| Hard cut / ganti shot | whoosh (vol 0.4–0.6) | 0.10–0.15 s **sebelum** cut |
| Elemen muncul (pop-in, scale) | pop / pop-soft | tepat di frame muncul |
| Teks/subtitle/label muncul | blip / click (vol 0.3–0.5) | saat teks muncul |
| Perubahan ekspresi | dari palet style | 0–2 frame sebelum ekspresi berganti |
| Benturan / jatuh / pukul | thud / impact | tepat di frame kontak |
| Menuju momen besar | riser | berakhir tepat di momen |
| Langkah kaki | footstep | setiap kontak kaki |
| Sepanjang shot | ambience (`loop: true`) | dari awal shot, `dur` = panjang shot |

Aturan kepadatan:
- Maksimal 1 SFX menonjol per ±1.5 detik.
- Ambience selalu ada (video tanpa ambience terasa mati).
- Satu momen = satu SFX utama. Layer kedua harus pelan (≤ 0.4).

Tunjukkan daftar SFX (detik, nama, alasan) ke user bersama storyboard. User bisa menambah, menghapus, atau mengganti.

## 3. Tulis cue di scene
```js
window.AUDIO = {
  sfx: [
    [0, 'amb-crickets', { loop: true, vol: 0.25, dur: 15 }],
    [2.85, 'whoosh', { vol: 0.5 }],
    [3.0, 'revolver-cock', { vol: 0.7, pan: 0.3 }],
  ],
  music: { file: 'music.mp3', vol: 0.3, fadeIn: 1, fadeOut: 2 },   // opsional, path relatif ke scene
  vo: [{ file: 'vo.wav', start: 0.5 }],                              // opsional
  lufs: -14,
};
```
Opsi per SFX: `vol` (0–2, default 0.8), `loop`, `dur`, `fadeIn`, `fadeOut`, `rate` (1.2 = lebih cepat dan tinggi; pakai 0.9–1.1 supaya SFX berulang tidak terdengar monoton), `pan` (-1 kiri … 1 kanan, ikuti posisi karakter di layar).
Musik: `duck: false` mematikan ducking, `duck: 5` membuatnya lebih dalam (default 3 ≈ turun 10 dB saat VO).

## 4. Sumber SFX (urutan pencarian nama)
1. `sfx/` di folder proyek, di samping `scene.html` (khusus proyek itu)
2. `$SKILL/sfx/library/**`: koleksi pribadi user (wav/mp3/ogg/m4a/flac), boleh dalam subfolder seperti `western/gunshot.wav` dan dipanggil dengan `'gunshot'` atau `'western/gunshot'`
3. `$SKILL/sfx/builtin/`: 32 SFX sintesis bawaan (bebas hak cipta). Lihat daftarnya dengan `node "$SKILL/tools/audio/sfx.mjs" list`
4. Path langsung ke file

File user dengan nama yang sama dengan SFX bawaan **menang**, jadi user bisa mengganti SFX bawaan dengan versi realistis tanpa mengubah scene.

**Jangan mengunduh SFX dari internet tanpa izin user.** Kalau butuh suara realistis yang tidak ada, sarankan sumber bebas lisensi (Pixabay Sound Effects, Freesound dengan filter CC0, YouTube Audio Library) dan minta user menaruh filenya di `sfx/library/`.

## 5. Render & QC audio
```bash
node "$SKILL/tools/render/render.mjs" scene.html out/video.mp4 [--music m.mp3] [--vo vo.wav]
```
Hasilnya `video.mp4` (sudah ada audio) dan `video.cues.csv` (cue sheet untuk edit manual). `--no-audio` merender tanpa suara.

QC:
- `ffprobe` menunjukkan stream audio dengan durasi = durasi video.
- Loudness: `ffmpeg -i out/video.mp4 -af ebur128=framelog=quiet -f null -` menunjukkan I sekitar −14 LUFS (TikTok/YouTube). Klip sangat pendek bisa meleset ±1.5 dan masih wajar.
- Dengarkan bagian transisi dan punchline. Kalau user belum bisa memastikan, sebutkan bahwa sinkronisasi diverifikasi dari timeline, bukan didengar.

## 6. Pipeline B (video dari generator eksternal)
Buat `cues.json` dengan format yang sama seperti `window.AUDIO`, lalu:
```bash
node "$SKILL/tools/audio/mix.mjs" --video klip.mp4 --cues cues.json --out final.mp4 [--music m.mp3] [--vo vo.wav]
```
Atau serahkan `cues.csv` saja ke user kalau mereka mengedit di CapCut/Premiere.
