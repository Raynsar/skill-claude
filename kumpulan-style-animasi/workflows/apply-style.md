# Workflow — Apply, List, Compare, Mix

## Apply style
1. **Resolve** style dari kata-kata user: "nomor 2" → `S02`; nama/alias/slug → cocokkan di `registry.json`. `node tools/library.mjs show <query>` menampilkan ringkasan dan daftar file. Kalau ambigu, tanyakan.
2. **Baca semua file di folder style itu saja** (`style.md` dulu, lalu yang relevan dengan tugas). Lihat gambar di `references/` dengan Read tool supaya acuannya visual, bukan hanya teks.
3. **Jangan membaca folder style lain** saat mengerjakan tugas ini (mencegah kontaminasi), kecuali tugasnya compare atau mixing.
4. Kalau tugas melibatkan karakter yang sudah ada, baca `characters/<CHAR-ID>/character.md` dan pastikan `style_id` karakter = style yang dipakai. Kalau berbeda, beri tahu user (karakter terkunci ke style-nya).
5. Hasilkan output sesuai tugas:
   - **Prompt gambar**: master prompt style + prompt identitas karakter + negative prompt.
   - **Desain/sheet/storyboard**: gunakan template di `templates/`.
   - **Animasi**: lanjut ke `animation-production.md`.
6. **QC**: cocokkan hasil dengan checklist di `style.md`. Sebutkan poin yang tidak bisa dipastikan.

## List styles
`node tools/library.mjs list`. Sajikan tabel: ID · Nama · Deskripsi · Ciri utama · Versi/parent · Status · Path referensi. Tawarkan untuk membuka gambar referensi bila user ingin melihat.

## Compare styles
1. Baca `style.md`, `visual-dna.md`, `character-design.md`, `color-palette.md`, `lighting-shading.md`, `environment-design.md` dari kedua style, dan lihat referensinya.
2. Buat tabel per dimensi: Character design · Proporsi · Color palette · Outline · Lighting · Shading · Texture · Environment · Composition · Kamera · Mood · Pipeline terbaik.
3. Tutup dengan 2–3 kalimat: kapan memilih masing-masing style.

## Style mixing (HANYA atas permintaan eksplisit)
Pemicu: user secara jelas meminta gabungan ("character design style 1 + environment style 2"). Jangan pernah menyarankan atau melakukan mixing otomatis.
1. Buat **Mix Spec** dan tunjukkan ke user sebelum produksi:
   | Dimensi | Sumber |
   |---|---|
   | Character design & proporsi | S01 |
   | Outline karakter | S01 |
   | Shading karakter | S01 |
   | Environment & tekstur | S02 |
   | Lighting | S02 (diterapkan juga ke karakter sebagai tint/rim) |
   | Palet | karakter S01, environment S02 |
   | Komposisi/kamera | pilih satu |
   Dimensi yang tidak disebut user: tanyakan, atau usulkan default dan minta konfirmasi.
2. Susun prompt: `STYLE LOCK — MIX (S01 characters × S02 environment)`, ambil kalimat dari masing-masing prompt.md hanya untuk dimensi yang ditugaskan. Gabungkan negative prompt, tapi **hapus item yang bertentangan** dengan pilihan mix (mis. negative S01 "sharp in-focus background" dibuang kalau environment ikut S02).
3. Kalau user ingin menyimpannya, jadikan style baru lewat `create-style.md` dengan `parent` berisi kedua ID (mis. `"S01+S02"`) dan cantumkan Mix Spec di `style.md`.
4. `node tools/library.mjs mix-check <file-prompt>` dapat dipakai untuk memastikan prompt non-mix tidak menyebut STYLE LOCK style lain.
