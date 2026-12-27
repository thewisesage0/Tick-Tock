"""Tick Tock watches, modelled from scratch. 1 unit = 10 mm. +Y is 12 o'clock, +Z points at the viewer."""
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix

pi, tau = math.pi, math.tau
HERE = os.path.dirname(os.path.abspath(__file__))
BAL = (0.0, -0.80)          # centre of the open balance wheel, and of the ripples on the dial
RIPPLE = .26
P = {}                      # part name -> list of objects


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global FONT
    P.clear(); MATS.clear(); FONT = None


# ---------------------------------------------------------------- materials
MATS = {}


def mat(name, color, metal=1.0, rough=0.2, aniso=0.0, tangent=None, coat=0.0, bump=None, emit=0.0, spec=0.5, trans=0.0):
    """bump: (kind, scale, strength) with kind in ripple | stripes | brush-x | brush-r | leather | perlage | rubber"""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Anisotropic'].default_value = aniso
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.03
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Transmission Weight'].default_value = trans
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = emit
    if tangent:
        t = n.new('ShaderNodeTangent'); t.direction_type = 'RADIAL'; t.axis = tangent
        l.new(t.outputs[0], b.inputs['Tangent'])
    if bump:
        kind, scale, strength = bump
        tc = n.new('ShaderNodeTexCoord'); src = tc.outputs['Object']
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = 0.01

        def M(op, a, b2=None, c=None):
            k = n.new('ShaderNodeMath'); k.operation = op
            for i, v in enumerate((a, b2, c)):
                if v is None: continue
                if isinstance(v, (int, float)): k.inputs[i].default_value = v
                else: l.new(v, k.inputs[i])
            return k.outputs[0]
        if kind == 'ripple':
            d = n.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = (BAL[0], BAL[1], 0)
            sep = n.new('ShaderNodeSeparateXYZ'); l.new(src, sep.inputs[0]); com = n.new('ShaderNodeCombineXYZ')
            l.new(sep.outputs[0], com.inputs[0]); l.new(sep.outputs[1], com.inputs[1]); l.new(com.outputs[0], d.inputs[0])
            h = M('SINE', M('MULTIPLY', d.outputs['Value'], tau / scale)); h = M('MULTIPLY_ADD', h, 0.5, 0.5)
        elif kind == 'stripes':
            sep = n.new('ShaderNodeSeparateXYZ'); l.new(src, sep.inputs[0])
            u = M('ADD', M('MULTIPLY', sep.outputs[0], 0.82), M('MULTIPLY', sep.outputs[1], 0.57))
            h = M('PINGPONG', u, scale); h = M('MULTIPLY', M('MULTIPLY', h, h), 14)
        elif kind == 'perlage':
            sep = n.new('ShaderNodeSeparateXYZ'); l.new(src, sep.inputs[0])
            fx = M('SUBTRACT', M('PINGPONG', sep.outputs[0], scale), scale / 2); fy = M('SUBTRACT', M('PINGPONG', sep.outputs[1], scale), scale / 2)
            r = M('SQRT', M('ADD', M('MULTIPLY', fx, fx), M('MULTIPLY', fy, fy))); h = M('SINE', M('MULTIPLY', r, 220))
        else:
            tx = n.new('ShaderNodeTexNoise'); mp = n.new('ShaderNodeMapping'); l.new(src, mp.inputs[0]); l.new(mp.outputs[0], tx.inputs[0])
            tx.inputs['Detail'].default_value = 6
            if kind == 'brush-x': mp.inputs['Scale'].default_value = (1.2, 60, 60); tx.inputs['Scale'].default_value = scale
            elif kind == 'brush-y': mp.inputs['Scale'].default_value = (60, 1.2, 60); tx.inputs['Scale'].default_value = scale
            elif kind == 'leather':
                v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = scale; l.new(mp.outputs[0], v.inputs[0])
                h = M('ADD', M('MINIMUM', M('MULTIPLY', v.outputs[0], 5), 0.6), M('MULTIPLY', tx.outputs[0], 0.5)); tx.inputs['Scale'].default_value = scale * 2.5
            else: tx.inputs['Scale'].default_value = scale
            if kind != 'leather': h = tx.outputs[0]
        l.new(h, bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
        if coat and kind != 'ripple': l.new(bp.outputs[0], b.inputs['Coat Normal'])
    m['emit_day'] = emit
    MATS[name] = m
    return m


STEEL = (0.74, 0.75, 0.77); TI = (0.36, 0.37, 0.39); ROSE = (0.93, 0.50, 0.34); YELLOW = (0.98, 0.68, 0.28); PLAT = (0.80, 0.80, 0.80); BRASS = (0.85, 0.62, 0.30)
BLUED = (0.015, 0.06, 0.42); RHOD = (0.86, 0.87, 0.89)


def polished(c, n): return mat('pol-' + n, c, 1, 0.045)
def brushed(c, n, ax='x'): return mat(f'br{ax}-' + n, c, 1, 0.3, bump=('brush-' + ax, 3, 0.10))
def turned(c, n): return mat('turn-' + n, c, 1, 0.26, aniso=0.75, tangent='Z')


# ---------------------------------------------------------------- geometry
def add(part, bm_or_me, name, m, smooth=35, bevel=0, seg=3, loc=(0, 0, 0), rot=(0, 0, 0)):
    if isinstance(bm_or_me, bmesh.types.BMesh):
        me = bpy.data.meshes.new(name); bm_or_me.normal_update(); bm_or_me.to_mesh(me); bm_or_me.free()
    else: me = bm_or_me
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    me.materials.clear(); me.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(28); b.harden_normals = False
    if smooth:
        for p in me.polygons: p.use_smooth = True
        if not bevel: me.set_sharp_from_angle(angle=math.radians(smooth))
    P.setdefault(part, []).append(o)
    return o


def lathe(profile, seg=256, closed=True, wob=None):
    """Revolve (r, z) points about Z. wob(theta, i) -> radius offset for flutes."""
    bm = bmesh.new(); rows = []
    for i, (r, z) in enumerate(profile):
        row = []
        for s in range(seg):
            t = tau * s / seg; rr = r + (wob(t, i) if wob else 0)
            row.append(bm.verts.new((rr * math.cos(t), rr * math.sin(t), z)))
        rows.append(row)
    n = len(rows)
    for i in range(n if closed else n - 1):
        a, b = rows[i], rows[(i + 1) % n]
        for s in range(seg):
            q = (a[s], a[(s + 1) % seg], b[(s + 1) % seg], b[s]); bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def rounded(points, r=0.03, k=4):
    """Round the corners of a closed (r, z) profile so every edge catches a line of light."""
    out = []; n = len(points)
    for i in range(n):
        p0, p, p1 = (Vector(points[j % n]) for j in (i - 1, i, i + 1))
        a, b = (p0 - p), (p1 - p); d = min(r, a.length * .45, b.length * .45)
        A, B = p + a.normalized() * d, p + b.normalized() * d
        for j in range(k + 1):
            t = j / k; out.append(tuple((1 - t) ** 2 * A + 2 * t * (1 - t) * p + t ** 2 * B))
    return out


def plate(outline, z0, z1, holes=()):
    """Extrude a 2D outline, with holes, between two heights."""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = (z1 - z0) / 2
    for ring in (outline, *holes):
        s = cu.splines.new('POLY'); s.points.add(len(ring) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, ring): q.co = (x, y, 0, 1)
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, (z0 + z1) / 2)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def circle(r, c=(0, 0), n=96, a0=0, a1=tau):
    full = abs(a1 - a0 - tau) < 1e-6
    return [(c[0] + r * math.cos(a0 + (a1 - a0) * i / (n if full else n - 1)), c[1] + r * math.sin(a0 + (a1 - a0) * i / (n if full else n - 1))) for i in range(n)]


def box(x, y, z0, z1, taper=1.0):
    bm = bmesh.new()
    v = [bm.verts.new((sx * x / 2, sy * y / 2, z0)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    w = [bm.verts.new((sx * x / 2 * taper, sy * y / 2 * taper, z1)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    bm.faces.new(v[::-1]); bm.faces.new(w)
    for i in range(4): bm.faces.new((v[i], v[(i + 1) % 4], w[(i + 1) % 4], w[i]))
    return bm


def gear(teeth, r, depth, hub, spokes, z0, z1, rim=0.07, spoke=0.035):
    out = []
    for i in range(teeth):
        a = tau * i / teeth; w = tau / teeth
        for da, rr in ((-.30, r - depth), (-.14, r), (.14, r), (.30, r - depth)): out.append(((rr) * math.cos(a + da * w), rr * math.sin(a + da * w)))
    holes = [circle(hub * .35, n=24)]
    ri = r - depth - rim
    if spokes and ri > hub * 1.6:
        for i in range(spokes):
            a0, a1 = tau * i / spokes, tau * (i + 1) / spokes
            g0, g1 = spoke / ri, spoke / hub
            holes.append(circle(ri, n=24, a0=a0 + g0, a1=a1 - g0) + circle(hub, n=10, a0=a0 + g1, a1=a1 - g1)[::-1])
    return plate(out, z0, z1, holes)


FONT = None


def text(part, s, size, loc, m, spacing=1.0, h=0.004, rot=0):
    global FONT
    f = os.path.join(HERE, 'dial.ttf')
    if os.path.exists(f) and FONT is None: FONT = bpy.data.fonts.load(f)
    cu = bpy.data.curves.new('txt', 'FONT'); cu.body = s; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = h; cu.space_character = spacing
    if os.path.exists(f): cu.font = FONT
    o = bpy.data.objects.new('txt', cu); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (0, 0, rot)
    cu.materials.append(m); P.setdefault(part, []).append(o); return o


# ---------------------------------------------------------------- the parts
METALS = {'steel': STEEL, 'rose': ROSE, 'yellow': YELLOW, 'plat': PLAT, 'ti': TI}


def case(style, tag=None):
    tag = tag or style; metal = METALS[tag]
    pol, tur, br = polished(metal, tag), turned(metal, tag), brushed(metal, tag, 'y')
    R = 2.0
    # mid-case, brushed round its side
    add('case', lathe(rounded([(1.5, -.50), (1.82, -.50), (R - .02, -.36), (R, .10), (R - .05, .16), (1.5, .16)], .03)), 'mid', tur)
    if style == 'steel':
        dome = [(1.955 - .175 * (1 - math.cos(q)), .13 + .215 * math.sin(q)) for q in [i / 20 * pi / 2 for i in range(21)]]
        add('bezel', lathe([(1.72, .10), (1.955, .10)] + dome + [(1.735, .352), (1.72, .335)]), 'bezel', pol)
    elif style == 'rose':
        f = lambda t, i: .012 * math.cos(120 * t) if 4 < i < 14 else 0
        add('bezel', lathe(rounded([(1.74, .10), (1.96, .10), (1.96, .27), (1.84, .36), (1.74, .36)], .03, 6), seg=1440, wob=f), 'bezel', pol)
    else:
        f = lambda t, i: -.045 * max(0, math.cos(24 * t)) ** 6 if 3 < i < 16 else 0
        add('bezel', lathe(rounded([(1.68, .10), (2.06, .10), (2.06, .28), (1.99, .36), (1.68, .36)], .025, 6), seg=1440, wob=f), 'bezel', tur)
        cer = mat('ceramic', (.012, .016, .02), 0, .12, coat=1)
        add('bezel', lathe(rounded([(1.71, .30), (1.95, .30), (1.95, .368), (1.71, .385)], .01)), 'insert', cer)
        ink = mat('bezel-ink', (.72, .75, .76), 0, .4)
        for i in range(60):
            if i == 0: continue
            a = pi / 2 - tau * i / 60; L = .13 if i % 5 == 0 else .05
            if i % 5 and i > 20: continue
            add('bezel', box(L, .026 if i % 5 == 0 else .014, .37, .382), f'm{i}', ink, 0, loc=(1.835 * math.cos(a), 1.835 * math.sin(a), 0), rot=(0, 0, a))
        add('bezel', plate([(-.085, 1.91), (.085, 1.91), (0, 1.76)], .37, .384), 'pip', lume())
    # sloped inner wall down to the dial
    wall = {'steel': (.80, .81, .83), 'rose': (.05, .045, .05), 'ti': (.02, .03, .035)}[style]
    add('bezel', lathe(rounded([(1.76, .345), (1.745, .345), (1.705, .085), (1.76, .06)], .006, 2)), 'wall', mat('wall-' + style, wall, .9 if style == 'steel' else 0, .28, coat=.3))
    # lugs
    for sx in (-1, 1):
        for sy in (-1, 1):
            prof = [(1.20, .09), (1.55, .10), (1.80, .07), (2.02, -.01), (2.20, -.13), (2.33, -.29), (2.36, -.42), (2.31, -.50), (2.16, -.52), (1.85, -.47), (1.20, -.46)]
            bm = bmesh.new(); sides = []
            for x, k in ((1.03, 1), (1.47, 1)):
                sides.append([bm.verts.new((sx * (x - max(0, y - 1.35) ** 1.25 * (.20 if x > 1.2 else .0)), sy * y, z)) for y, z in prof])
            bm.faces.new(sides[0]); bm.faces.new(sides[1]); n = len(prof)
            for i in range(n): bm.faces.new((sides[0][i], sides[0][(i + 1) % n], sides[1][(i + 1) % n], sides[1][i]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            add('case', bm, 'lug', br if style != 'rose' else pol, bevel=.05, seg=5)
    # crown
    cr = lambda t, i: .018 * math.cos(28 * t) if 5 < i < 16 else 0
    k = add('crown', lathe(rounded([(.02, 0), (.24, 0), (.27, .05), (.27, .27), (.22, .32), (.02, .33)], .025, 4), seg=560, wob=cr), 'crown', pol)
    k.rotation_euler = (0, pi / 2, 0); k.location = (R - .02 + (.05 if style == 'ti' else 0), 0, -.13)
    add('crown', lathe(rounded([(.02, -.1), (.12, -.1), (.12, .05), (.02, .05)], .01), seg=64), 'stem', pol, loc=k.location, rot=(0, pi / 2, 0))
    if style == 'ti':
        for s in (-1, 1):
            add('case', plate([(1.80, s * .30), (2.16, s * .33), (2.12, s * .46), (1.86, s * .72), (1.7, s * .72)], -.36, .06), 'guard', br, bevel=.03, seg=4)
    # back
    add('back', lathe(rounded([(1.36, -.62), (1.72, -.60), (1.80, -.50), (1.36, -.50)], .02)), 'back', tur)


LUME_DAY = {'c': (.78, .90, .86)}


def lume():
    return mat('lume', LUME_DAY['c'], 0, .6, spec=.3)


def dial(style, col, ink=(.9, .92, .95), hands=RHOD, tag=''):
    """ripple: rings spread from the balance wheel; skeleton: open; field: rings, big lume."""
    pol = polished(hands, 'hands-' + tag); inkm = mat('ink-' + tag, ink, 0, .45)
    z = .08; base = mat('dial-' + tag, col[0], col[1], col[2], aniso=.86, tangent='Z', bump=('ripple', .050, RIPPLE), coat=.25)
    hole = circle(.46, BAL, 128)
    if style in ('ripple', 'field'):
        add('dial', plate(circle(1.712, n=256), .03, z, [hole]), 'dial', base, 0)
        add('dial', lathe(rounded([(.455, .02), (.52, .02), (.52, z + .018), (.50, z + .03), (.455, .045)], .008, 3), seg=160), 'ring', pol, loc=(*BAL, 0))
    else:
        add('dial', plate(circle(1.712, n=256), .03, z, [circle(1.24, n=200)]), 'dial', mat('chapter-' + tag, col[0], col[1], col[2], aniso=.6, tangent='Z', coat=.4), 0)
        add('dial', lathe(rounded([(1.215, .02), (1.262, .02), (1.262, z + .015), (1.215, z + .015)], .008, 3)), 'ring', pol)
    # minute track
    for i in range(60):
        a = pi / 2 - tau * i / 60; big = i % 5 == 0
        add('dial', box(.075 if big else .05, .016 if big else .009, z, z + .003), 'tick', inkm, 0, loc=(1.645 * math.cos(a), 1.645 * math.sin(a), 0), rot=(0, 0, a))
    # applied hour markers with lume set into them
    for h in range(12):
        a = pi / 2 - tau * h / 12
        if style == 'field':
            if h == 0:
                add('dial', plate([(-.15, 1.55), (.15, 1.55), (0, 1.24)], z, z + .05), 'tri', pol, bevel=.012); add('dial', plate([(-.105, 1.525), (.105, 1.525), (0, 1.305)], z + .04, z + .056), 'tril', lume()); continue
            if h == 6: L, W = .12, .13
            elif h % 3 == 0: L, W = .36, .13
            else: L, W = 0, 0
            if L: r = 1.55 - L / 2; bits = [(L, W)]
            else:
                c = (1.44 * math.cos(a), 1.44 * math.sin(a), 0)
                add('dial', lathe(rounded([(.001, z), (.105, z), (.105, z + .05), (.001, z + .05)], .012), seg=48), 'dot', pol, loc=c)
                add('dial', lathe([(.001, z + .03), (.082, z + .03), (.082, z + .056), (.001, z + .056)], seg=48), 'dotl', lume(), loc=c); continue
        else:
            L = .15 if (h == 6 and style == 'ripple') else (.24 if style == 'skeleton' else .30); W = .078; r = 1.565 - L / 2
        for off in ((-.062, .062) if h == 0 and style != 'field' else (0,)):
            c = (r * math.cos(a) + off, r * math.sin(a), 0)
            add('dial', box(L, W, z, z + .055), 'idx', pol, bevel=.014, loc=c, rot=(0, 0, a))
            add('dial', box(L - .05, W * .42 if style != 'field' else W * .68, z + .04, z + .0605), 'idxl', lume(), 0, loc=c, rot=(0, 0, a))
    if style != 'skeleton':
        text('dial', 'TICK TOCK', .150, (0, .70, z + .003), inkm, 1.22)
        text('dial', 'AUTOMATIC', .062, (0, .545, z + .003), inkm, 1.3)
    else:
        pass


def balance(col=BRASS):
    g = mat('bal', col, 1, .16); x, y = BAL
    rim = lathe(rounded([(.325, -.03), (.365, -.03), (.365, .010), (.325, .010)], .008, 3), seg=128); add('balance', rim, 'rim', g, loc=(x, y, 0))
    for i in range(3):
        a = pi / 2 + tau * i / 3
        add('balance', box(.33, .030, -.02, .002), 'arm', g, bevel=.006, loc=(x + .165 * math.cos(a), y + .165 * math.sin(a), 0), rot=(0, 0, a))
    for i in range(12):
        a = tau * i / 12 + .13
        add('balance', lathe(rounded([(.001, 0), (.016, 0), (.016, .026), (.001, .026)], .004, 2), seg=20), 'screw', g, loc=(x + .358 * math.cos(a), y + .358 * math.sin(a), -.010), rot=(0, pi / 2, a))
    # hairspring
    cu = bpy.data.curves.new('hs', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0035; s = cu.splines.new('POLY'); n = 420; s.points.add(n)
    for i, q in enumerate(s.points):
        t = i / n; a = t * tau * 7; r = .045 + .165 * t; q.co = (x + r * math.cos(a), y + r * math.sin(a), .018, 1)
    o = bpy.data.objects.new('hs', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(polished(BLUED, 'blued')); P.setdefault('balance', []).append(o)


def cock(m):
    """The bridge that holds the balance wheel, with its ruby."""
    x, y = BAL
    # one smooth taper from the screwed foot to the jewel
    top = []
    for k in range(25):
        t = k / 24; e = t * t * (3 - 2 * t); top.append((-.62 + .60 * t, .135 * (1 - e) + .078 * e))
    cap = circle(.080, n=24, a0=pi / 2 - .1, a1=-pi / 2 + .1)
    foot = circle(.135, (-.62, 0), n=18, a0=-pi / 2 - .1, a1=-3 * pi / 2 + .1)
    add('cock', plate([(x + a, y + b) for a, b in top + cap + [(a, -b) for a, b in top[::-1]] + foot], .026, .056), 'cock', m, bevel=.009, seg=3)
    add('cock', lathe(rounded([(.001, 0), (.048, 0), (.048, .020), (.001, .020)], .006, 2), seg=32), 'screw', polished(BLUED, 'blued'), loc=(x - .60, y, .054))
    add('cock', lathe(rounded([(.03, .05), (.062, .05), (.062, .066), (.03, .066)], .004, 2), seg=48), 'set', mat('gold-set', BRASS, 1, .12), loc=(x, y, 0))
    add('cock', lathe([(.001, .05), (.034, .05), (.030, .066), (.001, .070)], seg=32), 'ruby', mat('ruby', (.75, .02, .10), 0, .05, coat=1), loc=(x, y, 0))


def hand(part, length, width, tail, z, m, lumed=True, style='lance'):
    """A ridge runs down the middle, so one half is always bright while the other is dark."""
    w = width / 2; bm = bmesh.new()
    if style == 'lance': pts = [(0, -tail), (w * .55, -tail + .03), (w * .62, 0), (w, length * .55), (w * .92, length * .82), (0, length)]
    else: pts = [(0, -tail), (w * .5, -tail), (w * .5, length * .30), (w, length * .42), (w, length * .80), (0, length)]
    h = .026
    top = [bm.verts.new((0, y, z + h)) for _, y in pts]; bot = [bm.verts.new((0, y, z)) for _, y in pts]
    for s in (-1, 1):
        e = [top[0]] + [bm.verts.new((s * x, y, z + .010)) for x, y in pts[1:-1]] + [top[-1]]
        eb = [bot[0]] + [bm.verts.new((s * x, y, z)) for x, y in pts[1:-1]] + [bot[-1]]
        for i in range(len(pts) - 1):
            for q in ((top[i], top[i + 1], e[i + 1], e[i]), (e[i], e[i + 1], eb[i + 1], eb[i]), (eb[i], eb[i + 1], bot[i + 1], bot[i])):
                f = [v for j, v in enumerate(q) if v not in q[:j]]
                if len(f) > 2:
                    try: bm.faces.new(f)
                    except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    add(part, bm, part, m, smooth=12)
    add(part, lathe(rounded([(.02, z - .004), (.088 if part == 'hour' else .078, z - .004), (.088 if part == 'hour' else .078, z + .03), (.02, z + .03)], .008, 3), seg=64), 'boss', m)
    if lumed:
        a, b = (length * .42, length * .80); lw = w * (.78 if style == 'field' else .60)
        add(part, plate([(-lw * .8, a), (lw * .8, a), (lw, b - .02), (0, b + (.06 if style == 'lance' else .03)), (-lw, b - .02)], z + .012, z + h + .004), 'l', lume(), 0)


def seconds(m, tip=None):
    z = .262
    bm = plate([(-.016, -.40), (.016, -.40), (.0045, 1.50), (-.0045, 1.50)], z, z + .012); add('second', bm, 's', m, bevel=.002)
    add('second', lathe(rounded([(.052, z), (.095, z), (.095, z + .014), (.052, z + .014)], .004, 2), seg=64), 'loop', m, loc=(0, -.40, 0))
    add('second', lathe(rounded([(.001, z), (.060, z), (.052, z + .034), (.001, z + .036)], .006, 3), seg=64), 'cap', m)


def movement(tone='rhodium', front=False):
    """Wheels, bridges and rotor. Seen through the back, the skeleton dial and the exploded view."""
    pl = mat('mv-' + tone, {'rhodium': (.62, .63, .65), 'black': (.05, .05, .06)}[tone], 1, .32, bump=('stripes', .16, .9))
    base = mat('mv-base-' + tone, {'rhodium': (.50, .51, .53), 'black': (.035, .035, .042)}[tone], 1, .34, bump=('perlage', .11, .12))
    br, st = mat('brass', BRASS, 1, .2, aniso=.5, tangent='Z'), polished(STEEL, 'steel')
    ruby = mat('ruby', (.75, .02, .10), 0, .05, coat=1); blued = polished(BLUED, 'blued'); gold = mat('gold-set', BRASS, 1, .12)
    z = -.30
    if front:
        holes = [circle(.44, (.66, .40), 64), circle(.36, (-.52, .72), 64), circle(.30, (-.80, -.18), 64), circle(.24, (.20, 1.02), 48), circle(.27, (.86, -.42), 48), circle(.44, BAL, 96), circle(.11, (0, 0), 32)]
        add('movement', plate(circle(1.22, n=200), -.10, -.05, holes), 'bridge', pl, bevel=.010)
        add('movement', plate(circle(1.60, n=200), -.34, -.30), 'base', base, 0)
        wheels = [(.66, .40, 72, .50, 5, -.20), (-.52, .72, 60, .42, 5, -.17), (-.80, -.18, 48, .36, 4, -.22), (.20, 1.02, 36, .28, 4, -.26), (.86, -.42, 44, .33, 5, -.15), (0, 0, 80, .56, 6, -.27)]
        for i, (x, y, n, r, s, zz) in enumerate(wheels):
            add('movement', gear(n, r, .035, .09, s, zz, zz + .028), f'g{i}', br if i % 2 == 0 else st, bevel=.004, seg=2, loc=(x, y, 0), rot=(0, 0, i * .4))
            add('movement', lathe(rounded([(.034, -.06), (.068, -.06), (.068, -.036), (.034, -.036)], .004, 2), seg=40), 'set', gold, loc=(x, y, 0)) if i != 5 else None
            add('movement', lathe([(.001, -.06), (.036, -.06), (.032, -.040), (.001, -.036)], seg=32), 'ruby', ruby, loc=(x, y, 0)) if i != 5 else None
            add('movement', lathe(rounded([(.001, zz), (.035, zz), (.035, -.055), (.001, -.055)], .004, 2), seg=24), 'arbor', st, loc=(x, y, 0))
        for a in (.35, 1.5, 2.55, 3.6, 5.75):
            c = (1.10 * math.cos(a), 1.10 * math.sin(a), -.055)
            add('movement', lathe(rounded([(.001, 0), (.05, 0), (.05, .02), (.001, .02)], .005, 2), seg=32), 'screw', blued, loc=c)
        return
    add('movement', plate(circle(1.58, n=200), z, z + .10), 'base', base, 0)
    add('movement', lathe(rounded([(.001, z + .09), (.50, z + .09), (.50, z + .125), (.44, z + .13), (.42, z + .11), (.001, z + .11)], .006, 2), seg=128), 'well', mat('well', (.10, .105, .12), 1, .30, aniso=.8, tangent='Z'), loc=(*BAL, 0))
    # three bridges with polished edges, cut round the wheels
    arc = lambda a0, a1, r0, r1, n=60: circle(r1, n=n, a0=a0, a1=a1) + circle(r0, n=n, a0=a0, a1=a1)[::-1]
    zb = z + .19
    add('movement', plate(arc(.15, 2.0, .34, 1.50), zb, zb + .07, [circle(.20, (.62, .80), 48)]), 'br1', pl, bevel=.016)
    add('movement', plate(arc(2.12, 3.55, .34, 1.50), zb, zb + .07, [circle(.22, (-.86, .30), 48)]), 'br2', pl, bevel=.016)
    add('movement', plate(arc(5.55, 6.33, .34, 1.50, 40), zb, zb + .07), 'br3', pl, bevel=.016)
    for i, (x, y, n, r, s, zz) in enumerate([(.62, .80, 60, .46, 5, z + .125), (-.86, .30, 54, .42, 5, z + .125), (0, 0, 80, .33, 6, z + .15), (.98, -.40, 40, .30, 4, z + .125), (-.70, -.62, 44, .30, 4, z + .125)]):
        add('movement', gear(n, r, .032, .08, s, zz, zz + .03), f'g{i}', br if i != 2 else st, bevel=.004, seg=2, loc=(x, y, 0), rot=(0, 0, i))
        top = zb + .07 if i != 4 else zz + .03
        add('movement', lathe(rounded([(.036, top - .01), (.072, top - .01), (.072, top + .012), (.036, top + .012)], .004, 2), seg=40), 'set', gold, loc=(x, y, 0))
        add('movement', lathe([(.001, top - .02), (.038, top - .02), (.032, top + .010), (.001, top + .016)], seg=32), 'ruby', ruby, loc=(x, y, 0))
    for a, r in ((.35, 1.36), (1.75, 1.36), (2.35, 1.36), (3.3, 1.36), (5.75, 1.36), (1.05, .50), (2.8, .52)):
        add('movement', lathe(rounded([(.001, 0), (.058, 0), (.058, .024), (.001, .024)], .006, 2), seg=32), 'screw', blued, loc=(r * math.cos(a), r * math.sin(a), zb + .068))


def rotor(col=BRASS):
    arc = circle(1.52, n=90, a0=pi + .06, a1=tau - .06) + circle(1.16, n=60, a0=pi + .06, a1=tau - .06)[::-1]
    g = mat('rotor', (.30, .31, .33), 1, .28, bump=('stripes', .13, .8))
    add('rotor', plate(arc, -.52, -.42), 'weight', mat('rotor-w', col, 1, .22, aniso=.6, tangent='Z'), bevel=.014)
    web = circle(1.17, n=60, a0=pi + .10, a1=tau - .10) + [(.16, .02)] + circle(.18, n=24, a0=0, a1=pi) + [(-.16, .02)]
    cut = [circle(1.04, n=30, a0=pi + a, a1=pi + b) + circle(.36, n=12, a0=pi + a + .16, a1=pi + b - .16)[::-1] for a, b in ((.22, .98), (1.14, 2.0), (2.16, 2.92))]
    add('rotor', plate(web, -.49, -.45, cut), 'web', g, bevel=.008)
    add('rotor', lathe(rounded([(.03, -.52), (.13, -.52), (.13, -.42), (.03, -.42)], .01), seg=64), 'hub', polished(STEEL, 'steel'))


# ---------------------------------------------------------------- straps
def path(t):
    """Follows the wrist: nearly flat by the case, then falling away. Returns (y, z) at length t."""
    y = 1.90; z = -.24; n = 120; ds = t / n; a = .10
    for i in range(n): s = i * ds; a = .10 + .22 * s; y += math.cos(a) * ds; z -= math.sin(a) * ds
    return y, z, a


def strap(kind, col, stitch=None):
    L = 4.4
    if kind == 'bracelet':
        c, tag = col; br, pol = brushed(c, tag, 'y'), polished(c, tag); pitch = .29
        for side in (1, -1):
            for i in range(15):
                y, z, a = path(.06 + pitch * i); w = 1.99 - .026 * i
                for x, ww, m, dz in ((0, w * .40, br, .02), (w * .355, w * .27, br, 0), (-w * .355, w * .27, br, 0)):
                    b = box(ww - .012, pitch - .02, -.13, .10 + dz)
                    add('strap', b, 'link', m, bevel=.035, seg=3, loc=(x, side * y, z), rot=(-side * a, 0, 0))
                for x in (-w * .21, w * .21):
                    add('strap', box(.022, pitch - .06, -.12, .085), 'pin', pol, 0, loc=(x, side * y, z), rot=(-side * a, 0, 0))
            e = plate([(-1.0, 1.72), (1.0, 1.72), (1.0, 2.10), (-1.0, 2.10)], -.34, -.04); bmesh.ops.scale(e, verts=e.verts, vec=(1, side, 1)); bmesh.ops.recalc_face_normals(e, faces=e.faces)
            add('strap', e, 'end', br, bevel=.03)
        return
    m = {'leather': lambda: mat('leather-' + str(col), col, 0, .52, bump=('leather', 15, .42), spec=.42),
         'rubber': lambda: mat('rubber-' + str(col), col, 0, .62, bump=('rubber', 40, .06), spec=.35),
         'textile': lambda: mat('textile-' + str(col), col, 0, .85, bump=('rubber', 90, .5), spec=.2)}[kind]()
    N, K = 130, 28
    for side in (1, -1):
        bm = bmesh.new(); rows = []
        for i in range(N + 1):
            t = L * i / N; y, z, a = path(t); w = (1.985 - .085 * min(t, 4) + .0) / 2
            row = []
            for j in range(K * 2):
                # flat underside, padded top, rounded edges
                if j < K: u = -1 + 2 * j / (K - 1); top = True
                else: u = 1 - 2 * (j - K) / (K - 1); top = False
                e = 1 - abs(u) ** 9
                pad = (.105 * (1 - abs(u) ** 3) * max(0, 1 - t / 2.2) + .085) if kind == 'leather' else .13
                if kind == 'rubber':
                    pad = .15 - (.045 if .28 < abs(u) < .36 else 0)
                h = (pad * e if top else -.10 * e)
                n = Vector((0, side * math.sin(a), math.cos(a)))
                p = Vector((u * w, side * y, z)) + n * h
                row.append(bm.verts.new(p))
            rows.append(row)
        for i in range(N):
            for j in range(K * 2): bm.faces.new((rows[i][j], rows[i][(j + 1) % (K * 2)], rows[i + 1][(j + 1) % (K * 2)], rows[i + 1][j]))
        bm.faces.new(rows[0]); bm.faces.new(rows[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        add('strap', bm, 'strap', m, smooth=60)
        if stitch:
            sm = mat('thread-' + str(stitch), stitch, 0, .7)
            for i in range(44):
                t = .16 + i * .098; y, z, a = path(t); w = (1.985 - .085 * t) / 2
                for s in (-1, 1):
                    u = .86; pad = (.105 * (1 - u ** 3) * max(0, 1 - t / 2.2) + .085) * (1 - u ** 9)
                    add('strap', box(.024, .066, -.006, .012), 'st', sm, bevel=.006, seg=2, loc=(s * u * w, side * (y + math.sin(a) * pad), z + math.cos(a) * pad), rot=(-side * a, s * .32, s * .10))


def crystal():
    g = mat('glass', (1, 1, 1), 0, 0.0, trans=1.0)
    pr = [(1.73, .30)] + [(1.73 * math.cos(q), .345 + .13 * math.sin(q)) for q in [i / 24 * pi / 2 for i in range(24)]] + [(.001, .475), (.001, .30)]
    add('crystal', lathe(pr, seg=200), 'glass', g, smooth=50)


# ---------------------------------------------------------------- light and camera
def env(kind='studio', strength=1.0, rot=0.0):
    """Softboxes painted into an environment picture, so metal has something good to reflect."""
    W, H = 1024, 512; u = (np.arange(W) + .5) / W; v = (np.arange(H) + .5) / H
    th = (u - .5) * tau; ph = (v - .5) * pi; T, Q = np.meshgrid(th, ph)
    d = np.stack([np.cos(Q) * np.sin(T), np.cos(Q) * np.cos(T), np.sin(Q)], -1)  # blender: centre looks to +Y
    img = np.zeros((H, W, 3))

    def bx(c, up, w, h, val, soft=.10, grad=0):
        c = np.array(c, float); c /= np.linalg.norm(c); up = np.array(up, float); x = np.cross(up, c); x /= np.linalg.norm(x); y = np.cross(c, x)
        dc = d @ c; a = (d @ x) / np.maximum(dc, 1e-3); b = (d @ y) / np.maximum(dc, 1e-3)
        s = lambda t: 1 / (1 + np.exp(np.clip(-t / soft * 4, -50, 50)))
        k = s(w - np.abs(a)) * s(h - np.abs(b)) * (dc > 0.02); k = k * (1 + grad * np.clip(b / h, -1, 1))
        return k[..., None] * np.array(val)
    if kind == 'studio':
        img += .085 + .05 * np.clip(d[..., 2:3], 0, 1)
        img += bx((-.62, .70, .95), (0, 1, 0), .55, .40, (2.9, 2.92, 3.0), .07, .5)
        img += bx((1.0, .10, .50), (0, 0, 1), .85, .12, (1.7, 1.75, 1.85), .05)
        img += bx((-.9, -.55, .45), (0, 0, 1), .45, .10, (1.2, 1.2, 1.24), .05)
        img += bx((.10, -1.0, .42), (0, 0, 1), .70, .10, (1.0, 1.02, 1.05), .06)
        img += bx((.16, .22, 1), (0, 1, 0), .30, .26, (.72, .74, .78), .30, .8)
    elif kind == 'dark':
        img += .006
        img += bx((-.85, .62, .42), (0, 0, 1), .75, .10, (1.5, 1.62, 1.9), .06)
        img += bx((1.0, -.30, .34), (0, 0, 1), .55, .07, (1.1, 1.2, 1.45), .05)
        img += bx((.2, .3, 1), (0, 1, 0), .30, .20, (.045, .050, .060), .30, .8)
    im = bpy.data.images.new('env', W, H, float_buffer=True, is_data=False); im.colorspace_settings.name = 'Linear Rec.709'
    px = np.ones((H, W, 4), np.float32); px[..., :3] = img; im.pixels.foreach_set(px.ravel()); im.update()
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    e = n.new('ShaderNodeTexEnvironment'); e.image = im; mp = n.new('ShaderNodeMapping'); tc = n.new('ShaderNodeTexCoord')
    mp.inputs['Rotation'].default_value = (0, 0, rot); l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], e.inputs[0])
    l.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = strength
    return w


def area(loc, target, size, power, col=(1, 1, 1), sy=None):
    li = bpy.data.lights.new('a', 'AREA'); li.energy = power; li.color = col; li.size = size
    if sy: li.shape = 'RECTANGLE'; li.size_y = sy
    o = bpy.data.objects.new('a', li); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = False
    return o


def setup(samples=64, view='AgX', look='AgX - Medium High Contrast', exposure=0.0, transparent=True):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 8; c.glossy_bounces = 5; c.transmission_bounces = 6; c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.film_transparent = transparent; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    s.view_settings.view_transform = view
    if look != 'None': s.view_settings.look = look; s.view_settings.exposure = exposure
    s.render.threads_mode = 'AUTO'; s.render.use_persistent_data = True


def ortho(width, res, center=(0, 0), axis=None):
    """Straight down on the dial, or along `axis` for the exploded view."""
    s = bpy.context.scene; cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); s.camera = o
    s.render.resolution_x, s.render.resolution_y = res; cam.ortho_scale = max(width, width * res[1] / res[0]); cam.clip_end = 200
    if axis is None: o.location = (center[0], center[1], 30)
    else:
        a = Vector(axis).normalized(); o.location = a * 40 + Vector((center[0], center[1], center[2] if len(center) > 2 else 0)); o.rotation_euler = a.to_track_quat('Z', 'Y').to_euler()
    return o


def persp(loc, target, lens, res, fstop=None, roll=0):
    s = bpy.context.scene; cam = bpy.data.cameras.new('c'); cam.lens = lens; o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); s.camera = o
    o.location = loc; q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y'); o.rotation_euler = q.to_euler(); o.rotation_euler.rotate_axis('Z', roll)
    if fstop: cam.dof.use_dof = True; cam.dof.focus_distance = (Vector(target) - Vector(loc)).length; cam.dof.aperture_fstop = fstop
    s.render.resolution_x, s.render.resolution_y = res; return o


def shoot(path_, show, ghosts=(), cover=()):
    """Render only `show`. `ghosts` stay out of the picture but still cast shadows and reflections.
    `cover` parts are invisible too, but hide whatever is underneath them."""
    for k, obs in P.items():
        for o in obs:
            o.hide_render = not (k in show or k in ghosts or k in cover); g = k in ghosts and k not in show
            o.visible_camera = not g; o.is_holdout = k in cover
    bpy.context.scene.render.filepath = path_; bpy.ops.render.render(write_still=True)
