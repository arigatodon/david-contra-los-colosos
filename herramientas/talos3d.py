# Talos: el esqueleto de Goliat forjado en bronce, más las piezas de su interior.
# Uso: blender -b -t 7 --python talos3d.py -- cabeza torso ... engranaje corazon placa pared
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base3d
_material = base3d.material
def placas():
    """Bronce en planchas remachadas, con verdín en las juntas."""
    if 'placas' in base3d.MAT: return base3d.MAT['placas']
    m = _material('bronce').copy(); n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); co = n.new('ShaderNodeCombineXYZ'); l.new(tc.outputs['Object'], sp.inputs[0]); l.new(sp.outputs['X'], co.inputs[0]); l.new(sp.outputs['Z'], co.inputs[1])
    k = n.new('ShaderNodeTexBrick'); l.new(co.outputs[0], k.inputs['Vector']); k.inputs['Scale'].default_value = .2; k.inputs['Row Height'].default_value = .34; k.inputs['Brick Width'].default_value = .62; k.inputs['Mortar Size'].default_value = .006; k.inputs['Mortar Smooth'].default_value = .25; k.inputs['Color1'].default_value = (1, 1, 1, 1); k.inputs['Color2'].default_value = (.74, .66, .6, 1); k.inputs['Mortar'].default_value = (.12, .26, .2, 1)
    v = b.inputs['Base Color'].links[0].from_socket; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; l.new(v, x.inputs[6]); l.new(k.outputs['Color'], x.inputs[7]); l.new(x.outputs[2], b.inputs['Base Color'])
    u = n.new('ShaderNodeBump'); u.invert = True; u.inputs['Strength'].default_value = .9; u.inputs['Distance'].default_value = .07; l.new(k.outputs['Fac'], u.inputs['Height']); l.new(b.inputs['Normal'].links[0].from_socket, u.inputs['Normal']); l.new(u.outputs[0], b.inputs['Normal']); base3d.MAT['placas'] = m; return m
CAMBIO = {'cuero': 'hierro', 'rojo': 'oro', 'hueso': 'hierro', 'cresta': 'oro'}
base3d.material = lambda n: placas() if n in ('piel', 'pielD') else _material(CAMBIO.get(n, n))
from base3d import *
import goliat3d as g
from quetzal3d import brillo
P2 = lambda a, r, p=0: V(r * math.cos(a), r * math.sin(a), p)
def aro(r, gr, p, mat='oro', n=90, x=0, y=0): return curva([V(x + r * math.cos(k * math.tau / n), y + r * math.sin(k * math.tau / n), p) for k in range(n)], gr, mat, True)
def rejilla(x, y, r, p): 
    brillo('brasa', (1, .22, .02), 7); bola(V(x, y, p - r * .25), r * .9, 'brasa', (1, .3, 1)); aro(r, r * .14, p, 'bronce', 60, x, y); [curva([V(x + r * q, y - r * math.sqrt(1 - q * q), p + 8), V(x + r * q, y + r * math.sqrt(1 - q * q), p + 8)], r * .06, 'hierro') for q in (-.66, -.33, 0, .33, .66)]
def torso(): g.torso(); rejilla(0, -585, 92, 262); [cono(V(s * 455, -870, -60), V(s * 520, -1000, -90), 44, 30, 'bronce') for s in (-1, 1)]
def cabeza(modo=''):
    F = [tubo((0, 60, -40), (0, -120, -20), 140, 130), elip(0, -300, -10, 186, 250, 180), elip(0, -80, 40, 142, 120, 130), elip(0, -10, 105, 78, 60, 62)] + espejo(musc((20, -345, 178), (160, -372, 110), 27), elip(112, -210, 112, 50, 46, 44)) + [k(14), musc((0, -345, 172), (0, -190, 222), 24)]
    o = fundir(F, 'piel', 4, mezcla=24); t = arbol(o); brillo('fuego', (1, .28, .02), 0 if modo == 'Cerrada' else 9 if modo == 'Rugido' else 6)
    for s in (-1, 1):
        curva([V(s * (40 + 92 * u), -300 - 12 * math.sin(u * 3) - 10 * u, 182 - 52 * u * u) for u in [i / 10 for i in range(11)]], 17, 'negro' if modo == 'Cerrada' else 'fuego', radios=lambda u: .45 + math.sin(u * 3) * .75)
        curva([V(s * (30 + 112 * u), -330 - 14 * u - 6 * math.sin(u * 3), 198 - 52 * u * u) for u in [i / 10 for i in range(11)]], 13, 'oro'); aro(46, 12, 0, 'oro', 40, s * 0, -2000)
        c = V(s * 196, -255, 0); cono(c, c + V(s * 26, 0), 66, 58, 'bronce'); bola(c + V(s * 28, 0), 30, 'oro', (.5, 1, 1))
    ab = 40 if modo == 'Rugido' else 0
    for i in range(-3, 4):   # rejilla de la boca
        q = 192 - abs(i) ** 2 * 6; caja((i * 24, -88 + ab / 2, q), (13, 62 + ab, 16), 'hierro', 4); caja((i * 24 + 12, -88 + ab / 2, q - 12), (13, 54 + ab, 8), 'negro' if modo == 'Cerrada' else 'fuego', 2)
    for y in (-124, -52 + ab): curva([V(x, y, 200 - (x / 84) ** 2 * 50) for x in range(-90, 91, 10)], 10, 'oro')
    armadura([elip(0, -400, -10, 204, 206, 210), tubo((0, -380, -10), (0, -230, 0), 200, 186)], [(-300, -300), (-300, -680), (300, -680), (300, -300), (176, -352), (60, -392), (0, -340), (-60, -392), (-176, -352)], 'bronce', 16, 5, 10, 52, 5, fondo=-400)
    for i in range(-9, 10): a = i * .13; d = V(math.sin(a), -math.cos(a)); c = V(0, -400, -10); cono(c + d * 212, c + d * (330 - abs(i) * 9), 17, 5, 'oro')
    curva([V(222 * math.sin(a), -400 - 222 * math.cos(a), -8) for a in [i * .1 for i in range(-13, 14)]], 20, 'bronce')
for n in ('pelvis', 'brazo', 'antebrazo', 'muslo', 'espinilla', 'pie', 'mano', 'puno'): globals()[n] = getattr(g, n)
def rueda_dentada(R, dientes, rayos):
    N = dientes * 8; bm = bmesh.new(); ext = [R + (34 if (i % 8) in (0, 1, 2, 3) else -14) for i in range(N)]; r0 = R * .70
    an = [[bm.verts.new(P2(i * math.tau / N, r, p)) for i, r in ((i, ext[i] if q else r0) for i in range(N))] for q, p in ((1, 26), (1, -26), (0, -26), (0, 26))]
    for i in range(N):
        j = (i + 1) % N
        for a in range(4): bm.faces.new((an[a][i], an[a][j], an[(a + 1) % 4][j], an[(a + 1) % 4][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('e'); bm.to_mesh(me); bm.free(); o = objeto(me, 'bronce', False); b = o.modifiers.new('b', 'BEVEL'); b.width = .05; b.segments = 2
    for i in range(rayos): a = i * math.tau / rayos; curva([P2(a + .12 * math.sin(u * 3), R * (.16 + .58 * u), 0) for u in [q / 8 for q in range(9)]], R * .075, 'hierro')
    cono(V(0, 0, -30), V(0, 0, 40), R * .24, R * .21, 'oro'); aro(R * .235, 9, 34); bola(V(0, 0, 40), R * .1, 'rojo', (1, .5, 1)); aro(R * .73, 8, 28); aro(R * .93, 6, 28)
    for i in range(dientes): bola(P2((i + .22) * math.tau / dientes, R * .83, 28), 11, 'hierro' if i % 2 else 'oro', (1, .5, 1))
def engranaje(): rueda_dentada(300, 18, 6)
def corazon():
    brillo('lava', (1, .20, .01), 5); brillo('nucleo', (1, .55, .12), 12); o = bola(V(0, 0), 128, 'lava'); bola(V(0, 0, 60), 84, 'nucleo')
    for i in range(6): a = i * math.pi / 6; curva([V(148 * math.cos(q) * math.cos(a), 148 * math.sin(q), 148 * math.cos(q) * math.sin(a)) for q in [z * math.tau / 60 for z in range(60)]], 11, 'hierro', True)
    aro(156, 20, 0, 'oro', 60); aro(150, 9, 50, 'bronce', 60)
    for i in range(8): a = i * math.tau / 8; cono(P2(a, 150), P2(a, 206), 21, 15, 'bronce'); aro(18, 5, 0, 'oro', 20, 206 * math.cos(a), 206 * math.sin(a))
def placa():   # escudo curvo centrado en el eje +x, radio 270
    N = 26; bm = bmesh.new(); f = [[bm.verts.new(P2((i / N - .5) * 1.25, 270 + d, p)) for d, p in ((-26, -40), (-26, 30), (0, 46), (26, 30), (26, -40))] for i in range(N + 1)]
    for i in range(N):
        for j in range(5): bm.faces.new((f[i][j], f[i][(j + 1) % 5], f[i + 1][(j + 1) % 5], f[i + 1][j]))
    bm.faces.new(f[0]); bm.faces.new(f[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); objeto(me, 'hierro', False)
    for d in (-26, 26): curva([P2((i / 30 - .5) * 1.25, 270 + d, 32) for i in range(31)], 8, 'oro')
    for i in range(7): bola(P2((i / 6 - .5) * 1.1, 270, 46), 11 if i % 3 else 17, 'oro' if i % 3 else 'turquesa', (1, .5, 1))
def pared():
    R = random.Random(6); caja((0, 0, -160), (1040, 1040, 40), 'hierro', 2)
    for i in range(4):
        for j in range(4): x, y = -390 + i * 260, -390 + j * 260; caja((x, y, -128 + R.uniform(-8, 8)), (248, 248, 34), 'bronce' if (i + j) % 3 else 'hierro', 9); [bola(V(x + a * 104, y + b * 104, -108), 9, 'bronce') for a in (-1, 1) for b in (-1, 1)]
    for x, r in ((-300, 30), (-215, 20), (235, 36)): curva([V(x, y, -70) for y in range(-520, 521, 40)], r, 'bronce'); [curva([V(x + (r + 8) * math.cos(a), y, -70 + (r + 8) * math.sin(a)) for a in [q * math.tau / 24 for q in range(24)]], 9, 'hierro', True) for y in (-420, -160, 90, 350)]
    curva([V(-215, -160, -60), V(0, -160, -60), V(40, -120, -60), V(40, 90, -60), V(80, 130, -60), V(235, 130, -60)], 15, 'hierro'); aro(58, 11, -60, 'oro', 40, 20, -300); bola(V(20, -300, -85), 52, 'lino', (1, .3, 1)); curva([V(20, -300, -58), V(50, -336, -58)], 5, 'rojo')
ESPECIAL = {'engranaje': (-345, -345, 345, 345), 'corazon': (-240, -240, 240, 240), 'placa': (130, -190, 320, 190), 'pared': (-520, -520, 520, 520)}
if __name__ == '__main__':
    for p in sys.argv[sys.argv.index('--') + 1:]:
        t0 = time.time(); limpiar(); random.seed(7)
        cabeza(p[6:]) if p.startswith('cabeza') else globals()[p]()
        print('MODELO', p, round(time.time() - t0, 1), flush=True); render('t_' + p, *(ESPECIAL.get(p) or g.CAJAS[p]), escala=.8 if p == 'pared' else 1.2)
