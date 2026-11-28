# S03 — 3D Stick Explainer

| Field | Nilai |
|---|---|
| Style ID | `S03` |
| Slug | `three-d-stick-explainer` |
| Versi | 1 |
| Referensi | `references/ref-01*.png` (YouTube Shorts explainer sejarah/fakta lokal, 70 detik), `references/ref-02*.png` (cuplikan reel promosi genre "3D Stick", dengan caption besar) |
| Pipeline terbaik | **Code-render 3D** (`Stick3D` + Three.js di `tools/render`), atau prompt generator |

## Ringkasan satu kalimat
Karakter **stick 2D** (kepala bulat krem, badan telur berwarna yang sekaligus jadi pakaiannya, kaki stick hitam) berdiri sebagai potongan kertas yang selalu menghadap kamera di dalam **dunia 3D toon low-poly** (cel shading, garis tinta hitam di tepi objek, warna cerah), direkam dengan **kamera yang terus bergerak**, sering memakai color grading golden hour, dan dibawakan sebagai **explainer fakta/sejarah** dengan voice-over serta caption besar.

## Hasil analisis
- Karakter adalah **flat 2D** dengan outline hitam tebal, lalu ditempatkan di ruang 3D. Mereka punya bayangan kontak dan cast shadow ke tanah, tapi selalu menghadap kamera.
- Lingkungan adalah **3D sungguhan**: rumah, gerbang, jalan tol, sawah, makam, koin, dan gerbang tol. Shading-nya toon 2–3 tone, garis tinta muncul di siluet dan lipatan, ada bayangan matahari yang nyata, dan rumput atau aspal bertekstur ringan.
- Kamera bergerak di setiap shot: dolly maju, low-angle hero shot, terbang di atas sawah, close-up objek, dan POV. Setiap shot sekitar 3–5 detik.
- Grading bergantian antara **siang cerah** (langit biru, awan kartun putih) dan **golden hour** (ungu-oranye yang sangat jenuh, vignette).
- Teks cerita sering muncul di dalam dunia sebagai papan nama, misalnya "KOS · PEMILIK: KERATON". Varian reel memakai caption besar putih tebal dengan satu kata kunci oranye.
- Overlay yang diabaikan: UI YouTube/Instagram, auto-caption platform, watermark, dan kartu promosi harga di reel.
- Genre ini dipakai banyak kreator. Kita membangun karakter dan dunia sendiri, tanpa menyalin karakter atau channel tertentu.

## Hirarki karakteristik
**Utama (wajib):**
1. Karakter stick 2D: kepala bulat krem dengan gradien halus, wajah minimal (mata titik atau lengkung), badan telur berwarna solid, kaki dan lengan stick hitam, outline hitam tebal.
2. Lingkungan 3D toon dengan garis tinta di tepi objek dan bayangan nyata.
3. Kamera selalu bergerak (tidak ada shot statis yang lebih dari 1 detik).
4. Palet cerah dan jenuh: langit biru, rumput hijau terang, atap oranye, aksen kuning/hijau.
5. Karakter menghadap kamera (billboard) dengan bayangan kontak di kaki.

**Pendukung:**
- Grading golden hour untuk momen dramatis atau penutup.
- Papan nama di dalam scene, dan caption besar dengan kata kunci oranye (varian reel).
- Properti close-up (koin, gulungan surat, dokumen) sebagai insert shot.

## Consistency rules (checklist QC)
- [ ] Semua karakter memakai `Stick3D.character` dengan spec dari Identity Lock (tidak ada karakter yang digambar dengan cara lain).
- [ ] Tidak ada objek 3D tanpa outline, kecuali tanah, sawah, dan awan.
- [ ] Setiap shot punya gerak kamera (posisi atau target berubah ≥ 10% sepanjang shot).
- [ ] Grading konsisten per lokasi (lokasi yang sama memakai grade yang sama, kecuali ada pergantian waktu yang disengaja).
- [ ] Teks berada di safe zone 9:16 (x 60–1020, y 260–800 untuk caption).
- [ ] Karakter tidak terpotong tepi frame, kecuali close-up yang disengaja.
