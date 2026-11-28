# S01 — Lighting, Shading, Texture & Material

## Lighting
- **Kunci**: siang mendung/berkabut, cahaya difus lembut dari atas depan. Tidak ada matahari terlihat dan tidak ada rim light.
- Kontras global rendah. Atmosfer hangat keabu-abuan membuat jarak jauh memudar ke krem.
- Variasi waktu yang masih sesuai style: pagi (kabut lebih tebal, lebih dingin), sore (sedikit lebih hangat/oranye). Tetap lembut dan tanpa kontras dramatis.

## Shading karakter (cel shading)
- Tepat **satu tone shade** per material, 12–18% lebih gelap dari base dengan hue sedikit lebih hangat.
- Penempatan: bawah dagu dan leher, bawah topi pada wajah, sisi torso yang menjauh dari cahaya, bawah lengan, sisi dalam kaki.
- Bentuk shade: blok tegas dengan tepi bersih (tanpa gradien, tanpa airbrush).
- Tanpa specular highlight, kecuali highlight kecil pada rambut atau benda logam.

## Bayangan
- Cast shadow ke tanah minimal atau tidak ada. Bila perlu, gunakan elips sangat transparan (alpha ≈ 0.15) di bawah kaki.
- Ambient occlusion tidak dipakai di karakter.

## Texture & material
- Karakter dan properti: tanpa tekstur. Material dibedakan dengan warna dan pola flat (grid sarung, rusuk caping).
- Logam (katup): flat merah dengan satu shade, tanpa kilap metalik.
- Beton: flat abu dengan shade di sisi samping, tanpa noise.
- Latar: boleh ada tekstur halus seperti render 3D (helai padi, riak air), tapi tetap diblur.

## Depth of field
- Latar diblur kuat (setara blur 6–12 px pada 1080p) dan saturasinya sedikit diturunkan.
- Foreground (platform, karakter, properti) 100% tajam.
