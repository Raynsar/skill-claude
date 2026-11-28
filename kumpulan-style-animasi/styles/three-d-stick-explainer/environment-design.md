# S03 — Environment Design & Composition

## Kit properti (`Stick3D.props`)
`ground({type: grass|dirt|tile|plain})` · `road({length,width,lanes})` · `riceField` · `house` · `building({floors})` · `wall({trim})` · `gate` (gerbang bertingkat ala keraton) · `tree` · `palm` · `sign({text, sub})` · `flag` · `fence` · `bench` · `desk` · `coinStack` · `car` · `cloud` · `box` · `cylinder`.
Semuanya memakai satuan meter (karakter ±1.7 m), dan bisa digabung atau dimodifikasi dengan Three.js biasa (`Stick3D.mesh`, `Stick3D.toon`).

## Membangun lokasi
- Satu **Stage per lokasi** (`Stick3D.stage`) yang dibangun sekali di awal. Shot memilih stage mana yang dirender.
- Susun lapisan: tanah → elemen besar (jalan, sawah, tembok) → bangunan → properti → awan jauh → karakter.
- Isi tepi frame dengan elemen berulang (pohon, palem, pagar) supaya dunia terasa luas.
- Teks cerita ditaruh **di dalam dunia** sebagai `sign()` jika memungkinkan, seperti di referensi.

## Komposisi 9:16
- Horizon sekitar 40–55% tinggi frame. Langit di atas dipakai sebagai area caption (y 260–800).
- Karakter di setengah bawah, kepala sekitar y 800–1300 dan kaki di atas y 1600.
- Two-shot dengan jarak antar karakter ±1.5 m dan kamera 5–7 m. Close-up 2–3 m.
- Insert properti dengan kamera rendah (0.4–0.8 m) dekat objek.

## Pola shot khas (2.5–5 detik)
1. **Establishing flythrough**: kamera rendah meluncur di jalan/sawah ke arah objek.
2. **Two-shot dialog**: dolly-in pelan, karakter bicara (talk), ekspresi berubah.
3. **Low-angle hero** pada bangunan atau gerbang, dengan crane naik.
4. **Insert close-up**: koin, dokumen, papan nama, dengan orbit kecil.
5. **Penutup golden hour**: wide shot, kamera mundur, caption kesimpulan.
