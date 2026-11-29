"""Primitif mesh prosedural (bmesh) untuk karakter chibi.

Semua primitif dibuat dengan normal menghadap ke luar, lalu digabung
ke satu MeshBuilder per objek agar jumlah objek tetap sedikit.
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

TAU = math.tau


# ---------------------------------------------------------------- matriks
def T(x, y=0.0, z=0.0):
    v = Vector(x) if not isinstance(x, (int, float)) else Vector((x, y, z))
    return Matrix.Translation(v)


def S(x, y=None, z=None):
    if y is None:
        y = z = x
    return Matrix.Diagonal((x, y, z, 1.0))


def R(angle, axis):
    return Matrix.Rotation(angle, 4, axis)


def rot_to(direction, up=(0, 0, 1)):
    """Matriks rotasi yang memutar sumbu `up` ke arah `direction`."""
    return Vector(up).rotation_difference(Vector(direction).normalized()).to_matrix().to_4x4()


# ---------------------------------------------------------------- primitif
def lathe(profile, segs=40, a0=0.0, a1=TAU):
    """Permukaan putar dari profil (r, z) yang disusun dari bawah ke atas.

    a0..a1 < 2π menghasilkan putaran parsial (mis. kerah yang terbuka di depan).
    """
    bm = bmesh.new()
    full = abs((a1 - a0) - TAU) < 1e-6
    n = segs if full else segs + 1
    rings = []
    for r, z in profile:
        if r < 1e-6:
            rings.append([bm.verts.new((0.0, 0.0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(a0 + (a1 - a0) * i / segs),
                                        r * math.sin(a0 + (a1 - a0) * i / segs), z))
                          for i in range(n)])
    for a, b in zip(rings, rings[1:]):
        if len(a) == 1 and len(b) == 1:
            continue
        for i in range(segs):
            j = (i + 1) % n
            if len(a) == 1:
                bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    return bm


def sphere(r=1.0, segs=40, rings=20):
    prof = [(r * math.cos(a), r * math.sin(a))
            for a in (-math.pi / 2 + math.pi * k / rings for k in range(rings + 1))]
    prof[0] = (0.0, -r)
    prof[-1] = (0.0, r)
    return lathe(prof, segs)


def half_sphere_bottom(r=1.0, segs=40, rings=10):
    """Setengah bola bawah dengan tutup datar di atas (untuk mulut terbuka, mata ngantuk)."""
    prof = [(r * math.cos(a), r * math.sin(a))
            for a in (-math.pi / 2 + (math.pi / 2) * k / rings for k in range(rings + 1))]
    prof[0] = (0.0, -r)
    prof.append((0.0, 0.0))
    return lathe(prof, segs)


def cut_sphere(h, keep='below', segs=32, rings=12):
    """Bola satuan yang dipotong datar di z = h (-1..1). keep='below' atau 'above'."""
    lim = math.asin(max(-0.999, min(0.999, h)))
    if keep == 'below':
        angs = [-math.pi / 2 + (lim + math.pi / 2) * k / rings for k in range(rings + 1)]
        prof = [(math.cos(a), math.sin(a)) for a in angs]
        prof[0] = (0.0, -1.0)
        prof.append((0.0, h))
    else:
        angs = [lim + (math.pi / 2 - lim) * k / rings for k in range(rings + 1)]
        prof = [(0.0, h)] + [(math.cos(a), math.sin(a)) for a in angs]
        prof[-1] = (0.0, 1.0)
    return lathe(prof, segs)


def smooth_profile(pts, sub=4):
    """Haluskan profil (r, z) dengan Catmull-Rom agar hasil lathe tidak bersegi."""
    out = []
    n = len(pts)
    for i in range(n - 1):
        p0 = Vector(pts[max(i - 1, 0)])
        p1, p2 = Vector(pts[i]), Vector(pts[i + 1])
        p3 = Vector(pts[min(i + 2, n - 1)])
        for k in range(sub):
            t = k / sub
            t2, t3 = t * t, t * t * t
            p = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
                       + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
            out.append((max(p.x, 0.0), p.y))
    out.append(tuple(pts[-1]))
    return out


def sweep(path, normals, width, thick, segs=16):
    """Pita/strip bertampang elips yang menyusuri `path` (mis. ujung syal yang mengikuti badan).
    `normals` = arah 'atas' tebal strip di tiap titik (biasanya normal permukaan badan)."""
    bm = bmesh.new()
    rings = []
    for i, p in enumerate(path):
        p = Vector(p)
        t = (Vector(path[min(i + 1, len(path) - 1)]) - Vector(path[max(i - 1, 0)])).normalized()
        n = Vector(normals[i]).normalized()
        b = t.cross(n).normalized()
        n = b.cross(t).normalized()
        ring = []
        for k in range(segs):
            a = TAU * k / segs
            ring.append(bm.verts.new(p + b * (width / 2) * math.cos(a) + n * (thick / 2) * math.sin(a)))
        rings.append(ring)
    for a, c in zip(rings, rings[1:]):
        for k in range(segs):
            j = (k + 1) % segs
            bm.faces.new((a[k], a[j], c[j], c[k]))
    for ring in (rings[0], rings[-1]):
        ctr = bm.verts.new(sum((v.co for v in ring), Vector()) / len(ring))
        for k in range(segs):
            bm.faces.new((ring[k], ring[(k + 1) % segs], ctr))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def capsule(r, length, segs=32, rings=8):
    """Kapsul sepanjang sumbu Z, panjang total = length + 2r, berpusat di origin."""
    h = length / 2
    prof = []
    for k in range(rings + 1):
        a = -math.pi / 2 + (math.pi / 2) * k / rings
        prof.append((r * math.cos(a), -h + r * math.sin(a)))
    for k in range(rings + 1):
        a = (math.pi / 2) * k / rings
        prof.append((r * math.cos(a), h + r * math.sin(a)))
    prof[0] = (0.0, -h - r)
    prof[-1] = (0.0, h + r)
    return lathe(prof, segs)


def capsule_between(p1, p2, r, segs=32, rings=8):
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    bm = capsule(r, d.length, segs, rings)
    return bm, T((p1 + p2) / 2) @ rot_to(d)


def torus(major, minor, segs=48, rsegs=14, a0=0.0, a1=TAU):
    """Torus di bidang XY mengelilingi sumbu Z. Busur parsial dibiarkan terbuka."""
    bm = bmesh.new()
    full = abs((a1 - a0) - TAU) < 1e-6
    n = segs if full else segs + 1
    grid = []
    for i in range(n):
        u = a0 + (a1 - a0) * i / segs
        ring = []
        for j in range(rsegs):
            v = TAU * j / rsegs
            rr = major + minor * math.cos(v)
            ring.append(bm.verts.new((rr * math.cos(u), rr * math.sin(u), minor * math.sin(v))))
        grid.append(ring)
    for i in range(segs):
        a, b = grid[i], grid[(i + 1) % n]
        for j in range(rsegs):
            k = (j + 1) % rsegs
            bm.faces.new((a[j], b[j], b[k], a[k]))
    return bm


def rounded_box(sx, sy, sz, radius, segments=4):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=radius, offset_type='OFFSET',
                    segments=segments, profile=0.5, affect='EDGES', clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


# ---------------------------------------------------------------- builder
class MeshBuilder:
    """Mengumpulkan banyak primitif menjadi satu mesh multi-material."""

    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.mats = []
        self.vtags = []  # tag bagian tubuh per verteks (untuk membersihkan bobot skinning)

    def _mat_index(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def add(self, src, mat, matrix=None, smooth=True, tag=None):
        if isinstance(src, tuple):  # (bmesh, matrix) dari capsule_between
            src, base = src
            matrix = base if matrix is None else matrix @ base
        if matrix is not None:
            src.transform(matrix)
        idx = self._mat_index(mat)
        vmap = {v: self.bm.verts.new(v.co) for v in src.verts}
        self.vtags.extend([tag] * len(vmap))
        for f in src.faces:
            try:
                nf = self.bm.faces.new([vmap[v] for v in f.verts])
            except ValueError:
                continue
            nf.material_index = idx
            nf.smooth = smooth
        src.free()
        return self

    def build(self, collection):
        me = bpy.data.meshes.new(self.name)
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        obj = bpy.data.objects.new(self.name, me)
        collection.objects.link(obj)
        return obj
