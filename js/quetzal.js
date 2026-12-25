// Quetzalcóatl: serpiente emplumada de 36 anillos. Hereda de Goliat el sistema de piezas trepables, sellos y cornisas.
// El cuerpo sigue una curva de 13 puntos de control: 0 es la cabeza, 0-4 el cuello y 4-12 el cuerpo hasta la cola.
const N_CUELLO = 10, N_ANILLOS = 36;
const Q_CAJAS = { cuerpo: [-260, -225, 200, 225], collar: [-260, -225, 200, 225], cola: [-620, -330, 200, 330], cabeza: [-560, -520, 520, 400] };
const POSES = [
  // Fase 1: enroscada sobre la pirámide, con la cola apoyada en el suelo
  [[-500, -2480], [-60, -2560], [420, -2440], [880, -2330], [1230, -2080], [880, -1800], [0, -1620], [-900, -1480], [-1300, -1200], [-900, -960], [100, -680], [1000, -400], [1750, -130]],
  // Fases 2 y 3: en vuelo
  [[-700, -2720], [-250, -2850], [300, -2800], [850, -2760], [1400, -2480], [1000, -2160], [100, -2060], [-900, -2000], [-1400, -1700], [-1000, -1350], [0, -1060], [1000, -950], [1900, -800]],
];
const VIENTOS = [-1500, 1560]; // corrientes de aire: mantén el salto dentro para subir

const Quetzal = Object.assign(Object.create(Goliat), {
  clave: 'quetzal', nombre: 'Quetzalcóatl', cartel: 'Quetzalcóatl, 360 metros', lema: 'La serpiente emplumada, 360 metros de viento y plumas. Corre por su lomo, rompe sus sellos y apunta a la garganta.',
  fin: 'Quetzalcóatl asciende', finTexto: 'No ha muerto: se ha convertido en el lucero del alba.', camFinal: { x: 0, w: 5000, h: 3700 },
  titulares: [['El lomo', 'Sube por la cola y rompe los tres sellos'], ['El vuelo', 'Alza el vuelo: planea en las corrientes de aire para alcanzarla'], ['La garganta', 'Cuando abra la boca, lánzale piedras a plena carga']],
  nivel: {
    tAves: 11, maxAves: 2, x0: 2150, catapultas: [-1950, 2380], columnas: [],
    plataformas: [...Array.from({ length: 7 }, (_, i) => [-1010 + i * 112, 1010 - i * 112, -95 * (i + 1), true]), [-170, 170, -765, true], [-205, 205, -868, true], [2560, 2700, -85], [2720, 2880, -180]],
    panes: [[0, -868], [-720, -285], [720, -285], [2800, -180], [-560, -475]],
    paleta: { cielo: ['#12324a', '#081a30', '#3f8f8a', '#e3a45c', '#a8443a'], montes: [['#7fb8a8', .6], ['#3f7f7c', .55], ['#173f48', .5]], suelo: ['#6fae7a55', '#1f4a4655', '#08181df5'], fondo: '#08181d', borde: '#173f48' },
  },
  partes: [], p: {}, sellos: [], pts: [], plumas: [], aire: [],

  crear() {
    const tex = {};
    for (const [k, im] of [['cuerpo', 'cuerpo'], ['collar', 'collar'], ['cola', 'cola'], ['cabeza', 'cabeza'], ['abierta', 'cabezaAbierta']]) {
      const [x1, y1, x2, y2] = Q_CAJAS[k] || Q_CAJAS.cabeza, [l, c] = Arte.lienzo((x2 - x1) * RS, (y2 - y1) * RS);
      c.scale(RS, RS); c.translate(-x1, -y1); c.shadowColor = '#03101890'; c.shadowBlur = 24; c.shadowOffsetY = 9; c.drawImage(Arte.g['q_' + im], x1, y1, x2 - x1, y2 - y1); tex[k] = l;
    }
    this.tex = tex; this.partes = []; this.p = {};
    for (let i = N_ANILLOS - 1; i >= 0; i--) {
      const tipo = i === 0 ? 'cabeza' : i === N_ANILLOS - 1 ? 'cola' : i % 4 === 0 ? 'collar' : 'cuerpo';
      const esc = i === 0 ? 1 : i < 5 ? .92 : i > 27 ? lerp(1, .62, (i - 27) / 8) : 1, caja = Q_CAJAS[tipo].map((v, k) => k % 2 ? v * esc : v); // se afina, pero no se acorta
      const p = { nombre: 'q' + i, tipo, i, esc, e: 1, x: 0, y: 0, rot: 0, ant: { x: 0, y: 0, rot: 0 }, caja, clavadas: [], cornisas: [], agarres: [] };
      const m = tipo === 'cabeza' ? [[-200, -115], [0, -185], [180, -175], [400, -110], [430, -20], [340, 80], [-200, 120]] : [[-172, -120 * esc], [172, -120 * esc], [172, 120 * esc], [-172, 120 * esc]];
      p.formas = { 1: m, '-1': m.map(([x, y]) => [-x, y]) }; p.pts = m;
      p.radio = Math.hypot(Math.max(-caja[0], caja[2]), Math.max(-caja[1], caja[3]));
      if (tipo === 'cabeza') p.cornisas = [{ x1: -110, x2: 110, y1: -168, y2: -168, estilo: 'natural' }];
      else p.cornisas = [{ x1: -122, x2: 122, y1: -112 * esc, y2: -112 * esc, estilo: 'natural' }];
      p.agarres = [{ pts: [[-172, 0], [172, 0]], r: 48, pelo: true }];
      this.partes.push(p); this.p[p.nombre] = p;
    }
    this.p.cabeza = this.p.q0;
  },
  reiniciar(fase = 1) {
    const S = (i, r, f, hp, arm, nombre) => ({ parte: this.p['q' + i], x: 0, y: 0, r, fase: f, hp, max: hp, arm, armMax: arm, nombre, golpe: 0 });
    this.sellos = [S(28, 46, 1, 240, 0, 'jade'), S(22, 46, 1, 240, 120, 'obsidiana'), S(16, 46, 1, 260, 0, 'turquesa'),
      S(25, 46, 2, 280, 0, 'agua'), S(19, 46, 2, 240, 200, 'viento'), S(13, 46, 2, 300, 0, 'fuego'), S(0, 62, 3, 100, 0, 'garganta')];
    this.sellos.forEach(s => { if (s.fase < fase) s.hp = 0; });
    Object.assign(this, { fase, t: 0, ataque: null, espera: 2.5, cadena: 0, aturdido: 0, boca: 0, temblor: 0, muerto: false, tMuerte: 0, ultimo: '', plumas: [], aire: [], lado: 1, viento: 1, turno: 0, vuela: fase > 1 ? 1 : 0 });
    this.pts = this.pose().map(q => ({ ...q }));
    this.partes.forEach(p => { p.clavadas = []; }); this.posar(true); this.guardar();
  },
  activos() { return this.sellos.filter(s => s.fase === this.fase && s.hp > 0 && (s.fase < 3 || this.boca > .5)); },
  corriente(x, y) { return VIENTOS.some(v => Math.abs(x - v) < 120) && y > (this.fase === 1 ? -800 : -1950); },
  // Anillo contiguo en esa dirección de la pantalla, para correr sin cortes por el lomo
  vecina(p, d) { const q = this.p['q' + (p.i - d * p.e)]; return q && q.i ? q : null; },
  pose() {
    const A = POSES[0], B = POSES[1], k = suave(this.vuela), t = this.t;
    return A.map((a, i) => {
      const b = B[i], firme = i > 10 ? 1 - .85 * (1 - k) : 1, am = (20 + 26 * k + this.temblor * 34) * firme;
      return { x: lerp(a[0], b[0], k) + Math.sin(t * .35) * 150 * k + Math.sin(t * .6) * 14 * (1 - k) * firme, y: lerp(a[1], b[1], k) + Math.sin(t * (1.15 + this.temblor * 5) - i * .95) * am + Math.sin(t * .5) * 60 * k + (this.aturdido > 0 ? 70 * firme : 0) };
    });
  },
  // Coloca los anillos a distancias iguales sobre la curva
  posar(inicio) {
    if (Juego.estado === 'titulo' || Juego.estado === 'intro') this.pts = this.pose();
    const P = this.pts, L = P.length, cur = [], corte = [];
    for (let i = 0; i < L - 1; i++) {
      if (i === 4) corte.push(cur.length);
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(L - 1, i + 2)];
      for (let k = 0; k < 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t, f = e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3); cur.push([f('x'), f('y')]); }
    }
    cur.push([P[L - 1].x, P[L - 1].y]);
    const lugar = [], reparte = (a, b, n, desde) => {
      const ac = [0]; for (let i = a + 1; i <= b; i++) ac.push(ac.at(-1) + Math.hypot(cur[i][0] - cur[i - 1][0], cur[i][1] - cur[i - 1][1]));
      let j = 0; for (let q = 0; q < n; q++) { const s = ac.at(-1) * q / desde; while (j < ac.length - 2 && ac[j + 1] < s) j++; const u = (s - ac[j]) / (ac[j + 1] - ac[j] || 1), A = cur[a + j], B = cur[a + j + 1]; lugar.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u)]); }
    };
    reparte(0, corte[0], N_CUELLO, N_CUELLO); reparte(corte[0], cur.length - 1, N_ANILLOS - N_CUELLO, N_ANILLOS - N_CUELLO - 1);
    for (const p of this.partes) {
      const a = lugar[Math.max(0, p.i - 1)], b = lugar[Math.min(N_ANILLOS - 1, p.i + 1)], [x, y] = lugar[p.i], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), co = Math.cos(ang), e = co > .12 ? 1 : co < -.12 ? -1 : p.e;
      const rot = e > 0 ? ang : Math.atan2(-Math.sin(ang), -co);
      if (e !== p.e) this.voltear(p, e, rot, x, y);
      p.x = x; p.y = y; p.rot = rot;
    }
    this.sellos.at(-1) && (this.sellos.at(-1).x = 150 * this.p.cabeza.e, this.sellos.at(-1).y = 30);
    if (inicio) this.partes.forEach(p => { p.ant.rot = p.rot; });
  },
  // Al pasar por la vertical, el anillo se refleja: se conserva la posición de David y de las flechas en el mundo
  voltear(p, e, rot, x, y) {
    const w = J.parte === p && aMundo(p, J.lx, J.ly);
    p.e = e; p.x = x; p.y = y; p.rot = rot; p.pts = p.formas[e]; p.ant.rot = rot; p.ant.x = x; p.ant.y = y;
    for (const f of p.clavadas) { f.x *= -1; f.y *= -1; f.ang += Math.PI; const k = f.cornisa; if (k) Object.assign(k, { x1: -k.x2, x2: -k.x1, y1: -k.y2, y2: -k.y1 }); }
    if (w) { const l = aLocal(p, w.x, w.y); J.lx = l.x; J.ly = l.y; if (J.modo === 'cornisa') J.agarrar({ parte: p, lx: clamp(l.x, -150, 150), ly: 0 }); }
  },

  actualizar(dt) {
    this.guardar(); this.t += dt;
    this.sellos.forEach(s => s.golpe = Math.max(0, s.golpe - dt * 4));
    this.moverPlumas(dt);
    if (this.muerto) return this.morir(dt);
    this.temblor = acercar(this.temblor, 0, 6, dt); this.boca = acercar(this.boca, 0, 5, dt);
    this.vuela = clamp(this.vuela + (this.fase > 1 ? dt / 5 : 0), 0, 1);
    this.cab = null; this.cola = null;
    // En la última fase la cabeza baja a enfrentarse a David
    const enCuello = J.parte && J.parte.i < N_CUELLO + 2;
    if (this.fase === 3 && this.vuela >= 1 && !enCuello) {
      if (Math.abs(J.x) > 500) this.lado = J.x < 0 ? 1 : -1;
      this.cab = { x: J.x + this.lado * 640, y: Math.min(J.y - 110 + Math.sin(this.t * 1.3) * 40, -300), fx: -this.lado, fy: .08, v: 2.6 };
    }
    if (this.aturdido > 0) { this.aturdido -= dt; if (this.cab) { this.cab.x += this.lado * 160; this.cab.y -= 120; } if (this.aturdido <= 0) this.espera = .8; }
    else if (this.ataque) {
      const a = this.ataque; this['at_' + a.tipo](a, dt); a.t += dt * (1 + .1 * (this.fase - 1));
      if (a.fin) { this.ataque = null; this.espera = [1.5, 1.1, .8][this.fase - 1] * azar(.75, 1.2); }
    } else if ((this.espera -= dt) <= 0) this.elegir();

    const ob = this.pose(), vel = Array(13).fill(3);
    if (this.cab) {
      const { x, y, fx, fy, v } = this.cab, n = Math.hypot(fx, fy) || 1, p1 = { x: x - fx / n * 400, y: y - fy / n * 400 };
      ob[0] = { x, y }; ob[1] = p1; ob[2] = { x: lerp(p1.x, ob[4].x, .36), y: lerp(p1.y, ob[4].y, .36) - 190 }; ob[3] = { x: lerp(p1.x, ob[4].x, .7), y: lerp(p1.y, ob[4].y, .7) - 130 };
      for (let i = 0; i < 4; i++) vel[i] = v * (i > 1 ? .8 : 1);
    }
    if (this.cola) { ob[12] = this.cola.p; ob[11] = { x: this.cola.p.x + 640, y: Math.min(this.cola.p.y - 160, -190) }; vel[12] = vel[11] = this.cola.v; }
    this.pts.forEach((p, i) => { p.x = acercar(p.x, ob[i].x, vel[i], dt); p.y = acercar(p.y, ob[i].y, vel[i], dt); });
    this.posar();
  },
  elegir() {
    const op = [], pone = (n, peso) => { if (n !== this.ultimo) op.push([n, peso]); }, en = J.modo === 'agarre' || J.modo === 'cornisa', cuello = J.parte?.i < N_CUELLO;
    if (this.fase === 3 && ++this.turno % 2 === 1) { this.ultimo = 'aspirar'; this.ataque = { tipo: 'aspirar', t: 0 }; Sonido.tocar('aviso'); return; }
    if (en) { pone('descarga', 5); if (!cuello) pone('picada', 4); if (this.fase < 3) pone('vendaval', 4); }
    else { pone('picada', 6); if (this.fase === 1 && J.x > 150 && J.x < 2700 && J.y > -420) pone('coletazo', 7); if (this.fase < 3) pone('vendaval', 2); }
    pone('rafaga', 4);
    let r = Math.random() * op.reduce((s, o) => s + o[1], 0); const el = op.find(o => (r -= o[1]) <= 0) || op[0];
    this.ultimo = el[0]; this.ataque = { tipo: el[0], t: 0 }; Sonido.tocar('aviso');
  },

  // Se lanza en picado con las fauces abiertas. En el suelo queda clavada un momento
  at_picada(a) {
    if (a.t < .95) { a.x = J.x; a.y = J.y - 20; a.s = this.pts[4].x > a.x ? 1 : -1; }
    const s = a.s, golpe = a.t > 1.4, l = golpe ? 1 : 2.1;
    this.cab = { x: a.x + s * 300 * l, y: Math.min(a.y - 270 * l, -180), fx: -s, fy: .75, v: golpe ? 24 : 5 };
    this.boca = a.t < 1.62 ? 1 : .2;
    if (a.t > 1.56 && !a.hecho) {
      a.hecho = true; sacudirCamara(20); Sonido.tocar('golpe'); polvo(a.x, a.y, 16);
      if (Math.hypot(J.x - a.x, J.y - 20 - a.y) < 112) golpearDavid(26, a.x + s, true);
      if (a.y > -90) { onda(a.x, -1); onda(a.x, 1); salpicar(a.x, 3 + this.fase); a.suelo = true; }
    }
    if (a.t > (a.suelo ? 2.7 : 2.1)) a.fin = true;
  },
  at_coletazo(a) {
    if (a.t < .8) a.x = clamp(J.x, 150, 2600);
    const cae = a.t > 1.25; this.cola = { p: { x: a.x + (cae ? 0 : 160), y: cae ? -65 : -900 }, v: cae ? 20 : 4.5 };
    if (a.t > 1.42 && !a.hecho) {
      a.hecho = true; sacudirCamara(24); Sonido.tocar('golpe'); polvo(a.x, 0, 30);
      if (Math.abs(J.x - a.x) < 165 && J.y > -190) golpearDavid(28, a.x, true);
      onda(a.x - 90, -1); onda(a.x + 90, 1); salpicar(a.x, 3);
    }
    if (a.t > 2.7) a.fin = true;
  },
  // Abanico de plumas afiladas; la espada las corta
  at_rafaga(a) {
    if (a.t < .7) { this.boca = .3; return; }
    a.n ||= 0; const c = this.p.cabeza, total = 6 + this.fase * 2;
    if (a.n < total && a.t > .7 + a.n * .11) {
      const b = (a.n / (total - 1) - .5) * 1.0, o = aMundo(c, -60 * c.e, -190), g = Math.atan2(J.y - 20 - o.y, J.x - o.x) + b, v = 640 + this.fase * 60;
      this.plumas.push({ x: o.x, y: o.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, t: 0 }); a.n++; Sonido.tocar('flecha');
    }
    if (a.t > 2.4) a.fin = true;
  },
  // Un rayo recorre el cuerpo: hay que saltarlo o rodar en el momento justo
  at_descarga(a, dt) {
    if (a.idx === undefined) { const b = J.parte?.i ?? 20; a.d = b > 24 ? 1 : b < 12 ? -1 : Math.random() < .5 ? 1 : -1; a.idx = clamp(b - a.d * 9, 1, N_ANILLOS - 1); a.lim = b + a.d * 9; }
    mensaje('¡Un rayo recorre su cuerpo! Salta o rueda', .2);
    if (a.t < .7) return;
    if (!a.son) { a.son = true; Sonido.tocar('sello'); }
    a.idx += a.d * (7.5 + this.fase) * dt;
    if (J.parte && Math.abs(J.parte.i - a.idx) < .65 && !a.dio && golpearDavid(17, J.x - J.dir)) { a.dio = true; J.est = Math.max(8, J.est - 25); }
    if ((a.idx - a.lim) * a.d > 0 || a.idx < 0 || a.idx > N_ANILLOS) a.fin = true;
  },
  at_vendaval(a, dt) {
    if (a.t < 1) { this.viento = a.d ||= Math.random() < .5 ? -1 : 1; mensaje('¡Vendaval! Agárrate a las plumas con W', .2); return; }
    if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); if (this.fase > 1) M.llamarCuervo(); }
    this.boca = .8; sacudirCamara(4); if (J.parte) this.temblor = 1;
    if (J.modo !== 'agarre') J.vx += a.d * 1700 * dt;
    if (Math.random() < .7) particula(J.x - a.d * 700 + azar(-200, 200), J.y + azar(-300, 250), a.d * 1500, azar(-40, 40), 3, '#dffcf0', .9, 0, 0, .7);
    if (a.t > 2.8) a.fin = true;
  },
  // Fase 3: aspira a David. Es el momento de apedrear la garganta
  at_aspirar(a, dt) {
    if (a.t < .8) { this.boca = .4; mensaje('Va a abrir la boca: carga la honda', .2); return; }
    if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); }
    this.boca = 1; sacudirCamara(3);
    const g = this.posSello(this.sellos.at(-1)), dx = g.x - J.x, dy = g.y - J.y + 20, d = Math.hypot(dx, dy) || 1;
    if (J.modo !== 'agarre' && d < 1100) { J.vx += dx / d * 900 * dt; if (J.modo === 'aire') J.vy += dy / d * 500 * dt; }
    if (Math.random() < .8) { const q = azar(0, TAU); particula(g.x - Math.sign(dx) * 420 + Math.cos(q) * 260, g.y + Math.sin(q) * 220, Math.sign(dx) * 620, -Math.sin(q) * 320, 3, '#ffe2a0', .6, 0, 0, .8); }
    if (d < 130 && golpearDavid(22, g.x, true)) a.fin = true;
    if (a.t > 4.4) a.fin = true;
  },
  moverPlumas(dt) {
    for (const q of this.plumas) {
      q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt;
      const d = Math.hypot(J.x - q.x, J.y - 20 - q.y);
      if (J.tajo > .7 && J.arma === 0 && d < 82) { q.fin = true; chispas(q.x, q.y, '#ffb03a', 6); }
      else if (d < 24 && !this.muerto && golpearDavid(9, q.x)) q.fin = true;
      if (q.y > 0) { q.fin = true; polvo(q.x, 0, 1, .4); }
    }
    this.plumas = this.plumas.filter(q => !q.fin && q.t < 3.2);
    for (const q of this.aire) { q.t += dt; q.x += (q.vx + Math.sin(q.t * 3 + q.f) * 60) * dt; q.y += q.vy * dt; q.vx *= 1 - .8 * dt; q.vy = acercar(q.vy, q.sube ? -260 : 60, .8, dt); q.r += q.vr * dt; }
    this.aire = this.aire.filter(q => q.t < q.vida);
  },
  soltarPlumas(x, y, n, sube = false) { for (let i = 0; i < n && this.aire.length < 420; i++) { const a = azar(0, TAU), v = azar(60, 420); this.aire.push({ x: x + azar(-90, 90), y: y + azar(-90, 90), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: azar(0, 6), vr: azar(-3, 3), f: azar(0, 6), c: Math.random() * 4 | 0, t: 0, vida: azar(2, 4.2), sube, e: azar(.5, 1.3) }); } },

  herir(s, dano, arma, cargada) {
    s.golpe = 1; const p = this.posSello(s);
    if (s.arm > 0) {
      s.arm -= dano * { honda: 1, arco: .15, espada: .12 }[arma]; Sonido.tocar('metal'); chispas(p.x, p.y, '#ffd58a', 8);
      if (arma !== 'honda') mensaje('La coraza solo cede ante las piedras de la honda', 1.6);
      if (s.arm <= 0) { s.arm = 0; Sonido.tocar('romper'); chispas(p.x, p.y, '#f0c36a', 40); sacudirCamara(12); mensaje('¡Coraza rota!', 2); }
      return;
    }
    if (s.fase === 3) {
      if (arma !== 'honda' || cargada < .9) { Sonido.tocar('metal'); mensaje('La garganta solo siente las piedras a plena carga', 2); return; }
      s.hp -= 25.1; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#ffd24a', 60); this.soltarPlumas(p.x, p.y, 30); sacudirCamara(26); Juego.lento = .35;
      this.ataque = null; this.aturdido = 2; this.boca = 0;
      if (s.hp > 0) return mensaje(s.hp > 60 ? '¡Se atraganta! Tres más' : s.hp > 30 ? '¡Dos más!' : '¡Una más!', 2.5);
      s.hp = 0; this.muerto = true; this.plumas = []; return finalizar();
    }
    s.hp -= dano * { honda: .9, arco: .9, espada: 1 }[arma]; Sonido.tocar('sello'); chispas(p.x, p.y, '#4ff0e0', 10); this.soltarPlumas(p.x, p.y, 1);
    if (s.hp > 0) return;
    s.hp = 0; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#4ff0e0', 70); this.soltarPlumas(p.x, p.y, 45); sacudirCamara(28); Juego.lento = .5;
    this.ataque = null; this.aturdido = 2.4; J.hp = Math.min(100, J.hp + 20);
    if (!this.sellos.some(q => q.fase === this.fase && q.hp > 0)) { this.fase++; anunciarFase(); } else mensaje(`Sello roto: ${s.nombre}. La serpiente se retuerce`, 2.5);
  },
  // No cae: se deshace en plumas, de la cola a la cabeza, y sube al cielo como lucero
  morir(dt) {
    const t = this.tMuerte += dt; this.temblor = 0; this.boca = clamp(1.2 - t * .5, 0, 1);
    const ob = this.pose(); this.pts.forEach((p, i) => { const k = i < 4 ? { x: 420 - i * 60, y: -3000 + i * 230 } : ob[i]; p.x = acercar(p.x, k.x, i < 4 ? .9 : 1.5, dt); p.y = acercar(p.y, k.y, i < 4 ? .9 : 1.5, dt); }); this.posar();
    this.partes.forEach(p => { if (!p.ida && t > this.tIda(p)) { p.ida = true; this.soltarPlumas(p.x, p.y, p.i ? 10 : 60, true); if (p.i % 5 === 0) Sonido.tocar('cura'); if (!p.i) { Sonido.tocar('romper'); sacudirCamara(20); this.lucero = { x: p.x, y: p.y }; } } });
  },
  tIda: p => 1.4 + (N_ANILLOS - 1 - p.i) * .12,

  sombras() {},
  // Plano más abierto; en la última fase encuadra a David y a la cabeza a la vez
  encuadre(z, o) { if (!this.cab || this.fase < 3) return z * .86; const q = this.p.cabeza, k = clamp(1 - Math.hypot(q.x - J.x, q.y - J.y) / 1600, 0, .5); o.x = lerp(o.x, q.x, k * .75); o.y = lerp(o.y, q.y, k * .6); return z * .6; },
  dibujar(c, visible) {
    if (Juego.estado !== 'titulo') this.dibujarVientos(c);
    const pulso = this.ataque?.tipo === 'descarga' ? this.ataque : null;
    for (const p of this.partes) {
      if (this.muerto && this.tMuerte > this.tIda(p)) continue;
      if (!visible(p.x, p.y, p.radio)) continue;
      const [x1, y1, x2, y2] = p.caja; c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
      c.save(); c.scale(p.e, 1); c.drawImage(this.tex[p.tipo === 'cabeza' && this.boca > .35 ? 'abierta' : p.tipo], x1, y1, x2 - x1, y2 - y1); c.restore();
      if (pulso?.idx !== undefined && p.i) {
        const k = pulso.t < .7 ? (Math.sin(this.t * 22) > 0 && Math.abs(p.i - pulso.idx) < 1.5 ? .55 : 0) : clamp(1.4 - Math.abs(p.i - pulso.idx), 0, 1);
        if (k > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 10, 0, 0, 230); g.addColorStop(0, '#c8ffff'); g.addColorStop(.35, '#40d8ff90'); g.addColorStop(1, '#20c8ff00'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(-230, -230, 460, 460); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(Math.sin(i * 9 + this.t * 60) * 55, -165 + i * 41); c.stroke(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      }
      for (const f of p.clavadas) { c.save(); c.translate(f.x, f.y); c.rotate(f.ang); dibujarFlecha(c); c.restore(); }
      for (const s of this.sellos) if (s.parte === p) { if (s.fase < 3) this.dibujarSello(c, s); else this.dibujarGarganta(c, s); }
      c.restore();
    }
  },
  dibujarGarganta(c, s) {
    if (this.fase < 3 || this.boca < .4) return; const r = 85 + Math.sin(this.t * 9) * 10, g = c.createRadialGradient(s.x, s.y, 4, s.x, s.y, r);
    g.addColorStop(0, '#fffbe0'); g.addColorStop(.3, '#ffb020d0'); g.addColorStop(1, '#ff4a1000'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, r, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
    c.lineWidth = 6; c.strokeStyle = '#fff3c4'; c.setLineDash([20, 13]); c.lineDashOffset = -this.t * 60; c.beginPath(); c.arc(s.x, s.y, s.r + 10, 0, TAU); c.stroke(); c.setLineDash([]);
  },
  dibujarVientos(c) {
    const alto = this.fase === 1 ? 800 : 1950; c.lineCap = 'round';
    for (const x of VIENTOS) for (let i = 0; i < alto / 62; i++) {
      const y = -((i * 62 + this.t * 330) % alto), r = 70 + Math.sin(i * 1.7) * 28 - y * .012, a = this.t * 5 + i * 1.3, f = Math.min(1, (alto + y) / 250, -y / 60);
      c.globalAlpha = .42 * f; c.strokeStyle = i % 3 ? '#d5fff0' : '#ffe2a0'; c.lineWidth = i % 3 ? 5 : 3; c.beginPath(); c.ellipse(x, y, r, 17, 0, a, a + 2.5); c.stroke();
    }
    c.globalAlpha = 1; c.lineCap = 'butt';
    if (J.modo === 'suelo' && VIENTOS.some(v => Math.abs(J.x - v) < 160) && J.y > -30) mensaje(Tactil.activo ? 'Salta y mantén pulsado para subir con el viento' : 'Salta y mantén Espacio para subir con el viento', .2);
  },
  dibujarFrente(c) {
    for (const q of this.plumas) { c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.vy, q.vx)); c.drawImage(Arte.g.q_pluma, -48, -14, 92, 27); c.restore(); }
    for (const q of this.aire) { c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.globalAlpha = Math.min(1, (q.vida - q.t) * 1.4); c.scale(q.e, q.e * Math.cos(q.t * 2 + q.f)); c.drawImage(Arte.plumas[q.c], -60, -17, 120, 34); c.restore(); }
    c.globalAlpha = 1;
    if (this.muerto && this.lucero) {
      const l = this.lucero, k = suave((this.tMuerte - 5.6) / 1.5), y = l.y - k * 250, r = 900 * k * (1 + Math.sin(this.t * 3) * .04); if (k <= 0) return; c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(l.x, y, 0, l.x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.06, '#fffbe0'); g.addColorStop(.16, '#9ff0e060'); g.addColorStop(1, '#4ff0e000'); c.fillStyle = g; c.fillRect(l.x - r, y - r, r * 2, r * 2);
      c.fillStyle = '#ffffffd0'; for (let i = 0; i < 4; i++) { c.save(); c.translate(l.x, y); c.rotate(i * Math.PI / 4); const L = r * (i % 2 ? .45 : 1); trazar(c, [[-L, 0], [0, -r * .018], [L, 0], [0, r * .018]]); c.fill(); c.restore(); }
      c.globalCompositeOperation = 'source-over';
    }
  },
  // Eclipse de la última fase
  dibujarCielo(c, W, H, sx, sy) {
    const k = this.eclipse = acercar(this.eclipse || 0, this.fase === 3 && !this.muerto ? 1 : 0, .9, 1 / 60); if (k < .01) return;
    c.globalAlpha = k * .62; c.fillStyle = '#0b0a24'; c.fillRect(0, 0, W, H); c.globalAlpha = k; const R = H * .058, g = c.createRadialGradient(sx, sy, R * .9, sx, sy, R * 5); g.addColorStop(0, '#fff0c8'); g.addColorStop(.12, '#ff9a4a90'); g.addColorStop(1, '#ff5a2000'); c.fillStyle = g; c.fillRect(sx - R * 5, sy - R * 5, R * 10, R * 10);
    c.fillStyle = '#060512'; c.beginPath(); c.arc(sx + (1 - k) * R * 2, sy, R, 0, TAU); c.fill(); c.globalAlpha = 1;
  },
  dibujarDecorado(c) {
    c.drawImage(Arte.g.q_templo, -1080, -900, 2160, 920);
    c.fillStyle = '#fff0c238'; for (const p of PLATAFORMAS) if (p.oculta) c.fillRect(p.x1, p.y - 1, p.x2 - p.x1, 3);
  },
  camTitulo(W, H) { const z = H / 1180, q = this.p.cabeza; return { z, x: q.x + 40 - W / z * .2, y: q.y + 30 }; },
  // La cámara recorre el cuerpo entero, de la cola a la cabeza
  camIntro(t) { const f = lerp(N_ANILLOS - 1, 0, suave(t / 4.2)), a = this.p['q' + Math.floor(f)], b = this.p['q' + Math.min(N_ANILLOS - 1, Math.floor(f) + 1)], u = f % 1, k = suave((t - 5) / 1.4); return { x: lerp(lerp(a.x, b.x, u), J.x, k), y: lerp(lerp(a.y, b.y, u), -200, k) }; },
});
const COLOSOS = [Goliat, Quetzal];
