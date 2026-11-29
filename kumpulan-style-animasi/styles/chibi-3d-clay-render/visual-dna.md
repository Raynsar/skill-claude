# S04 — Visual DNA

## Formula
`proporsi chibi 2 kepala` + `primitif halus (bola, kapsul, lathe)` + `material clay/matte` + `matahari hangat lembut + fill dingin + AO` + `latar abu netral + DOF halus` + `palet kalem + 1 aksen`

## Shape language
- Semua bentuk dibangun dari primitif membulat: bola dan elipsoid (kepala, tangan), kapsul (lengan, kaki, alis), permukaan putar/lathe (mantel, topi), dan kotak berbevel (sepatu, kerah).
- Tidak ada sudut tajam. Setiap tepi dibevel atau dihaluskan (Subdivision).
- Siluet ditentukan oleh topi dan pakaian luar, bukan oleh detail kecil.

## Garis
- Tidak ada outline. Batas bentuk terbaca dari bayangan, AO, dan perbedaan nilai warna.
- Detail "garis" (alis, mulut, bulu mata, jahitan) dibuat sebagai kapsul 3D tipis yang menempel di permukaan.

## Permukaan / rendering
- Principled BSDF dengan roughness tinggi seperti plastisin atau vinyl matte. Mata dan kancing diberi coat tipis agar sedikit mengilap.
- Kulit diberi subsurface tipis (0,1) agar hangat. Kain diberi sheen tipis.
- Tidak memakai tekstur gambar. Variasi muncul dari cahaya dan bentuk.

## Ruang & kamera
- Kamera tele (85 mm untuk potret, 50 mm untuk pose penuh) dengan perspektif datar seperti foto mainan.
- DOF halus (f/4) yang fokus di wajah; latar sedikit blur.
- Sudut kamera setinggi dada sampai wajah, sedikit 3/4 (kamera bergeser 0,25–0,9 unit ke kanan).

## Mood
Tenang, rapi, dan sedikit misterius. Lucu tetapi tidak kekanak-kanakan; cocok untuk narasi faktual seperti true crime, sejarah, dan explainer serius dalam format pendek vertikal.
