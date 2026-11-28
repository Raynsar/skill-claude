# S03 — Lighting, Shading, Texture & Material

## Lighting
- **Matahari** (DirectionalLight) dengan shadow map 2048 dan PCF soft. Kotak bayangannya otomatis mengikuti titik pandang kamera. Default `sun: [6, 18, 10]` (tinggi, dari kanan depan). Untuk golden hour pakai matahari rendah dari samping (`sun: [-10, 8, 6]`, `sunColor: '#FFC48A'`) supaya bayangannya panjang.
- **Hemisphere light** sebagai ambient: langit putih dengan pantulan tanah hangat.
- **Fog** tipis berwarna dasar langit supaya kedalaman terasa (40–160 m).

## Shading
- Dunia: `MeshToonMaterial` dengan gradient map 3 tone (gelap 35%, tengah 69%, terang 100%) sehingga hasilnya cel shading tegas.
- Karakter: unlit (MeshBasic), dengan shading dari gambar 2D-nya sendiri (gradien kepala, satu tone di sisi badan).
- Awan: toon dengan emissive sehingga selalu putih cerah.

## Garis tinta (post-process)
Deteksi tepi dari **normal** dan **depth** lingkungan, lalu digabung ke warna. Ketebalan diatur `outline` (px pada 1080p, default 2.6). Objek dengan `userData.noOutline` (tanah, sawah, awan, bayangan kaki) tidak diberi garis.

## Bayangan
- Bayangan nyata dari matahari ke semua objek, termasuk dari karakter (lewat alpha shadow).
- Bayangan kontak lembut di bawah kaki karakter dengan opacity 0.28.

## Tekstur
Ringan dan bergaya: helai rumput, butir tanah, bintik aspal, marka jalan, garis tanaman padi. Semua dibuat dari kode (canvas), tanpa tekstur foto.

## Efek kamera
Vignette (default 0.35) dan grading lewat filter canvas. Motion blur tidak dipakai, karena gerak kamera yang halus sudah cukup.
