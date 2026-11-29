# kumpulan-style-animasi

Perpustakaan style animasi pribadi untuk Claude Code. Setiap gambar referensi bisa dijadikan **style** dengan identitas visual sendiri (Visual DNA, aturan karakter, palet, lighting, environment, master prompt, dan negative prompt), lalu dipakai ulang untuk karakter, storyboard, prompt generator, atau animasi MP4 berbasis kode.

## Cara memanggil
- Ketik `/kumpulan-style-animasi` diikuti permintaan, atau cukup minta dengan bahasa biasa. Skill akan terpakai otomatis.
- Contoh:
  - "Tampilkan semua style."
  - "Tambahkan style baru dari gambar ini." (lampirkan gambar)
  - "Bandingkan style 1 dan 2."
  - "Buat karakter baru dengan style nomor 2."
  - "Buat storyboard lima scene menggunakan style nomor 2."
  - "Buat animasi 15 detik 9:16 dengan style 1."
  - "Gabungkan character design style 1 dengan environment style 2."

## Isi library saat ini
| ID | Nama | Folder |
|---|---|---|
| S01 | Cartoon 3D Stylized | `styles/cartoon-3d-stylized/` |
| S02 | Cinematic Miniature Storybook | `styles/cinematic-miniature-storybook/` |
| S03 | 3D Stick Explainer | `styles/three-d-stick-explainer/` |
| S04 | Chibi 3D Clay Render | `styles/chibi-3d-clay-render/` |

| Karakter | Nama | Style | Folder |
|---|---|---|---|
| C001 | Narator Detektif (locked) | S04 | `characters/C001-narator-detektif/` |

Daftar terbaru selalu ada di `registry.json` (jalankan `node tools/library.mjs list`).

## Struktur
```
kumpulan-style-animasi/
├── SKILL.md                 # instruksi untuk Claude (entry point)
├── README.md
├── registry.json            # daftar style & karakter (sumber kebenaran)
├── styles/<slug>/           # 8 file dokumen + references/ per style
├── characters/<ID-nama>/    # Character Identity Lock + sheet/
├── templates/               # style, character, environment, storyboard, animation, scene-template.html
├── workflows/               # analyze-reference, create-style, apply-style, character-consistency, animation-production
└── tools/
    ├── library.mjs          # list / show / validate / new-style / new-version / new-character / set-status / mix-check
    └── render/              # render.mjs + anim.js (canvas → MP4 via ffmpeg)
```

## Perintah CLI
```bash
node tools/library.mjs list
node tools/library.mjs show 2
node tools/library.mjs validate
node tools/library.mjs new-style <slug> "<Nama>" "<deskripsi>"
node tools/library.mjs new-version S01 "outline lebih tipis"
node tools/library.mjs new-character S02 "Sheriff Bob"
node tools/library.mjs set-status S03 active
node tools/library.mjs mix-check prompt.txt S01
node tools/render/render.mjs scene.html out.mp4 [--audio musik.mp3]
node tools/render/render.mjs scene.html --stills stills/
```

## Prinsip
- Style tidak pernah ditimpa. Revisi selalu disimpan sebagai versi baru (`S01-v2`).
- Style tidak dicampur kecuali diminta, dan setiap mixing punya Mix Spec yang eksplisit.
- Karakter dikunci ke satu style, dan hanya pose, ekspresi, gerak, kamera, serta cahaya yang boleh berubah.
- Claude tidak bisa membuat gambar atau video generatif sendiri. Output nyatanya berupa prompt siap pakai, atau MP4 hasil render kode lewat `tools/render`.

## Kebutuhan sistem (untuk render MP4)
Node ≥ 18, ffmpeg di PATH, dan Google Chrome atau Microsoft Edge. `puppeteer-core` terpasang otomatis saat render pertama.

## Sound effect, musik & voice-over
- Setiap style punya `sound-design.md`: ambience, palet SFX per momen, genre musik, dan hal yang dihindari.
- Di scene, tulis `window.AUDIO = { sfx: [[detik, 'nama', {vol}]...], music, vo }`. `render.mjs` otomatis mencampurnya ke MP4: musik turun ±10 dB saat ada VO, loudness disetel ke −14 LUFS, dan cue sheet `.cues.csv` ikut dibuat.
- 32 SFX bawaan hasil sintesis (bebas hak cipta): `node tools/audio/sfx.mjs list`. Taruh SFX milikmu di `sfx/library/`. File di sana menang atas SFX bawaan yang namanya sama.
- Untuk video dari generator lain: `node tools/audio/mix.mjs --video klip.mp4 --cues cues.json --out final.mp4`.
- Panduan lengkap: `workflows/sound-design.md`.

## Mode 3D (S03)
Scene yang memakai `Stick3D` otomatis dirender dengan Three.js: dunia 3D toon dengan garis tinta dan bayangan, karakter stick 2D sebagai billboard, kamera keyframe, grading (`day`/`golden`/`dusk`/`night`), dan caption besar. Mulai dari `templates/scene-3d-template.html`.
