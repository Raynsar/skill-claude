"""Titik masuk: bangun narator detektif + 4 varian, simpan chibi_detective_master_v2.2.blend, lalu render preview.

    blender --background --python build.py
    blender --background --python build.py -- --no-render
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import bpy  # noqa: E402

for mod in ('meshkit', 'materials', 'rig', 'character', 'render_preview'):
    sys.modules.pop(mod, None)  # supaya revisi modul terbaca saat dijalankan ulang di GUI

import character as ch  # noqa: E402
import render_preview  # noqa: E402

VARIANTS = [
    # Palet: abu, krem, coklat, navy + satu aksen marun. Aksesori dibedakan agar siluet tidak identik.
    dict(name='Detektif_Krem', coat_color='#C8B48F', hat_color='#3E3F42', scarf_color='#6E1F2B',
         pants_color='#3B2F28', expression='normal', glasses=True, hat='fedora',
         skin='#E9C09F', freckles=True),
    dict(name='Detektif_Abu', coat_color='#7D7F82', hat_color='#B9A889', scarf_color='#2C3550',
         pants_color='#2E2F33', expression='curiga', glasses=False, hat='flatcap',
         skin='#C9946C', hair='#1E1814', freckles=False),
    dict(name='Detektif_Coklat', coat_color='#6B4A33', hat_color='#4A1520', scarf_color='#D9CBB0',
         pants_color='#4A4A4E', expression='senang', glasses=True, hat='beanie', band_color='#4A1520',
         skin='#8D5A3C', hair='#15100D', boots='#2B211C', freckles=False),
    dict(name='Detektif_Navy', coat_color='#2C3550', hat_color='#CDBB98', scarf_color='#8B8C8E',
         pants_color='#3B2F28', expression='ngantuk', glasses=False, hat='porkpie',
         band_color='#3B2F28', skin='#F1D0B5', hair='#5A3E2B', freckles=True),
]
LAYOUT = [(-1.0, 0.0, 0.0), (1.0, 0.0, 0.0), (-0.95, 2.0, 0.0), (0.95, 2.0, 0.0)]


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    render_preview.build_stage()

    root = bpy.data.collections.new('Characters')
    scene.collection.children.link(root)
    for spec, loc in zip(VARIANTS, LAYOUT):
        ch.make_character(**spec, location=loc, parent_collection=root)

    render_preview.make_preset_cameras(bpy.data.objects['Detektif_Krem_rig'])
    render_preview.setup_render(scene)
    out = os.path.join(HERE, 'chibi_detective_master_v2.2.blend')
    bpy.ops.wm.save_as_mainfile(filepath=out)
    print(f'[build] disimpan: {out}')

    if '--no-render' not in argv:
        render_preview.render_all(os.path.join(HERE, 'renders_v2.2'))


main()
