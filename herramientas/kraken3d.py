# Kraken y barco. Uso: blender -b -t 7 --python kraken3d.py -- anillo punta cabeza cabezaAbierta barco mastil ballesta arpon
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base3d import *
from quetzal3d import brillo
CAJAS = {'anillo': (-140, -130, 140, 130), 'punta': (-90, -210, 90, 90), 'cabeza': (-820, -1960, 820, 330), 'cabezaAbierta': (-820, -1960, 820, 330), 'barco': (-1120, -560, 1160, 150), 'mastil': (-340, -1010, 340, 30), 'ballesta': (-150, -170, 170, 30), 'arpon': (-130, -26, 130, 26)}

def piel_kraken(esc=1.):
    n0 = f'kraken{esc}'
    if n0 in MAT: return n0
    m = bpy.data.materials.new(n0); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); tc = n.new('ShaderNodeTexCoord').outputs['Object']
    def tex(t, s, **k):
        x = n.new(t); x.inputs['Scale'].default_value = s * esc; l.new(tc, x.inputs['Vector'])
        for q, v in k.items(): x.inputs[q].default_value = v
        return x.outputs['Distance'] if 'Voronoi' in t else x.outputs[0]
    def rampa(f, *cs):
        r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = cs[0][0], cs[-1][0]; e[0].color, e[1].color = (*cs[0][1], 1), (*cs[-1][1], 1)
        for p, c in cs[1:-1]: e.new(p).color = (*c, 1)
        l.new(f, r.inputs[0]); return r.outputs[0]
    def mult(a, c):
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; l.new(a, x.inputs[6]); l.new(c, x.inputs[7]); return x.outputs[2]
    base = rampa(tex('ShaderNodeTexNoise', .55, Detail=7, Distortion=.8), (.3, (.030, .008, .045)), (.5, (.17, .014, .045)), (.74, (.42, .06, .06)))
    man = tex('ShaderNodeTexVoronoi', 1.5); base = mult(base, rampa(man, (.12, (.35, .5, .6)), (.3, (1, 1, 1)), (.7, (1.25, 1.1, 1))))
    pt = n.new('ShaderNodeNewGeometry').outputs['Pointiness']; base = mult(base, rampa(pt, (.43, (.3, .2, .3)), (.5, (1, 1, 1)), (.57, (1.7, 1.4, 1.2)))); l.new(base, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .26
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = .5
    ant = None
    for f, s, d in ((tex('ShaderNodeTexNoise', 2.2, Detail=6), .5, .12), (tex('ShaderNodeTexVoronoi', 7), .35, .05)):
        k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = s; k.inputs['Distance'].default_value = d; l.new(f, k.inputs['Height'])
        if ant: l.new(ant, k.inputs['Normal'])
        ant = k.outputs[0]
    l.new(ant, b.inputs['Normal']); MAT[n0] = m; return n0
def ventosa_mat():
    if 'ventosa' not in MAT: brillo('ventosa', (.72, .34, .26), 0); next(x for x in MAT['ventosa'].node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Roughness'].default_value = .3
    return 'ventosa'
def ventosa(x, y, p, r, nx=0):
    m = ventosa_mat(); d = Vector((nx, -1, 0)).normalized(); c = V(x, y, p); u = d.cross(Vector((0, 0, 1))).normalized(); w = u.cross(d)
    cono(c - d * r * E * .3, c + d * r * E * .35, r, r * .92, m); curva([c + d * r * E * .35 + (u * math.cos(a) + w * math.sin(a)) * r * E * .86 for a in [k * math.tau / 20 for k in range(20)]], r * .24, m, True); bola(c + d * r * E * .36, r * .55, 'encia', (1, .35, 1))
def anillo():
    k = piel_kraken(2.2); fundir([tubo((0, -125, 0), (0, 125, 0), 92, 92), musc((-52, -150, 40), (-52, 150, 40), 48), musc((52, -150, 40), (52, 150, 40), 48)], k, 4, mezcla=24)
    for y in (-65, 0, 65): [ventosa(s * 37, y + (12 if s > 0 else -12), 92, 27, s * .3) for s in (-1, 1)]
def punta():
    k = piel_kraken(2.2); P = [(0, 90), (4, 20), (0, -50), (-14, -110), (-6, -160), (18, -178), (30, -158), (20, -142)]; R = [92, 72, 52, 36, 25, 19, 14, 9]
    fundir([tubo((*P[i], 0), (*P[i + 1], 0), R[i], R[i + 1]) for i in range(7)], k, 3.2, mezcla=14)
    for i, (y, r) in enumerate(((50, 20), (5, 17), (-38, 13), (-76, 10), (-108, 7))): [ventosa((-5 if i > 2 else 0) + s * r * 1.15, y, R[min(i, 5)] * .84 - i * 3, r, s * .3) for s in (-1, 1)]
def cabeza(ab=False):
    pk = piel_kraken(.8); R = random.Random(5)
    F = [k(150), elip(0, -1210, -40, 470, 690, 400), elip(0, -700, 30, 560, 430, 400), elip(0, -330, 90, 470, 330, 360)] + espejo(k(70), musc((70, -800, 350), (590, -960, 190), 92), elip(335, -690, 270, 185, 165, 160), k(90), k(60), tubo((90, -1860, -60), (700, -1400, -90), 46, 30), tubo((700, -1400, -90), (330, -1010, -60), 30, 60), tubo((120, -1700, -60), (560, -1370, -90), 90, 55), tubo((200, -1450, -60), (470, -1290, -90), 110, 60), k(70), musc((120, -1750, 90), (300, -1050, 260), 70))
    for i, x in enumerate((-430, -250, -90, 90, 250, 430)):
        s = 1 if x > 0 else -1; F += [k(50), tubo((x * .8, -260, 240), (x * 1.25, 30, 300), 120, 105), tubo((x * 1.25, 30, 300), (x * 1.6 + s * 30, 330, 230), 105, 90)]
    o = fundir(F, pk, 11, mezcla=90, suav=3); t = arbol(o)
    for i, x in enumerate((-430, -250, -90, 90, 250, 430)):
        for q in range(4):
            u = q / 3; p = proyectar(t, x * (1.12 + .3 * u), -30 + 250 * u, 0)
            if p: ventosa(p.x / E, -p.z / E, -p.y / E + 4, 34 - q * 2, (1 if x > 0 else -1) * .25)
    brillo('iris', (1, .55, .02), .8)
    for s in (-1, 1):
        c = V(s * 335, -690, 350); bola(c, 128, 'ojo', (1, .8, .88))
        for sg, g in ((-1, 40), (1, 26)): curva([V(s * 335 + 150 * u, -690 + sg * 112 * (1 - u * u) ** .7 + (-s * u * 52 + 18 if sg < 0 else 0), 350 + 95 * (1 - u * u)) for u in [i / 12 - 1 for i in range(25)]], g, pk)
    y = -265
    if ab:
        c = proyectar(t, 0, y); z = -c.y / E; bola(V(0, y, z - 40), 205, 'negro', (1, .45, 1)); aro = [V(205 * math.cos(a), y + 205 * math.sin(a), z + 22) for a in [i * math.tau / 40 for i in range(40)]]; curva(aro, 40, pk, True)
        for r, n, L, q in ((190, 22, 66, 46), (138, 17, 52, 38), (90, 12, 40, 30)):
            curva([V(r * math.cos(a), y + r * math.sin(a), z + q - 8) for a in [i * math.tau / 40 for i in range(40)]], 13, 'encia', True)
            for i in range(n): a = i * math.tau / n + r; cono(V(r * math.cos(a), y + r * math.sin(a), z + q), V((r - L) * math.cos(a), y + (r - L) * math.sin(a), z + q + 28), 14, 1, 'hueso')
        for sg, h in ((-1, 205), (1, 165)): curva([V(0, y + sg * (250 - 118 * u ** 1.3), z + 20 + 130 * math.sin(u * 2.3)) for u in [i / 12 for i in range(13)]], 62, 'hierro', radios=lambda u: 1.05 - .95 * u)
    else:
        c = proyectar(t, 0, y); z = -c.y / E; curva([V(120 * math.cos(a), y + 130 * math.sin(a), z + 8) for a in [i * math.tau / 40 for i in range(40)]], 38, pk, True)
        curva([V(0, y - 105 + 165 * u, z + 20 + 110 * math.sin(u * 2.5)) for u in [i / 12 for i in range(13)]], 84, 'hierro', radios=lambda u: 1.05 - .95 * u ** 1.5); curva([V(0, y + 100 - 80 * u, z + 20 + 60 * math.sin(u * 2.2)) for u in [i / 12 for i in range(13)]], 60, 'hierro', radios=lambda u: 1.05 - .9 * u)
    # percebes, cicatrices y arpones viejos
    for _ in range(70):
        g = R.choice(((-300, -1500), (330, -1250), (-430, -950), (120, -1080), (-60, -1650), (440, -520))); x, q = g[0] + R.gauss(0, 70), g[1] + R.gauss(0, 80); p = proyectar(t, x, q)
        if p: r = R.uniform(13, 30); d = V(R.uniform(-9, 9), R.uniform(-14, 2), r * 1.5); cono(p, p + d, r, r * .38, 'piedra'); bola(p + d, r * .24, 'roca', (1.2, .5, .5))
    for x, q, dx, dy in ((-210, -1330, -190, -150), (260, -1560, 170, -170), (420, -1040, 230, -60)):
        p = proyectar(t, x, q); curva([p, p + V(dx, dy, 190)], 11, 'madera'); curva([p + V(dx, dy, 190) + V(0, 260 * u + 20 * math.sin(u * 5), -60 * u) for u in [i / 10 for i in range(11)]], 7, 'cuerda')
def cabezaAbierta(): cabeza(True)

def barco():
    R = random.Random(8); izq = lambda y: -905 - (max(0, -y - 40)) * .55 + max(0, y + 60) * 1.1; der = lambda y: 905 + (max(0, -y - 40)) * .5 - max(0, y + 60) * 1.35
    def fila(x1, x2, y, pr, alto=33, mat='madera'):
        x = x1
        while x < x2 - 2:
            w = min(R.uniform(170, 330), x2 - x); w = x2 - x if x2 - x - w < 70 else w; caja((x + w / 2, y + alto / 2, pr + R.uniform(-3, 3)), (w - 4, alto - 3, 40), mat, 4)
            for q in (14, w - 14): bola(V(x + q, y + alto / 2, pr + 22), 5, 'hierro')
            x += w
    for i in range(10): y = -190 + i * 33; fila(izq(y), der(y), y, 60 - abs(i - 3) ** 1.6 * 5)
    prisma([(izq(-190) + 14, -196), (der(-190) - 14, -196), (der(130) - 10, 130), (izq(130) + 10, 130)], -60, 26); prisma([(-975, -296), (-566, -296), (-566, -190), (-960, -190)], -60, 40); prisma([(975, -296), (626, -296), (626, -190), (960, -190)], -60, 40)
    caja((0, -200, 50), (1850, 22, 90), 'madera', 5)                      # cubierta: borde superior en y = -211... la pisada queda en -200
    for x1, x2, n in ((-985, -560, 3), (620, 985, 3)):
        for i in range(n): fila(x1 + (0 if x1 < 0 else 0), x2, -300 + i * 33, 66)
        caja(((x1 + x2) / 2, -304, 60), (x2 - x1 + 24, 20, 96), 'madera', 5); curva([V(x1, -250, 92), V(x2, -250, 92)], 9, 'bronce')
    for y, g in ((-170, 15), (-60, 13)): curva([V(x, y - (abs(x) / 900) ** 3 * 26, 92) for x in range(-930, 931, 60)], g, 'bronce')
    for i in range(-6, 7):
        c = V(i * 84, -112, 108); bola(c, 38, 'rojo' if i % 2 else 'bronce', (1, .35, 1)); bola(c + V(0, 0, 14), 13, 'bronce'); curva([c + V(38 * math.cos(a), 38 * math.sin(a), 4) for a in [k * math.tau / 24 for k in range(24)]], 5, 'bronce', True)
    curva([V(960 + 150 * math.sin(u * 2.0) - 60 * u * u, -230 - 215 * u, 40) for u in [i / 16 for i in range(17)]], 44, 'madera', radios=lambda u: 1.1 - .5 * u)      # mascarón
    p = V(1012, -430, 40); bola(p, 46, 'bronce', (1.35, .9, .9)); bola(p + V(46, 8), 26, 'bronce', (1.4, .9, .8)); [curva([p + V(-10, -30, s * 14), p + V(-34, -66, s * 24), p + V(4, -96, s * 28)], 10, 'hueso', radios=lambda u: 1.1 - .8 * u) for s in (-1, 1)]; bola(p + V(14, -10, 38), 7, 'negro')
    curva([V(-985 - 110 * math.sin(u * 2.4), -240 - 190 * u + 50 * u * u, 40) for u in [i / 16 for i in range(17)]], 40, 'madera', radios=lambda u: 1.1 - .6 * u)
    brillo('farol', (1, .5, .12), 9)
    for x, y in ((-930, -330), (640, -330)): curva([V(x, y + 26, 90), V(x, y - 60, 90)], 6, 'hierro'); bola(V(x, y - 78, 90), 19, 'farol'); [curva([V(x + s * 20, y - 100, 90), V(x + s * 20, y - 54, 90)], 4, 'hierro') for s in (-1, 1)]; cono(V(x, y - 98, 90), V(x, y - 122, 90), 28, 3, 'hierro')
def mastil():
    R = random.Random(2); cono(V(0, 25, 0), V(0, -940, 0), 30, 19, 'madera')
    for y in range(-900, 0, 95): curva([V(33 * math.cos(a), y, 33 * math.sin(a)) for a in [k * math.tau / 24 for k in range(24)]], 7, 'cuerda', True)
    for y, L in ((-330, 250), (-640, 210)):
        cono(V(-L, y + 14, 30), V(L, y + 14, 30), 14, 14, 'madera'); [bola(V(s * L, y + 14, 30), 19, 'bronce') for s in (-1, 1)]; caja((0, y + 14, 34), (70, 34, 50), 'hierro', 4)
    bm = bmesh.new(); N, M = 90, 66; P = lambda i, j: V(-195 + 390 * i / N * (1 + .10 * j / M), -615 + 270 * j / M, 18 - 60 * math.sin(math.pi * j / M) * (1 + .2 * math.sin(i * .2)))
    G = [[bm.verts.new(P(i, j)) for j in range(M + 1)] for i in range(N + 1)]
    for i in range(N):
        for j in range(M):
            if noise.noise(Vector((i * .064, j * .079, 3))) < .27 + .1 * (1 - j / M): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    me = bpy.data.meshes.new('v'); bm.to_mesh(me); bm.free(); o = objeto(me, 'capa'); o.modifiers.new('s', 'SOLIDIFY').thickness = .05
    caja((0, -873, 0), (158, 14, 110), 'madera', 4)
    for i in range(-3, 4): caja((i * 25, -845, 50), (20, 46, 10), 'madera', 3)
    curva([V(-80, -822, 56), V(80, -822, 56)], 7, 'bronce'); bola(V(0, -950), 22, 'bronce')
    for s in (-1, 1): curva([V(s * 14, -800, 10), V(s * 325, -20, 10)], 5, 'cuerda'); curva([V(s * 205, -640, 40), V(s * 120, -480, 50), V(s * 245, -330, 40)], 4, 'cuerda')
def ballesta():
    caja((0, 0, 0), (200, 26, 80), 'madera', 5); [curva([V(x, 5, 30), V(20, -70, 30)], 13, 'madera') for x in (-70, 90)]; caja((10, -78, 20), (250, 24, 40), 'madera', 5); caja((10, -92, 20), (240, 8, 18), 'bronce', 2)
    curva([V(70 + 50 * math.cos(a), -84 + 22 * math.sin(a) * 2.2, 50 + 40 * math.sin(a)) for a in [i / 12 * math.pi - math.pi / 2 for i in range(13)]], 13, 'hierro'); curva([V(70, -132, 14), V(-60, -92, 40), V(70, -36, 90)], 4, 'cuerda'); bola(V(70, -84, 50), 20, 'bronce'); [bola(V(x, 14, 46), 16, 'bronce', (1, .5, 1)) for x in (-80, 80)]
def arpon():
    cono(V(-120, 0), V(70, 0), 6, 6, 'madera'); cono(V(66, 0), V(126, 0), 15, 1, 'acero'); [curva([V(86, 0), V(52, s * 20)], 5, 'acero', radios=lambda u: 1.2 - .8 * u) for s in (-1, 1)]; [curva([V(x + 8 * math.cos(a) * .3, 8 * math.sin(a), 8 * math.cos(a)) for a in [k * math.tau / 12 for k in range(12)]], 3, 'cuerda', True) for x in (-100, -90, -80, 40, 50)]
if __name__ == '__main__':
    for p in sys.argv[sys.argv.index('--') + 1:]:
        t0 = time.time(); limpiar(); random.seed(7); globals()[p]()
        d = bpy.data.lights.new('r', 'SUN'); d.color = (.35, .75, .9); d.energy = 1.6; d.angle = .6; o = bpy.data.objects.new('r', d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (math.radians(120), 0, math.radians(-25))   # reflejo del mar
        print('MODELO', p, round(time.time() - t0, 1), flush=True); render('k_' + p, *CAJAS[p], escala={'cabeza': .9, 'cabezaAbierta': .9, 'arpon': 1.6}.get(p, 1.2))
