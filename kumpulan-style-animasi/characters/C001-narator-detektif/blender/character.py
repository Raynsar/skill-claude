"""Karakter chibi "narator detektif" prosedural (v2.1).

make_character(name, coat_color, hat_color, scarf_color, pants_color, expression, glasses=True, ...)

Konvensi: Z ke atas, karakter menghadap -Y, kiri karakter = +X (.L).
Dipertahankan dari v1/v2: rig + skinning (rig.py), ekspresi berbasis objek wajah yang ditukar lewat
driver rig["expression"], material clay, dan struktur modul.
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

import materials
import rig as rigmod
from meshkit import (MeshBuilder, R, S, T, capsule, capsule_between, cut_sphere, lathe,
                     rounded_box, smooth_profile, sphere, sweep, torus)

EXPRESSIONS = ['normal', 'kaget', 'curiga', 'senang', 'ngantuk']
HAND_SHAPES = ['mitten', 'tunjuk']
HATS = ['fedora', 'porkpie', 'flatcap', 'beanie', 'none']

# ------------------------------------------------------------ proporsi
HA, HB, HC = 0.50, 0.47, 0.58     # kepala telur (x, y, z), menyempit ke atas
TAPER = 0.11
HEAD_C = Vector((0.0, 0.0, 1.68))
HAT_BASE = 0.38                   # dasar topi relatif pusat kepala, di atas alis
SHOULDER = Vector((0.31, 0.0, 1.12))  # bahu sempit & miring
ARM_ANGLE = 0.50
UPPER_LEN = 0.29
FORE_LEN = 0.25
HAND_OFF = 0.12
HIP = Vector((0.16, 0.0, 0.60))
ANKLE = Vector((0.17, 0.0, 0.26))
LEG_R = 0.125
COAT_DEPTH = 0.8
EYE_X, EYE_Z = 0.19, -0.045       # pusat mata = pusat lensa kacamata


def arm_points(side):
    d = Vector((side * math.sin(ARM_ANGLE), 0.0, -math.cos(ARM_ANGLE)))
    s = Vector((side * SHOULDER.x, SHOULDER.y, SHOULDER.z))
    e = s + d * UPPER_LEN
    h = e + d * (FORE_LEN + HAND_OFF)
    return s, e, h, d


def hand_axes(side):
    """(punggung tangan, depan/jempol, arah lengan) pada pose rest, ruang armature."""
    _, _, _, d = arm_points(side)
    n_out = Vector((side * math.cos(ARM_ANGLE), 0.0, math.sin(ARM_ANGLE)))
    return n_out, Vector((0.0, -1.0, 0.0)), d


def palm_rest(side):
    return -hand_axes(side)[0]


def finger_tip_rest(side):
    """Ujung telunjuk bentuk 'tunjuk' pada pose rest (ruang armature)."""
    _, _, h, _ = arm_points(side)
    _, fwd, d = hand_axes(side)
    return h + fwd * 0.045 + d * (0.06 + 0.11 + 0.026)


def _frame(x, y, z):
    return Matrix((x, y, z)).transposed().to_4x4()


# ------------------------------------------------------------ permukaan kepala telur
def head_f(p):
    s = 1.0 - TAPER * p.z / HC
    return (p.x / (HA * s)) ** 2 + (p.y / (HB * s)) ** 2 + (p.z / HC) ** 2


def _head_y(x, z):
    s = 1.0 - TAPER * z / HC
    inner = 1.0 - (z / HC) ** 2 - (x / (HA * s)) ** 2
    return -HB * s * math.sqrt(max(inner, 1e-4))


def head_point(x, z):
    e = 1e-3
    y = _head_y(x, z)
    dydx = (_head_y(x + e, z) - _head_y(x - e, z)) / (2 * e)
    dydz = (_head_y(x, z + e) - _head_y(x, z - e)) / (2 * e)
    return Vector((x, y, z)), Vector((dydx, -1.0, dydz)).normalized()


def on_face(x, z, offset=0.0, roll=0.0):
    """Matriks untuk fitur yang menempel di wajah (fitur menghadap -Y, pipih di Y)."""
    p, n = head_point(x, z)
    q = Vector((0, -1, 0)).rotation_difference(n)
    return T(p + n * offset) @ q.to_matrix().to_4x4() @ R(roll, 'Y')


def head_profile(rings=40, scale=1.0):
    prof = []
    for k in range(rings + 1):
        a = -math.pi / 2 + math.pi * k / rings
        z = HC * math.sin(a)
        prof.append((HA * math.cos(a) * (1.0 - TAPER * z / HC) * scale, z * scale))
    return prof


def head_lathe(segs=72, rings=48):
    prof = head_profile(rings)
    prof[0] = (0.0, -HC)
    prof[-1] = (0.0, HC)
    bm = lathe(prof, segs)
    for v in bm.verts:
        v.co.y *= HB / HA
    return bm


def fit_outside_head(me, margin):
    """Dorong verteks yang masuk ke kepala (+margin) keluar secara radial. Dipakai untuk semua topi
    dan rambut supaya kulit kepala tidak pernah tembus."""
    target = (1.0 + margin) ** 2
    moved = 0
    for v in me.vertices:
        p = v.co.copy()
        if p.length < 1e-6 or head_f(p) >= target:
            continue
        lo, hi = 1.0, 3.0
        for _ in range(30):
            mid = (lo + hi) / 2
            if head_f(p * mid) < target:
                lo = mid
            else:
                hi = mid
        v.co = p * hi
        moved += 1
    return moved


# ------------------------------------------------------------ fitur wajah
def eye(b, m, side, lid=None, x=EYE_X, z=EYE_Z, rx=0.062, rz=0.085, roll=0.0, highlight=True):
    """Mata oval hitam utuh. lid=h (-1..1): kelopak padat berwarna kulit menutup bagian di atas h,
    dengan garis bulu mata di tepi bawahnya."""
    X = side * x
    place = on_face(X, z) @ R(side * roll, 'Y')
    b.add(sphere(1.0, 32, 16), m['eye_black'], place @ S(rx, 0.03, rz))
    if lid is not None:
        b.add(cut_sphere(lid, 'above', 40, 12), m['lid_skin'], place @ S(rx * 1.16, 0.046, rz * 1.12))
        w = 2 * rx * 1.16 * math.sqrt(max(0.0, 1 - lid * lid))
        b.add(capsule(0.009, w, 12, 4), m['lid'],
              place @ T(0, -0.04, lid * rz * 1.12) @ S(1, 0.7, 1) @ R(math.pi / 2, 'Y'))
    if highlight:
        top = 0.35 if lid is None else min(0.35, lid - 0.3)
        if top > -0.7:
            b.add(sphere(0.014, 12, 6), m['eye_white'],
                  place @ T(side * 0.022, -0.032, top * rz) @ S(1, 0.5, 1))


def closed_eye(b, m, side, radius=0.065, thick=0.016):
    """Mata tertutup melengkung ke atas (^)."""
    arc(b, m['eye_black'], side * EYE_X, EYE_Z - 0.02, radius, thick, 0.3, math.pi - 0.3, flat=0.55)


def brow(b, m, side, z=0.17, roll=0.0, length=0.12):
    """Alis tipis miring. Roll positif = ujung luar turun. Tinggi dibatasi di bawah topi."""
    z = min(z, HAT_BASE - 0.13)
    b.add(capsule(0.013, length, 12, 4), m['brow'], on_face(side * EYE_X, z, 0.006) @ R(side * roll, 'Y')
          @ S(1.0, 0.6, 1.0) @ R(math.pi / 2, 'Y'))


def line(b, mat, x, z, length, roll=0.0, r=0.012):
    b.add(capsule(r, length, 12, 4), mat, on_face(x, z, 0.004) @ R(roll, 'Y')
          @ S(1.0, 0.6, 1.0) @ R(math.pi / 2, 'Y'))


def arc(b, mat, x, z, radius, thick, a0, a1, offset=0.004, flat=0.6):
    place = on_face(x, z, offset)
    local = S(1.0, flat, 1.0) @ R(math.pi / 2, 'X')
    b.add(torus(radius, thick, 28, 10, a0, a1), mat, place @ local)
    for a in (a0, a1):
        p = Vector((radius * math.cos(a), 0.0, radius * math.sin(a)))
        b.add(sphere(thick, 10, 5), mat, place @ T(p) @ S(1.0, flat, 1.0))


def build_face(name, m, expr, coll):
    b = MeshBuilder(f'{name}_face_{expr}')
    for side in (-1, 1):
        if expr == 'normal':          # serius: kelopak menutup sepertiga atas
            eye(b, m, side, lid=0.25, roll=-0.06)
            brow(b, m, side, z=0.15, roll=-0.2)
        elif expr == 'kaget':
            eye(b, m, side, rx=0.07, rz=0.095)
            brow(b, m, side, z=0.23, roll=0.15)
        elif expr == 'curiga':        # asimetris
            if side < 0:
                eye(b, m, side, lid=-0.2, roll=0.12)
                brow(b, m, side, z=0.12, roll=-0.32)
            else:
                eye(b, m, side, lid=0.45, roll=-0.05)
                brow(b, m, side, z=0.21, roll=0.05)
        elif expr == 'senang':        # ^ ^
            closed_eye(b, m, side)
            brow(b, m, side, z=0.19, roll=0.12)
        elif expr == 'ngantuk':       # kelopak berat, ujung luar turun
            eye(b, m, side, lid=-0.35, roll=0.14, highlight=False)
            brow(b, m, side, z=0.13, roll=0.14)

    if expr == 'normal':
        line(b, m['mouth'], 0.0, -0.30, 0.07)
    elif expr == 'kaget':
        b.add(sphere(1.0, 20, 10), m['mouth'], on_face(0.0, -0.31) @ S(0.032, 0.02, 0.042))
    elif expr == 'curiga':
        line(b, m['mouth'], 0.04, -0.30, 0.07, roll=-0.18)
    elif expr == 'senang':
        arc(b, m['mouth'], 0.0, -0.26, 0.075, 0.014, math.pi + 0.4, 2 * math.pi - 0.4)
    elif expr == 'ngantuk':
        b.add(sphere(1.0, 16, 8), m['mouth'], on_face(0.03, -0.31) @ S(0.022, 0.015, 0.018))

    obj = b.build(coll)
    obj.location = HEAD_C
    return obj


def build_glasses(name, m, coll):
    b = MeshBuilder(f'{name}_glasses')
    ring_r = 0.095
    for side in (-1, 1):
        X = side * EYE_X
        b.add(torus(ring_r, 0.008, 48, 8), m['glasses'], on_face(X, EYE_Z, 0.05) @ R(math.pi / 2, 'X'))
        # gagang: dari tepi luar lensa menyusuri permukaan kepala sampai di atas telinga
        p0, n0 = head_point(side * (EYE_X + ring_r), EYE_Z)
        start = p0 + n0 * 0.05
        th0 = math.atan2(start.y * HA / HB, abs(start.x))
        pts, nrm = [], []
        for k in range(17):
            u = k / 16
            th = th0 + (0.06 - th0) * u
            z = EYE_Z + (0.06 - EYE_Z) * u
            p, n = head_surface(th, z)
            p = Vector((side * p.x, p.y, p.z))
            n = Vector((side * n.x, n.y, n.z))
            pts.append(p + n * (0.05 + (0.014 - 0.05) * _sstep(u * 2.5)))
            nrm.append(n)
        pts[0] = start
        b.add(sweep(pts, nrm, 0.013, 0.013, 10), m['glasses'])   # gagang mulus tanpa sambungan
        b.add(sphere(0.012, 10, 5), m['glasses'], T(pts[-1]))   # ujung di atas telinga
    # jembatan kecil & rendah, sejajar tengah lensa (tidak terbaca sebagai alis)
    rr = 0.308
    half = math.asin((EYE_X - ring_r) / rr)
    bp, bn = head_point(0.0, EYE_Z)
    ctr = bp + bn * 0.055 + Vector((0, 0, 0.012 - rr))
    b.add(torus(rr, 0.0065, 24, 6, math.pi / 2 - half, math.pi / 2 + half), m['glasses'],
          T(ctr) @ R(math.pi / 2, 'X'))
    obj = b.build(coll)
    obj.location = HEAD_C
    obj.visible_shadow = False
    return obj


# ------------------------------------------------------------ kepala & rambut
FRECKLES = [(0.25, -0.16), (0.29, -0.12), (0.32, -0.18), (0.27, -0.21), (0.22, -0.13)]


def build_head(name, m, coll, freckles=True):
    b = MeshBuilder(f'{name}_head')
    b.add(head_lathe(), m['skin'])
    for side in (-1, 1):
        b.add(sphere(0.11, 24, 12), m['skin'], T(side * HA * 1.0, 0.03, -0.07) @ S(0.55, 0.8, 1.0))
        if freckles:
            for fx, fz in FRECKLES:
                b.add(sphere(0.011, 8, 4), m['freckle'], on_face(side * fx, fz, -0.003) @ S(1, 0.5, 1))
    b.add(sphere(0.035, 16, 8), m['skin'], on_face(0.0, -0.17, -0.008) @ S(1.1, 0.9, 0.95))
    obj = b.build(coll)
    obj.location = HEAD_C
    return obj


def head_surface(theta, z):
    """Titik & normal permukaan kepala pada sudut horizontal theta (0 = samping kiri +X,
    pi/2 = belakang) dan tinggi z (relatif pusat kepala)."""
    s = 1.0 - TAPER * z / HC
    r = HA * s * math.sqrt(max(0.0, 1.0 - (z / HC) ** 2))
    p = Vector((r * math.cos(theta), r * math.sin(theta) * HB / HA, z))
    e = 1e-3
    g = Vector(((head_f(p + Vector((e, 0, 0))) - head_f(p - Vector((e, 0, 0)))),
                (head_f(p + Vector((0, e, 0))) - head_f(p - Vector((0, e, 0)))),
                (head_f(p + Vector((0, 0, e))) - head_f(p - Vector((0, 0, e))))))
    return p, g.normalized()


def _sstep(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def build_hair(name, m, coll, thick=0.05):
    """Rambut pendek bervolume: dari pelipis (terlihat dari depan di bawah topi) melingkar ke
    tengkuk. Ketebalan menipis halus ke tepi sehingga ujungnya membulat, bukan blok."""
    a0, a1 = -0.34, math.pi + 0.34
    z_top = 0.5
    nth, nt = 72, 16

    def edge(th):   # batas bawah: di atas telinga di samping, membulat turun di tengkuk
        return 0.07 - 0.24 * max(0.0, math.sin(th)) ** 1.6

    bm = bmesh.new()
    outer, inner = [], []
    for i in range(nth + 1):
        th = a0 + (a1 - a0) * i / nth
        e0 = edge(th)
        taper_side = _sstep((th - a0) / 0.25) * _sstep((a1 - th) / 0.25)
        ro, ri = [], []
        for j in range(nt + 1):
            t = j / nt
            z = e0 + (z_top - e0) * t
            p, n = head_surface(th, z)
            h = thick * _sstep(t / 0.35) * (0.35 + 0.65 * taper_side)
            ro.append(bm.verts.new(p + n * (0.004 + h)))
            ri.append(bm.verts.new(p - n * 0.012))
        outer.append(ro)
        inner.append(ri)
    for i in range(nth):
        for j in range(nt):
            bm.faces.new((outer[i][j], outer[i + 1][j], outer[i + 1][j + 1], outer[i][j + 1]))
            bm.faces.new((inner[i][j + 1], inner[i + 1][j + 1], inner[i + 1][j], inner[i][j]))
    for i in range(nth):  # tepi bawah & atas
        bm.faces.new((inner[i][0], inner[i + 1][0], outer[i + 1][0], outer[i][0]))
        bm.faces.new((outer[i][nt], outer[i + 1][nt], inner[i + 1][nt], inner[i][nt]))
    for i in (0, nth):    # ujung depan (pelipis)
        for j in range(nt):
            bm.faces.new((outer[i][j], outer[i][j + 1], inner[i][j + 1], inner[i][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        f.smooth = True
    b = MeshBuilder(f'{name}_hair')
    b.add(bm, m['hair'])
    obj = b.build(coll)
    obj.location = HEAD_C
    mod = obj.modifiers.new('Subdivision', 'SUBSURF')
    mod.levels, mod.render_levels = 1, 2
    return obj


# ------------------------------------------------------------ topi
def _brim(b, mat, r_in, r_out, front=-0.06, back=0.08, side=0.03, thick=0.022, depth=0.92):
    loop = [(r_in, -thick / 2), (r_out, -thick / 2), (r_out + thick / 2, 0.0),
            (r_out, thick / 2), (r_in, thick / 2), (r_in, -thick / 2)]
    bm = lathe(loop, 128)
    for v in bm.verts:
        x, y, z = v.co
        r = math.hypot(x, y)
        t = max(0.0, (r - r_in) / (r_out - r_in)) ** 2
        s = y / max(r, 1e-6)  # sin theta: -1 depan, +1 belakang
        z += t * (front * max(0.0, -s) + back * max(0.0, s) + side * (1 - s * s))
        v.co = Vector((x, y * depth, z))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    b.add(bm, mat)


def _band(b, m, r=0.418, depth=0.94):
    bm = lathe([(r, 0.012), (r + 0.003, 0.045), (r, 0.08)], 96)
    for v in bm.verts:
        v.co.y *= depth
    b.add(bm, m['band'])
    b.add(rounded_box(0.035, 0.07, 0.06, 0.015), m['band'], T(r - 0.005, 0.06, 0.045) @ R(0.3, 'Z'))


def build_hat(name, m, coll, kind='fedora'):
    if kind == 'none':
        return None
    b = MeshBuilder(f'{name}_hat_{kind}')
    if kind == 'fedora':
        crown = smooth_profile([(0.405, 0.0), (0.41, 0.06), (0.40, 0.15), (0.375, 0.24),
                                (0.32, 0.29), (0.2, 0.315), (0.0, 0.32)], 4)
        bm = lathe(crown, 96)
        for v in bm.verts:
            v.co.y *= 0.94
            f = min(1.0, max(0.0, (v.co.z - 0.1) / 0.2))
            f = f * f * (3 - 2 * f)
            if v.co.y < 0:   # pinch depan
                v.co.x *= 1 - 0.24 * f * min(1.0, -v.co.y / 0.36)
            v.co.z -= 0.055 * f * math.exp(-(v.co.x / 0.075) ** 2) * min(1.0, v.co.z / 0.25)  # lekuk tengah
        b.add(bm, m['hat'])
        _band(b, m)
        _brim(b, m['hat'], 0.38, 0.70, front=-0.06, back=0.085, side=0.03)
        place = T(0, 0, HAT_BASE) @ R(0.03, 'X') @ R(0.05, 'Y')
    elif kind == 'porkpie':
        crown = smooth_profile([(0.405, 0.0), (0.405, 0.16), (0.39, 0.24), (0.30, 0.265),
                                (0.24, 0.25), (0.18, 0.265), (0.0, 0.265)], 4)
        bm = lathe(crown, 96)
        for v in bm.verts:
            v.co.y *= 0.94
        b.add(bm, m['hat'])
        _band(b, m)
        _brim(b, m['hat'], 0.38, 0.60, front=-0.01, back=0.03, side=0.035)
        place = T(0, 0, HAT_BASE) @ R(0.04, 'Y')
    elif kind == 'flatcap':
        prof = smooth_profile([(0.43, 0.0), (0.47, 0.05), (0.46, 0.13), (0.39, 0.23), (0.22, 0.29),
                               (0.0, 0.30)], 4)
        bm = lathe(prof, 96)
        for v in bm.verts:   # depan memanjang & turun ala newsboy
            if v.co.y < 0:
                v.co.y *= 1.2
                v.co.z -= 0.06 * (-v.co.y / 0.5) * min(1.0, v.co.z / 0.1 + 0.3)
        b.add(bm, m['hat'])
        b.add(cut_sphere(0.0, 'below', 64, 6), m['hat'],
              T(0, -0.40, 0.01) @ R(-0.22, 'X') @ S(0.37, 0.26, 0.025) @ R(-math.pi / 2, 'X'))
        b.add(sphere(0.03, 12, 6), m['hat'], T(0, 0, 0.30) @ S(1, 1, 0.5))
        place = T(0, 0, HAT_BASE - 0.02) @ R(0.06, 'X')
    elif kind == 'beanie':   # polos, tanpa rib, marun gelap
        b.add(cut_sphere(0.0, 'above', 72, 18), m['hat'], S(0.475, 0.455, 0.42))
        b.add(torus(0.48, 0.055, 96, 14), m['hat'], T(0, 0, 0.035) @ S(1.0, 0.95, 1.0))
        place = T(0, 0, HAT_BASE - 0.04)
    obj = b.build(coll)
    obj.data.transform(place)
    n = fit_outside_head(obj.data, 0.08)
    print(f'[topi] {obj.name}: {n} verteks didorong keluar dari kepala')
    obj.location = HEAD_C
    mod = obj.modifiers.new('Subdivision', 'SUBSURF')
    mod.levels, mod.render_levels = 1, 2
    return obj


# ------------------------------------------------------------ badan (trench coat A-line)
COAT_PROFILE = [(0.0, 0.44), (0.50, 0.44), (0.535, 0.455), (0.525, 0.52), (0.485, 0.64),
                (0.445, 0.76), (0.415, 0.86), (0.40, 0.95), (0.395, 1.03), (0.37, 1.10),
                (0.33, 1.16), (0.26, 1.22), (0.16, 1.28), (0.0, 1.31)]


def coat_r(z):
    pts = COAT_PROFILE[1:-1]
    for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
        if z0 <= z <= z1:
            t = (z - z0) / (z1 - z0) if z1 > z0 else 0
            return r0 + (r1 - r0) * t
    return pts[-1][0]


def coat_front(x, z, out=0.0):
    r = coat_r(z) + out
    return Vector((x, -COAT_DEPTH * math.sqrt(max(r * r - x * x, 1e-4)), z))


def coat_normal(p):
    return Vector((p.x, p.y / COAT_DEPTH ** 2, 0.0)).normalized()


def _scarf_tail(add, m, xs, zs, out, width=0.13, thick=0.045, fringe=True):
    path = [coat_front(x, z, out) for x, z in zip(xs, zs)]
    normals = [coat_normal(p) for p in path]
    add(sweep(path, normals, width, thick, 16), m['scarf'], tag='torso')
    if fringe:
        end, t = path[-1], (path[-1] - path[-2]).normalized()
        bvec = t.cross(normals[-1]).normalized()
        for i in range(5):
            p0 = end + bvec * (i - 2) * 0.024
            add(capsule_between(p0, p0 + t * 0.05, 0.008, 8, 2), m['scarf'], tag='torso')


def build_body(name, m, coll):
    b = MeshBuilder(f'{name}_body')
    add = b.add
    add(lathe(smooth_profile(COAT_PROFILE, 3), 72), m['coat'], S(1.0, COAT_DEPTH, 1.0), tag='torso')
    bz = 0.90
    add(torus(coat_r(bz) + 0.006, 0.03, 72, 10), m['coat_dark'], T(0, 0, bz) @ S(1.0, COAT_DEPTH, 1.0),
        tag='torso')
    add(rounded_box(0.1, 0.03, 0.075, 0.015), m['buckle'], T(coat_front(0.0, bz, 0.035)), tag='torso')
    add(rounded_box(0.05, 0.02, 0.15, 0.012), m['coat_dark'],
        T(coat_front(0.09, bz - 0.06, 0.03)) @ R(0.15, 'Y'), tag='torso')
    pts = [coat_front(0.035, z, 0.004) for z in (0.45, 0.58, 0.71, 0.84)]
    for p0, p1 in zip(pts, pts[1:]):
        add(capsule_between(p0, p1, 0.006, 8, 2), m['coat_dark'], tag='torso')
    for z in (0.62, 0.74, 0.99):
        for x in (-0.11, 0.11):
            add(sphere(0.022, 12, 6), m['button'], T(coat_front(x, z, 0.004)) @ S(1, 0.6, 1), tag='torso')
    for side in (-1, 1):
        c = coat_front(side * 0.09, 1.08, 0.012)
        add(rounded_box(0.08, 0.02, 0.22, 0.02), m['coat_dark'],
            T(c) @ R(side * 0.5, 'Y') @ R(-0.3, 'X'), tag='torso')
        add(rounded_box(0.13, 0.075, 0.022, 0.011), m['coat_dark'],
            T(side * 0.235, 0.0, 1.19) @ R(-side * 0.62, 'Y'), tag='torso')
    # kerah berdiri, terbuka di depan, berada di luar syal
    loop = [(0.32, 1.19), (0.41, 1.40), (0.43, 1.40), (0.34, 1.19), (0.32, 1.19)]
    gap = 0.55
    bm = lathe(loop, 56, -math.pi / 2 + gap, -math.pi / 2 + math.tau - gap)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    add(bm, m['coat'], S(1.0, 0.85, 1.0), tag='torso')
    # syal: lilitan halus + simpul bulat + dua ujung melengkung mengikuti badan
    add(torus(0.215, 0.08, 64, 18), m['scarf'], T(0, 0, 1.25) @ S(1.0, 0.9, 0.9), tag='torso')
    add(sphere(1.0, 32, 16), m['scarf'], T(0.085, -0.255, 1.19) @ S(0.085, 0.065, 0.08), tag='torso')
    n = 9
    _scarf_tail(add, m, [0.05] * n, [1.15 - 0.23 * i / (n - 1) for i in range(n)],
                0.02, width=0.11, fringe=False)
    _scarf_tail(add, m, [0.10 + 0.07 * i / (n - 1) for i in range(n)],
                [1.16 - 0.38 * i / (n - 1) for i in range(n)], 0.045)
    add(capsule_between((0, 0, 1.08), (0, 0, 1.3), 0.11), m['skin'], tag='neck')
    for side in (-1, 1):
        s, e, h, d = arm_points(side)
        tg = 'arm.' + ('L' if side > 0 else 'R')
        add(capsule_between(s, e, 0.11), m['coat'], tag=tg)
        f_end = e + d * FORE_LEN
        add(capsule_between(e, f_end, 0.105), m['coat'], tag=tg)
        add(torus(0.105, 0.026, 28, 8), m['coat_dark'],
            T(f_end - d * 0.04) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4(), tag=tg)
    for side in (-1, 1):
        tg = 'leg.' + ('L' if side > 0 else 'R')
        hip = Vector((side * HIP.x, HIP.y, HIP.z))
        ank = Vector((side * ANKLE.x, ANKLE.y, ANKLE.z))
        add(capsule_between(hip, ank, LEG_R), m['pants'], tag=tg)
        sx = side * 0.18
        add(capsule_between((sx, 0, 0.12), (sx, 0, 0.27), 0.142), m['boots'], tag=tg)
        add(torus(0.142, 0.02, 32, 8), m['boots'], T(sx, 0, 0.30), tag=tg)
        add(rounded_box(0.26, 0.40, 0.15, 0.07), m['boots'], T(sx, -0.07, 0.09), tag=tg)
        add(rounded_box(0.28, 0.42, 0.045, 0.02), m['sole'], T(sx, -0.07, 0.022), tag=tg)
        add(rounded_box(0.24, 0.09, 0.06, 0.02), m['sole'], T(sx, 0.08, 0.03), tag=tg)
    obj = b.build(coll)
    return obj, b.vtags


# ------------------------------------------------------------ tangan & properti
def build_hand(name, m, coll, side, shape):
    sfx = 'L' if side > 0 else 'R'
    b = MeshBuilder(f'{name}_hand_{sfx}_{shape}')
    _, _, h, _ = arm_points(side)
    back, fwd, d = hand_axes(side)
    F = _frame(back, fwd * side, d)   # rotasi murni (determinan +1)
    if shape == 'mitten':
        b.add(sphere(1.0, 32, 16), m['skin'], T(h) @ F @ S(0.072, 0.092, 0.118))
        t0 = h + fwd * 0.06 - back * 0.02 - d * 0.02
        b.add(capsule_between(t0, t0 + fwd * 0.02 + d * 0.06 - back * 0.015, 0.031, 16, 4), m['skin'])
    else:  # kepalan + SATU telunjuk lurus; jempol menempel di sisi kepalan (tidak menonjol)
        b.add(sphere(1.0, 32, 16), m['skin'], T(h) @ F @ S(0.078, 0.088, 0.095))
        f0 = h + fwd * 0.045 + d * 0.06
        b.add(capsule_between(f0, f0 + d * 0.11, 0.026, 16, 4), m['skin'])
        b.add(sphere(1.0, 16, 8), m['skin'], T(h + fwd * 0.07 - back * 0.025 - d * 0.01) @ F
              @ S(0.026, 0.024, 0.045))
    return b.build(coll)


def build_notebook(name, m, coll, side=1):
    """Buku catatan terbuka di telapak tangan kiri (tampil lewat rig['prop_buku'])."""
    b = MeshBuilder(f'{name}_prop_buku')
    _, _, h, _ = arm_points(side)
    back, fwd, d = hand_axes(side)
    F = _frame(d, fwd, -back)   # X = punggung buku, Y = melebar, Z = keluar dari telapak
    c = h - back * 0.105
    for s in (-1, 1):
        half = T(c) @ F @ T(0, s * 0.07, 0) @ R(s * 0.22, 'X')
        half = half @ S(1.3, 1.3, 1.0) @ T(0, s * 0.012, 0)
        b.add(rounded_box(0.21, 0.14, 0.014, 0.006), m['book'], half)
        b.add(rounded_box(0.195, 0.128, 0.012, 0.004), m['page'], half @ T(0, 0, 0.012))
        for i in range(4):
            b.add(capsule(0.0035, 0.1, 6, 2), m['lid'],
                  half @ T(0.06 - i * 0.035, 0.0, 0.0195) @ R(math.pi / 2, 'X'))
    return b.build(coll)


# ------------------------------------------------------------ driver tampil/sembunyi
def _drive_visibility(obj, rig, prop, idx):
    """Objek tampil hanya saat rig[prop] == idx (lewat skala, stabil untuk render & animasi)."""
    for i in range(3):
        fc = obj.driver_add('scale', i)
        drv = fc.driver
        drv.type = 'SCRIPTED'
        var = drv.variables.new()
        var.name = 'e'
        var.type = 'SINGLE_PROP'
        var.targets[0].id_type = 'OBJECT'
        var.targets[0].id = rig
        var.targets[0].data_path = f'["{prop}"]'
        drv.expression = f'1 if e == {idx} else 0'
        if not drv.is_simple_expression:
            print(f'[peringatan] driver {obj.name} bukan simple expression')


def _int_prop(rig, prop, options, default=0):
    rig[prop] = default
    rig.id_properties_ui(prop).update(min=0, max=len(options) - 1, description=' / '.join(
        f'{i}={o}' for i, o in enumerate(options)))


def set_expression(rig, expression):
    idx = EXPRESSIONS.index(expression) if isinstance(expression, str) else int(expression)
    rig['expression'] = idx
    rig.update_tag()
    bpy.context.view_layer.update()


def set_hand(rig, side, shape):
    rig[f'hand_{side}'] = HAND_SHAPES.index(shape) if isinstance(shape, str) else int(shape)
    rig.update_tag()
    bpy.context.view_layer.update()


def set_prop(rig, prop, on):
    rig[f'prop_{prop}'] = 1 if on else 0
    rig.update_tag()
    bpy.context.view_layer.update()


# ------------------------------------------------------------ API utama
def make_character(name, coat_color='#C8B48F', hat_color='#3E3F42', scarf_color='#6E1F2B',
                   pants_color='#3B2F28', expression='normal', glasses=True, hat='fedora',
                   band_color='#6E1F2B', skin='#E9C09F', hair='#2B211C', boots='#4A3022',
                   freckles=True, location=(0, 0, 0), parent_collection=None, mark_asset=True):
    """Membuat satu karakter lengkap dalam Collection sendiri. Mengembalikan objek rig."""
    parent_collection = parent_collection or bpy.context.scene.collection
    coll = bpy.data.collections.new(name)
    parent_collection.children.link(coll)

    m = materials.make_palette(name, coat_color, hat_color, scarf_color, pants_color,
                               band=band_color, skin=skin, hair=hair, boots=boots)
    rig = rigmod.build_armature(name, coll)

    body, vtags = build_body(name, m, coll)
    head = build_head(name, m, coll, freckles=freckles)
    faces = [build_face(name, m, e, coll) for e in EXPRESSIONS]
    head_parts = faces + [build_hair(name, m, coll)]
    hat_obj = build_hat(name, m, coll, hat)
    if hat_obj:
        head_parts.append(hat_obj)
    if glasses:
        head_parts.append(build_glasses(name, m, coll))
    hands = {(side, shape): build_hand(name, m, coll, side, shape)
             for side in (1, -1) for shape in HAND_SHAPES}
    book = build_notebook(name, m, coll)

    bpy.context.view_layer.update()
    rigmod.skin_auto(rig, body, vtags)
    rigmod.parent_to_bone(head, rig, 'head')
    for o in head_parts:
        rigmod.parent_keep(o, head)
    for (side, shape), o in hands.items():
        rigmod.parent_to_bone(o, rig, 'lower_arm.' + ('L' if side > 0 else 'R'))
    rigmod.parent_to_bone(book, rig, 'lower_arm.L')

    _int_prop(rig, 'expression', EXPRESSIONS)
    for i, f in enumerate(faces):
        _drive_visibility(f, rig, 'expression', i)
    for sfx in ('L', 'R'):
        _int_prop(rig, f'hand_{sfx}', HAND_SHAPES)
    for (side, shape), o in hands.items():
        _drive_visibility(o, rig, 'hand_' + ('L' if side > 0 else 'R'), HAND_SHAPES.index(shape))
    _int_prop(rig, 'prop_buku', ['sembunyi', 'tampil'])
    _drive_visibility(book, rig, 'prop_buku', 1)
    set_expression(rig, expression)

    rig.location = location
    coll.instance_offset = Vector(location)
    if mark_asset:
        coll.asset_mark()
        coll.asset_data.description = (f'Narator detektif chibi {name}. Ekspresi: rig["expression"] '
                                       f'({", ".join(EXPRESSIONS)}); tangan: rig["hand_L"/"hand_R"] '
                                       f'(0 mitten, 1 tunjuk); properti: rig["prop_buku"]')
        for tag in ('chibi', 'detektif', 'karakter', 'rig'):
            coll.asset_data.tags.new(tag, skip_if_exists=True)
    bpy.context.view_layer.update()
    return rig
