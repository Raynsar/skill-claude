# Workflow — Character Identity Lock & Consistency

## Membuat karakter baru
1. Pastikan style (karakter selalu terikat ke **satu** Style ID).
2. Scaffold:
   ```bash
   node "$SKILL/tools/library.mjs" new-character <STYLE_ID> "<Nama Karakter>"
   ```
   Hasilnya `characters/<CHAR-ID>/character.md` (ID otomatis seperti `C001`) dan folder `sheet/`, serta terdaftar di `registry.json` dengan status `draft`.
3. Isi tabel **IDENTITAS TETAP** dengan presisi: hex dari `color-palette.md` style, ukuran dalam unit H dari `character-design.md` style, bentuk mata default, dan 1–3 signature.
4. Tulis **prompt identitas**: satu kalimat padat dalam Bahasa Inggris yang memuat semua atribut tetap. Kalimat ini ditempel **verbatim** ke setiap prompt shot.
5. Buat **character reference sheet**:
   - Pipeline prompt: satu prompt sheet (front, 3/4, side, back dalam satu gambar, latar netral, + STYLE LOCK) dan satu prompt expression sheet (6 ekspresi standar dari style) untuk generator.
   - Pipeline kode: render sheet dengan `tools/render` (scene berisi 4 view + baris ekspresi), lalu simpan PNG ke `characters/<ID>/sheet/`.
6. Tunjukkan ke user. Setelah disetujui, ubah status menjadi `locked` (di `character.md` dan registry).

## Menjaga konsistensi antar-scene
- **Boleh berubah**: pose, ekspresi (pilih dari expression sheet), gerak, sudut kamera, pencahayaan scene.
- **Tidak boleh berubah**: bentuk kepala/wajah, proporsi, warna kulit, rambut, pakaian, aksesori, signature.
- Setiap prompt shot = `prompt identitas` (verbatim) + aksi/ekspresi + kamera + environment + STYLE LOCK + negative.
- Generator gambar: lampirkan sheet karakter sebagai image reference bila didukung. Pakai seed yang sama per karakter bila tersedia, dan catat seed itu di `character.md`.
- Pipeline kode: definisikan karakter **sekali** sebagai fungsi atau objek di file scene. Semua shot memanggil definisi yang sama, sehingga konsistensinya otomatis.
- Kalau user meminta perubahan desain karakter terkunci (mis. ganti baju permanen), buat varian `C001-v2` (salin folder) dan jangan timpa.

## QC karakter (setiap frame/still)
- [ ] Siluet sama (topi, rambut, pakaian)
- [ ] Warna kulit, pakaian, dan aksesori sama dengan hex di Identity Lock
- [ ] Proporsi kepala:tubuh sama
- [ ] Bentuk mata default sesuai, dan ekspresi diambil dari expression sheet
- [ ] Properti tetap ada (mis. map kuning, kamera bertali)

## "Pertahankan karakter ini untuk scene berikutnya"
Kalau karakter belum terdaftar: daftarkan dari desain terakhir yang disetujui (isi Identity Lock dari apa yang sudah dibuat), lalu pakai di scene berikutnya. Catat penggunaannya di bagian *Riwayat penggunaan*.
