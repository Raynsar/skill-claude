# C001 — Narator Detektif

> Character Identity Lock. Setelah status `locked`, bagian **IDENTITAS TETAP** tidak boleh berubah di scene mana pun.
> Yang boleh berubah: pose, ekspresi (dari expression sheet), gerak, kamera, pencahayaan, dan varian lewat `make_character()`.

| Field | Nilai |
|---|---|
| Character ID | `C001` |
| Nama | Narator Detektif |
| Peran | Narator/host seri true crime (YouTube Shorts, Instagram Reels, TikTok) |
| Style ID | `S04` (Chibi 3D Clay Render) |
| Status | locked |
| Dibuat | 2026-11-29 (master v2.2) |
| Sheet / gambar | `sheet/character-reference-sheet.jpg`, `sheet/expr-*.jpg`, `sheet/full-shot-normal.jpg`, `sheet/pose-buka-catatan.jpg`, `sheet/lineup-4-varian.jpg`, `sheet/siluet-v1-vs-v2.2.jpg` |
| Sumber utama | file lokal `D:\AI\Belajar AI\chibi\chibi_detective_master_v2.2.blend` (tidak disimpan di repo) |
| Rebuild | `blender/` (skrip Python bpy), lihat `blender/README.md` |

Versi v1 dan v2 hanya arsip di folder lokal dan **tidak** didaftarkan (v1 terlalu mirip maskot brand lain).

## IDENTITAS TETAP
| Atribut | Spesifikasi |
|---|---|
| Bentuk wajah/kepala | Telur yang menyempit ke atas (HA 0,50 × HB 0,47 × HC 0,58, taper 0,11); 1 H |
| Proporsi tubuh | tinggi ±1,95 H tanpa topi (±2,05 H dengan fedora); kepala ±0,5 tinggi badan; bahu sempit dan miring |
| Warna kulit | `#E9C09F`, kelopak `#D8B293`, freckles `#A78A72`; **tanpa blush** |
| Rambut (bentuk + warna) | `#2B211C`, potongan pendek di bawah topi: terlihat di pelipis, melingkar ke tengkuk, tepi membulat |
| Mata (bentuk default) | oval hitam mengilap `#141210` dengan highlight kecil; default setengah tertutup oleh kelopak padat (serius/tenang) |
| Alis / ciri wajah | alis kapsul tipis dan miring `#2B211C`; freckles di pipi; hidung bola kecil; mulut garis pendek |
| Kacamata | bulat tipis `#1A1716`, jembatan kecil sejajar tengah lensa, gagang tipis sampai atas telinga; mata selalu di tengah lensa |
| Topi | fedora abu `#3E3F42` dengan pita marun `#6E1F2B` dan simpul samping; lekukan tengah, pinch di depan, pinggir turun di depan dan naik di belakang |
| Pakaian atas | trench coat krem `#C8B48F` selutut A-line: kerah lapel dan kerah berdiri, kancing dua baris `#2E2420`, sabuk + gesper `#6B6253`, epaulet (detail `#9C8C6F`) |
| Syal | marun `#6E1F2B`: lilitan di leher, simpul bulat, dua ujung melengkung mengikuti badan, berumbai |
| Pakaian bawah | celana coklat tua `#3B2F28` |
| Sepatu | boots coklat `#4A3022`, sol gelap `#1E1A17` |
| Tangan | mitten bulat dengan jempol terpisah (warna kulit) |
| Ciri khas visual (signature) | 1) fedora + pita marun; 2) kacamata bulat tipis di kepala telur; 3) syal marun di atas trench coat krem |

## Kepribadian & akting
- Sifat: tenang, teliti, sedikit sinis, tetapi hangat kepada penonton.
- Gestur khas: menunjuk dengan satu jari, telunjuk di dagu (berpikir), membuka buku catatan.
- Cara berdiri: tegak, kaki rapat, kepala sedikit miring saat bertanya.

## Kontrol rig
| Properti | Nilai |
|---|---|
| `rig["expression"]` | 0 normal, 1 kaget, 2 curiga, 3 senang, 4 ngantuk |
| `rig["hand_L"]`, `rig["hand_R"]` | 0 mitten, 1 tunjuk (satu telunjuk, jari lain menggenggam) |
| `rig["prop_buku"]` | 0 sembunyi, 1 tampil (buku catatan di telapak kiri) |
| Pose (`rig.apply_pose`) | `rest`, `angkat_tangan`, `berpikir`, `garuk_kepala`, `menunjuk`, `buka_catatan` |

Semua properti bisa diberi keyframe. Objek wajah, tangan, dan properti ditukar lewat driver skala, sehingga stabil untuk render dan animasi.

## Expression sheet (bentuk spesifik karakter ini)
| Ekspresi | Mata | Alis | Mulut | Catatan |
|---|---|---|---|---|
| normal (serius) | kelopak menutup sepertiga atas | miring turun ke dalam | garis lurus pendek | ekspresi default, `sheet/expr-01-normal.jpg` |
| kaget | oval penuh, sedikit membesar | naik | "o" kecil | `sheet/expr-02-kaget.jpg` |
| curiga | kiri menyipit, kanan setengah | kiri turun tajam, kanan naik | garis miring | `sheet/expr-03-curiga.jpg` |
| senang | ^ ^ tertutup melengkung | naik santai | senyum busur | `sheet/expr-04-senang.jpg` |
| ngantuk | kelopak berat ±70%, ujung luar turun | rendah dan datar | "o" sangat kecil | `sheet/expr-05-ngantuk.jpg` |

## Character reference sheet
| View | Catatan |
|---|---|
| Front | baris 1 `sheet/character-reference-sheet.jpg`, dan `sheet/full-shot-normal.jpg` |
| Three-quarter | baris 1 sheet |
| Side | baris 1 sheet; rambut membulat ke tengkuk |
| Back | baris 1 sheet; bagian bawah kepala belakang memperlihatkan kulit (potongan pendek) |
| Pose sheet | baris 3 sheet: angkat tangan, berpikir, garuk kepala (render diputar ±32°), menunjuk, buka catatan |

## Varian (clone lewat `make_character`)
Desain dasar tetap. Yang boleh berubah hanya warna dalam palet S04, jenis topi, kacamata, warna kulit, warna rambut, dan freckles. Empat varian yang dipakai di lineup:

```python
import character as ch

ch.make_character('Detektif_Krem', coat_color='#C8B48F', hat_color='#3E3F42', scarf_color='#6E1F2B',
                  pants_color='#3B2F28', expression='normal', glasses=True, hat='fedora',
                  skin='#E9C09F', freckles=True)                                   # master C001
ch.make_character('Detektif_Abu', coat_color='#7D7F82', hat_color='#B9A889', scarf_color='#2C3550',
                  pants_color='#2E2F33', expression='curiga', glasses=False, hat='flatcap',
                  skin='#C9946C', hair='#1E1814', freckles=False)
ch.make_character('Detektif_Coklat', coat_color='#6B4A33', hat_color='#4A1520', scarf_color='#D9CBB0',
                  pants_color='#4A4A4E', expression='senang', glasses=True, hat='beanie',
                  band_color='#4A1520', skin='#8D5A3C', hair='#15100D', boots='#2B211C', freckles=False)
ch.make_character('Detektif_Navy', coat_color='#2C3550', hat_color='#CDBB98', scarf_color='#8B8C8E',
                  pants_color='#3B2F28', expression='ngantuk', glasses=False, hat='porkpie',
                  band_color='#3B2F28', skin='#F1D0B5', hair='#5A3E2B', freckles=True)
```
Pilihan `hat`: `fedora` | `porkpie` | `flatcap` | `beanie` | `none`.

## Preset kamera
| Preset | Isi | Detail |
|---|---|---|
| `FULL_SHOT` | topi utuh, badan penuh, kepala di sepertiga atas | 85 mm, lebar terlihat 1,62 unit, fokus wajah f/4 |
| `CLOSE_UP` | wajah + bahu, pinggir topi boleh terpotong kiri-kanan | 85 mm, lebar terlihat 1,06 unit, fokus wajah f/4 |

Keduanya tersimpan di `.blend` sebagai `CAM_FULL_SHOT` dan `CAM_CLOSE_UP` (di-parent ke rig master), dan bisa dipanggil lewat `render_preview.use_preset('FULL_SHOT')` atau `use_preset('CLOSE_UP')`.

## Aturan konsistensi
- Desain terkunci. Yang boleh berubah hanya pose, ekspresi, kamera, cahaya, dan varian lewat `make_character`.
- Ekspresi dan tangan selalu diganti lewat properti rig, bukan dengan memodelkan ulang.
- Setiap revisi desain disimpan sebagai versi baru (`C001-v2`), bukan menimpa.

## Known issues
- Gagang kacamata dari depan sedikit keluar dari siluet kepala (minor).
- `CLOSE_UP` memotong frame di sekitar sabuk agar wajah dan telinga muat (kepala lebar di frame 9:16).
- Pose berpikir dari sudut 3/4: lengan kiri penopang hanya terlihat sebagian.
- Pose garuk kepala paling terbaca bila karakter diputar ±32° ke arah kamera.

## Prompt identitas (tempel ke setiap shot)
```
Narator Detektif (C001): a chibi 3D matte-clay detective narrator with a big egg-shaped head that narrows toward the top (about half of his height),
warm light skin (#E9C09F) with small freckles and no blush, short dark brown hair (#2B211C) visible at the temples and nape under the hat,
calm half-lidded glossy black oval eyes with tiny highlights centered inside thin round dark glasses with thin temples,
thin slanted dark eyebrows, small round nose, short straight mouth;
grey fedora (#3E3F42) with a maroon band (#6E1F2B), center crease and front pinch, brim dipping slightly at the front;
knee-length A-line cream trench coat (#C8B48F) with lapels, standing collar, double-breasted dark buttons, belt with buckle and epaulettes;
maroon fringed scarf (#6E1F2B) knotted at the neck; dark brown trousers (#3B2F28); chunky brown boots (#4A3022);
round mitten hands with a separate thumb.
```

### Template prompt per shot
```
{Prompt identitas C001, verbatim}
Pose: {angkat tangan | berpikir: index finger under the chin | garuk kepala | menunjuk with one index finger | buka catatan: small open notebook in the left palm}.
Expression: {normal: calm half-lidded | kaget | curiga: one eye narrowed | senang: closed ^ ^ eyes and smile | ngantuk}.
Camera: {FULL_SHOT: 85mm, hat fully in frame, whole body | CLOSE_UP: face and shoulders, brim may be cropped at the sides}, 9:16 vertical 1080x1920.
Setting: {neutral grey studio | scene}.
STYLE LOCK — salin blok lengkap dari styles/chibi-3d-clay-render/prompt.md
Negative: salin dari styles/chibi-3d-clay-render/negative-prompt.md
```

## Riwayat penggunaan
| Proyek / scene | Tanggal | Catatan |
|---|---|---|
| Uji karakter master v2.2 (ekspresi, pose, lineup, siluet) | 2026-11-29 | render EEVEE 1080×1920; environment dan animasi belum dibuat |
