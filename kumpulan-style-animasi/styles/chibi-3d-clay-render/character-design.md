# S04 — Character Design

## Proporsi (unit = tinggi kepala H)
Satuan Blender pada skrip: H = 1,16 (kepala telur, sumbu Z 2 × 0,58).

| Bagian | Ukuran |
|---|---|
| Tinggi total (tanpa topi) | ±1,95 H (2,26 unit) |
| Tinggi total (dengan topi) | ±2,05 H |
| Kepala | 1 H tinggi, 0,86 H lebar, menyempit ke atas (taper 0,11) |
| Badan (pakaian luar) | 0,75 H, dari lutut sampai bahu |
| Lebar bahu | ±0,7 H (bahu sempit dan miring) |
| Lengan | lengan atas 0,25 H + lengan bawah 0,22 H; tangan mitten Ø ±0,17 H |
| Kaki terlihat | ±0,15 H di antara ujung mantel dan sepatu |
| Sepatu | tinggi ±0,26 H, kokoh dan membulat |

## Wajah
- Mata: elipsoid hitam mengilap (rx 0,062, rz 0,085 unit) dengan highlight putih kecil di kanan atas. Kelopak berupa setengah elips padat berwarna kulit (sedikit lebih gelap) dengan garis bulu mata tipis.
- Alis: kapsul tipis (r 0,013) dan miring. Tingginya dibatasi agar tidak pernah tertutup topi.
- Hidung: bola kecil. Mulut: kapsul pendek atau busur tipis.
- Tanpa blush. Freckles opsional berupa titik kecil yang sedikit lebih gelap dari kulit.
- Telinga: elipsoid kecil di sisi kepala.

## Rambut
Cangkang tebal mengikuti permukaan kepala, terlihat dari pelipis sampai tengkuk di bawah topi, dengan tepi yang menipis halus (tidak berbentuk blok).

## Pakaian & aksesori
- Pakaian luar berupa permukaan putar (lathe) A-line dengan detail kecil: kancing, sabuk, lapel, dan epaulet.
- Aksesori tipis (kacamata, gagang) dibuat sebagai torus/sweep tipis tanpa bayangan agar wajah tetap bersih.
- Topi selalu dipasang dengan pemeriksaan otomatis agar kulit kepala tidak tembus (`fit_outside_head`).

## Arketipe dari referensi
- C001 Narator Detektif: host true crime dengan trench coat, fedora, syal, dan kacamata bulat.

## Akting & gerak
- Pose dibuat dengan rig 9 bone (root, spine, head, lengan atas/bawah L/R, kaki L/R) dan IK dua bone analitik.
- Gerak tenang dan hemat: miringkan kepala, angkat satu tangan, dan tunjuk. Hindari gerak cepat yang membuat badan kaku terlihat aneh.
- Tangan bisa ditukar (mitten / tunjuk) dan properti bisa dimunculkan lewat properti rig.

## Expression sheet standar
| Ekspresi | Mata | Alis | Mulut |
|---|---|---|---|
| normal (serius) | kelopak menutup sepertiga atas | miring turun ke dalam | garis lurus pendek |
| kaget | oval penuh, sedikit lebih besar | naik, ujung luar turun | "o" kecil |
| curiga | asimetris: satu menyipit, satu setengah | satu turun tajam, satu naik | garis miring ke samping |
| senang | tertutup melengkung ke atas (^ ^) | naik santai | senyum busur |
| ngantuk | kelopak berat menutup ±70%, ujung luar turun | rendah dan datar | "o" sangat kecil |
