# S04 — Chibi 3D Clay Render

| Field | Nilai |
|---|---|
| Style ID | `S04` |
| Slug | `chibi-3d-clay-render` |
| Versi | 1 |
| Parent | - |
| Referensi | `references/ref-01a-full-shot-clay-detective.jpg`, `references/ref-01b-close-up-face.jpg`, `references/ref-01c-lineup-variants.jpg` (render Blender EEVEE karakter C001, master v2.2) |
| Pipeline terbaik | **Blender prosedural** (skrip Python bpy di `characters/C001-narator-detektif/blender/`), atau prompt generator untuk shot yang tidak dirender |

## Ringkasan satu kalimat
Karakter **chibi 3D** berkepala besar (sekitar separuh tinggi badan) dengan tungkai kapsul dan tangan mitten, dibuat dari primitif halus bermaterial **clay/matte** (roughness tinggi, tanpa outline), dirender **Blender EEVEE** dengan matahari hangat yang lembut, fill light dingin, AO, dan DOF halus di depan **latar abu netral**, dengan palet monokrom kalem dan satu aksen warna.

## Hasil analisis
- Sumber style ini adalah render prosedural milik user sendiri (bukan gambar pihak lain), jadi semua angka berasal dari skrip dan sampel piksel render.
- ✅ Material clay: Principled BSDF, roughness 0,7–0,92, specular rendah, sheen tipis pada kain. Tidak ada outline atau cel shading.
- ✅ Cahaya: matahari hangat bersudut 18° (bayangan lembut), fill area dingin dari kanan depan, fill depan rendah untuk mengangkat bayangan pinggir topi, rim dari belakang, dan world abu sebagai ambient.
- ✅ Render: AgX (look Medium High Contrast), EEVEE 64 sampel, raytracing/AO, DOF f/4 di wajah.
- ⚠️ Gaya ini sengaja dijauhkan dari maskot brand mana pun: tanpa blush pink, tanpa topi baseball, tanpa aksen hijau neon, dan tanpa warna primer terang.
- Overlay yang diabaikan: label teks pada lembar ringkasan tidak termasuk artwork.

## Hirarki karakteristik
**Utama (wajib):**
1. Proporsi chibi: kepala ±0,5 dari tinggi badan, badan pendek, lengan dan kaki kapsul, tangan mitten bulat dengan jempol terpisah.
2. Material clay/matte yang halus tanpa outline, tanpa tekstur foto, dan tanpa cel shading.
3. Pencahayaan lembut: satu matahari hangat dengan bayangan lebar, fill dingin, AO di sela lipatan, dan latar abu netral yang sedikit blur.
4. Wajah berupa fitur 3D yang menempel di permukaan kepala: mata oval hitam mengilap dengan highlight kecil, alis kapsul tipis, dan mulut kecil.
5. Palet kalem dan monokrom (krem, abu, coklat, navy) dengan maksimal satu aksen.
6. Frame vertikal 9:16 (1080×1920), dengan karakter mengisi ±70% tinggi frame pada full shot.

**Pendukung:**
- Kostum, topi, dan aksesori (bisa berganti per karakter, tetapi tetap berupa primitif halus).
- Properti kecil (buku catatan, kaca pembesar) dengan material clay yang sama.
- Environment boleh dibangun nanti, asalkan tetap memakai material dan cahaya yang sama.

## Consistency rules (checklist QC)
- [ ] Tidak ada outline, garis tinta, atau cel shading pada objek mana pun.
- [ ] Semua material roughness ≥ 0,55 (kecuali mata, kancing, dan gesper yang boleh lebih mengilap).
- [ ] Kepala ±0,5 dari tinggi badan; tangan berupa mitten bulat tanpa jari detail (kecuali bentuk "tunjuk").
- [ ] Bayangan lembut (sudut matahari ≥ 15°) dan tidak ada bayangan keras di wajah.
- [ ] Latar abu netral atau environment yang memakai material clay yang sama.
- [ ] Palet tanpa warna neon, merah terang, hijau, kuning, atau pink cerah.
- [ ] Frame 9:16; topi tidak terpotong pada FULL_SHOT.
- [ ] Ekspresi dan tangan diganti lewat properti rig, bukan dengan memodelkan ulang wajah.
