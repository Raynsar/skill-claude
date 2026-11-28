# S03 — Color Palette

Tersedia di kode sebagai `Stick3D.palette`. Prinsipnya cerah, jenuh, dan primer-hangat, dengan grading yang bisa mendorong ke golden hour.

## Karakter
| Peran | Hex |
|---|---|
| Kulit (semua) | `#F4DCC0` → shade `#E2C3A2` |
| Garis & tungkai | `#15110F` |
| Badan oranye (pekerja) | `#F07A1E` |
| Badan ungu | `#7E4BC2` |
| Badan biru | `#2E6FD8` |
| Badan putih | `#F4F4F0` |
| Helm kuning | `#F5B800` |
| Kerudung pink | `#E77FA0` |
| Syal hijau | `#2FA84F` |

## Dunia (siang)
| Elemen | Hex |
|---|---|
| Langit | `#2F7FE0` → `#BFE3FA` |
| Rumput | `#5DBB3A` / `#3F9A2A` |
| Sawah | `#4FB82E`, pematang `#C98A3A` |
| Tanah | `#C9A25E` |
| Aspal | `#55585E`, marka `#F2F2EE` |
| Tembok | `#F3F0E6` |
| Atap | `#F06A1F` |
| Hijau keraton | `#1F8A4C`, aksen kuning `#F2C230` |
| Kayu | `#B5793F` |
| Koin | `#F0A830` |

## Grade (`S.render(t, { grade })`)
| Grade | Kesan |
|---|---|
| `day` | saturasi +12%, langit biru |
| `golden` | tint ungu di atas dan oranye di bawah (soft-light), saturasi +25%, langit `#4A3A8C → #FFB067` |
| `dusk` | ungu tua ke oranye merah, sedikit lebih gelap |
| `night` | biru tua, gelap |
| `flat` | tanpa grading (untuk debug) |
