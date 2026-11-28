# Storyboard — {JUDUL}

| Field | Nilai |
|---|---|
| Style | `{STYLE_ID}` {NAME} |
| Rasio / resolusi | 9:16 (1080×1920) / 16:9 (1920×1080) |
| Durasi total | {N} detik @ {FPS} fps = {N×FPS} frame |
| Karakter | `{CHAR_ID}` … |
| Environment | … |
| Audio | musik / VO / SFX / tidak ada |

## Logline
> Satu kalimat cerita.

## Shot list
| # | Mulai–Selesai (s) | Durasi | Shot / kamera | Karakter & ekspresi | Aksi | Dialog / VO / teks | Transisi |
|---|---|---|---|---|---|---|---|
| 1 | 0.0–3.0 | 3.0 | Wide establishing, push-in lambat | | | | cut |
| 2 | | | | | | | |

Aturan: jumlah durasi semua shot harus **tepat** sama dengan durasi total. Shot 1.5–4 detik untuk konten pendek, dan ganti shot minimal setiap 5 detik.

## Prompt per shot
### Shot 1
```
[prompt identitas karakter] + [aksi & kamera] + [environment] + STYLE LOCK {STYLE_ID}
NEGATIVE: [negative-prompt style]
```
