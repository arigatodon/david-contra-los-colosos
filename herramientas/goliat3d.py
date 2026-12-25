# Uso: blender -b -t 4 --python goliat3d.py -- torso cabeza ...   (ESC y CAL bajan resolución y muestras para borradores)
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base3d import *
random.seed(7)
CAJAS = {'pie': (-282, -150, 282, 300), 'espinilla': (-275, -245, 275, 800), 'muslo': (-310, -200, 310, 840), 'pelvis': (-520, -240, 520, 510), 'torso': (-710, -1015, 710, 160), 'brazo': (-285, -250, 285, 750),
         'antebrazo': (-245, -200, 245, 655), 'mano': (-218, -135, 218, 338), 'puno': (-218, -135, 218, 338), 'garrote': (-248, -330, 248, 1120), 'cabeza': (-336, -780, 336, 345), 'cabezaRugido': (-336, -780, 336, 345), 'cabezaCerrada': (-336, -780, 336, 345)}

def venas(t, caminos, r=5):
    for c in caminos:
        pts = []
        for i in range(len(c) - 1):
            for k in range(12):
                u = k / 12; x = c[i][0] + (c[i + 1][0] - c[i][0]) * u; y = c[i][1] + (c[i + 1][1] - c[i][1]) * u; p = proyectar(t, x + 9 * math.sin((i + u) * 7), y, -r * .45)
                if p: pts.append(p)
        if len(pts) > 2: curva(pts, r, 'piel', radios=lambda u: 1 - .6 * u)

def torso():
    F = [k(90), elip(0, -540, 0, 400, 330, 230), elip(0, -60, 0, 312, 230, 190), elip(0, -270, 0, 330, 260, 195), elip(0, -850, -20, 230, 85, 130)] + espejo(
        musc((245, -60, -20), (490, -690, -40), 135), k(40), elip(470, -725, 0, 135, 125, 135), k(26), elip(208, -612, 182, 216, 126, 98, 8), musc((330, -590, 165), (520, -730, 90), 80), k(60), musc((40, -905, -30), (480, -770, -20), 95),
        k(45), musc((45, -782, 165), (450, -818, 80), 24), k(15), elip(72, -405, 204, 71, 54, 44), elip(74, -290, 200, 74, 54, 42), elip(72, -178, 190, 70, 52, 40), elip(62, -40, 172, 66, 100, 38),
        k(34), musc((225, -350, 112), (262, 20, 100), 60), k(26), *[musc((250 + i * 6, -455 + i * 62, 175 - i * 12), (375 - i * 22, -500 + i * 66, 60), 27) for i in range(4)])
    o = fundir(F, 'piel', 7); t = arbol(o)
    venas(t, [[(300, -700), (230, -560), (260, -470)], [(-390, -720), (-280, -640), (-300, -540)], [(-190, 10), (-150, -90), (-210, -170)], [(170, 20), (200, -80), (160, -130)]], 6)
    for s in (-1, 1): bola(proyectar(t, s * 285, -555, -6), 14, 'cuero', (1, .5, 1))
    armadura(F, [(-560, -838), (-470, -852), (425, -395), (372, -318)], 'cuero', 12, 8, 8, 60)
    a = armadura(F, [(35, -690), (180, -740), (345, -715), (425, -600), (345, -480), (150, -455), (30, -545)], 'bronce', 30, 7, 13, 62, 12)

def brazo():
    F = [elip(0, 20, 0, 150, 165, 130), tubo((0, 100, 0), (0, 590, 0), 82, 74), elip(0, 600, 0, 92, 75, 85), k(20), musc((-62, -70, 75), (-40, 250, 80), 78), musc((62, -70, 70), (45, 250, 75), 82), musc((0, -90, 95), (0, 265, 90), 62),
         musc((-12, 185, 82), (-5, 565, 78), 92), musc((-85, 170, -20), (-62, 560, -10), 82), musc((88, 170, -10), (62, 570, 0), 84)]
    t = arbol(fundir(F)); venas(t, [[(-30, 260), (15, 390), (-20, 540)], [(60, 300), (30, 420)]], 6)
    armadura(F, [(-200, 70), (-200, -200), (200, -200), (200, 70), (90, 128), (0, 142), (-90, 128)], 'bronce', 26, 7, 12, 60, 14)
    armadura(F, [(-200, 30), (-200, -200), (200, -200), (200, 30), (0, 82)], 'bronce', 42, 7, 9, 0, 14)
    armadura(F, [(-200, -40), (-200, -200), (200, -200), (200, -40), (0, 12)], 'bronce', 56, 7, 9, 0, 14)
def antebrazo():
    F = [elip(0, -10, 0, 98, 82, 88), tubo((0, 0, 0), (0, 560, 0), 70, 62), k(18), musc((-66, -50, 25), (-32, 400, 30), 74), musc((70, -40, 15), (36, 420, 20), 76), musc((8, 0, 60), (0, 430, 45), 60), elip(0, 540, 0, 78, 60, 58)]
    t = arbol(fundir(F)); venas(t, [[(30, 0), (-20, 70), (20, 128)], [(20, 475), (-10, 550)]], 5)
    armadura(F, [(-170, 128), (170, 128), (170, 475), (-170, 475)], 'cuero', 13, 6, 9, 0)
    for y in (128, 245, 372): armadura(F, [(-170, y), (170, y), (170, y + 62), (0, y + 88), (-170, y + 62)], 'bronce', 24, 6, 8, 52)
def dedo(pts, r): return [tubo(pts[i], pts[i + 1], r * (1 - .1 * i), r * (.9 - .1 * i)) for i in range(len(pts) - 1)] + [elip(*p, r * 1.13, r * 1.05, r * 1.1) for p in pts[1:-1]]
def mano():
    F = [elip(0, 62, 0, 88, 95, 44), tubo((0, -50, 0), (0, 40, 0), 60, 66)]
    D = [((-64, 125, 14), (-84, 180, 42), (-88, 222, 40), (-82, 250, 14)), ((-22, 135, 18), (-28, 200, 48), (-30, 246, 44), (-28, 274, 12)), ((22, 135, 18), (28, 198, 48), (32, 242, 44), (30, 270, 12)), ((64, 120, 12), (84, 172, 42), (92, 212, 38), (86, 238, 12)), ((78, 20, 10), (128, 68, 46), (134, 118, 60), (120, 148, 60))]
    for d in D: F += dedo(d, 23 if d is not D[4] else 27)
    for x in (-60, -20, 20, 58): F += [musc((x * .5, 20, 38), (x, 130, 34), 11)]
    t = arbol(fundir(F, voxel=3.2, mezcla=13)); venas(t, [[(-30, -20), (-10, 40), (-40, 100)], [(20, 0), (35, 60), (12, 110)]], 5)
    for d in D:
        a, b = d[-2], d[-1]; p = proyectar(t, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3, -3)
        if p: bola(p, 15, 'hueso', (.95, .35, 1.1))
def puno():
    F = [elip(0, 80, -20, 92, 100, 60), tubo((0, -50, 0), (0, 50, -10), 60, 72)]
    for i, y in enumerate((38, 80, 122, 162)): F += dedo(((-86 + i * 3, y, 10), (-82 + i * 3, y, 78), (0, y + 3, 100), (66 - i * 6, y + 5, 76), (74 - i * 6, y + 6, 30)), 24 - i)
    F += dedo(((80, 20, 10), (92, 60, 80), (52, 104, 124), (10, 118, 128)), 27)
    t = arbol(fundir(F, voxel=3.2, mezcla=13)); venas(t, [[(-30, -30), (-50, 20)]], 5); p = proyectar(t, 14, 118, -3); bola(p, 17, 'hueso', (1.1, .35, .9))
def muslo():
    F = [tubo((0, -20, 0), (0, 720, 0), 145, 90), k(16), musc((0, -70, 112), (0, 620, 96), 84), musc((112, 20, 45), (86, 655, 50), 98), musc((-92, 240, 60), (-72, 705, 68), 82), musc((-118, -40, 10), (-72, 480, 0), 102), musc((60, -60, 90), (-95, 420, 95), 40)]
    t = arbol(fundir(F, voxel=6)); venas(t, [[(40, 200), (70, 340), (30, 470)], [(-60, 320), (-90, 450), (-50, 560)]], 6)
    armadura(F, [(-240, 430), (240, 430), (240, 488), (-240, 488)], 'cuero', 14, 7, 7, 60)
def espinilla():
    F = [elip(0, -35, 25, 102, 98, 92), elip(0, -35, 105, 58, 66, 34), tubo((0, 0, 0), (0, 680, 0), 86, 74), k(24), musc((-78, -10, -10), (-55, 470, -20), 96), musc((80, -10, -10), (58, 450, -20), 98), musc((0, 40, 60), (6, 650, 52), 52), musc((-40, 10, 60), (-36, 420, 50), 46), elip(0, 655, 0, 88, 55, 80)]
    t = arbol(fundir(F, voxel=6)); venas(t, [[(-60, 90), (-30, 130), (-60, 165)]], 5)
    armadura(F, [(-230, 168), (0, 122), (230, 168), (230, 300), (118, 640), (0, 672), (-118, 640), (-230, 300)], 'bronce', 22, 6, 13, 75, 10)
    curva([[proyectar(arbolG, x, y, 2) for x, y in c] for arbolG in [arbol(fundir(F, 'bronce', 8, 21, 4, 60), True)] for c in ([(s * (92 - 50 * math.sin(k / 12 * 3.14)), 230 + k * 32) for k in range(12)] for s in (-1, 1))], 7, 'bronce')
def pie():
    F = [tubo((0, -60, -70), (0, 60, -60), 88, 100), elip(0, 100, 20, 140, 66, 140), musc((0, -20, -30), (10, 160, 190), 92), elip(-90, -5, -70, 28, 30, 30), elip(90, -5, -70, 28, 30, 30)]
    dd = ((-104, 32), (-46, 28), (6, 27), (56, 25), (104, 23))
    for x, r in dd: F += [tubo((x * .8, 130, 120), (x, 150, 235), r * .9, r), elip(x, 156, 262, r * 1.05, r, r)]
    t = arbol(fundir(F, voxel=3.4, mezcla=12))
    for x, r in dd: bola(proyectar(t, x, 148, -2), r * .62, 'hueso', (1, .3, .8))
    caja((0, 183, 60), (336, 16, 400), 'cuero')
    for y in (22,): armadura(F, [(-190, y + 14), (0, y), (190, y + 14), (190, y + 36), (0, y + 24), (-190, y + 36)], 'cuero', 9, 4, 5, 50, mezcla=16)
    armadura(F, [(-15, -40), (15, -40), (15, 96), (-15, 96)], 'cuero', 13, 4, 5, 40, mezcla=16)
def garrote():
    prof = [(-220, 30), (-150, 34), (0, 36), (200, 44), (420, 70), (640, 106), (800, 134), (900, 136), (970, 112), (1010, 60)]
    o = fundir([tubo((0, prof[i][0], 0), (0, prof[i + 1][0], 0), prof[i][1] - 5, prof[i + 1][1] - 5) for i in range(len(prof) - 1)], 'madera', 6)
    desplazar(o, .8, 26); desplazar(o, 4, 7, 5)
    for y, r in ((655, 112), (868, 142)): cono(V(0, y), V(0, y + 46), r + 4, r + 9, 'hierro'); [bola(V((r + 8) * math.sin(a), y + 23, (r + 8) * math.cos(a)), 9, 'hierro') for a in [k * .5 for k in range(-3, 4)]]
    for fila, (y, r) in enumerate(((590, 92), (750, 122), (830, 130), (955, 112))):
        for k in range(-3, 4): a = k * .55 + (fila % 2) * .27; d = Vector((math.sin(a), -math.cos(a), 0)); c = V(0, y) + d * r * E * .9; cono(c, c + d * .62, 17, 1.5, 'hierro')
    bola(V(0, -222), 38, 'hierro')
def pelvis():
    F = [elip(0, 60, 0, 345, 260, 200), elip(0, -60, 0, 330, 160, 195)]; fundir(F, 'cuero', 9)
    def tira(a, r, y1, y2, an, mat, tacos):
        s, c = math.sin(a), math.cos(a); nx, np = s, c; k = 1.09; tx, tp = c, -s * .7; L = math.hypot(tx, tp); tx /= L; tp /= L
        bm = bmesh.new(); filas = []; N = 9; fase = random.random() * 6
        for i in range(N):
            u = i / (N - 1); y = y1 + (y2 - y1) * u; e = r * (1 + .12 * u + .015 * math.sin(u * 5 + fase)); w = an * (.88 + .12 * u) if i < N - 1 else an * .35
            cx, cp = 385 * s * e, 255 * c * e; filas.append([bm.verts.new(V(cx + tx * w * j, y + (0 if i < N - 1 else 22), cp + tp * w * j + 5 * (1 - abs(j)))) for j in (-1, -.5, 0, .5, 1)])
        for i in range(N - 1):
            for j in range(4): bm.faces.new((filas[i][j], filas[i][j + 1], filas[i + 1][j + 1], filas[i + 1][j]))
        me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); o = objeto(me, mat); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .09; so.offset = 0; o.modifiers.new('b', 'BEVEL').width = .02
        for u in tacos: e = r * (1 + .12 * u) + .012; bola(V(385 * s * e, y1 + (y2 - y1) * u, 255 * c * e + 4), 14, 'bronce', (1, .5, 1))
    for i in range(-8, 9): tira(i * .19 + .095, .95, -10, 385 - abs(i) * 5, 38, 'cuero', ())
    for i in range(-7, 8): tira(i * .2, 1.03, -10, 370 - abs(i) * 7, 33, 'rojo', (.25, .5, .75, .93))
    C = [elip(0, -45, 0, 385, 250, 250)]
    armadura(C, [(-460, -98), (460, -98), (460, 18), (-460, 18)], 'bronce', 14, 7, 11, 0, 4)
    t = arbol(fundir(C, 'bronce', 9, 13), True)
    for x in (-330, -250, -165, 165, 250, 330): p = proyectar(t, x, -40); bola(p, 33, 'bronce', (1, .35, 1)); bola(p + Vector((0, -.1, 0)), 13, 'rojo')
    p = proyectar(t, 0, -38); bola(p, 82, 'bronce', (1, .3, .95)); bola(p + Vector((0, -.17, 0)), 52, 'hierro', (1, .3, .95)); bola(p + Vector((0, -.3, 0)), 22, 'bronce')

def cabeza(modo=''):
    ab = 62 if modo == 'Rugido' else 0
    F = [tubo((0, 60, -40), (0, -120, -20), 150, 135), elip(0, -300, -10, 178, 250, 175), elip(0, -70 + ab, 40, 138, 100 , 125), elip(0, -15 + ab, 120, 62, 42, 48)] + espejo(
        musc((14, -352, 172), (152, -352 - 14, 118), 29), elip(118, -222, 112, 52, 36, 46), musc((150, -200, 60), (110, -60 + ab, 90), 40), elip(28, -206, 204, 19, 15, 22), musc((40, -205, 168), (82, -110, 150), 20))
    F += [musc((0, -345, 160), (0, -215, 214), 27), elip(0, -212, 218, 29, 24, 30), musc((-62, -112, 158), (62, -112, 158), 17), musc((-55, -78 + ab * 1.5, 152), (55, -78 + ab * 1.5, 152), 18)]
    o = fundir(F, voxel=3.2, mezcla=22); 
    if modo == 'Rugido':
        c = bola(V(0, -58 + 6, 165), 66, 'negro', (1, 1.6, .82)); b = o.modifiers.new('b', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = c; b.solver = 'EXACT'; o = hornear(o, 'piel'); bpy.data.objects.remove(c)
        bola(V(0, -50, 40), 78, 'encia', (1, .7, 1)); bola(V(0, 0, 105), 40, 'encia', (1, 1, .35))
        for i in range(-3, 4):
            q = 142 - abs(i) ** 2 * 5; caja((i * 15.5, -90 + abs(i) * 2, q), (14, 27, 12), 'hueso', 4); caja((i * 14, -8 - abs(i) * 3, q - 8), (13, 22, 12), 'hueso', 4)
    # órbitas y ojos
    for s in (-1, 1):
        if modo != 'Cerrada': bola(V(s * 84, -304, 136), 39, 'ojo')
        g = math.radians(14 * s)
        for y0, y1, r in (((-360, -316 if modo != 'Cerrada' else -296, 45), (-290 if modo != 'Cerrada' else -300, -250, 44))):
            p = bola(V(s * 84, -304, 132), r, 'piel', (1.12, 1, 1)); c = prisma([(s * 84 - 70, y0), (s * 84 + 70, y0), (s * 84 + 70, y1 - (13 if y0 < -320 else 0) * (s)), (s * 84 - 70, y1 + (13 if y0 < -320 else 0) * (s))], -200, 400); b = p.modifiers.new('b', 'BOOLEAN'); b.operation = 'INTERSECT'; b.object = c; b.solver = 'EXACT'; hornear(p, 'piel'); bpy.data.objects.remove(c)
    t = arbol(o)
    # pelo: cejas, bigote y barba
    P = []
    def mechon(x, y, dx, dy, L, sep=4, on=9):
        p = proyectar(t, x, y, sep)
        if not p: return
        f = random.random() * 6; P.append([p + V(dx * u * L + on * math.sin(u * 5 + f) * u, dy * u * L, 16 * math.sin(u * 3) + on * math.cos(u * 6 + f) * u - 42 * u * u) for u in [i / 8 for i in range(9)]])
    for _ in range(260):
        s = random.choice((-1, 1)); x = random.uniform(22, 142); mechon(s * x, -352 - x * .1 + random.uniform(-9, 9), s * .9, -.25, 32, 2, 2)
    for _ in range(1000):
        s = random.choice((-1, 1)); x = random.uniform(0, 88); mechon(s * x, -138 + random.uniform(-12, 14) + x * .35, s * .8, .75 + x * .004, random.uniform(45, 85), 5, 5)
    for _ in range(4200):
        x = random.uniform(-168, 168); lim = -66 + ab * 1.6 - (abs(x) / 90) ** 2 * 55 if abs(x) < 95 else -215; y = random.uniform(lim, 40 + ab)
        if abs(x) < 72 and y < -56 + ab * 1.6: continue
        mechon(x, y, -x * .0022, 1, random.uniform(110, 190) * (1 - abs(x) / 340), 5, 12)
    curva(P, 3.4, 'pelo', radios=lambda u: 1.15 - u)
    # casco corintio con abertura en T
    H = [elip(0, -400, -10, 196, 196, 205), tubo((0, -380, -10), (0, -120, 0), 196, 178)]
    armadura(H, [(-300, -100), (-300, -660), (300, -660), (300, -100), (205, -70), (150, -120), (134, -262), (142, -365), (60, -385), (17, -372), (20, -262), (0, -240), (-20, -262), (-17, -372), (-60, -385), (-142, -365), (-134, -262), (-150, -120), (-205, -70)], 'bronce', 22, 4, 9, 0, 3, fondo=-400)
    h = arbol(fundir(H, 'bronce', 8, 20), True); 
    curva([[proyectar(h, s * (30 + 120 * math.sin(k / 14 * 2.2)), -410 - k * 11, 1) for k in range(15)] for s in (-1, 1)], 8, 'bronce')
    curva([proyectar(h, x, -392 - (1 - (x / 180) ** 2) * 14, 2) for x in range(-185, 186, 12)], 11, 'bronce')
    # penacho transversal de crin
    P = []
    for _ in range(2600):
        a = random.uniform(-1.12, 1.12); r0 = 205; L = random.uniform(95, 135) * (1 - .25 * abs(a)); d = random.uniform(-22, 22); f = random.uniform(-.13, .13)
        P.append([V((r0 + L * u) * math.sin(a + f * u), -402 - (r0 + L * u) * math.cos(a + f * u) + 10 * u * u, -30 + d * (1 + u) + 8 * u) for u in [i / 5 for i in range(6)]])
    curva(P, 4.2, 'cresta', radios=lambda u: 1.1 - .8 * u)
    curva([V(214 * math.sin(a), -402 - 214 * math.cos(a), -22) for a in [k * .1 for k in range(-12, 13)]], 24, 'bronce')

if __name__ == '__main__':
  for p in sys.argv[sys.argv.index('--') + 1:]:
      t0 = time.time(); limpiar(); random.seed(7)
      cabeza(p[6:]) if p.startswith('cabeza') else globals()[p]()
      print('MODELO', p, round(time.time() - t0, 1), flush=True); render('g_' + p, *CAJAS[p])
