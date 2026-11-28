# Workflow — Create / Modify Style

## A. Tambah style baru
1. Selesaikan `analyze-reference.md`.
2. Tentukan nama dan slug (kebab-case, deskriptif). Usulkan ke user kalau user belum memberi nama.
3. Scaffold (ID otomatis = nomor berikutnya, mis. `S03`):
   ```bash
   node "$SKILL/tools/library.mjs" new-style <slug> "<Nama Style>" "<deskripsi satu kalimat>"
   ```
   Perintah ini membuat `styles/<slug>/` dengan 8 file dari `templates/style-template.md` dan folder `references/`, lalu mendaftarkannya di `registry.json` dengan status `draft`.
4. Salin gambar referensi asli ke `styles/<slug>/references/ref-01-original.<ext>`. Kalau ada crop bersih tanpa overlay, simpan sebagai `ref-01a-<deskripsi>.png`, dan seterusnya.
5. Isi kedelapan file dengan hasil analisis. Standar minimum:
   - hex warna terukur di `color-palette.md`
   - proporsi dalam unit H di `character-design.md`
   - checklist QC yang bisa dicek di `style.md`
   - master prompt dengan blok `STYLE LOCK — "<Nama>" (<ID>)` yang spesifik style ini (bukan generik)
   - negative prompt yang menolak ciri-ciri yang bukan style ini, plus overlay
6. Isi `key_traits`, `references`, `best_pipeline` di `registry.json`, lalu ubah `status` menjadi `active`.
7. Jalankan `node "$SKILL/tools/library.mjs" validate`. Perbaiki sampai `OK`.
8. Laporkan ke user: ID, nama, ringkasan DNA, ciri utama, path referensi.

## B. Modify style (revisi = versi baru, style asli utuh)
Contoh permintaan: "buat outline lebih tipis", "warna lebih cerah", "lighting lebih dramatis".
1. Pastikan style sumber dan perubahan yang diminta jelas.
2. Buat versi:
   ```bash
   node "$SKILL/tools/library.mjs" new-version <ID-atau-slug> "<ringkasan perubahan>"
   ```
   Hasilnya folder `styles/<slug>--v<N>/` (salinan penuh, termasuk references) dengan ID `<ID>-v<N>`, `parent` = ID asli, dan entri `CHANGELOG` di `style.md`.
3. Edit **hanya** file di folder versi baru. Ubah semua bagian yang terdampak secara konsisten (mis. outline lebih tipis → perbarui visual-dna, character-design, prompt, negative-prompt, checklist).
4. `validate`, lalu laporkan perbedaannya dalam bentuk tabel sebelum/sesudah.
5. Mengedit style asli di tempat hanya boleh kalau user menyatakannya secara eksplisit ("timpa saja style 1"). Konfirmasi sekali sebelum menimpa.

## C. Hapus / arsipkan style
Jangan dihapus. Ubah `status` menjadi `archived` di registry (setelah user setuju). Folder tetap ada.
