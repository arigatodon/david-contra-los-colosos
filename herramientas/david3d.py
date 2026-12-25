# David: 400 unidades de alto (1 px del juego = 10). Uso: blender -b -t 4 --python david3d.py -- idle0 correr3 ...
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base3d import *
R = math.radians
def pose(n):
    """cadera(x,y), lean, yaw, (muslo, rodilla) cercana y lejana, (hombro, codo) lejano y cercano"""
    i = int(n[-1]) if n[-1].isdigit() else 0; t = n.rstrip('0123456789')
    if t == 'quieto': b = 3 * math.sin(i * math.pi / 2); return dict(c=(0, -192 + b), lean=6, yaw=38, mc=(-20, 14), ml=(24, 26), bl=(28, 95), resp=b)
    if t == 'correr':
        f = i / 8 * math.tau
        def pierna(f): return (8 + 44 * math.sin(f), 14 + 82 * max(0, math.cos(f)) ** 1.3 + 10 * max(0, -math.cos(f)))
        return dict(c=(0, -186 - 9 * abs(math.sin(f))), lean=17, yaw=18, mc=pierna(f), ml=pierna(f + math.pi), bl=(-5 + 48 * math.sin(f), 88))
    return {'saltar': dict(c=(0, -195), lean=8, yaw=25, mc=(62, 95), ml=(-14, 38), bl=(120, 40)), 'caer': dict(c=(0, -190), lean=2, yaw=25, mc=(28, 58), ml=(-22, 50), bl=(140, 25)),
            'planear': dict(c=(0, -190), lean=26, yaw=30, mc=(-24, 32), ml=(-6, 42), bl=(150, 10)), 'rodar': dict(c=(-45, -78), lean=78, yaw=10, mc=(118, 128), ml=(108, 124), bl=(60, 80), cab=30, bc=(52, 90)),
            'preso': dict(c=(0, -190), lean=-10, yaw=60, mc=(16, 22), ml=(-12, 26), bl=(150, 30), bc=(145, 35), cab=-18),
            'trepar': dict(c=(0, -186), lean=0, yaw=-90, sep=1, mc=((74, 98), (46, 62), (14, 22), (46, 62))[i], ml=((14, 22), (46, 62), (74, 98), (46, 62))[i], bl=((168, 8), (150, 40), (118, 80), (150, 40))[i], bc=((118, 80), (150, 40), (168, 8), (150, 40))[i], cab=-14)}[t]

def brazo3d(H, F, U, S, hom, cod, lado, abre=10, mano=True):
    def d(a): a = R(a); return -U * math.cos(a) + F * math.sin(a)
    ab = S * lado * math.sin(R(abre)); N = lambda v: v / np.linalg.norm(v); c = H + N(d(hom) + ab) * 62; m = c + N(d(hom + cod) + ab * .3) * 60; T = tuple
    e = N(c - H); pr = np.cross(e, S)
    return [k(9), elip(*H, 21, 21, 21), tubo(T(H), T(c), 14, 11), musc(T(H + pr * 6), T(c + pr * 5), 14), musc(T(H - pr * 6), T(c - pr * 5), 12), tubo(T(c), T(m), 11.5, 8), musc(T(c), T(c + (m - c) * .7), 14), elip(*(m + (m - c) * .16), 12, 12, 11)], c, m

def cuerpo(n):
    P = pose(n); y = R(P['yaw']); F = np.array((math.cos(y), 0, math.sin(y))); up = np.array((0, -1., 0)); l = R(P['lean']); U = up * math.cos(l) + F * math.sin(l); F2 = F * math.cos(l) - up * math.sin(l); S = np.cross(F, up); S = S if S[2] > 0 or P['yaw'] < 0 else -S
    if P['yaw'] < 0: S = np.array((1., 0, 0))
    C = np.array((*P['c'], 0.)); T = lambda u, f, s: C + U * u + F2 * f + S * s; t3 = tuple; rb = P.get('resp', 0) * .4
    # piernas
    piel, muslos = [k(9)], []
    for (a, b), s in ((P['mc'], 1), (P['ml'], -1)):
        sep = P.get('sep', 0) * .55; d = lambda g: up * -math.cos(R(g)) + F * math.sin(R(g)) + S * s * (.1 + sep * math.sin(R(max(0, min(80, b)))) * .6)
        h = C + S * s * 19 + up * -4; r = h + d(a) * 92; to = r + (d(a - b) - S * s * sep * .5) * 90; pd = F * math.cos(R(a - b) * .8) + up * math.sin(R(a - b) * .8)
        piel += [tubo(t3(h), t3(r), 23, 15), musc(t3(h + F * 6), t3(r + F * 4), 20), elip(*r, 16, 16, 16), tubo(t3(r), t3(to), 14, 9), musc(t3(r - F * 7), t3(r + (to - r) * .62 - F * 7), 14.5), tubo(t3(to), t3(to + pd * 30 - up * 6), 10, 9)]
        muslos.append(tubo(t3(h), t3(h + (r - h) * .6), 25, 27))
        pts = [V(*(to + pd * u - up * (12 + 0 * u))) for u in (-14, 0, 20, 42)]; curva(pts, 9, 'cuero')
        for q in (.35, .5, .65, .8, .95):
            c = r + (to - r) * q; e1 = F; e2 = S; rr = 14.5 if q < .6 else 11.5; curva([V(*(c - F * (4 if q < .6 else 0) + e1 * math.cos(w) * rr + e2 * math.sin(w) * rr + up * 4 * math.sin(w))) for w in [z * math.tau / 12 for z in range(12)]], 2.6, 'cuero', True)
    # cuello y cabeza
    cb = R(P.get('cab', 0)) + l * .35; Uc = up * math.cos(cb) + F * math.sin(cb); Fc = F * math.cos(cb) - up * math.sin(cb); K = T(150, 6, 0); Z = lambda u, f, s: t3(K + Uc * u + Fc * f + S * s)
    piel += [tubo(t3(T(108, 0, 0)), Z(0, 0, 0), 15, 13), k(6), elip(*Z(28, -2, 0), 27, 30, 26), elip(*Z(12, 8, 0), 19, 17, 18), elip(*Z(1, 17, 0), 10, 8, 10), tubo(Z(26, 23, 0), Z(15, 33, 0), 3.5, 5), tubo(Z(29, 23, -13), Z(29, 23, 13), 5), tubo(Z(8, 25, -6), Z(8, 25, 6), 3.6), elip(*Z(18, -2, 26), 7, 9, 4), elip(*Z(18, -2, -26), 7, 9, 4)]
    piel += [k(12), tubo(t3(T(18, 0, -10)), t3(T(18, 0, 10)), 20), tubo(t3(T(50, 0, -11)), t3(T(50, 0, 11)), 20), tubo(t3(T(88, 0 + rb, -15)), t3(T(88, 0 + rb, 15)), 26), k(7)]
    for z in (1, -1): piel += [elip(*T(99, 19 + rb, 15 * z), 17, 14, 17), musc(t3(T(38, -6, 20 * z)), t3(T(108, -5, 33 * z)), 14), musc(t3(T(112, -8, 6 * z)), t3(T(126, -3, 36 * z)), 11), *[elip(*T(q, 18, 8 * z), 9, 8, 8) for q in (36, 53, 70)]]
    Hc, Hl = T(118, 0, 40), T(118, 0, -40); b1, _, _ = brazo3d(Hl, F2, U, S, *P['bl'], -1); piel += b1
    if 'bc' in P: b2, _, _ = brazo3d(Hc, F2, U, S, *P['bc'], 1); piel += b2
    fundir(piel, 'pielD', 2.4, mezcla=9)
    for s in (-1, 1): p = V(*Z(23, 23, s * 10)); bola(p, 5, 'ojo'); bola(p + V(*(Fc * 3.4)), 2.8, 'negro')
    # faldellín de lino, cinturón y tahalí
    fa = fundir([k(20), tubo(t3(T(14, 0, -9)), t3(T(14, 0, 9)), 21), tubo(t3(T(0, 0, -11)), t3(T(0, 0, 11)), 25)] + muslos, 'lino', 2.6, 1); desplazar(fa, 3, 2)
    an = [V(*(T(24, 0, 0) + F2 * math.cos(w) * 25 + S * math.sin(w) * 34)) for w in [z * math.tau / 24 for z in range(24)]]; curva(an, 6, 'cuero', True); bola(V(*T(24, 27, 0)), 8, 'oro'); bola(V(*T(8, 4, 38)), 13, 'cuero', (1, 1, 1.2))
    for z in (1, -1): curva([V(*T(*q)) for q in ((127, 6 * z, 24), (112, 30 * z, 12), (88, 33 * z, 0), (60, 27 * z, -12), (28, 20 * z, -26))], 4.5, 'cuero')
    # pelo rizado y cinta
    rizos = []
    for _ in range(330):
        a, b = random.uniform(0, math.tau), random.uniform(-.25, 1.5); u, r = math.sin(b), math.cos(b); f, s = math.cos(a) * r, math.sin(a) * r
        if f > .45 and u < .55: continue
        rizos.append((V(*Z(30 + 31 * u, -3 + 28 * f, 28 * s)), random.uniform(4.5, 8)))
    bolas(rizos, 'pelo')
    curva([V(*Z(38 + 2 * math.cos(w), -2 + 28 * math.cos(w), 28.5 * math.sin(w))) for w in [z * math.tau / 24 for z in range(24)]], 4.2, 'turquesa', True)

def brazo(i):
    """Brazo cercano extendido hacia +x con el arma: el juego lo gira hacia donde apunta."""
    O = np.array((0., 0, 0)); F, U, S = np.array((1., 0, 0)), np.array((0, -1., 0)), np.array((0, 0, 1.)); f, c, m = brazo3d(O, F, U, S, 78, 16, 1, 0); fundir(f, 'pielD', 2.2, mezcla=9)
    for q in (.3, .45, .6, .75): p = c + (m - c) * q; curva([V(p[0] + 3 * math.sin(w), p[1] + 13 * math.cos(w), 13 * math.sin(w)) for w in [z * math.tau / 12 for z in range(12)]], 3.4, 'cuero', True)
    x, y = m[0] + 12, m[1]
    if i == 0:
        me = bpy.data.meshes.new('h'); L = [(x + 14, 0), (x + 40, 15), (x + 150, 19), (x + 195, 12), (x + 238, 0)]; vs, fs = [], []
        for a, w in L: vs += [V(a, y - w, 0), V(a, y, 5 if w else 0), V(a, y + w, 0), V(a, y, -5 if w else 0)]
        for q in range(len(L) - 1): fs += [(q * 4 + j, q * 4 + (j + 1) % 4, q * 4 + 4 + (j + 1) % 4, q * 4 + 4 + j) for j in range(4)]
        me.from_pydata(vs, [], fs); me.update(); objeto(me, 'acero', False); caja((x + 13, y, 0), (11, 56, 16), 'oro', 3); caja((x - 6, y, 0), (30, 11, 11), 'cuero', 3); bola(V(x - 26, y), 9, 'oro')
    if i == 2: curva([V(x + 10 - 46 * (abs(u) ** 1.7) + (14 if abs(u) > .9 else 0), y + 150 * u) for u in [z / 14 - 1 for z in range(29)]], 7, 'madera', radios=lambda u: 1.25 - abs(u - .5) * 1.5); caja((x + 8, y, 0), (17, 34, 17), 'cuero', 4)

t0 = time.time()
for n in sys.argv[sys.argv.index('--') + 1:]:
    limpiar(); random.seed(3); bpy.context.scene.view_settings.exposure = .75
    if n.startswith('brazo'): brazo(int(n[5])); render('d_' + n, -60, -200, 400, 200, .5, 32)
    else: cuerpo(n); print('MODELO', round(time.time() - t0, 1), flush=True); render('d_' + n, -200, -470, 200, 30, .5, 32)
