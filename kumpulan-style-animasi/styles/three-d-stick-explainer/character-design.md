# S03 — Character Design

Karakter dibuat dengan `Stick3D.character(spec)` (canvas 512×1024, dipasang sebagai billboard setinggi ±1.7 m). Spec = **Identity Lock**.

## Proporsi (canvas 512×1024)
| Bagian | Nilai |
|---|---|
| Kepala | lingkaran r=118 px (≈ 23% tinggi), pusat y=250 |
| Badan | elips telur, lebar default 210 (`bodyW`) × tinggi 330 (`bodyH`); badan gemuk 240×360, badan ramping 180×320 |
| Kaki | 2 garis hitam tebal 13 px dari bawah badan ke sepatu elips |
| Lengan | garis hitam dari sisi atas badan, tangan bulat hitam |
| Total | kepala sekitar 1/4–1/3 tinggi, sangat "chibi stick" |

## Wajah (`state.expr`)
| expr | Mata | Mulut |
|---|---|---|
| `smile` (default) | titik | lengkung senyum kecil |
| `happy` | lengkung ∩ | senyum |
| `laugh` | lengkung ∩ | mulut terbuka lebar dengan gigi |
| `neutral` | titik | garis datar |
| `bored` / `tired` | garis dengan kelopak | garis datar |
| `shock` | bulat putih dengan pupil | "O" |
| `worried` / `sad` | titik dengan alis miring | lengkung turun, + tetes keringat (worried) |
| `angry` | titik dengan alis tajam | lengkung turun |
Ditambah `blink` (0–1), `talk` (0–1, mulut buka-tutup), dan `look` (-1..1, arah lirikan).

## Spec identitas
| Field | Contoh | Fungsi |
|---|---|---|
| `body` | `'#F07A1E'` | warna badan/pakaian (wajib) |
| `bodyW`, `bodyH` | `240`, `360` | bentuk badan |
| `hat` | `none, hardhat, hijab, cap, peci, cowboy, bowler, hair` | siluet utama |
| `hatColor` | `'#F5B800'` | |
| `details` | `['vest','scarf','buttons','tie','coat','stripe']` | detail pakaian |
| `scarf`, `tie`, `coat` | warna detail | |
| `prop` | `'envelope'` | properti tetap |
| `mustache` | `true` | |
| `skin` | default `#F4DCC0` | semua karakter berkulit krem yang sama (ciri genre) |

## Pose (`state`)
`armL` / `armR`: `down`, `wave`, `point`, `hips`, `hold` · `walk`: fase jalan (naikkan terus, mis. `t*1.6`) · `flip`: hadap kebalikan.
Gerakkan karakter di dunia dengan `ch.object.position` (berjalan) dan kombinasikan dengan `walk`.

## Arketipe dari referensi (boleh dipakai ulang)
- **Mandor / pekerja proyek**: badan oranye dengan strip rompi putih, helm kuning.
- **Ibu berkerudung**: badan ungu gemuk, kerudung pink, syal hijau.
- **Pegawai / kurir**: badan putih berkancing, rambut hitam, membawa amplop.
- **Pria bertopi putih**: badan biru, topi pet putih.

## Akting
Ekspresi berganti tajam (pose-to-pose), lambaian tangan, menunjuk, mulut bicara saat VO. Karakter bergeser atau berjalan pelan, sementara kamera yang membawa dinamika.
