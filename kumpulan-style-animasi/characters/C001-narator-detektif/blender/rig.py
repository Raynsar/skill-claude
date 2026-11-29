"""Armature sederhana, skinning otomatis, dan pose uji."""
import math

import bpy
from mathutils import Matrix, Vector

BONE_NAMES = ['root', 'spine', 'head', 'upper_arm.L', 'lower_arm.L', 'upper_arm.R',
              'lower_arm.R', 'leg.L', 'leg.R']


def _activate(obj):
    vl = bpy.context.view_layer
    for o in vl.objects:
        o.select_set(False)
    obj.select_set(True)
    vl.objects.active = obj


def build_armature(name, coll):
    import character as ch  # proporsi diambil dari character.py

    arm = bpy.data.armatures.new(f'{name}_armature')
    arm.display_type = 'STICK'
    rig = bpy.data.objects.new(f'{name}_rig', arm)
    coll.objects.link(rig)
    rig.show_in_front = True
    _activate(rig)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.edit_bones

    def bone(n, head, tail, parent=None, connect=False):
        b = eb.new(n)
        b.head, b.tail = Vector(head), Vector(tail)
        if parent:
            b.parent = eb[parent]
            b.use_connect = connect
        return b

    bone('root', (0, 0, 0), (0, 0, 0.3))
    bone('spine', (0, 0, 0.55), (0, 0, ch.SHOULDER.z), 'root')
    bone('head', (0, 0, ch.SHOULDER.z), (0, 0, ch.HEAD_C.z + ch.HC), 'spine', True)
    for side, sfx in ((1, 'L'), (-1, 'R')):
        s, e, h, d = ch.arm_points(side)
        bone(f'upper_arm.{sfx}', s, e, 'spine')
        bone(f'lower_arm.{sfx}', e, h + d * 0.1, f'upper_arm.{sfx}', True)
        hip = Vector((side * ch.HIP.x, 0, ch.HIP.z + 0.02))
        bone(f'leg.{sfx}', hip, Vector((side * ch.ANKLE.x, 0, 0.1)), 'root')
    for b in eb:
        b.roll = 0.0
    bpy.ops.object.mode_set(mode='OBJECT')
    root = arm.bones['root']
    root.use_deform = False
    return rig


ALLOWED = {
    'torso': {'spine'},
    'neck': {'spine', 'head'},
    'arm.L': {'upper_arm.L', 'lower_arm.L'},
    'arm.R': {'upper_arm.R', 'lower_arm.R'},
    'leg.L': {'leg.L'},
    'leg.R': {'leg.R'},
}


def clean_weights(rig, body, vtags):
    """Buang bobot bone heat yang 'merembes' ke bagian lain (mis. lengan menarik badan hoodie),
    lalu normalisasi. Verteks yang kosong diisi bone terdekat yang diizinkan."""
    from mathutils.geometry import intersect_point_line
    vgs = body.vertex_groups
    names = {g.index: g.name for g in vgs}
    to_arm = rig.matrix_world.inverted() @ body.matrix_world
    removed = filled = 0
    for v in body.data.vertices:
        allowed = ALLOWED.get(vtags[v.index])
        if not allowed:
            continue
        for g in list(v.groups):
            if names[g.group] not in allowed:
                vgs[g.group].remove([v.index])
                removed += 1
        total = sum(g.weight for g in v.groups)
        if total > 1e-4:
            for g in v.groups:
                g.weight /= total
            continue
        co = to_arm @ v.co
        best, best_d = None, 1e9
        for n in allowed:
            b = rig.data.bones[n]
            _, t = intersect_point_line(co, b.head_local, b.tail_local)
            t = min(max(t, 0.0), 1.0)
            d = (co - (b.head_local + (b.tail_local - b.head_local) * t)).length
            if d < best_d:
                best, best_d = n, d
        (vgs.get(best) or vgs.new(name=best)).add([v.index], 1.0, 'REPLACE')
        filled += 1
    print(f'[rig] {body.name}: {removed} bobot lintas-bagian dibuang, {filled} verteks diisi ulang')


def skin_auto(rig, body, vtags=None):
    """Parent dengan automatic weights (bone heat), lalu bersihkan per bagian tubuh."""
    vl = bpy.context.view_layer
    for o in vl.objects:
        o.select_set(False)
    body.select_set(True)
    rig.select_set(True)
    vl.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    unweighted = [v for v in body.data.vertices if not v.groups]
    print(f'[rig] {body.name}: {len(body.vertex_groups)} vertex group, '
          f'{len(unweighted)}/{len(body.data.vertices)} verteks tanpa bobot dari bone heat')
    if vtags is not None:
        clean_weights(rig, body, vtags)
    elif unweighted:
        _fill_nearest_bone(rig, body, unweighted)
    return len(unweighted)


def _fill_nearest_bone(rig, body, verts):
    """Fallback: verteks yang gagal di-heat (pulau kecil/tumpang tindih) diikat ke bone terdekat."""
    from mathutils.geometry import intersect_point_line
    bones = [b for b in rig.data.bones if b.use_deform]
    to_arm = rig.matrix_world.inverted() @ body.matrix_world
    groups = {b.name: body.vertex_groups.get(b.name) or body.vertex_groups.new(name=b.name) for b in bones}
    for v in verts:
        co = to_arm @ v.co
        best, best_d = None, 1e9
        for b in bones:
            p, t = intersect_point_line(co, b.head_local, b.tail_local)
            t = min(max(t, 0.0), 1.0)
            d = (co - (b.head_local + (b.tail_local - b.head_local) * t)).length
            if d < best_d:
                best, best_d = b, d
        groups[best.name].add([v.index], 1.0, 'REPLACE')
    print(f'[rig] {len(verts)} verteks diikat ke bone terdekat')


def parent_to_bone(obj, rig, bone):
    mw = obj.matrix_world.copy()
    obj.parent = rig
    obj.parent_type = 'BONE'
    obj.parent_bone = bone
    bpy.context.view_layer.update()
    obj.matrix_world = mw


def parent_keep(obj, parent):
    bpy.context.view_layer.update()
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted()


# ------------------------------------------------------------ pose
def reset_pose(rig):
    for pb in rig.pose.bones:
        pb.rotation_mode = 'QUATERNION'
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.rotation_euler = (0, 0, 0)
        pb.location = (0, 0, 0)
        pb.scale = (1, 1, 1)
    bpy.context.view_layer.update()


def aim_bone(rig, name, direction, palm=None, palm_rest=None):
    """Arahkan bone (ruang armature) ke `direction`. Jika `palm` diberikan, bone diputar pada
    sumbunya sendiri agar normal telapak (`palm_rest`, ruang armature saat rest) menghadap `palm`."""
    pb = rig.pose.bones[name]
    r3 = pb.bone.matrix_local.to_3x3()
    dirn = Vector(direction).normalized()
    q = (r3 @ Vector((0, 1, 0))).rotation_difference(dirn)
    rot = q.to_matrix() @ r3
    if palm is not None and palm_rest is not None:
        cur = q.to_matrix() @ Vector(palm_rest)
        a = cur - dirn * cur.dot(dirn)
        w = Vector(palm) - dirn * Vector(palm).dot(dirn)
        if a.length > 1e-6 and w.length > 1e-6:
            a.normalize()
            w.normalize()
            ang = math.atan2(a.cross(w).dot(dirn), a.dot(w))
            rot = Matrix.Rotation(ang, 3, dirn) @ rot
    m = rot.to_4x4()
    m.translation = pb.head
    pb.matrix = m
    bpy.context.view_layer.update()


def _palm_rest(lower):
    import character as ch
    return ch.palm_rest(1 if lower.endswith('.L') else -1)


def two_bone_ik(rig, upper, lower, target, pole, extra=0.0, palm=None):
    """IK dua bone analitik. Ujung efektor = pusat tangan + `extra` sepanjang lengan bawah
    (mis. ujung telunjuk), diarahkan ke `target`; siku ke arah `pole`. Mengembalikan posisi siku."""
    pu = rig.pose.bones[upper]
    pl = rig.pose.bones[lower]
    a, b = pu.bone.length, pl.bone.length - 0.1 + extra
    s = pu.head.copy()
    d = Vector(target) - s
    dist = max(min(d.length, a + b - 1e-3), abs(a - b) + 1e-3)
    dn = d.normalized()
    cos_a = (a * a + dist * dist - b * b) / (2 * a * dist)
    p = Vector(pole)
    p = (p - dn * p.dot(dn)).normalized()
    elbow = s + dn * a * cos_a + p * a * math.sqrt(max(0.0, 1 - cos_a ** 2))
    aim_bone(rig, upper, elbow - s)
    aim_bone(rig, lower, (s + dn * dist) - elbow, palm=palm, palm_rest=_palm_rest(lower))
    return elbow


def aim_arm(rig, side, upper_dir, lower_dir, palm=None):
    sfx = side
    aim_bone(rig, f'upper_arm.{sfx}', upper_dir)
    aim_bone(rig, f'lower_arm.{sfx}', lower_dir, palm=palm, palm_rest=_palm_rest(f'lower_arm.{sfx}'))


def tilt_head(rig, side_tilt=0.0, nod=0.0):
    pb = rig.pose.bones['head']
    pb.rotation_mode = 'XYZ'
    pb.rotation_euler = (nod, 0.0, side_tilt)
    bpy.context.view_layer.update()


def _hands(rig, left='mitten', right='mitten', buku=False):
    import character as ch
    ch.set_hand(rig, 'L', left)
    ch.set_hand(rig, 'R', right)
    ch.set_prop(rig, 'buku', buku)


def pose_rest(rig):
    reset_pose(rig)
    _hands(rig)


def pose_angkat_tangan(rig):
    """Tangan kanan terangkat di samping kepala, telapak ke depan (melambai)."""
    reset_pose(rig)
    _hands(rig)
    tilt_head(rig, side_tilt=-0.08)
    aim_arm(rig, 'R', (-0.6, -0.25, 0.76), (-0.4, -0.2, 0.9), palm=(0, -1, 0))
    aim_arm(rig, 'L', (0.47, -0.05, -0.88), (0.47, -0.08, -0.88))


def pose_garuk_kepala(rig):
    """Tangan kanan menggaruk sisi kepala di atas telinga, siku terbuka ke samping.
    Paling terbaca bila karakter diputar ~30 derajat (lihat render_preview)."""
    reset_pose(rig)
    _hands(rig)
    tilt_head(rig, side_tilt=0.1, nod=0.04)
    two_bone_ik(rig, 'upper_arm.R', 'lower_arm.R', (-0.62, -0.1, 1.74), pole=(-1.0, -0.4, -0.3),
                palm=(1, 0, 0))
    aim_arm(rig, 'L', (0.47, -0.05, -0.88), (0.47, -0.08, -0.88))


def pose_menunjuk(rig):
    """Menunjuk ke depan dengan satu telunjuk."""
    reset_pose(rig)
    _hands(rig, right='tunjuk')
    tilt_head(rig, side_tilt=-0.05, nod=0.06)
    aim_arm(rig, 'R', (-0.45, -0.85, 0.12), (-0.35, -0.92, 0.18), palm=(0.3, 0, -1))
    aim_arm(rig, 'L', (0.47, -0.05, -0.88), (0.47, -0.08, -0.88))


def pose_berpikir(rig):
    """Telunjuk menyentuh dagu, lengan kiri menyilang di bawah menopang siku kanan."""
    import character as ch
    reset_pose(rig)
    _hands(rig, right='tunjuk')
    tilt_head(rig, side_tilt=0.08, nod=0.06)
    # titik bawah-tengah dagu, dihitung SETELAH kepala dimiringkan (pose head bone)
    p, n = ch.head_point(0.0, -0.45)     # bagian depan-bawah dagu (terlihat dari kamera)
    chin_rest = p + ch.HEAD_C + n * 0.028
    hb = rig.pose.bones['head']
    chin = hb.matrix @ hb.bone.matrix_local.inverted() @ chin_rest
    tip_rest = ch.finger_tip_rest(-1)
    target = chin.copy()
    for _ in range(6):   # koreksi iteratif: ujung telunjuk (bukan pusat tangan) tepat di dagu
        elbow = two_bone_ik(rig, 'upper_arm.R', 'lower_arm.R', target, pole=(-0.1, -1.0, -0.7),
                            extra=0.17, palm=(0.3, 1.0, 0.0))
        pl = rig.pose.bones['lower_arm.R']
        tip = pl.matrix @ pl.bone.matrix_local.inverted() @ tip_rest
        target = target - (tip - chin)
    print(f'[pose] berpikir: jarak ujung telunjuk ke dagu = {(tip - chin).length:.4f}')
    support = elbow + Vector((0.03, -0.06, -0.11))
    two_bone_ik(rig, 'upper_arm.L', 'lower_arm.L', support, pole=(0.5, -1.0, -0.6), palm=(0, 0, 1))


def pose_buka_catatan(rig):
    """Bonus: membuka buku catatan di tangan kiri, telunjuk kanan menunjuk petunjuk di halaman."""
    reset_pose(rig)
    _hands(rig, right='tunjuk', buku=True)
    tilt_head(rig, side_tilt=0.05, nod=0.22)
    two_bone_ik(rig, 'upper_arm.L', 'lower_arm.L', (0.06, -0.5, 0.9), pole=(1.0, 0.2, -0.6),
                palm=(0, -0.55, 1))
    two_bone_ik(rig, 'upper_arm.R', 'lower_arm.R', (0.0, -0.6, 1.02), pole=(-1.0, -0.2, -0.6),
                extra=0.16, palm=(0, 0, -1))


POSES = {
    'rest': pose_rest,
    'angkat_tangan': pose_angkat_tangan,
    'garuk_kepala': pose_garuk_kepala,
    'menunjuk': pose_menunjuk,
    'berpikir': pose_berpikir,
    'buka_catatan': pose_buka_catatan,
}


def apply_pose(rig, pose):
    POSES[pose](rig)
