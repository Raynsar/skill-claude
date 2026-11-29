# S04 — Color Palette

Hex material diambil langsung dari skrip (`materials.py`, `build.py`). Kolom "render" adalah sampel piksel dari hasil render v2.2 (AgX, Medium High Contrast) sebagai pembanding.

## Karakter
| Peran | Base (material) | Shade / render |
|---|---|---|
| Kulit (default) | `#E9C09F` | render `#D3C0B3`; kelopak `#D8B293`; freckles `#A78A72` |
| Rambut / alis | `#2B211C` | render `#35281F` |
| Mata | `#141210` (coat 0,6) | highlight `#FFFFFF` |
| Mulut | `#4A2A26` | |
| Mantel krem | `#C8B48F` | gelap (sabuk, lapel, epaulet) `#9C8C6F`; render `#CDBDA8` |
| Topi abu | `#3E3F42` | render `#858382` |
| Aksen marun (pita, syal) | `#6E1F2B` | render `#96343C`–`#96464B` |
| Celana | `#3B2F28` | render `#3D2A23` |
| Sepatu boots | `#4A3022` | sol `#1E1A17` |
| Kancing / gesper | `#2E2420` / `#6B6253` | |
| Kacamata | `#1A1716` | |

## Palet varian yang diizinkan
| Peran | Pilihan |
|---|---|
| Mantel | krem `#C8B48F`, abu `#7D7F82`, coklat `#6B4A33`, navy `#2C3550` |
| Topi | abu `#3E3F42`, krem `#B9A889` / `#CDBB98`, marun gelap `#4A1520` |
| Syal | marun `#6E1F2B`, navy `#2C3550`, krem `#D9CBB0`, abu `#8B8C8E` |
| Celana | coklat tua `#3B2F28`, arang `#2E2F33`, abu `#4A4A4E` |
| Kulit | `#E9C09F`, `#C9946C`, `#8D5A3C`, `#F1D0B5` |

## Environment
| Elemen | Warna |
|---|---|
| Backdrop cyclorama | `#9B9B9B` (render `#A09B96`) |
| World ambient | `#8C8F94`, strength 0,7 |
| Platform lineup | sama dengan backdrop |

## Aturan harmoni
- Dasar monokrom hangat-dingin (krem, abu, coklat, navy) dengan saturasi rendah.
- Maksimal **satu** aksen jenuh per karakter (default marun `#6E1F2B`).
- Dilarang: hijau, merah terang, kuning cerah, pink cerah, biru terang, dan warna neon.
