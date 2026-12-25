# Utilería y paisaje. Uso: blender -b -t 4 --python utileria3d.py -- cuerda viga ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base3d import *
def u_cuerda():
    for f in range(3): curva([V(13 * math.cos(a), y, 13 * math.sin(a)) for y in range(-20, 141, 3) for a in [y / 120 * math.tau * 1 + f * math.tau / 3]], 13, 'cuerda')
    render('u_cuerda', -30, 0, 30, 120, 1.5, 48)
def u_viga():
    caja((0, 22, 0), (400, 40, 70), 'bronce', 6); [bola(V(x, 23, 36), 7, 'bronce') for x in range(-180, 181, 45)]; [caja((0, y, 34), (400, 6, 8), 'bronce', 2) for y in (5, 39)]; render('u_viga', -202, 0, 202, 46, 1.5, 48)
def u_tabla():
    o = [caja((x, 13, 0), (96, 24, 60), 'madera', 4, random.uniform(-.01, .01)) for x in (-150, -50, 50, 150)]; [caja((x, 13, 24), (14, 32, 26), 'hierro', 3) for x in (-190, 0, 190)]; render('u_tabla', -202, -4, 202, 34, 1.5, 48)
def u_lanza():
    cono(V(-190, 7), V(150, 7), 8, 7, 'madera'); cono(V(150, 7), V(215, 7), 15, 1, 'hierro'); [curva([V(x, 7 + 9 * math.cos(w), 9 * math.sin(w)) for w in [z * math.tau / 10 for z in range(10)]], 3, 'cuero', True) for x in range(100, 150, 7)]
    P = [[V(120 + random.uniform(-9, 9) + u * random.uniform(-9, 9), 14 + u * 46, 6 + random.uniform(-6, 6)) for u in (0, .3, .6, 1)] for _ in range(90)]; curva(P, 2.4, 'cresta'); render('u_lanza', -200, -14, 220, 66, 1.25, 48)
def u_piedra():
    caja((0, 24, 0), (300, 40, 90), 'piedra', 7); caja((0, 7, 4), (316, 15, 104), 'piedra', 5); [caja((x, 28, 44), (4, 36, 8), 'negro', 1) for x in (-75, 0, 75)]; render('u_piedra', -160, -2, 160, 46, 1.5, 40)
def u_columna():
    o = fundir([tubo((0, 0, 0), (0, 400, 0), 30, 34)], 'piedra', 4)
    for v in o.data.vertices: a = math.atan2(v.co.y, v.co.x); q = 1 - .09 * abs(math.sin(a * 8)); v.co.x *= q; v.co.y *= q
    desplazar(o, 2.2, 6); caja((0, -8, 0), (92, 18, 92), 'piedra', 4); caja((0, 8, 0), (76, 14, 76), 'piedra', 5); render('u_columna', -50, -20, 50, 400, 1.25, 40)
def u_roca(i=0): desplazar(desplazar(fundir([elip(0, 0, 0, 88, 78, 80), elip(30, 20, 20, 60, 66, 60)], 'roca', 4), 1.1, 34, i * 9), 5, 5); render('u_roca', -130, -130, 130, 130, .8, 40)
def u_guijarro(): desplazar(fundir([elip(0, 0, 0, 80, 62, 66)], 'piedra', 4), 1.2, 22); render('u_guijarro', -100, -100, 100, 100, .5, 40)
def u_flecha():
    cono(V(-390, 0), V(20, 0), 9, 9, 'madera'); cono(V(10, 0), V(85, 0), 24, 1, 'acero'); [caja((-345, y, 0), (90, 24, 5), 'rojo', 2) for y in (-17, 17)]; render('u_flecha', -400, -40, 90, 40, .5, 40)
def u_pan(): desplazar(fundir([elip(0, 0, 0, 130, 80, 90)], 'pan', 5), 1, 14); [caja((x, -34, 72), (14, 78, 18), 'lino', 5, .35) for x in (-52, 0, 52)]; render('u_pan', -150, -110, 150, 110, .3, 40)
def u_cuervo(n):
    al = (.95, .3, -.35, .1)[n]; fundir([k(18), elip(0, 0, 0, 120, 52, 55, -8), elip(112, -38, 0, 46, 42, 40), tubo((60, -10, 0), (105, -32, 0), 40)], 'pluma', 5); cono(V(145, -36), V(212, -26), 20, 2, 'hueso')
    for s in (-1, 1): bola(V(128, -50, s * 34), 8, 'encia')
    for q in range(5): caja((-150 - q * 3, 6 + q * 7, (q - 2) * 14), (130, 10, 22), 'pluma', 3, .1)
    for s in (-1, 1):
        for q in range(11):
            L = 235 - abs(q - 3) * 13; a = V(60 - q * 17, -20, s * 40); d = Vector((-.12 - q * .055, -s * math.cos(al) * .75, math.sin(al))).normalized(); m = a + d * L * E * .5
            curva([a, m, a + d * L * E + Vector((-.2, 0, -.12 * math.cos(al)))], 14, 'pluma', radios=lambda u: 1.15 - .8 * u)
    render(f'u_cuervo{n}', -300, -260, 240, 220, .25, 40)
def u_escudo():
    o = bola(V(0, 0, 0), 100, 'bronce', (1, .32, 1)); [bola(V(82 * math.cos(a), 82 * math.sin(a), 22), 8, 'oro') for a in [q * math.tau / 14 for q in range(14)]]; curva([V(98 * math.cos(a), 98 * math.sin(a), 4) for a in [q * math.tau / 40 for q in range(40)]], 8, 'oro', True)
    curva([V(56 * math.cos(a), 56 * math.sin(a), 27) for a in [q * math.tau / 32 for q in range(32)]], 5, 'oro', True); bola(V(0, 0, 30), 24, 'oro', (1, .7, 1)); [curva([V(26 * math.cos(a), 26 * math.sin(a), 31), V(54 * math.cos(a), 54 * math.sin(a), 27)], 6, 'oro') for a in [q * math.tau / 8 for q in range(8)]]; render('u_escudo', -110, -110, 110, 110, 1, 48)
def u_sello():
    o = desplazar(bola(V(0, 0, 0), 100, 'roca', (1, .3, 1)), 2, 9); curva([V(99 * math.cos(a), 99 * math.sin(a), 6) for a in [q * math.tau / 40 for q in range(40)]], 9, 'hierro', True)
    m = material('turquesa'); b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value = (.02, .9, .8, 1); b.inputs['Emission Strength'].default_value = 2.2
    for q in range(3): a = q * math.tau / 3 - .5; curva([V(70 * math.cos(a), 70 * math.sin(a), 26), V(70 * math.cos(a + 2.5), 70 * math.sin(a + 2.5), 26)], 7, 'turquesa')
    curva([V(76 * math.cos(a), 76 * math.sin(a), 24) for a in [q * math.tau / 32 for q in range(32)]], 5, 'turquesa', True); bola(V(0, 0, 28), 17, 'turquesa'); render('u_sello', -110, -110, 110, 110, 1, 48)
def u_catapulta():
    for p in (-22, 22): caja((0, -14, p), (120, 11, 10), 'madera', 2); [cono(V(x1, -16, p), V(4, -66, p), 5, 5, 'madera') for x1 in (-36, 42)]
    for x in (-42, 42):
        for p in (-34, 34): cono(V(x, -13, p - 4), V(x, -13, p + 4), 14, 14, 'madera'); bola(V(x, -13, p + 5), 5, 'hierro')
    cono(V(4, -64, -28), V(4, -64, 28), 5, 5, 'hierro'); [curva([V(4 + 9 * math.cos(w), -40 + 9 * math.sin(w), p) for w in [z * math.tau / 10 for z in range(10)]], 3, 'cuerda', True) for p in range(-14, 15, 6)]; render('u_catapulta', -65, -80, 65, 4, 2, 40)
def u_palanca(): cono(V(0, 0), V(76, 0), 5, 4, 'madera'); bola(V(84, -1), 13, 'cuero', (1, 1, .55)); caja((-8, 0, 0), (18, 14, 14), 'hierro', 2); render('u_palanca', -20, -18, 100, 18, 2, 40)
def terreno(nombre, sem, alto, esc, y1, y2, mat, rug, valle=0):
    bm = bmesh.new(); N, Mz = 420, 90; g = [[None] * Mz for _ in range(N)]
    for i in range(N):
        for j in range(Mz):
            x = (i / (N - 1) - .5) * 24; y = j / (Mz - 1) * 9; f = Vector((x * esc + sem, y * esc, sem)); h = noise.ridged_multi_fractal(f, 1, 2.1, 7, 1, 2) * alto + noise.fractal(f * 3, .8, 2, 6) * alto * rug
            g[i][j] = bm.verts.new((x, y - 4, h * (.25 + .75 * min(1, y / 5)) - 2.2 + y * .1))
    for i in range(N - 1):
        for j in range(Mz - 1): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
    me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); objeto(me, mat); render(nombre, -1000, y1, 1000, y2, .7, 9, tilt=.12)
def u_lejos(): terreno('u_lejos', 3, 1.5, .28, -520, 240, 'piedra', .12)
def u_medio(): terreno('u_medio', 11, 1.0, .36, -420, 240, 'roca', .2)
def u_cerca(): terreno('u_cerca', 23, .5, .3, -300, 260, 'roca', .3)
def u_suelo():
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=300, y_segments=130, size=1, matrix=Matrix.Diagonal((7, 3.2, 1, 1))); me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); o = objeto(me, 'roca')
    r = []
    for v in me.vertices: c = v.co; r.extend((c.x, c.y, c.z + noise.fractal(c * 1.3, 1, 2, 7) * .13))
    me.vertices.foreach_set('co', r)
    for _ in range(150): r = random.uniform(3, 15); q = bola(V(random.uniform(-620, 620), -r * .3, random.uniform(-280, 280)), r, 'piedra', (1.2, 1, .7)); desplazar(q, 5, r * .5, _)
    render('u_suelo', -512, -165, 512, 165, 1.25, 9, tilt=.62)
for n in sys.argv[sys.argv.index('--') + 1:]:
    limpiar(); random.seed(5)
    if n[:-1] == 'cuervo': u_cuervo(int(n[-1]))
    else: globals()['u_' + n]()
