# S01 — Cartoon 3D Stylized

| Field | Nilai |
|---|---|
| Style ID | `S01` |
| Slug | `cartoon-3d-stylized` |
| Versi | 1 |
| Referensi | `references/ref-01-original.png` (petani bercaping & pegawai berkemeja di depan katup air, sawah) |
| Pipeline terbaik | Code-render (canvas/SVG → MP4) atau prompt generator |

## Ringkasan satu kalimat
Karakter kartun **2D flat-vector** berkepala besar dengan **outline cokelat-hitam tebal** dan **cel shading satu tone**, berdiri tajam di depan **latar 3D stylized yang lembut, berkabut, dan blur**, dengan palet earthy-pastel dan staging ala video explainer edukatif.

## Hasil analisis vs. deskripsi awal user
- ✅ Kepala besar, wajah kartun sederhana, ekspresi jelas, sudut membulat, palet pastel/earthy, karakter sebagai fokus.
- ⚠️ "Perpaduan 2D dan 3D" **benar, tapi terbagi per lapisan**: *karakter dan properti* berupa flat 2D dengan sedikit volume dari satu tone bayangan, sedangkan *latar* yang terlihat 3D (render lembut, depth-of-field, kabut atmosfer). Volume pada karakter sangat halus, bukan render 3D.
- ⚠️ Bayangan: hampir tidak ada cast shadow di lantai. Volume hanya dari tone gelap di sisi bentuk.

## Hirarki karakteristik
**Utama (wajib, identitas style):**
1. Proporsi chibi-dewasa sekitar 2.5 kepala; kepala lebar dan bulat.
2. Outline gelap tebal dan seragam (`#2A211C`) di semua karakter dan properti depan.
3. Flat fill + satu tone shade (bukan gradien halus).
4. Wajah minimal: mata oval hitam kecil, alis garis pendek, hidung lengkung kecil, mulut satu garis.
5. Latar lembut: low contrast, blur, kabut hangat, tanpa outline.

**Pendukung (boleh bervariasi sesuai cerita):**
- Lokasi pedesaan/sawah, pakaian tradisional (caping, sarung), properti infrastruktur sederhana.
- Pose statis berdiri berdampingan menghadap kamera.

## Consistency rules (checklist QC)
- [ ] Ketebalan outline karakter ≈ 1/22 diameter kepala, konsisten di semua karakter.
- [ ] Tidak ada gradien di karakter; maksimal 2 tone per material (base + shade).
- [ ] Latar tidak punya outline dan selalu lebih blur/kalem dari karakter.
- [ ] Mata tetap kecil (tidak ada mata anime besar atau highlight berkilau).
- [ ] Saturasi rendah–sedang; hanya satu aksen kuat per frame (mis. katup merah, map kuning).
- [ ] Tinggi karakter konsisten antar shot (sekitar 2.5 kepala; dewasa sedikit lebih tinggi dari anak/tua bila ada).

Detail lengkap: `visual-dna.md`, `character-design.md`, `color-palette.md`, `lighting-shading.md`, `environment-design.md`. Prompt: `prompt.md`, `negative-prompt.md`.
