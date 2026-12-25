"""Utilidades de modelado para Blender. Coordenadas del juego: (x, y, prof) en px, y hacia abajo, prof hacia la cámara."""
import bpy, bmesh, math, random, os, openvdb
import numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
E = .01
V = lambda x, y, p=0: Vector((x * E, -p * E, -y * E))
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
MAT = {}

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True); MAT.clear()
    s = bpy.context.scene; s.render.engine = 'CYCLES' if hasattr(bpy.types, 'CYCLES_PT_sampling_render') or True else s.render.engine
    s.render.film_transparent = True; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .1; s.cycles.device = 'CPU'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = 'AgX - Punchy'
    except TypeError: pass
    s.view_settings.exposure = .35
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    bg = n['Background'] if 'Background' in n else n.new('ShaderNodeBackground')
    tc, sep, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1
    l.new(tc.outputs['Generated'], sep.inputs[0]); l.new(sep.outputs['Z'], mr.inputs[0]); l.new(mr.outputs[0], r.inputs[0]); l.new(r.outputs[0], bg.inputs[0])
    e = r.color_ramp.elements; e[0].position = .3; e[0].color = (.05, .025, .04, 1); e[1].position = 1; e[1].color = (.12, .27, .36, 1)
    for p, c in ((.49, (.22, .08, .06, 1)), (.53, (1.5, .72, .3, 1)), (.7, (.5, .4, .36, 1))): k = e.new(p); k.color = c
    bg.inputs[1].default_value = .55
    out = next((x for x in n if x.type == 'OUTPUT_WORLD'), None) or n.new('ShaderNodeOutputWorld'); l.new(bg.outputs[0], out.inputs[0])
    def sol(rot, col, f, ang):
        d = bpy.data.lights.new('s', 'SUN'); d.color = col; d.energy = f; d.angle = ang; o = bpy.data.objects.new('s', d); s.collection.objects.link(o); o.rotation_euler = rot
    sol((math.radians(48), 0, math.radians(-42)), (1, .82, .6), 4.2, .12)      # luz cálida, arriba a la izquierda
    sol((math.radians(75), 0, math.radians(140)), (.35, .6, 1), 3.2, .3)       # contraluz fría por la derecha

def material(nombre):
    if nombre in MAT: return MAT[nombre]
    m = bpy.data.materials.new(nombre); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); I = b.inputs
    tc = n.new('ShaderNodeTexCoord').outputs['Object']
    def ruido(esc, det=6, dist=0, tipo='ShaderNodeTexNoise', vec=tc):
        t = n.new(tipo); t.inputs['Scale'].default_value = esc; l.new(vec, t.inputs['Vector'])
        if tipo.endswith('Noise'): t.inputs['Detail'].default_value = det; t.inputs['Distortion'].default_value = dist; return t.outputs[0]
        return t.outputs['Distance']
    def rampa(f, *cs):
        r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = cs[0][0], cs[-1][0]; e[0].color, e[1].color = (*cs[0][1], 1), (*cs[-1][1], 1)
        for p, c in cs[1:-1]: e.new(p).color = (*c, 1)
        l.new(f, r.inputs[0]); return r.outputs[0]
    def mezcla(f, a, c, modo='MIX'):
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = modo
        if isinstance(f, (int, float)): x.inputs[0].default_value = f
        else: l.new(f, x.inputs[0])
        for i, v in ((6, a), (7, c)):
            if isinstance(v, tuple): x.inputs[i].default_value = (*v, 1)
            else: l.new(v, x.inputs[i])
        return x.outputs[2]
    def relieve(*capas):
        ant = None
        for f, fuerza, dist in capas:
            k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = fuerza; k.inputs['Distance'].default_value = dist; l.new(f, k.inputs['Height'])
            if ant: l.new(ant, k.inputs['Normal'])
            ant = k.outputs[0]
        l.new(ant, I['Normal'])
    punta = n.new('ShaderNodeNewGeometry').outputs['Pointiness']
    def gris(f, a, b_, x=0., y=1.): return rampa(f, (a, (x,) * 3), (b_, (y,) * 3))
    if nombre in ('piel', 'pielD'):
        d = nombre == 'pielD'; k = 3 if d else 1
        c = rampa(ruido(1.1 * k, 5, .6), (.3, (.23, .085, .05)), (.5, (.40, .17, .095)), (.7, (.54, .27, .16))) if not d else rampa(ruido(8), (.3, (.42, .18, .09)), (.7, (.62, .32, .18)))
        c = mezcla(gris(ruido(5 * k, 4), .5, .75, 0, .5), c, (.27, .075, .05)); c = mezcla(gris(ruido(16 * k, 3), .62, .7, 0, .45), c, (.13, .05, .035))
        c = mezcla(1., c, rampa(punta, (.43, (.25, .13, .12)), (.5, (.9, .88, .86)), (.58, (1.3, 1.2, 1.1))), 'MULTIPLY'); l.new(c, I['Base Color'])
        l.new(gris(ruido(7 * k), .3, .7, .34, .62), I['Roughness']); pass
        if not d: relieve((ruido(2.2, 6, .8), .35, .09), (ruido(14, 3, 0, 'ShaderNodeTexVoronoi'), .3, .035), (ruido(60, 1), .25, .012))
    elif nombre in ('bronce', 'oro'):
        c = rampa(ruido(2.5, 5, .5), (.3, (.30, .14, .045)), (.6, (.62, .36, .12)), (.8, (.85, .55, .2)))
        c = mezcla(gris(ruido(1.7, 5, 1), .52, .68, 0, .55), c, (.07, .13, .1)); c = mezcla(1., c, rampa(punta, (.44, (.2, .13, .1)), (.5, (.9,) * 3), (.55, (1.6, 1.5, 1.3))), 'MULTIPLY'); l.new(c, I['Base Color'])
        I['Metallic'].default_value = .92; l.new(gris(ruido(6, 4), .3, .75, .24, .55), I['Roughness']); relieve((ruido(3.6, 2, 0, 'ShaderNodeTexVoronoi'), .35, .06), (ruido(24, 3), .2, .015))
    else:
        cols = {'cuero': ((.05, .02, .012), (.17, .075, .035), .55, 9), 'rojo': ((.13, .008, .008), (.36, .03, .02), .75, 14), 'madera': ((.06, .028, .014), (.27, .14, .065), .7, 5), 'hierro': ((.05, .05, .055), (.22, .21, .21), .4, 7), 'acero': ((.4, .42, .45), (.8, .82, .85), .2, 10),
                'cuerda': ((.2, .13, .065), (.62, .47, .28), .85, 12), 'hueso': ((.4, .32, .2), (.8, .72, .55), .45, 8), 'pelo': ((.012, .006, .004), (.1, .04, .02), .5, 3), 'cresta': ((.2, .005, .005), (.7, .03, .015), .5, 4), 'ojo': ((.72, .6, .5), (.85, .78, .68), .12, 5), 'negro': ((.006, .003, .003), (.02, .008, .007), .6, 5), 'encia': ((.18, .02, .02), (.34, .05, .045), .3, 6),
                'lino': ((.5, .42, .3), (.86, .78, .62), .9, 30), 'capa': ((.3, .01, .01), (.62, .035, .025), .8, 20), 'turquesa': ((.02, .4, .4), (.06, .75, .7), .6, 20), 'roca': ((.09, .06, .055), (.36, .25, .2), .85, 2.5), 'piedra': ((.2, .13, .11), (.6, .45, .35), .85, 2.5), 'pluma': ((.006, .006, .012), (.045, .04, .06), .35, 12), 'pan': ((.3, .11, .03), (.8, .45, .16), .6, 7)}
        a, c2, ru, es = cols[nombre]; v = tc
        if nombre == 'madera': mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (4, 4, .35); l.new(tc, mp.inputs[0]); v = mp.outputs[0]
        r = ruido(es, 9, .7, vec=v); c = mezcla(1., rampa(r, (.32, a), (.7, c2)), rampa(punta, (.43, (.35,) * 3), (.5, (1,) * 3), (.57, (1.5,) * 3)), 'MULTIPLY'); l.new(c, I['Base Color']); I['Roughness'].default_value = ru
        if nombre in ('hierro', 'acero'): I['Metallic'].default_value = .9
        if nombre in ('madera', 'cuero', 'roca', 'piedra', 'hierro', 'cuerda', 'pan', 'rojo'): relieve((r, .6, .08 if nombre != 'rojo' else .03), (ruido(es * 7, 5), .3, .02))
    MAT[nombre] = m; return m

def objeto(malla, mat, suave=True):
    o = bpy.data.objects.new('o', malla); bpy.context.scene.collection.objects.link(o); malla.materials.clear(); malla.materials.append(material(mat))
    if suave: malla.polygons.foreach_set('use_smooth', [True] * len(malla.polygons))
    return o

# --- Volúmenes orgánicos: elipsoides y músculos fusiformes que luego se funden ---
def elip(x, y, p, rx, ry, rp, giro=0): return ('e', (x, y, p), (rx, ry, rp), giro)
def musc(a, b, r, chato=1.): return ('m', a, b, r, chato)
def tubo(a, b, r1, r2=None): return ('t', a, b, r1, r2 or r1)
def espejo(*fs):
    r = []
    for f in fs:
        r.append(f)
        if f[0] == 'k': continue
        if f[0] == 'e': r.append(('e', (-f[1][0], *f[1][1:]), f[2], -f[3]))
        else: r.append((f[0], (-f[1][0], *f[1][1:]), (-f[2][0], *f[2][1:]), *f[3:]))
    return r

def k(v): return ('k', v)   # cambia el radio de fusión de las formas siguientes

def campo(formas, voxel, infla, mezcla, region=None):
    """Campo de distancia con unión suave: los músculos se funden como carne, no como piezas sueltas."""
    pts = []
    for f in formas:
        if f[0] == 'e': pts += [[f[1][i] + q * max(f[2]) for i in range(3)] for q in (-1, 1)]
        elif f[0] != 'k': r = max(f[3:5]) if f[0] == 't' else f[3]; pts += [[c[i] + q * (r + 12) for i in range(3)] for c in f[1:3] for q in (-1, 1)]
    m = infla + 3 * voxel; a = np.min(pts, 0) - m; b = np.max(pts, 0) + m
    if region is not None:   # solo se calcula la zona de la placa
        q = np.array(region, float); z = 4 * voxel; a[:2] = np.maximum(a[:2], q.min(0) - z); b[:2] = np.minimum(b[:2], q.max(0) + z); a[2] = max(a[2], -420)
    n = np.ceil((b - a) / voxel).astype(int)
    X, Y, P = (np.float32(a[i]) + np.arange(n[i], dtype=np.float32).reshape([-1 if q == i else 1 for q in range(3)]) * voxel for i in range(3))
    EJES, D, kk = (X, Y, P), np.full(n, 1e3, np.float32), mezcla
    for f in formas:
        if f[0] == 'k': kk = f[1]; continue
        # Solo se evalúa la caja que rodea a cada músculo (más el radio de fusión)
        r = [max(f[2])] * 3 if f[0] == 'e' else [(max(f[3:5]) if f[0] == 't' else f[3] * max(1, f[4])) + 12] * 3; ps = np.array([f[1]] if f[0] == 'e' else f[1:3], float); mg = np.array(r) + kk + infla + 3 * voxel
        i0 = np.clip(np.floor((ps.min(0) - mg - a) / voxel).astype(int), 0, n); i1 = np.clip(np.ceil((ps.max(0) + mg - a) / voxel).astype(int), 0, n)
        if (i1 <= i0).any(): continue
        X, Y, P = (EJES[q][tuple(slice(i0[q], i1[q]) if w == q else slice(None) for w in range(3))] for q in range(3)); sub = tuple(slice(i0[q], i1[q]) for q in range(3)); Ds = D[sub]
        if f[0] == 't':
            A, B = np.array(f[1], float), np.array(f[2], float); d = B - A; t = np.clip(((X - A[0]) * d[0] + (Y - A[1]) * d[1] + (P - A[2]) * d[2]) / max(d @ d, 1e-6), 0, 1)
            e = np.sqrt((X - A[0] - t * d[0]) ** 2 + (Y - A[1] - t * d[1]) ** 2 + (P - A[2] - t * d[2]) ** 2) - (f[3] + t * (f[4] - f[3]))
        else:
            if f[0] == 'e':
                c = np.array(f[1], float); r = f[2]; g = math.radians(f[3]); ej = [(math.cos(g), math.sin(g), 0), (-math.sin(g), math.cos(g), 0), (0, 0, 1)]
            else:
                A, B = np.array(f[1], float), np.array(f[2], float); c = (A + B) / 2; L = np.linalg.norm(B - A); w = (B - A) / L; p = np.array((0, 0, 1.)); p -= w * (p @ w); p /= np.linalg.norm(p); ej = [np.cross(w, p), w, p]; r = (f[3], L * .56, f[3] * f[4])
            q = [(X - c[0]) * v[0] + (Y - c[1]) * v[1] + (P - c[2]) * v[2] for v in ej]
            k0 = np.sqrt(sum((u / z) ** 2 for u, z in zip(q, r))); k1 = np.sqrt(sum((u / z ** 2) ** 2 for u, z in zip(q, r))) + 1e-9; e = k0 * (k0 - 1) / k1
        h = np.maximum(kk - np.abs(Ds - e), 0) / kk; D[sub] = np.minimum(Ds, e) - h * h * kk / 4
    X, Y, P = EJES
    D -= infla
    for ej in range(3):   # bordes siempre fuera: la malla queda cerrada
        for lado in (0, -1): D[tuple(lado if q == ej else slice(None) for q in range(3))] = np.maximum(D[tuple(lado if q == ej else slice(None) for q in range(3))], voxel)
    return D, a, X, Y, P

def mallar(D, a, voxel, mat, suav=2):
    g = openvdb.FloatGrid(1e3); g.copyFromArray(np.ascontiguousarray(D)); v, q = g.convertToQuads(0.0)
    v = v * voxel + a; me = bpy.data.meshes.new('f'); me.from_pydata(np.stack([v[:, 0], -v[:, 2], -v[:, 1]], 1) * E, [], q.tolist()); me.update(); bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for _ in range(suav): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(me); bm.free(); return objeto(me, mat)

def fundir(formas, mat='piel', voxel=5., infla=0., suav=2, mezcla=34):
    D, a, *_ = campo(formas, voxel, infla, mezcla); return mallar(D, a, voxel, mat, suav)

def sdf_poligono(X, Y, pts):
    P = np.array(pts, float); d = np.full(np.broadcast(X, Y).shape, 1e9); s = np.ones_like(d)
    for i in range(len(P)):
        A, B = P[i], P[i - 1]; e = B - A; wx, wy = X - A[0], Y - A[1]; t = np.clip((wx * e[0] + wy * e[1]) / max(e @ e, 1e-9), 0, 1); d = np.minimum(d, (wx - e[0] * t) ** 2 + (wy - e[1] * t) ** 2)
        c1, c2, c3 = Y >= A[1], Y < B[1], e[0] * wy > e[1] * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)

def hornear(o, mat):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return objeto(me, mat)

def prisma(pts, p1=-20, p2=900):
    bm = bmesh.new(); a = [bm.verts.new(V(x, y, p1)) for x, y in pts]; b = [bm.verts.new(V(x, y, p2)) for x, y in pts]; n = len(pts)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); return objeto(me, 'hierro', False)

def arbol(o, borrar=False):
    bm = bmesh.new(); bm.from_mesh(o.data); t = BVHTree.FromBMesh(bm); bm.free()
    if borrar: bpy.data.objects.remove(o)
    return t
def proyectar(t, x, y, sep=0):
    h = t.ray_cast(V(x, y, 1500), Vector((0, 1, 0)))[0]
    return h + Vector((0, -sep * E, 0)) if h else None

def curva(puntos, r, mat, cerrada=False, radios=None):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r * E; c.bevel_resolution = 2; c.materials.append(material(mat))
    for k, pts in enumerate(puntos if isinstance(puntos[0], (list, tuple)) and isinstance(puntos[0][0], Vector) else [puntos]):
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = cerrada; s.use_smooth = True
        for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = radios(i / max(1, len(pts) - 1)) if radios else 1
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); return o

def densificar(pts, paso=14):
    r = []
    for i, (x, y) in enumerate(pts):
        x2, y2 = pts[(i + 1) % len(pts)]; n = max(1, int(math.hypot(x2 - x, y2 - y) / paso)); r += [(x + (x2 - x) * k / n, y + (y2 - y) * k / n) for k in range(n)]
    return r

def armadura(formas, region, mat='bronce', grosor=16, voxel=7., borde=9, remaches=70, suav=4, fondo=-20, mezcla=60):
    """Placa ceñida al cuerpo: infla los mismos músculos y recorta con la silueta de la región."""
    D, a, X, Y, P = campo(formas, voxel, grosor, mezcla, region); t = arbol(mallar(D, a, voxel, mat, suav), True)
    mallar(np.maximum(np.maximum(D, sdf_poligono(X, Y, region)), fondo - P).astype(np.float32), a, voxel, mat, suav)
    if borde:
        tr, act = [], []
        for x, y in densificar(region):
            p = proyectar(t, x, y, 1)
            if p: act.append(p)
            elif len(act) > 1: tr.append(act); act = []
            else: act = []
        if len(act) > 1: tr.append(act)
        if tr: curva(tr, borde, mat, len(tr) == 1 and len(tr[0]) == len(densificar(region)))
        if remaches:
            cx = sum(p[0] for p in region) / len(region); cy = sum(p[1] for p in region) / len(region)
            for x, y in densificar(region, remaches):
                d = math.hypot(cx - x, cy - y) or 1; p = proyectar(t, x + (cx - x) / d * 26, y + (cy - y) / d * 26)
                if p: bola(p, 8, mat)
    return t

def bola(p, r, mat, esc=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=r * E, matrix=Matrix.Translation(p) @ Matrix.Diagonal((*esc, 1))); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); return objeto(me, mat)
def bolas(lista, mat):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=E); bm.verts.ensure_lookup_table()
    v = np.array([q.co[:] for q in bm.verts]); c = np.array([[q.index for q in f.verts] for f in bm.faces]); bm.free()
    vs = np.concatenate([v * r + np.array(p) for p, r in lista]); fs = np.concatenate([c + i * len(v) for i in range(len(lista))])
    me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], fs.tolist()); me.update(); return objeto(me, mat)
def cono(a, b, r1, r2, mat):
    bm = bmesh.new(); d = b - a; bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=r1 * E, radius2=r2 * E, depth=d.length, matrix=Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); return objeto(me, mat)
def caja(c, m, mat, bisel=4, giro=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(V(*c)) @ Matrix.Rotation(giro, 4, 'Y') @ Matrix.Diagonal((m[0] * E, m[2] * E, m[1] * E, 1))); me = bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free(); o = objeto(me, mat, False)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bisel * E; b.segments = 2; return o
def desplazar(o, esc, fuerza, sem=0):
    vs = o.data.vertices; co = [v.co.copy() for v in vs]; no = [v.normal.copy() for v in vs]; d = Vector((sem, sem, 0)); r = []
    for c, m in zip(co, no): r.extend(c + m * (noise.fractal(c * esc + d, 1, 2, 5) * fuerza * E))
    vs.foreach_set('co', r); o.data.update(); return o

def render(nombre, x1, y1, x2, y2, escala=1.25, muestras=9, desde_atras=False, tilt=0):
    s = bpy.context.scene; w, h = x2 - x1, y2 - y1; escala *= float(os.environ.get('ESC', 1)); muestras = int(muestras * float(os.environ.get('CAL', 1)))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h) * E; cam.clip_end = 500; o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); s.camera = o
    o.location = V((x1 + x2) / 2, (y1 + y2) / 2, -3000 if desde_atras else 3000); o.rotation_euler = (math.pi / 2 - tilt, 0, math.pi if desde_atras else 0)
    if tilt: o.location = Vector((o.location.x, -30 * math.cos(tilt), o.location.z + 30 * math.sin(tilt)))
    s.render.resolution_x, s.render.resolution_y = round(w * escala), round(h * escala); s.cycles.samples = muestras
    s.render.filepath = os.path.join(IMG, nombre + '.png'); bpy.ops.render.render(write_still=True); print('LISTO', nombre, flush=True)
