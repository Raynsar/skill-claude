# S02 — Sound Design

Karakter suara: **sinematik-komedik**. Atmosfer malam yang digarap serius (seperti film western) dibenturkan dengan aksen kartun yang snappy, sesuai kontras visual antara set detail dan karakter sederhana.

## Ambience dasar (loop sepanjang shot)
| Lokasi | SFX | Volume |
|---|---|---|
| Jalan kota malam | `amb-crickets` + `amb-wind` | 0.25 + 0.15 |
| Interior toko/saloon | `amb-room` | 0.3 |
| Teras toko (lentera) | `amb-crickets` | 0.2 |

## Palet SFX
| Momen | SFX | Vol | Catatan |
|---|---|---|---|
| Ketegangan menuju konfrontasi | `riser` | 0.4 | Berakhir tepat di cut atau aksi |
| Cut dramatis ke close-up | `whoosh-fast` + `impact` | 0.5 | Untuk punchline |
| Mengangkat atau mengokang revolver | `revolver-cock` | 0.7 | |
| Tembakan | `gunshot` | 0.8 | Diikuti hening 0.5 s supaya kena |
| Langkah koboi | `footstep` + `spur-jingle` | 0.4 + 0.3 | Setiap ±0.5 s |
| Pintu toko/saloon | `door-creak` | 0.5 | |
| Reaksi konyol (lidah keluar, mata melotot) | `boing` / `slide-down` | 0.5 | Kontras komedik |
| Ekspresi bingung | `question` | 0.5 | |
| Ekspresi senang | `sparkle` | 0.4 | Lebih cocok di interior toko |
| Jual beli / hadiah | `cash` / `ding` | 0.5 | |
| Reveal besar | `boom` | 0.6 | Maksimal 1× per video |

## Musik
Western sinematik: gitar twang, harmonika, siulan, piano saloon (honky-tonk) untuk komedi. Untuk interior toko modern, musik lounge ringan. Volume 0.3, turun otomatis saat ada VO.

## Aturan khas style
- Ambience malam (jangkrik) hampir selalu ada di exterior malam.
- Pakai **hening dramatis** sebelum punchline: kecilkan semua suara 0.3–0.6 s, lalu lepaskan SFX komedik.
- SFX realistis (tembakan, pintu, langkah) sebaiknya diambil dari library user (`sfx/library/western/`). Versi sintesis bawaan bernuansa kartun.
