"""Material clay/matte berbasis Principled BSDF."""
import bpy


def hex_lin(h):
    """'#RRGGBB' (sRGB) -> RGBA linear untuk input node."""
    h = h.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def _set(bsdf, name, value):
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = value


def _new_material(name):
    mat = bpy.data.materials.new(name)
    if mat.node_tree is None and hasattr(mat, 'use_nodes'):
        mat.use_nodes = True
    return mat


def principled(name, color, rough=0.85, sheen=0.0, subsurface=0.0, coat=0.0,
               emission=0.0, spec=0.35):
    mat = _new_material(name)
    bsdf = mat.node_tree.nodes['Principled BSDF']
    _set(bsdf, 'Base Color', hex_lin(color))
    _set(bsdf, 'Roughness', rough)
    _set(bsdf, 'Specular IOR Level', spec)
    if sheen:
        _set(bsdf, 'Sheen Weight', sheen)
        _set(bsdf, 'Sheen Roughness', 0.6)
    if subsurface:
        _set(bsdf, 'Subsurface Weight', subsurface)
        _set(bsdf, 'Subsurface Radius', (1.0, 0.45, 0.3))
        _set(bsdf, 'Subsurface Scale', 0.05)
    if coat:
        _set(bsdf, 'Coat Weight', coat)
        _set(bsdf, 'Coat Roughness', 0.15)
    if emission:
        _set(bsdf, 'Emission Color', hex_lin(color))
        _set(bsdf, 'Emission Strength', emission)
    mat.diffuse_color = hex_lin(color)  # warna di viewport solid
    return mat


def skin_with_blush(name, skin, blush, head_radius, strength=0.7):
    """Kulit dengan blush pipi lembut berbasis koordinat objek kepala (origin = pusat kepala).

    Blush dihitung dari jarak ke titik pipi (|x| dicerminkan), jadi tidak perlu tekstur.
    """
    mat = principled(name, skin, rough=0.7, subsurface=0.12)
    nt = mat.node_tree
    n, l = nt.nodes, nt.links
    bsdf = n['Principled BSDF']
    r = head_radius
    cheek = (0.58 * r, -0.74 * r, -0.28 * r)

    tc = n.new('ShaderNodeTexCoord')
    sep = n.new('ShaderNodeSeparateXYZ')
    ab = n.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'
    comb = n.new('ShaderNodeCombineXYZ')
    dist = n.new('ShaderNodeVectorMath'); dist.operation = 'DISTANCE'
    dist.inputs[1].default_value = cheek
    mr = n.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
    mr.inputs['From Min'].default_value = 0.05 * r
    mr.inputs['From Max'].default_value = 0.30 * r
    mr.inputs['To Min'].default_value = strength
    mr.inputs['To Max'].default_value = 0.0
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    a_in = next(s for s in mix.inputs if s.identifier == 'A_Color')
    b_in = next(s for s in mix.inputs if s.identifier == 'B_Color')
    out = next(s for s in mix.outputs if s.identifier == 'Result_Color')
    a_in.default_value = hex_lin(skin)
    b_in.default_value = hex_lin(blush)

    l.new(tc.outputs['Object'], sep.inputs[0])
    l.new(sep.outputs['X'], ab.inputs[0])
    l.new(ab.outputs[0], comb.inputs['X'])
    l.new(sep.outputs['Y'], comb.inputs['Y'])
    l.new(sep.outputs['Z'], comb.inputs['Z'])
    l.new(comb.outputs[0], dist.inputs[0])
    l.new(dist.outputs['Value'], mr.inputs['Value'])
    l.new(mr.outputs['Result'], mix.inputs['Factor'])
    l.new(out, bsdf.inputs['Base Color'])
    return mat


def shade(h, f):
    """Gelapkan (f<1) atau terangkan (f>1) warna hex sRGB."""
    h = h.lstrip('#')
    c = [min(255, int(int(h[i:i + 2], 16) * f)) for i in (0, 2, 4)]
    return '#%02X%02X%02X' % tuple(c)


SKIN = '#E9C09F'
HAIR = '#2B211C'
MAROON = '#6E1F2B'


def make_palette(prefix, coat, hat, scarf, pants, band=MAROON, skin=SKIN, hair=HAIR,
                 boots='#4A3022'):
    """Set material lengkap untuk satu karakter detektif (palet monokrom + 1 aksen)."""
    p = lambda n: f'{prefix}_{n}'
    return {
        'skin': principled(p('skin'), skin, rough=0.7, subsurface=0.1),
        'freckle': principled(p('freckle'), shade(skin, 0.72), rough=0.75),
        'hair': principled(p('hair'), hair, rough=0.9),
        'hat': principled(p('hat'), hat, rough=0.88, sheen=0.4),
        'band': principled(p('band'), band, rough=0.6, sheen=0.3),
        'coat': principled(p('coat'), coat, rough=0.85, sheen=0.25),
        'coat_dark': principled(p('coat_dark'), shade(coat, 0.78), rough=0.85, sheen=0.25),
        'button': principled(p('button'), '#2E2420', rough=0.45),
        'buckle': principled(p('buckle'), '#6B6253', rough=0.4),
        'scarf': principled(p('scarf'), scarf, rough=0.85, sheen=0.12),
        'pants': principled(p('pants'), pants, rough=0.9, sheen=0.2),
        'boots': principled(p('boots'), boots, rough=0.55, coat=0.15),
        'sole': principled(p('sole'), '#1E1A17', rough=0.8),
        'glasses': principled(p('glasses'), '#1A1716', rough=0.35),
        'eye_black': principled(p('eye_black'), '#141210', rough=0.25, coat=0.6),
        'eye_white': principled(p('eye_white'), '#FFFFFF', rough=0.4, emission=0.1),
        'lid': principled(p('lid'), shade(skin, 0.55), rough=0.8),
        'lid_skin': principled(p('lid_skin'), shade(skin, 0.93), rough=0.7, subsurface=0.1),
        'book': principled(p('book'), '#4A3326', rough=0.7),
        'page': principled(p('page'), '#EFE6D2', rough=0.9),
        'brow': principled(p('brow'), hair, rough=0.85),
        'mouth': principled(p('mouth'), '#4A2A26', rough=0.6),
    }
