# S04 — Lighting, Shading, Texture & Material

## Lighting
| Lampu | Tipe | Warna | Kekuatan | Posisi / arah |
|---|---|---|---|---|
| Sun_warm | Sun | (1,00; 0,88; 0,74) | 3,0 | rotasi (48°, 0°, −32°), angle 18° untuk bayangan lembut |
| Fill_cool | Area 9 m | (0,85; 0,90; 1,00) | 650 W | (5; −6; 3,5), mengarah ke dada karakter |
| Fill_front | Area 5 m | (1,00; 0,96; 0,90) | 260 W | (0,6; −7,5; 1,3), mengangkat bayangan pinggir topi |
| Rim_back | Area 4 m | (1,00; 0,95; 0,90) | 250 W | (−2,5; 6; 4,5) |
| World | Background | `#8C8F94` | 0,7 | ambient abu netral |

## Shading karakter
- Principled BSDF, roughness 0,7–0,92 (kain dan kulit), 0,25–0,45 (mata, kancing, gesper).
- Kulit: subsurface 0,1 (radius 1,0 / 0,45 / 0,3, scale 0,05).
- Kain: sheen 0,12–0,4. Syal wajib memakai sheen rendah (≤ 0,15) agar tidak tampak berkabut.
- Tidak ada transmission atau alpha pada material apa pun.

## Bayangan
- Bayangan matahari lebar dan lembut; bayangan kontak di bawah sepatu.
- Aksesori tipis (kacamata) tidak memancarkan bayangan, agar tidak muncul lingkaran ganda di pipi.
- AO EEVEE (raytracing / fast GI) untuk sela lengan, kerah, dan bawah topi.

## Texture & material
Tidak ada tekstur gambar. Detail permukaan berasal dari geometri (jahitan topi, rumbai syal, garis bukaan mantel) dan variasi roughness.

## Efek kamera
- Color management: AgX, look "AgX - Medium High Contrast".
- EEVEE 64 sampel render.
- DOF: fokus di wajah, f/4 (close-up dan full shot), f/11 untuk lineup.
