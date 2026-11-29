"""Render turnaround (depan, 3/4, samping, belakang) karakter master untuk character reference sheet.

    blender chibi_detective_master_v2.2.blend --background --python render_turnaround.py
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import bpy  # noqa: E402

import render_preview as rp  # noqa: E402

MASTER = 'Detektif_Krem'
VIEWS = [('depan', 0), ('tiga_perempat', 35), ('samping', 90), ('belakang', 180)]


def main(out_dir):
    scene = bpy.context.scene
    rp.setup_render(scene)
    os.makedirs(out_dir, exist_ok=True)
    rig = bpy.data.objects[f'{MASTER}_rig']
    rp._show_only([rig])
    rig.location = (0, 0, 0)
    for name, deg in VIEWS:
        rig.rotation_euler = (0, 0, math.radians(deg))
        rp.use_preset('FULL_SHOT')
        cam = scene.camera
        cam.location.x = 0.0                       # tampak lurus untuk sheet
        cam.rotation_euler = (rp.Vector((0, 0, cam.location.z)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
        rp._render(os.path.join(out_dir, f'turnaround_{name}.png'))
    rig.rotation_euler = (0, 0, 0)


main(os.path.join(HERE, 'renders_v2.2'))
