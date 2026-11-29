# S04 — Environment Design & Composition

## Struktur / prinsip
- Default: studio cyclorama abu netral (lantai yang melengkung menjadi dinding, radius 7 unit) tanpa horizon.
- Environment cerita (kantor detektif, TKP, jalan malam) harus memakai bahasa bentuk yang sama: primitif halus, material clay, tanpa outline, dan tanpa tekstur foto.
- Detail environment selalu lebih sederhana dan lebih kalem daripada karakter, supaya karakter tetap menjadi fokus.

## Elemen kunci
- Backdrop abu `#9B9B9B` dengan world ambient abu.
- Platform berbevel abu untuk lineup dua baris.
- Properti kecil (buku catatan, lampu meja, map berkas) berukuran chibi: membulat dan bervolume tebal.

## Komposisi (9:16 dan 16:9)
| Preset | Lensa | Lebar terlihat | Isi frame |
|---|---|---|---|
| `FULL_SHOT` | 85 mm | 1,62 unit | topi utuh sampai sepatu; kepala di sepertiga atas |
| `CLOSE_UP` | 85 mm | 1,06 unit | wajah dan bahu; pinggir topi boleh terpotong kiri-kanan |
| Pose penuh | 50 mm | tinggi 3,55 unit | karakter ±70% tinggi frame |
| Lineup | 50 mm | tinggi 7 unit | dua baris, baris belakang di atas platform |

- 9:16 (1080×1920) adalah format utama. Untuk 16:9, gunakan lebar yang sama dan biarkan ruang samping untuk teks atau properti.
- Safe zone teks 9:16: x 60–1020, y 260–1500 (sisakan bawah untuk UI platform).

## Gerak kamera yang sesuai
- Dolly-in pelan ke `CLOSE_UP` saat narasi memuncak.
- Orbit kecil (±15°) untuk memperlihatkan volume topi dan mantel.
- Hindari kamera handheld atau gerak cepat; style ini terasa seperti foto mainan yang tenang.
