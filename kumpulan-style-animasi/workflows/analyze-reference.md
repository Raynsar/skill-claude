# Workflow — Analyze Reference

Tujuannya membedah DNA visual sebuah gambar, bukan sekadar mendeskripsikannya. Output workflow ini menjadi bahan untuk `create-style.md`.

## 1. Siapkan gambar
- Gambar dari chat biasanya tersedia sebagai path lokal (lihat sumber gambar di pesan). Kalau tidak ada path, minta user menyimpan atau menunjuk file-nya.
- Buka dan lihat gambar (Read tool). Kalau resolusinya kecil atau berisi banyak panel, potong dan perbesar per panel dengan Python/PIL agar detail terbaca:
  ```bash
  python -c "from PIL import Image; im=Image.open('in.png'); im.crop((x0,y0,x1,y1)).resize((w*3,h*3), Image.LANCZOS).save('crop.png')"
  ```
- **Identifikasi overlay non-artwork** (judul video, pil UI, watermark, timestamp, border, logo) dan crop agar tidak ikut.

## 2. Ukur warna (bukan menebak)
Ambil sampel piksel di area yang mewakili (kulit, outline, langit, dan seterusnya):
```bash
python -c "from PIL import Image; im=Image.open('crop.png').convert('RGB'); print(['#%02X%02X%02X'%im.getpixel((x,y)) for x,y in [(10,10),(50,80)]])"
```
Atau ambil palet dominan:
```bash
python -c "from PIL import Image; im=Image.open('crop.png').convert('RGB').quantize(12); p=im.getpalette()[:36]; print(['#%02X%02X%02X'%tuple(p[i:i+3]) for i in range(0,36,3)])"
```

## 3. Bedah per dimensi
Isi semua dimensi berikut. Untuk tiap dimensi, tulis apa yang **terlihat**, lalu aturan yang bisa diterapkan ulang.

| Dimensi | Pertanyaan kunci |
|---|---|
| Character design | Bentuk kepala? Rasio kepala:tubuh (dalam H)? Bentuk mata/hidung/mulut? Telinga? Leher? Tangan? Tungkai tebal atau stick? |
| Proporsi | Tinggi total berapa H? Lebar bahu? Panjang kaki? |
| Garis | Ada outline? Warna (hitam murni atau warna gelap)? Tebal relatif terhadap kepala? Seragam atau bervariasi? Apakah background ber-outline? |
| Shading | Flat, cel 1 tone, gradien halus, atau painterly? Di mana bayangan diletakkan? |
| Warna | Palet dominan, aksen, saturasi, suhu warna |
| Lighting | Sumber cahaya, waktu, kontras, warm vs cool, rim light? |
| Texture & material | Tekstur di karakter? Di latar? Material yang terbaca? |
| Environment | Tingkat detail relatif terhadap karakter, lapisan, blur/DOF |
| Komposisi & kamera | Shot type, tinggi kamera, posisi karakter, rasio panel |
| Mood & genre | Untuk cerita macam apa style ini cocok? |

## 4. Pisahkan Utama vs Pendukung
- **Utama** = kalau diubah, style tidak dikenali lagi (biasanya bentuk kepala/tubuh, garis, shading, hubungan karakter vs latar, palet inti).
- **Pendukung** = konten spesifik referensi (setting, kostum tertentu) yang boleh diganti.

## 5. Bandingkan dengan deskripsi user
Kalau user memberi deskripsi, tandai ✅ (cocok), ⚠️ (perlu koreksi), dan catatan tambahan. Jangan menelan deskripsi mentah-mentah.

## 6. Cek tumpang tindih dengan style yang ada
`node tools/library.mjs list`. Kalau sangat mirip dengan style lama, tanyakan ke user: jadikan style baru, versi baru dari style lama, atau batal.

Lanjut ke `create-style.md`.
