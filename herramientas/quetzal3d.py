# Quetzalcóatl. Uso: blender -b -t 7 --python quetzal3d.py -- cuerpo collar cola cabeza cabezaAbierta pluma templo
# Mira hacia +x. El cuerpo es simétrico respecto a su eje: así puede doblarse en cualquier dirección sin que se note el giro.
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base3d import *
CAJAS = {'cuerpo': (-260, -225, 200, 225), 'collar': (-260, -225, 200, 225), 'cola': (-620, -330, 200, 330), 'cabeza': (-560, -520, 520, 400), 'cabezaAbierta': (-560, -520, 520, 400), 'pluma': (-80, -22, 80, 22), 'templo': (-1080, -900, 1080, 20)}
VERDE, JADE, AZUL, ROJO, ORO = (.012, .20, .06), (.015, .36, .22), (.01, .13, .42), (.55, .012, .016), (.85, .42, .05)
FUEGO = (.80, .05, .02)

def mat_pluma():
    if 'plumaje' in MAT: return MAT['plumaje']
    m = bpy.data.materials.new('plumaje'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    a = n.new('ShaderNodeAttribute'); a.attribute_name = 'col'; l.new(a.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .38; b.inputs['Metallic'].default_value = .25
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = .35
    MAT['plumaje'] = m; return m
def mat_escama():
    if 'escama' in MAT: return MAT['escama']
    m = bpy.data.materials.new('escama'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    tc = n.new('ShaderNodeTexCoord'); v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 5.5; l.new(tc.outputs['Object'], v.inputs['Vector'])
    w = n.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 1.6; l.new(tc.outputs['Object'], w.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .35, .68; e[0].color = (.012, .13, .10, 1); e[1].color = (.05, .50, .32, 1); l.new(w.outputs[0], r.inputs[0])
    s = n.new('ShaderNodeValToRGB'); e = s.color_ramp.elements; e[0].position, e[1].position = .25, .62; e[0].color = (1.15,) * 3 + (1,); e[1].color = (.2, .22, .2, 1); l.new(v.outputs['Distance'], s.inputs[0])
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; l.new(r.outputs[0], x.inputs[6]); l.new(s.outputs[0], x.inputs[7]); l.new(x.outputs[2], b.inputs['Base Color'])
    k = n.new('ShaderNodeBump'); k.invert = True; k.inputs['Strength'].default_value = .7; k.inputs['Distance'].default_value = .08; l.new(v.outputs['Distance'], k.inputs['Height']); l.new(k.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .3; b.inputs['Metallic'].default_value = .2; MAT['escama'] = m; return m
def brillo(nombre, col, f):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .1
    b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = f; MAT[nombre] = m

class Plumas:
    """Acumula miles de plumas en una sola malla con color por vértice."""
    N = 13
    def __init__(s): s.v, s.f, s.c = [], [], []
    def pon(s, b, d, n, L, w, col, punta=None, rizo=.12, caida=0):
        b, d, n = Vector(b), Vector(d).normalized(), Vector(n).normalized(); lado = d.cross(n).normalized(); n = lado.cross(d).normalized(); punta = punta or col; i0 = len(s.v); q = random.uniform(.72, 1.25)
        for i in range(s.N):
            u = i / (s.N - 1); an = w * (.35 + .65 * math.sin(min(1, u * 1.7) * math.pi / 2)) * max(.03, 1 - max(0, (u - .6) / .4) ** 2.2) ** .62
            c = b + d * L * u + n * (L * rizo * u * u) + Vector((0, 0, -caida * u * u))
            for j in (-1, -.5, 0, .5, 1):
                s.v.append(c + lado * an * j + n * (-abs(j) * an * .35)); t = u ** 1.6; k = q * (.42 + .75 * u) * (1.7 if j == 0 else 1 - .3 * abs(j)); r = [max(0, (col[z] * (1 - t) + punta[z] * t) * k) for z in range(3)]
                s.c.append((*r, 1))
        for i in range(s.N - 1):
            for j in range(4): a = i0 + i * 5 + j; s.f.append((a, a + 1, a + 6, a + 5))
    def crear(s):
        me = bpy.data.meshes.new('pl'); me.from_pydata(s.v, [], s.f); at = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array(s.c, np.float32).ravel()); me.update()
        o = bpy.data.objects.new('pl', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat_pluma()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return o

def manto(P, x, R, esc=1.):
    """Una fila de plumas alrededor del cuerpo en la posición x."""
    for g in range(-100, 101, 9):
        a = math.radians(g + random.uniform(-3, 3)); q = abs(g) / 100; s, c = math.sin(a), math.cos(a)
        n = Vector((0, -c, -s)); d = Vector((-1, 0, 0)) + n * (.10 + .55 * q ** 3)
        if q < .24: col, pu, L, w = ROJO, FUEGO, 62, 15
        elif q < .5: col, pu, L, w = VERDE, JADE, 80, 17
        elif q < .8: col, pu, L, w = JADE, (.03, .5, .45), 98, 18
        else: col, pu, L, w = AZUL, (.02, .42, .6), 125, 17
        P.pon(V(x + random.uniform(-5, 5), R * s, R * c), d, n, L * E * esc * random.uniform(.9, 1.12), w * E * esc, col, pu, .05)
def gemas(x1, x2, R):
    for i, x in enumerate(range(x1, x2, 46)): bola(V(x, 0, R + 10), 17, 'turquesa' if i % 2 else 'oro', (1.15, .5, .8))
def anillo(x, r, g, mat='oro'): curva([V(x, r * math.sin(a), r * math.cos(a)) for a in [k * math.tau / 48 for k in range(48)]], g, mat, True)
def cuerpo(collar=False):
    P = Plumas(); cono(V(-185, 0), V(190, 0), 108, 108, 'cuero')
    for x in range(-128, 196, 23): manto(P, x, 112)
    P.crear(); gemas(-150, 190, 116)
    if collar:
        cono(V(-34, 0), V(34, 0), 141, 141, 'oro')
        for x in (-36, 36): anillo(x, 143, 10)
        for g in range(-75, 76, 25): a = math.radians(g); bola(V(0, 141 * math.sin(a), 141 * math.cos(a)), 20 if g else 27, 'rojo' if g % 50 else 'turquesa', (1, .6, 1))
def cola():
    P = Plumas(); R = lambda x: 112 - 82 * suave1((150 - x) / 420)
    for x in range(-250, 180, 21): cono(V(x - 14, 0), V(x + 12, 0), R(x - 14) - 4, R(x + 12) - 4, 'cuero'); manto(P, x, R(x), .55 + .45 * R(x) / 112)
    for capa, (L, w, col, pu, ab) in enumerate(((350, 27, AZUL, (.02, .4, .6), 50), (300, 27, JADE, (.03, .5, .4), 42), (215, 24, ROJO, FUEGO, 34))):
        for i in range(17): a = math.radians(ab * (i / 8 - 1)); P.pon(V(-235, 24 * math.sin(a), 5 + capa * 14), (-math.cos(a), -.05, -math.sin(a)), (0, -1, 0), L * E * random.uniform(.9, 1.05), w * E, col, pu, .05)
    P.crear(); cono(V(-262, 0, 20), V(-222, 0, 20), 46, 46, 'oro')
    for x in (-264, -220): anillo(x, 48, 8)
def suave1(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)

def cabeza(ab=0):
    g = math.radians(ab); gi = lambda x, y, p=0: (-10 + (x + 10) * math.cos(g) - (y - 40) * math.sin(g), 40 + (x + 10) * math.sin(g) + (y - 40) * math.cos(g), p)
    brillo('iris', (1, .20, .004), .75)
    F = [tubo((-190, 10, 0), (0, -10, 0), 112, 128), elip(50, -70, 0, 185, 122, 135), tubo((120, -62, 0), (340, -38, 0), 98, 62), elip(372, -46, 0, 72, 58, 66), k(18), elip(405, -76, 34, 30, 22, 24)] + [
        musc((10, -165, 82), (250, -132, 78), 38), musc((60, 8, 98), (380, -4, 44), 25), musc((-60, 10, 95), (70, -20, 118), 48)]
    o = fundir(F, 'cuero', 3.6, mezcla=30); o.data.materials.clear(); o.data.materials.append(mat_escama()); t = arbol(o)
    M = [tubo(gi(-40, 55), gi(180, 62), 88, 62), tubo(gi(180, 62), gi(345, 48), 60, 38), k(16), musc(gi(0, 30, 78), gi(340, 34, 32), 22)]
    m = fundir(M, 'cuero', 3.6, mezcla=30); m.data.materials.clear(); m.data.materials.append(mat_escama())
    if ab:   # paladar, garganta encendida y lengua bífida
        fundir([tubo((60, 10, 0), (330, -8, 0), 52, 36), tubo(gi(60, 30), gi(320, 28), 50, 26), elip(75, 45, 10, 80, 60, 92)], 'encia', 5)
        curva([V(*gi(90 + 330 * u, 12 - 40 * math.sin(u * 3), 70)) for u in [i / 16 for i in range(17)]], 17, 'rojo', radios=lambda u: 1 - .55 * u)
        for s in (-1, 1): curva([V(*gi(415 + 70 * u, 10 + s * 28 * u * u - 12 * u, 70)) for u in [i / 6 for i in range(7)]], 8, 'rojo', radios=lambda u: 1 - .8 * u)
    def colmillo(x, y, L, r, inv=1, rot=False):
        q = [(x - 26 * u * u * (L / 90), y + inv * L * u, 62 - x * .05) for u in [i / 10 for i in range(11)]]
        curva([V(*(gi(*p) if rot else p)) for p in q], r, 'hueso', radios=lambda u: max(.04, 1 - u ** 1.4))
    colmillo(338, 6, 118, 17); colmillo(262, 12, 74, 13)
    for i in range(6): colmillo(222 - i * 27, 14, 40 - i * 2, 9)
    colmillo(322, 36, 66, 11, -1, True)
    for i in range(6): colmillo(282 - i * 32, 40, 34, 8, -1, True)
    # ojo de obsidiana y ámbar bajo una ceja de oro
    c = proyectar(t, 168, -92); bola(c + Vector((0, .1, 0)), 50, 'negro', (1.2, .5, .95)); bola(c + Vector((0, -.03, 0)), 40, 'iris', (1.15, .55, .95)); bola(c + Vector((.04, -.22, 0)), 15, 'negro', (.45, .4, 1.75)); bola(c + Vector((-.1, -.26, .14)), 6, 'ojo')
    curva([V(108 + 135 * u, -128 - 14 * math.sin(u * 2.7) + 40 * u, 142 - 26 * u) for u in [i / 14 for i in range(15)]], 14, 'oro', radios=lambda u: 1.25 - .7 * abs(u - .4))
    # escudetes de mosaico sobre el hocico y voluta de la nariz
    for i in range(7): p = proyectar(t, 262 + i * 19, -88 + i * 5, 0); p and bola(p, 13, 'turquesa' if i % 2 else 'oro', (1, .5, 1))
    curva([V(*(gi(x, 78 - (x - 170) * .06, 62 - abs(x - 170) * .16))) for x in range(40, 330, 12)], 9, 'oro')
    curva([V(352, -84, 10), V(376, -98, 10)] + [V(395 + 60 * (1 - u * .72) * math.sin(u * 7.2), -164 + 60 * (1 - u * .72) * math.cos(u * 7.2), 10) for u in [i / 40 for i in range(41)]], 17, 'oro', radios=lambda u: 1.1 - .55 * u)
    # corona de plumas
    P = Plumas()
    for x in range(-230, -40, 22): manto(P, x, 122, 1.1)
    for L, w, col, pu, pr, a1, a2, n in ((410, 30, AZUL, (.02, .42, .62), -50, 82, 262, 23), (350, 31, VERDE, JADE, -15, 80, 262, 22), (265, 29, JADE, (.04, .55, .4), 25, 78, 264, 21), (185, 25, ROJO, FUEGO, 70, 76, 268, 21), (105, 20, ORO, (1, .7, .2), 105, 72, 275, 19)):
        for i in range(n):
            a = math.radians(a1 + (a2 - a1) * (i + random.uniform(-.2, .2)) / (n - 1)); s, c = -math.sin(a), math.cos(a); f = 1 - .3 * suave1((math.degrees(a) - 190) / 70)
            P.pon(V(-25 + 78 * c, -20 + 100 * s, pr), (c - .28, -.10, -s), (0, -1, 0), L * E * f * random.uniform(.92, 1.06), w * E, col, pu, .04, .35)
    P.crear()
    c = V(-30, -5, 132); bola(c, 62, 'oro', (1, .3, 1)); bola(c + Vector((0, -.14, 0)), 44, 'turquesa', (1, .3, 1)); bola(c + Vector((0, -.25, 0)), 21, 'rojo', (1, .4, 1))
    for i in range(12): a = i * math.tau / 12; bola(c + Vector((.53 * math.cos(a), -.15, .53 * math.sin(a))), 7, 'oro')

def pluma():
    P = Plumas(); P.pon(V(-72, 0), (1, 0, 0), (0, -1, 0), 1.45, .17, ROJO, ORO, .02); P.crear(); curva([V(-78, 0, 3), V(50, 0, 6)], 2.2, 'hueso', radios=lambda u: 1.2 - u)
def templo():
    R = random.Random(3)
    def muro(x1, x2, y1, y2, pr, alto=32):
        caja(((x1 + x2) / 2, (y1 + y2) / 2, pr - 60), (x2 - x1 - 6, y2 - y1, 100), 'hierro', 2); y = y1
        while y < y2 - 4:
            h = min(alto, y2 - y); x = x1
            while x < x2 - 2:
                w = min(R.uniform(44, 92), x2 - x); w = x2 - x if x2 - x - w < 25 else w; caja((x + w / 2, y + h / 2, pr - 14 + R.uniform(-4, 4)), (w - 3, h - 3, 34), 'piedra', 4); x += w
            y += h
    for i in range(7):
        a, y = 1000 - i * 112, -95 * i; muro(-a, a, y - 72, y, -i * 70)
        caja((0, y - 84, -i * 70 + 8), (2 * a + 26, 22, 70), 'piedra', 5)
        for s in (-1, 1):
            for x in range(230, a - 30, 118): bola(V(s * x, y - 38, -i * 70 + 14), 19, 'turquesa' if (x // 118 + i) % 2 else 'rojo', (1, .5, 1))
    for i in range(28): caja((0, -i * 23.75 - 12, 130 - i * 20), (250, 21, 60), 'piedra', 3)
    for s in (-1, 1):
        for i in range(14): caja((s * 146, -i * 47.5 - 24, 160 - i * 40), (38, 46, 70), 'piedra', 5)
        o = fundir([elip(s * 150, -46, 220, 44, 38, 60), elip(s * 150, -30, 275, 32, 24, 38), k(8), elip(s * 135, -72, 262, 12, 12, 12), elip(s * 165, -72, 262, 12, 12, 12)], 'piedra', 4)
    z = -480; muro(-175, -62, -838, -665, z); muro(62, 175, -838, -665, z); caja((0, -742, z - 60), (140, 160, 10), 'negro'); caja((0, -822, z), (370, 34, 60), 'rojo', 4); caja((0, -856, z), (420, 26, 80), 'piedra', 5); caja((0, -760, z + 12), (360, 14, 40), 'oro', 3)
    for i in range(-4, 5): bola(V(i * 40, -822, z + 32), 13, 'oro', (1, .5, 1))
    for i in range(-3, 4): caja((i * 58, -880, z), (30, 24, 40), 'piedra', 5)

if __name__ == '__main__':
  for p in sys.argv[sys.argv.index('--') + 1:]:
      t0 = time.time(); limpiar(); random.seed(7)
      d = bpy.data.lights.new('r', 'SUN'); d.color = (1, .62, .42); d.energy = 1.7; d.angle = .6; o = bpy.data.objects.new('r', d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (math.radians(125), 0, math.radians(20))   # rebote del suelo
      if p == 'collar': cuerpo(True)
      elif p.startswith('cabeza'): cabeza(30 if 'Abierta' in p else 0)
      else: globals()[p]()
      print('MODELO', p, round(time.time() - t0, 1), flush=True); render('q_' + p, *CAJAS[p], escala=.9 if p == 'templo' else 1.6 if p == 'pluma' else 1.25)
