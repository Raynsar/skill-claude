# C001 — Skrip Blender (rebuild)

Skrip Python bpy untuk membangun ulang Narator Detektif (master v2.2) dan empat variannya dari nol. Diuji di Blender 5.3 (EEVEE). File `.blend` tidak disimpan di repo; sumber utamanya ada di folder lokal user (lihat `../character.md`).

| File | Isi |
|---|---|
| `build.py` | Titik masuk: membangun stage dan 4 varian, menyimpan `chibi_detective_master_v2.2.blend`, lalu merender semua uji |
| `character.py` | Desain karakter dan API `make_character(...)`: ekspresi, tangan, properti, varian topi |
| `materials.py` | Material clay (Principled BSDF) dan palet |
| `meshkit.py` | Primitif mesh prosedural (lathe, kapsul, torus, sweep, dan lainnya) |
| `rig.py` | Armature 9 bone, automatic weights + pembersihan bobot per bagian, IK, dan pose |
| `render_preview.py` | Stage, cahaya, render settings, preset kamera `FULL_SHOT`/`CLOSE_UP`, dan semua render uji |
| `render_turnaround.py` | Render tampak depan, 3/4, samping, dan belakang |
| `make_sheet.py` | Menyusun character reference sheet dari render (butuh Pillow) |
| `sheets.sh` | Menyusun lembar ringkasan render dengan ffmpeg |

## Cara pakai
Jalankan dari folder ini (atau salin folder ini ke tempat kerja):

```bash
blender --background --python build.py                 # build + simpan .blend + render semua uji
blender --background --python build.py -- --no-render  # build + simpan saja
blender chibi_detective_master_v2.2.blend --background --python render_turnaround.py
python make_sheet.py renders_v2.2 character-reference-sheet.png
```

Hasil render masuk ke `renders_v2.2/`. Tes siluet dengan v1 dilewati otomatis bila `chibi_master_v1.blend` tidak ada (file arsip lokal, tidak disimpan di repo).

## Pemakaian di skrip lain
```python
import character as ch
import rig as rigmod
import render_preview as rp

r = ch.make_character('Detektif_Krem', expression='normal')
ch.set_expression(r, 'curiga')
rigmod.apply_pose(r, 'menunjuk')
rp.use_preset('CLOSE_UP')
```
