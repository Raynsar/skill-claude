# Animation Plan — {JUDUL}

| Field | Nilai |
|---|---|
| Style | `{STYLE_ID}` |
| Pipeline | A. code-render (MP4 dari tools/render) / B. prompt untuk generator video eksternal |
| Durasi | {N} s @ {FPS} fps |
| Resolusi | 1080×1920 (9:16) / 1920×1080 (16:9) |
| Output | `{project}/out/{judul}.mp4` |
| Storyboard | `{project}/storyboard.md` |

## Timeline (detik)
| Track | Kunci waktu → nilai | Easing |
|---|---|---|
| Kamera zoom | 0→1.0, 3→1.08 | inOut |
| Kamera x | | |
| {CHAR_ID} posisi x | | |
| {CHAR_ID} ekspresi | 0 netral, 2.1 kaget, 3.5 marah | snap |
| {CHAR_ID} bicara (mulut) | [1.0–2.4], [4.0–5.2] | — |
| Kedip | otomatis (Anim.blink) | — |
| Teks / caption | | out |

## Motion rules dari style
> Salin dari character-design.md bagian Akting & gerak.

## QC per render
- [ ] Durasi file = rencana (cek dengan ffprobe)
- [ ] Stills di 0%, 25%, 50%, 75%, 100% sudah dicek terhadap checklist style.md
- [ ] Karakter sesuai Identity Lock di semua stills
- [ ] Tidak ada flicker / lompatan (cek titik transisi antar shot)
