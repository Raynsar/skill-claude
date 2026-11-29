"""Stage (backdrop, cahaya, kamera) dan render preview EEVEE 1080x1920.

Bisa dijalankan langsung pada file yang sudah disimpan:
    blender chibi_master.blend --background --python render_preview.py
"""
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import character as ch  # noqa: E402
import materials  # noqa: E402
import rig as rigmod  # noqa: E402


def try_set(obj, attr, value):
    if hasattr(obj, attr):
        try:
            setattr(obj, attr, value)
            return True
        except (TypeError, ValueError, AttributeError) as e:
            print(f'[render] gagal set {attr}: {e}')
    return False


# ------------------------------------------------------------ stage
def build_stage():
    coll = bpy.data.collections.new('Stage')
    bpy.context.scene.collection.children.link(coll)

    # backdrop melengkung (cyclorama) abu netral
    prof = [(-14.0, 0.0), (3.0, 0.0)]
    rad = 7.0
    for i in range(1, 13):
        a = (math.pi / 2) * i / 12
        prof.append((3.0 + rad * math.sin(a), rad - rad * math.cos(a)))
    prof.append((3.0 + rad, 16.0))
    xs = [-25.0, 25.0]
    verts = [(x, y, z) for (y, z) in prof for x in xs]
    faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
    me = bpy.data.meshes.new('Backdrop')
    me.from_pydata(verts, [], faces)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(materials.principled('Backdrop_grey', '#9B9B9B', rough=0.95, spec=0.2))
    bd = bpy.data.objects.new('Backdrop', me)
    coll.objects.link(bd)

    # matahari hangat, bayangan lembut
    sun_d = bpy.data.lights.new('Sun_warm', 'SUN')
    sun_d.color = (1.0, 0.88, 0.74)
    sun_d.energy = 3.0
    sun_d.angle = math.radians(18)
    try_set(sun_d, 'use_shadow', True)
    sun = bpy.data.objects.new('Sun_warm', sun_d)
    sun.rotation_euler = (math.radians(48), 0, math.radians(-32))
    coll.objects.link(sun)

    # fill dingin lembut dari kanan depan + rim dari belakang
    for nm, energy, color, loc, size in (
            ('Fill_cool', 650, (0.85, 0.9, 1.0), (5.0, -6.0, 3.5), 9.0),
            ('Fill_front', 260, (1.0, 0.96, 0.9), (0.6, -7.5, 1.3), 5.0),
            ('Rim_back', 250, (1.0, 0.95, 0.9), (-2.5, 6.0, 4.5), 4.0)):
        ld = bpy.data.lights.new(nm, 'AREA')
        ld.energy, ld.color, ld.size = energy, color, size
        lo = bpy.data.objects.new(nm, ld)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0, 1.2)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        coll.objects.link(lo)

    # world: abu netral sebagai ambient
    world = bpy.data.worlds.new('World_grey')
    if world.node_tree is None and hasattr(world, 'use_nodes'):
        world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = materials.hex_lin('#8C8F94')
    bg.inputs['Strength'].default_value = 0.7
    bpy.context.scene.world = world

    cam_d = bpy.data.cameras.new('PreviewCam')
    cam = bpy.data.objects.new('PreviewCam', cam_d)
    coll.objects.link(cam)
    bpy.context.scene.camera = cam
    return coll


def setup_render(scene):
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.film_transparent = False
    ee = scene.eevee
    try_set(ee, 'taa_render_samples', 64)
    try_set(ee, 'use_gtao', True)              # ambient occlusion
    try_set(ee, 'gtao_distance', 0.4)
    try_set(ee, 'use_raytracing', True)
    try_set(ee, 'use_fast_gi', True)
    try_set(ee, 'fast_gi_distance', 0.6)
    try_set(ee, 'use_shadows', True)
    try_set(ee, 'shadow_ray_count', 2)
    try_set(ee, 'shadow_step_count', 8)
    vs = scene.view_settings
    vs.view_transform = 'AgX'
    looks = [i.identifier for i in vs.bl_rna.properties['look'].enum_items_static] \
        if hasattr(vs.bl_rna.properties['look'], 'enum_items_static') else []
    for cand in ('AgX - Medium High Contrast', 'Medium High Contrast', 'AgX - Base Contrast'):
        if try_set(vs, 'look', cand):
            break
    print(f'[render] view={vs.view_transform} look={vs.look}')


def aim_camera(loc, target, lens=50, focus=None, fstop=4.0, ortho=None):
    cam = bpy.context.scene.camera
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam.data.type = 'ORTHO' if ortho else 'PERSP'
    if ortho:
        cam.data.ortho_scale = ortho
    cam.data.lens = lens
    cam.data.sensor_fit = 'AUTO'
    cam.data.dof.use_dof = focus is not None
    if focus is not None:
        cam.data.dof.focus_distance = (Vector(focus) - Vector(loc)).length
        cam.data.dof.aperture_fstop = fstop


# ------------------------------------------------------------ shot
def _chars():
    return [o for o in bpy.data.objects if o.type == 'ARMATURE' and o.name.endswith('_rig')]


def _show_only(rigs_visible):
    for r in _chars():
        coll = r.users_collection[0]
        coll.hide_render = r not in rigs_visible
        coll.hide_viewport = r not in rigs_visible


def _render(path):
    bpy.context.scene.render.filepath = path
    bpy.context.view_layer.update()
    bpy.ops.render.render(write_still=True)
    print(f'[render] -> {path}')


def _platform():
    from meshkit import MeshBuilder, rounded_box
    coll = bpy.data.collections['Stage']
    b = MeshBuilder('Lineup_platform')
    b.add(rounded_box(5.0, 1.6, 2.45, 0.06), bpy.data.materials['Backdrop_grey'])
    obj = b.build(coll)
    obj.location = (0, 2.0, 2.45 / 2)
    return obj


def _silhouette_mode():
    scene = bpy.context.scene
    black = materials.principled('Siluet_hitam', '#000000', rough=1.0, spec=0.0)
    bpy.context.view_layer.material_override = black
    for name in ('Backdrop', 'Lineup_platform'):
        if name in bpy.data.objects:
            bpy.data.objects[name].hide_render = True
    bg = scene.world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (1, 1, 1, 1)
    bg.inputs['Strength'].default_value = 1.0
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'


def _append_v1(path, coll_name='Chibi_Merah'):
    with bpy.data.libraries.load(path, link=False) as (src, dst):
        dst.collections = [coll_name]
    coll = dst.collections[0]
    bpy.context.scene.collection.children.link(coll)
    return next(o for o in coll.objects if o.type == 'ARMATURE')


def _hat_check(out_dir, order):
    """Cek fit topi: tampak atas & samping semua varian (kulit kepala tidak boleh terlihat)."""
    _show_only(order)
    for r, loc in zip(order, [(0, 2.4, 0), (0, 0.8, 0), (0, -0.8, 0), (0, -2.4, 0)]):
        r.location = loc
    aim_camera((0, 0, 9), (0, 0, 0), ortho=6.6)
    bpy.context.scene.camera.rotation_euler = (0, 0, 0)
    _render(os.path.join(out_dir, 'cek_topi_atas.png'))
    for r, loc in zip(order, [(0, -0.8, 2.7), (0, 0.8, 2.7), (0, -0.8, 0.0), (0, 0.8, 0.0)]):
        r.location = loc
    aim_camera((12, 0, 2.6), (0, 0, 2.6), ortho=5.9)
    _render(os.path.join(out_dir, 'cek_topi_samping.png'))


# ------------------------------------------------------------ preset kamera
CAMERA_PRESETS = {
    # topi utuh + badan penuh
    'FULL_SHOT': dict(width=1.62, lens=85, top_margin=0.40, x=0.45, fstop=4.0),
    # wajah + bahu; pinggir topi boleh terpotong kiri-kanan
    'CLOSE_UP': dict(width=1.06, lens=85, top_margin=0.40, x=0.25, fstop=4.0),
}


def preset_transform(preset):
    """Lokasi kamera, target, dan titik fokus relatif karakter di origin."""
    c = CAMERA_PRESETS[preset]
    h = c['width'] * 16 / 9
    d = h / (36.0 / c['lens'])
    top = ch.HEAD_C.z + ch.HAT_BASE + c['top_margin']
    tz = top - h / 2
    loc = Vector((c['x'], -d, tz))
    target = Vector((0.0, 0.0, tz))
    focus = Vector((0.0, -ch.HB, ch.HEAD_C.z - 0.1))
    return loc, target, focus


def use_preset(preset, base=(0, 0, 0)):
    loc, target, focus = preset_transform(preset)
    base = Vector(base)
    c = CAMERA_PRESETS[preset]
    aim_camera(loc + base, target + base, lens=c['lens'], focus=focus + base, fstop=c['fstop'])


def make_preset_cameras(rig):
    """Simpan dua kamera preset di .blend, di-parent ke rig agar ikut ke mana pun karakter dipindah."""
    coll = bpy.data.collections['Stage']
    for preset, c in CAMERA_PRESETS.items():
        loc, target, focus = preset_transform(preset)
        cd = bpy.data.cameras.new(f'CAM_{preset}')
        cd.lens = c['lens']
        cd.dof.use_dof = True
        cd.dof.focus_distance = (focus - loc).length
        cd.dof.aperture_fstop = c['fstop']
        cam = bpy.data.objects.new(f'CAM_{preset}', cd)
        coll.objects.link(cam)
        cam.parent = rig
        cam.location = loc
        cam.rotation_euler = (target - loc).to_track_quat('-Z', 'Y').to_euler()


def render_all(out_dir, master_name='Detektif_Krem'):
    scene = bpy.context.scene
    setup_render(scene)
    os.makedirs(out_dir, exist_ok=True)
    rigs = {r.name[:-4]: r for r in _chars()}
    master = rigs[master_name]
    order = list(rigs.values())

    # 1) ekspresi dengan preset CLOSE_UP + satu contoh FULL_SHOT
    _show_only([master])
    master.location = (0, 0, 0)
    for expr in ch.EXPRESSIONS:
        ch.set_expression(master, expr)
        use_preset('CLOSE_UP')
        _render(os.path.join(out_dir, f'face_{expr}.png'))
    ch.set_expression(master, 'normal')
    use_preset('FULL_SHOT')
    _render(os.path.join(out_dir, 'full_shot_normal.png'))
    # 2) uji pose: karakter kira-kira 70% tinggi frame
    pose_expr = {'angkat_tangan': 'senang', 'berpikir': 'normal', 'garuk_kepala': 'ngantuk',
                 'menunjuk': 'curiga', 'buka_catatan': 'normal'}
    h = 3.55
    d = h / (36.0 / 50)
    for pose, expr in pose_expr.items():
        rigmod.apply_pose(master, pose)
        ch.set_expression(master, expr)
        master.rotation_euler = (0, 0, math.radians(32) if pose == 'garuk_kepala' else 0)
        cx = -0.2 if pose == 'menunjuk' else 0.0
        aim_camera((0.9 + cx, -d, 1.45), (cx, 0, 1.22), lens=50, focus=(0, -0.4, 1.4), fstop=4.0)
        _render(os.path.join(out_dir, f'pose_{pose}.png'))
    master.rotation_euler = (0, 0, 0)
    rigmod.apply_pose(master, 'rest')
    ch.set_expression(master, 'normal')

    # 3) lineup 2 baris: baris belakang di atas panggung abu
    plat = _platform()
    slots = [(-1.0, 0.0, 0.0), (1.0, 0.0, 0.0), (-0.95, 2.0, 2.45), (0.95, 2.0, 2.45)]
    for r, loc in zip(order, slots):
        r.location = loc
    _show_only(order)
    h = 7.0
    d = h / (36.0 / 50)
    aim_camera((0, -d, 2.65), (0, 0.6, 2.45), lens=50, focus=(0, 0.6, 1.8), fstop=11)
    _render(os.path.join(out_dir, 'lineup_4_varian.png'))
    plat.hide_render = True

    # 4) cek fit topi (atas & samping)
    _hat_check(out_dir, order)

    # 5) tes siluet v1 vs v2.1 (mengubah state, jadi terakhir; .blend sudah disimpan sebelumnya)
    v1_path = os.path.join(HERE, 'chibi_master_v1.blend')
    _silhouette_mode()
    if os.path.exists(v1_path):
        v1 = _append_v1(v1_path)
        _show_only([master, v1])
        v1.location = (-0.8, 0, 0)
        master.location = (0.8, 0, 0)
        aim_camera((0, -20, 1.3), (0, 0, 1.3), ortho=5.8)
        _render(os.path.join(out_dir, 'siluet_v1_vs_v2.2.png'))
        v1.users_collection[0].hide_render = True
    grid = [(-0.78, 0, 2.75), (0.78, 0, 2.75), (-0.78, 0, 0.0), (0.78, 0, 0.0)]
    for r, loc in zip(order, grid):
        r.location = loc
    _show_only(order)
    aim_camera((0, -20, 2.62), (0, 0, 2.62), ortho=5.9)
    _render(os.path.join(out_dir, 'siluet_4_varian.png'))


if __name__ == '__main__':
    render_all(os.path.join(HERE, 'renders_v2.2'))
