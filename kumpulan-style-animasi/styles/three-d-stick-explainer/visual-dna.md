# S03 — Visual DNA

## Formula
`2D stick character billboard` + `3D low-poly toon world` + `ink edge lines` + `real sun shadows` + `always-moving camera` + `bright saturated palette / golden-hour grade` + `explainer VO + big captions`

## Dua lapisan
| Lapisan | Treatment |
|---|---|
| Karakter | 2D flat, outline hitam tebal, gradien halus di kepala dan satu tone shade di badan. Selalu menghadap kamera (billboard yaw). |
| Dunia | 3D low-poly dengan toon shading 3 tone, garis tinta di siluet dan lipatan (deteksi tepi normal dan depth), shadow map matahari, kabut jarak jauh tipis. |

## Shape language
- Karakter: lingkaran (kepala), elips telur (badan/pakaian), garis (tungkai). Siluet dibedakan lewat topi (helm proyek, kerudung, peci, topi koboi, rambut) dan warna badan.
- Dunia: bentuk primitif yang rapi (kotak, prisma atap, silinder, ikosahedron untuk tajuk pohon). Proporsi sedikit mainan, sudut tegas, minim detail kecil.

## Garis
- Karakter: stroke hitam `#15110F`, tebal sekitar 2.5% tinggi karakter.
- Dunia: garis tinta hasil post-process (`outline` default 2.6 px pada 1080p). Tanah, sawah, dan awan tidak diberi garis.

## Kamera
- Lensa sekitar 35–45° (vertikal), dengan tinggi kamera di sekitar dada karakter atau lebih rendah (low angle).
- Gerak: dolly-in, truck samping, crane naik, orbit kecil, flythrough. Easing in-out. Tidak ada camera shake keras.
- Shot 2.5–5 detik, hard cut antar shot dengan whoosh.

## Mood
Explainer santai-informatif dengan humor ringan: fakta sejarah, hukum, ekonomi, dan cerita lokal Indonesia.
