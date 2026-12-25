# El Devorador de Mundos. Uso: blender -b -t 7 --python devorador3d.py -- petalo corona garganta nucleo
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base3d import *
from quetzal3d import brillo
CAJAS = {'petalo': (-190, -440, 1020, 440), 'corona': (-1520, -1520, 1520, 1520), 'garganta': (-1040, -1040, 1040, 1040), 'nucleo': (-300, -300, 300, 300)}
P2 = lambda a, r, p=0: V(r * math.cos(a), r * math.sin(a), p)
def corteza():
    """Corteza de planeta muerto con grietas de magma violeta."""
    if 'corteza' in MAT: return 'corteza'
    m = bpy.data.materials.new('corteza'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); tc = n.new('ShaderNodeTexCoord').outputs['Object']
    def tex(t, s, **k):
        x = n.new(t); x.inputs['Scale'].default_value = s; l.new(tc, x.inputs['Vector'])
        for q, v in k.items(): x.inputs[q].default_value = v
        return x
    def rampa(f, *cs):
        r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = cs[0][0], cs[-1][0]; e[0].color, e[1].color = (*cs[0][1], 1), (*cs[-1][1], 1); l.new(f, r.inputs[0]); return r.outputs[0]
    ns = tex('ShaderNodeTexNoise', .9, Detail=9, Distortion=.6).outputs[0]; l.new(rampa(ns, (.32, (.012, .010, .022)), (.7, (.17, .12, .16))), b.inputs['Base Color']); b.inputs['Roughness'].default_value = .62
    v = tex('ShaderNodeTexVoronoi', .55); v.feature = 'DISTANCE_TO_EDGE'; g = rampa(v.outputs['Distance'], (.0, (.55, .03, .75)), (.03, (0, 0, 0))); l.new(g, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 2.6
    k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = .9; k.inputs['Distance'].default_value = .25; l.new(ns, k.inputs['Height']); q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .8; q.inputs['Distance'].default_value = .2; l.new(rampa(v.outputs['Distance'], (0, (0,) * 3), (.12, (1,) * 3)), q.inputs['Height']); l.new(k.outputs[0], q.inputs['Normal']); l.new(q.outputs[0], b.inputs['Normal'])
    MAT['corteza'] = m; return 'corteza'
def diente(b, d, L, r, mat='hueso', giro=.25):
    d = d.normalized(); u = Vector((0, -1, 0)); curva([b + d * L * E * q + u * L * E * giro * math.sin(q * 2.6) for q in [i / 8 for i in range(9)]], r, mat, radios=lambda u: max(.03, 1.05 - u ** 1.25))
def petalo():
    c = corteza(); F = [k(90)] + [musc((-60, s * 330 * q, -30), (930 - 300 * q * q, s * 60 * q, 60 + 40 * (1 - q)), 120 - 30 * q) for q in (0, .5, 1) for s in ((-1, 1) if q else (1,))] + [k(40), musc((-90, -340, 20), (-90, 340, 20), 90), musc((-40, 0, 110), (880, 0, 120), 46)]
    o = fundir(F, c, 9, mezcla=90); desplazar(o, .5, 46, 3); t = arbol(o)
    for i in range(10):
        u = i / 9; x = 90 + 800 * u; w = 345 * (1 - u) ** .8 + 26
        for s in (-1, 1): diente(V(x, s * (w - 24), 60), V(.45, s * 1.0), 118 - 40 * u + (i % 2) * 26, 27 - 9 * u)
    diente(V(890, 0, 70), V(1, 0), 120, 38)
    for i in range(7):
        x = 60 + i * 118; p = proyectar(t, x, 0, -10)
        if p: diente(p, V(-.55, (-.2 if i % 2 else .2), 0) + Vector((0, -.5, 0)), 105 - i * 6, 34 - i * 2, 'hierro')
def corona():
    c = corteza(); R = random.Random(9); N = 26; brillo('ojoD', (1, .10, .45), 5)
    F = [k(120)] + [tubo((1170 * math.cos(a), 1170 * math.sin(a), 0), (1170 * math.cos(b), 1170 * math.sin(b), 0), 150 + 34 * math.sin(i * 2.3), 150 + 34 * math.sin((i + 1) * 2.3)) for i in range(N) for a, b in [(i * math.tau / N, (i + 1) * math.tau / N)]]
    o = fundir(F, c, 17, mezcla=80); desplazar(o, .42, 85, 1); t = arbol(o)
    for i in range(30):
        a = (i + R.uniform(-.25, .25)) * math.tau / 30; L = R.uniform(120, 235); diente(P2(a, 1270, 20), P2(a + R.uniform(-.25, .25), 1), L, R.uniform(34, 56), c if i % 3 else 'hierro', .3)
    for i in range(16):
        a = (i + .5) * math.tau / 16; p = proyectar(t, 1150 * math.cos(a), 1150 * math.sin(a), 0)
        if not p: continue
        bola(p, 54, 'negro', (1.25, .5, .85)); bola(p + Vector((0, -.18, 0)), 32, 'ojoD', (1.2, .4, .8)); bola(p + Vector((0, -.30, 0)), 13, 'negro', (.5, .5, 1.6)); [curva([p + V(74 * u, s * 52 * (1 - u * u), 20) for u in [q / 8 - 1 for q in range(17)]], 17, c) for s in (-1, 1)]
def garganta():
    brillo('hondo', (.6, .03, .7), 2); carne = 'encia'
    for i in range(9):
        r = 1010 - i * 108; p = -i * 150; curva([P2(q * math.tau / 90, r * (1 + .02 * math.sin(q * .6 + i)), p) for q in range(90)], 84, carne, True)
        n = max(9, int(r / 24)); [diente(P2((j + (i % 2) * .5) * math.tau / n, r - 40, p + 50), P2((j + (i % 2) * .5) * math.tau / n + math.pi, 1), 92 - i * 4, 21 - i, 'hueso', .5) for j in range(n)]
    bola(V(0, 0, -1500), 240, 'hondo')
def nucleo():
    brillo('nuc', (1, .12, .5), 5); brillo('nuc2', (1, .75, .9), 9); R = random.Random(2); bola(V(0, 0), 118, 'nuc'); bola(V(0, 0, 70), 66, 'nuc2'); c = corteza()
    for i in range(46):
        z = R.uniform(-.9, .9); a = R.uniform(0, math.tau); q = math.sqrt(1 - z * z); d = Vector((q * math.cos(a), -abs(z) * .8, q * math.sin(a))); L = R.uniform(120, 235); cono(d * 92 * E, d * L * E, R.uniform(24, 40), 2, c if i % 3 else 'nuc')
    for i in range(3): curva([P2(q * math.tau / 60 + i, 205 + 34 * math.sin(q * math.tau / 60 * 3 + i * 2), 40 * math.cos(q * .3 + i)) for q in range(60)], 9, 'oro', True)
if __name__ == '__main__':
    for p in sys.argv[sys.argv.index('--') + 1:]:
        t0 = time.time(); limpiar(); random.seed(7); globals()[p](); print('MODELO', p, round(time.time() - t0, 1), flush=True); render('m_' + p, *CAJAS[p], escala={'corona': .7, 'garganta': .7, 'petalo': .95}.get(p, 1.1))
