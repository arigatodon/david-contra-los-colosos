# Ofanim: ruedas dentro de ruedas, llenas de ojos. Uso: blender -b -t 7 --python ofanim3d.py -- rueda1 rueda2 rueda3 ojo ojoCerrado centro iris ala
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base3d import *
from quetzal3d import Plumas, brillo
RUEDAS = {'rueda1': (1150, 21), 'rueda2': (800, 15), 'rueda3': (450, 9)}
CAJAS = {**{k: (-r - 110, -r - 110, r + 110, r + 110) for k, (r, n) in RUEDAS.items()}, 'ojo': (-90, -90, 90, 90), 'ojoCerrado': (-90, -90, 90, 90), 'centro': (-330, -330, 330, 330), 'iris': (-110, -110, 110, 110), 'ala': (-90, -330, 960, 470)}
CREMA, BLANCO, MIEL = (.62, .50, .36), (.95, .90, .80), (.85, .42, .06)
P2 = lambda a, r, p=0: V(r * math.cos(a), r * math.sin(a), p)
def aro(r, g, p, mat='oro', n=180): return curva([P2(k * math.tau / n, r, p) for k in range(n)], g, mat, True)

def parpado(x, y, p, r, giro, cerrado=False, iris=True):
    """Ojo engastado: globo, iris y dos párpados de oro en forma de almendra."""
    c, s = math.cos(giro), math.sin(giro); g = lambda u, v, q=0: V(x + u * c - v * s, y + u * s + v * c, p + q)
    if not cerrado:
        bola(g(0, 0), r * .80, 'ojo', (1, .8, 1))
        if iris: bola(g(0, 0, r * .30), r * .46, 'iris', (1, .8, 1)); bola(g(0, 0, r * .48), r * .24, 'negro', (1, .8, 1))
    else:
        bola(g(0, 0), r * .82, 'oro', (1, .72, 1)); curva([g(r * u, r * .16 * (1 - u * u), r * (.58 - .35 * u * u)) for u in [i / 10 - 1 for i in range(21)]], r * .06, 'negro')
    for sg in (-1, 1):
        for q, gr in ((1, .15), (1.24, .07)): curva([g(r * q * 1.22 * u, sg * r * q * .80 * (1 - u * u) ** .8, r * .34 * (1 - u * u)) for u in [i / 12 - 1 for i in range(25)]], r * gr, 'oro')
    for sg in (-1, 1): bola(g(sg * r * 1.32, 0), r * .16, 'turquesa')

def rueda(k):
    R, n = RUEDAS[k]; brillo('iris', {'rueda1': (.02, .30, .75), 'rueda2': (.75, .16, .01), 'rueda3': (.42, .05, .55)}[k], .5)
    mat = {'rueda1': 'bronce', 'rueda2': 'oro', 'rueda3': 'oro'}[k]; N = 240; bm = bmesh.new(); perfil = ((-42, -40), (-42, 12), (-30, 26), (30, 26), (42, 12), (42, -40)); f = [[bm.verts.new(P2(i * math.tau / N, R + a, p)) for a, p in perfil] for i in range(N)]
    for i in range(N):
        for j in range(6): bm.faces.new((f[i][j], f[i][(j + 1) % 6], f[(i + 1) % N][(j + 1) % 6], f[(i + 1) % N][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('r'); bm.to_mesh(me); bm.free(); objeto(me, mat)
    for d, g in ((-42, 9), (42, 9), (-27, 4), (27, 4)): aro(R + d, g, 20 if abs(d) > 30 else 28)
    for i in range(n):
        a = i * math.tau / n; parpado(R * math.cos(a), R * math.sin(a), 30, 36, a + math.pi / 2)
        b = a + math.pi / n
        for q, r, m in ((0, 15, 'rojo' if i % 2 else 'turquesa'), (-.034 * 1150 / R, 7, 'oro'), (.034 * 1150 / R, 7, 'oro')): bola(P2(b + q, R, 28), r, m, (1, .6, 1))
    m = int(R * math.tau / 62)   # llamas de oro por fuera, cuentas por dentro
    for i in range(m):
        a = i * math.tau / m; L = 44 if i % 2 else 28; curva([P2(a + .035 * math.sin(u * 3) * 600 / R, R + 48 + L * u, 0) for u in [q / 6 for q in range(7)]], 9, 'oro', radios=lambda u: 1.1 - u)
        bola(P2(a, R - 52, 6), 6, 'oro')
def rueda1(): rueda('rueda1')
def rueda2(): rueda('rueda2')
def rueda3(): rueda('rueda3')
def ojo(c=False): parpado(0, 0, 0, 58, 0, c, False); bola(V(0, 0, -45), 82, 'bronce', (1, .4, 1)); aro(80, 6, -10, n=60)
def ojoCerrado(): ojo(True)
def centro():
    bola(V(0, 0, -60), 205, 'ojo', (1, .8, 1))
    for i in range(16):   # venillas
        a = i * .41 + .2; pts = [P2(a + .16 * math.sin(u * 6 + i) * u, 200 - 80 * u, 0) for u in [q / 10 for q in range(11)]]; curva([V(p.x / E, -p.z / E, -60 + math.sqrt(max(0, 205 ** 2 * .64 - .64 * ((p.x / E) ** 2 + (p.z / E) ** 2))) + 1) for p in pts], 2.2, 'rojo', radios=lambda u: 1 - .8 * u)
    aro(214, 24, 10); aro(246, 9, 0); aro(190, 6, 40)
    for i in range(24): bola(P2(i * math.tau / 24, 214, 34), 8, 'turquesa' if i % 3 else 'rojo')
    for i in range(36):
        a = i * math.tau / 36; L = 66 if i % 3 == 0 else 34; cono(P2(a, 250, -8), P2(a, 250 + L, -8), 11, 1, 'oro')
def iris():
    F = Plumas(); R = random.Random(4)
    for capa, (n, r0, L, w, c1, c2, p) in enumerate(((60, 38, 66, 6, (.95, .22, .01), (.10, .01, .005), 0), (46, 34, 46, 5, (1, .5, .04), (.9, .16, .01), 6), (30, 30, 26, 5, (1, .95, .6), (1, .6, .1), 10))):
        for i in range(n): a = i * math.tau / n + R.uniform(-.03, .03); F.pon(P2(a, r0, p), (math.cos(a), 0, -math.sin(a)), (0, -1, 0), L * E * R.uniform(.85, 1.05), w * E, c1, c2, 0)
    F.crear(); bola(V(0, 0, 0), 46, 'negro', (1, .4, 1)); aro(100, 6, -2, 'negro', 60)
def ala():
    brillo('iris', (.02, .30, .75), .5); F = Plumas(); arm = lambda t: (40 + 470 * t, -30 - 200 * math.sin(t * 2.3) + 70 * t)
    for n, L1, L2, w, a1, a2, c1, c2, p, d in ((17, 300, 470, 34, 92, 2, BLANCO, MIEL, 0, 0), (17, 235, 330, 30, 88, 0, CREMA, BLANCO, 16, 0), (16, 150, 205, 26, 84, -6, BLANCO, (.9, .7, .4), 30, 0), (15, 85, 110, 20, 80, -12, MIEL, (1, .7, .25), 42, -8)):
        for i in range(n):
            t = i / (n - 1); x, y = arm(t); a = math.radians(a1 + (a2 - a1) * t ** 1.15 + random.uniform(-2, 2)); F.pon(V(x, y + d, p + i * .5), (math.cos(a), -.03, -math.sin(a)), (0, -1, 0), (L1 + (L2 - L1) * t) * E * random.uniform(.95, 1.04), w * E, c1, c2, .02)
    F.crear(); curva([V(*arm(i / 20), 56) for i in range(21)], 21, 'oro', radios=lambda u: 1.25 - .8 * u); curva([V(-60, 10, 40), V(0, -5, 50), V(40, -30, 56)], 25, 'oro')
    for t, r in ((.10, 27), (.32, 33), (.55, 30), (.78, 25)): x, y = arm(t); parpado(x + 18, y + 66, 66, r, .5 - t * .6)
if __name__ == '__main__':
    for p in sys.argv[sys.argv.index('--') + 1:]:
        t0 = time.time(); limpiar(); random.seed(7); globals()[p](); print('MODELO', p, round(time.time() - t0, 1), flush=True)
        render('o_' + p, *CAJAS[p], escala={'rueda1': .85, 'rueda2': .95, 'ojo': 1.6, 'ojoCerrado': 1.6, 'iris': 1.6}.get(p, 1.1))
