# {CHAR_ID} — {NAME}

> Character Identity Lock. Setelah status `locked`, bagian **IDENTITAS TETAP** tidak boleh berubah di scene mana pun.
> Yang boleh berubah: pose, ekspresi (dari expression sheet), gerak, kamera, pencahayaan.

| Field | Nilai |
|---|---|
| Character ID | `{CHAR_ID}` |
| Nama | {NAME} |
| Style ID | `{STYLE_ID}` (wajib, satu style saja) |
| Status | draft / locked |
| Dibuat | {DATE} |
| Sheet / gambar | `sheet/` (render atau hasil generator yang disetujui user) |

## IDENTITAS TETAP
| Atribut | Spesifikasi (sepresisi mungkin; pakai hex & unit H dari style) |
|---|---|
| Bentuk wajah/kepala | |
| Proporsi tubuh | tinggi … H, … |
| Warna kulit | `#…` / shade `#…` |
| Rambut (bentuk + warna) | |
| Mata (bentuk default) | |
| Alis / kumis / ciri wajah | |
| Pakaian atas | |
| Pakaian bawah | |
| Sepatu | |
| Aksesori / properti tetap | |
| Ciri khas visual (signature) | 1–3 hal yang membuat karakter langsung dikenali |

## Kepribadian & akting
- Sifat:
- Gestur khas:
- Cara berjalan/berdiri:

## Expression sheet (bentuk spesifik karakter ini)
| Ekspresi | Mata | Alis | Mulut | Catatan |
|---|---|---|---|---|
| Netral | | | | |
| Senang | | | | |
| Marah | | | | |
| Kaget | | | | |
| Sedih | | | | |

## Character reference sheet
| View | Catatan |
|---|---|
| Front | |
| Three-quarter | |
| Side | |
| Back | |
| Pose sheet | idle, jalan, menunjuk, duduk, … |

## Prompt identitas (tempel ke setiap shot)
```
{NAME}: … (kalimat padat berisi semua atribut IDENTITAS TETAP, dalam Bahasa Inggris)
```

## Riwayat penggunaan
| Proyek / scene | Tanggal | Catatan |
|---|---|---|
