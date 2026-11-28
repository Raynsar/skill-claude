# Style Template

`library.mjs new-style` menyalin template ini menjadi 8 file di `styles/<slug>/`. Setiap bagian di bawah adalah satu file. Isi semuanya berdasarkan analisis gambar yang sebenarnya. Hapus baris petunjuk `>` setelah diisi.

<!-- FILE: style.md -->
# {ID} — {NAME}

| Field | Nilai |
|---|---|
| Style ID | `{ID}` |
| Slug | `{SLUG}` |
| Versi | {VERSION} |
| Parent | {PARENT} |
| Referensi | `references/…` |
| Pipeline terbaik | > code-render / prompt generator / keduanya |

## Ringkasan satu kalimat
> Satu kalimat yang memuat: bentuk karakter, garis, shading, environment, palet, mood.

## Hasil analisis vs. deskripsi user
> ✅ yang terkonfirmasi, ⚠️ koreksi, dan overlay yang diabaikan.

## Hirarki karakteristik
**Utama (wajib):** > 3–6 poin yang kalau hilang membuat style tidak dikenali.
**Pendukung:** > elemen yang boleh berubah sesuai cerita.

## Consistency rules (checklist QC)
- [ ] > aturan yang bisa dicek pada setiap frame
<!-- END -->

<!-- FILE: visual-dna.md -->
# {ID} — Visual DNA
## Formula
> `bahan` + `bahan` + …
## Shape language
## Garis
## Permukaan / rendering
## Ruang & kamera
## Mood
<!-- END -->

<!-- FILE: character-design.md -->
# {ID} — Character Design
## Proporsi (unit = diameter kepala H)
| Bagian | Ukuran |
|---|---|
## Wajah
## Rambut
## Pakaian & aksesori
## Arketipe dari referensi
## Akting & gerak
## Expression sheet standar
<!-- END -->

<!-- FILE: color-palette.md -->
# {ID} — Color Palette
> Hex perkiraan dari referensi. Kalau bisa, ukur dengan script (lihat workflows/analyze-reference.md).
## Karakter
| Peran | Base | Shade |
|---|---|---|
## Environment
| Elemen | Warna |
|---|---|
## Aturan harmoni
<!-- END -->

<!-- FILE: lighting-shading.md -->
# {ID} — Lighting, Shading, Texture & Material
## Lighting
## Shading karakter
## Bayangan
## Texture & material
## Efek kamera
<!-- END -->

<!-- FILE: environment-design.md -->
# {ID} — Environment Design & Composition
## Struktur / prinsip
## Elemen kunci
## Komposisi (9:16 dan 16:9)
## Gerak kamera yang sesuai
<!-- END -->

<!-- FILE: prompt.md -->
# {ID} — Master Prompt
## Master prompt (gambar)
```
{SUBJECT AND ACTION}, {SETTING}.

STYLE LOCK — "{NAME}" ({ID}):
> visual style, character design, proportions, line, shading, texture, color, lighting, environment, composition, camera, consistency
```
## Prompt video / animasi
## Per-shot suffix
`Shot {N}: … STYLE LOCK {ID}.`
<!-- END -->

<!-- FILE: negative-prompt.md -->
# {ID} — Negative Prompt
```
> perubahan desain karakter, proporsi, warna, pakaian, style; distorsi anatomi; outline tidak konsisten; elemen tak diminta;
> fotorealisme (jika tidak sesuai); overlay/watermark/UI
```
## Tambahan untuk video
<!-- END -->

<!-- FILE: sound-design.md -->
# {ID} — Sound Design
> Karakter suara yang sesuai mood visual (lihat workflows/sound-design.md). Nama SFX dari `node tools/audio/sfx.mjs list`.
## Ambience dasar (loop sepanjang shot)
| Lokasi | SFX | Volume |
|---|---|---|
## Palet SFX
| Momen | SFX | Vol | Catatan |
|---|---|---|---|
## Musik
> genre, instrumen, tempo, volume
## Hindari
<!-- END -->
