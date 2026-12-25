// Kraken: tentáculos que se trepan, una cabeza escalable y un barco que se mece y se parte en dos.
const K_N = 13, K_X = 1200, CUBIERTA = -211;
// bx: base; fases en que está presente; sello: fase en la que hay que romper el suyo
const K_BRAZOS = [{ bx: -1090, f: [1], sello: 1 }, { bx: -330, f: [1], sello: 1 }, { bx: 520, f: [1], sello: 1, arm: 90 }, { bx: 1010, f: [1, 2] }, { bx: -340, f: [2], sello: 2 }, { bx: -760, f: [3] }, { bx: 1720, f: [3] }];

const Kraken = Object.assign(Object.create(Goliat), {
  clave: 'kraken', nombre: 'Kraken', cartel: 'Kraken, el que hunde los barcos', lema: 'Tormenta, un barco y algo enorme debajo. Trepa por sus tentáculos, sácalos del agua uno a uno y clávale el arpón en las fauces.',
  fin: 'El mar se calma', finTexto: 'El Kraken vuelve al fondo. Amanece.', camFinal: { x: 300, w: 4300, h: 3000 }, usarNombre: 'Disparar arpón', sinHito: true,
  titulares: [['Los tentáculos', 'Salta a ellos, trepa y rompe sus tres sellos'], ['El barco se parte', 'Rompe el sello del tentáculo y escala hasta sus ojos'], ['Las fauces', 'Cuando abra la boca, dispárale con la ballesta del barco']],
  nivel: {
    sinAves: true, x0: -100, catapultas: [], columnas: [], plataformas: [], panes: [[-760, -335], [-215, -565], [325, -565], [0, -880], [800, -335], [345, -875]],
    paleta: { cielo: ['#20343f', '#0a141d', '#41606a', '#83908a', '#22383f'], montes: [['#4f6b73', .75], ['#2c454e', .8], ['#152a33', .85]], suelo: ['#0a202a55', '#0a202a55', '#0a202af5'], fondo: '#06141b', borde: '#152a33' },
  },
  partes: [], p: {}, sellos: [], tintas: [], arpones: [], manchas: [],

  crear() {
    const pieza = (nombre, tipo, caja, pts, mas) => { const p = { nombre, tipo, lado: 1, x: 0, y: 0, rot: 0, ant: { x: 0, y: 0, rot: 0 }, caja, pts, cornisas: [], agarres: [], clavadas: [], radio: Math.hypot(Math.max(-caja[0], caja[2]), Math.max(-caja[1], caja[3])), ...mas }; this.partes.push(p); this.p[nombre] = p; return p; };
    const cor = l => l.map(([x1, x2, y, estilo]) => ({ x1, x2, y1: y, y2: y, estilo })); this.partes = []; this.p = {};
    const cab = pieza('cabeza', 'cabezaK', [-820, -1960, 820, 330], suavizar(simetrica([[0, -1900], [250, -1830], [430, -1500], [440, -1130], [520, -900], [545, -650], [440, -380], [480, -120], [700, 250]])), {
      cornisas: cor([[-560, -330, -330, 'madera'], [-150, 130, -480, 'madera'], [-520, -250, -540, 'madera'], [240, 500, -530, 'madera'], [-130, 130, -760, 'madera'], [-420, -180, -960, 'madera'], [180, 420, -990, 'madera'], [-160, 160, -1190, 'lanza'], [-330, -60, -1420, 'madera'], [60, 330, -1560, 'madera']]),
      agarres: [{ pts: [[-430, 60], [-400, -300], [-330, -560]], r: 36 }, { pts: [[-60, -470], [60, -760], [-280, -960], [0, -1200]], r: 36 }, { pts: [[370, -520], [300, -1000], [80, -1190], [-180, -1420], [180, -1570]], r: 36 }] });
    cab.textura = pintarPieza(cab, 'k_cabeza'); cab.abierta = pintarPieza(cab, 'k_cabezaAbierta');
    pieza('mastil', 'mastil', [-340, -1010, 340, 30], [[-36, -940], [36, -940], [40, 0], [-40, 0]], { cornisas: cor([[-245, 245, -330, 'natural'], [-205, 205, -640, 'natural'], [-78, 78, -880, 'natural']]), agarres: [{ pts: [[0, 0], [0, -940]], r: 60, pelo: true }] });
    this.brazos = K_BRAZOS.map((d, t) => ({ ...d, t, n: Array.from({ length: K_N }, (_, i) => { const e = lerp(1.05, .3, (i / (K_N - 1)) ** .9), tipo = i === K_N - 1 ? 'punta' : 'anillo'; return pieza(`t${t}_${i}`, tipo, [-150, -210, 150, 130], [[-90 * e, -78], [90 * e, -78], [90 * e, 78], [-90 * e, 78]], { t, i, e, agarres: [{ pts: [[0, -90], [0, 90]], r: 52 * e, pelo: true }] }); }) }));
    this.tex = {}; for (const [k, w, h] of [['anillo', 280, 260], ['punta', 180, 300]]) { const [l, c] = Arte.lienzo(w * RS, h * RS); c.scale(RS, RS); c.shadowColor = '#02080c90'; c.shadowBlur = 20; c.shadowOffsetX = 7; c.drawImage(Arte.g['k_' + k], 0, 0, w, h); this.tex[k] = l; }
  },
  reiniciar(fase = 1) {
    const S = (parte, x, y, r, f, hp, arm, nombre) => ({ parte: this.p[parte], x, y, r, fase: f, hp, max: hp, arm, armMax: arm, nombre, golpe: 0 });
    this.sellos = [S('t0_9', 0, 0, 40, 1, 330, 0, 'tentáculo'), S('t1_9', 0, 0, 40, 1, 330, 0, 'tentáculo'), S('t2_9', 0, 0, 40, 1, 330, 120, 'tentáculo'), S('t4_9', 0, 0, 40, 2, 380, 0, 'tentáculo'), S('cabeza', -335, -690, 92, 2, 380, 170, 'ojo'), S('cabeza', 335, -690, 92, 2, 380, 170, 'ojo'), S('cabeza', 0, -265, 130, 3, 100, 0, 'fauces')];
    this.sellos.forEach(s => { if (s.fase < fase) s.hp = 0; });
    Object.assign(this, { fase, t: 0, ataque: null, espera: 3, aturdido: 0, boca: 0, temblor: 0, muerto: false, tMuerte: 0, ultimo: '', turno: 0, tintas: [], arpones: [], manchas: [], recarga: 1, quiebre: fase > 1 ? 1 : 0, ola: null, calma: 0, relampago: 0, tRayo: 4, alto: fase > 1 ? 0 : 640, avisado: false });
    this.brazos.forEach(b => { b.sale = b.f.includes(fase) ? 1 : 0; b.cortado = false; b.ob = null; b.pts = this.reposo(b); });
    this.partes.forEach(p => { p.clavadas = []; }); this.posar(); this.guardar();
    this.aBordo(fase === 1 ? -100 : 120);
  },
  aBordo(x) { const p = PLATAFORMAS.find(q => x >= q.x1 && x <= q.x2) || PLATAFORMAS.at(-1); if (!p) return; Object.assign(J, { modo: 'suelo', plat: p, x, y: p.y, vx: 0, vy: 0, parte: null, cornisa: null }); },
  activos() { return this.sellos.filter(s => s.fase === this.fase && s.hp > 0 && (s.fase < 3 || this.boca > .5)); },
  marea(x) { const k = 1 - this.calma * .75; return (Math.sin(x * .0042 + this.t * 1.1) * 15 + Math.sin(x * .011 - this.t * 1.7) * 7) * k; },
  bote() { const k = 1 - this.calma * .7; return { y: Math.sin(this.t * .9) * 12 * k + this.golpeBarco * 14, r: (Math.sin(this.t * .62) * .022 + Math.sin(this.t * 1.13) * .008) * k }; },
  golpeBarco: 0,

  // ---------- Tentáculos ----------
  reposo(b) {
    const t = this.t, d = b.bx < 0 ? 1 : -1, o = (k, a) => Math.sin(t * (.9 + this.temblor * 5) - k * .8 + b.t * 2.1) * a * (1 + this.temblor * .9), q = (1 - b.sale) * 1900;
    return [[0, 230, 0], [d * 60, -190, 14], [d * 10 - 40, -560, 45], [d * 90 + 30, -900, 80], [d * 40, -1190, 120]].map(([x, y, a], k) => ({ x: b.bx + x + o(k, a), y: y + q + (this.aturdido > 0 ? 40 : 0) }));
  },
  curva(P, n) {
    const L = P.length, c = []; for (let i = 0; i < L - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], e = P[i + 1], d = P[Math.min(L - 1, i + 2)]; for (let k = 0; k < 9; k++) { const t = k / 9, t2 = t * t, t3 = t2 * t, f = q => .5 * (2 * b[q] + (e[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * e[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * e[q] + d[q]) * t3); c.push([f('x'), f('y')]); } } c.push([P[L - 1].x, P[L - 1].y]);
    const ac = [0]; for (let i = 1; i < c.length; i++) ac.push(ac[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    let j = 0; return Array.from({ length: n }, (_, q) => { const s = ac.at(-1) * q / (n - 1); while (j < ac.length - 2 && ac[j + 1] < s) j++; const u = (s - ac[j]) / (ac[j + 1] - ac[j] || 1); return [lerp(c[j][0], c[j + 1][0], u), lerp(c[j][1], c[j + 1][1], u)]; });
  },
  posar() {
    const menu = Juego.estado === 'titulo' || Juego.estado === 'intro', B = this.bote();
    if (menu) this.brazos.forEach(b => { b.pts = this.reposo(b); });
    const c = this.p.cabeza, alza = Juego.estado === 'titulo' ? 0 : Juego.estado === 'intro' ? lerp(1500, 640, suave((Juego.t - 1.2) / 2.4)) : this.alto;
    c.x = K_X + (this.fase > 1 ? 0 : 420) + Math.sin(this.t * .5) * 16 + this.temblor * Math.sin(this.t * 33) * 14; c.y = alza + Math.sin(this.t * .8) * 16; c.rot = Math.sin(this.t * .43) * .018 + (this.aturdido > 0 ? Math.sin(this.t * 6) * .02 : 0);
    const m = this.p.mastil, mx = 60; m.x = mx - Math.sin(B.r) * -200; m.y = CUBIERTA + B.y + mx * B.r; m.rot = B.r;
    for (const b of this.brazos) { const l = this.curva(b.pts, K_N); b.n.forEach((p, i) => { const a = l[Math.max(0, i - 1)], d = l[Math.min(K_N - 1, i + 1)]; [p.x, p.y] = l[i]; p.rot = Math.atan2(d[1] - a[1], d[0] - a[0]) + Math.PI / 2; p.largo = Math.hypot(d[0] - a[0], d[1] - a[1]) / (i && i < K_N - 1 ? 2 : 1); }); }
    this.moverPlataformas(B);
  },
  // La cubierta se divide en tramos cortos para que siga la inclinación del barco
  moverPlataformas(B) {
    if (G !== this) return;
    if (!this.tablas) { this.tablas = []; for (let x = -980; x < 980; x += 70) this.tablas.push({ x1: x, x2: x + 70, base: x < -560 || x >= 620 ? -314 : CUBIERTA, oculta: true, izq: x < -210, y: 0 }); for (const [x1, x2] of [[-820, -640], [-520, -350]]) this.tablas.push({ x1, x2, resto: true, oculta: true, y: 0 }); }
    for (const p of this.tablas) { const x = (p.x1 + p.x2) / 2; p.y = p.resto ? -26 + this.marea(x) : p.base + B.y + x * B.r + (p.izq ? this.quiebre * 900 : 0); }
    PLATAFORMAS = this.tablas.filter(p => p.resto ? this.quiebre > .5 : p.y < -40);
    if (J.plat && !PLATAFORMAS.includes(J.plat) && J.modo === 'suelo') J.soltar(260, -520, .2);
  },
  // El mar no mata: una ola devuelve a David al barco
  alCaer() {
    const c = this.fase > 1 ? 200 : 0, d = J.x < c ? 1 : -1; salpicon(J.x, 26); Sonido.tocar('golpe'); J.tirado = 0;
    if (!this.muerto) { J.inv = Math.min(J.inv, 0); golpearDavid(9, J.x); if (Juego.estado === 'juego') mensaje('¡Una ola te devuelve al barco!', 1.5); }
    J.y = -8; J.soltar(d * clamp(Math.abs(J.x - c) * .9, 180, 900), -960, .5); J.tirado = Math.abs(J.x - c) > 700 ? .55 : 0;
  },
  presa() { const p = this.brazos[this.ataque?.b ?? 3].n[K_N - 1]; return { x: p.x, y: p.y + 95 }; },

  // ---------- Conducta ----------
  actualizar(dt) {
    this.guardar(); this.t += dt; this.sellos.forEach(s => s.golpe = Math.max(0, s.golpe - dt * 4)); this.golpeBarco = acercar(this.golpeBarco, 0, 4, dt); this.relampago = Math.max(0, this.relampago - dt * 2.4);
    this.moverTintas(dt); this.moverArpones(dt); this.manchas = this.manchas.filter(q => (q.t -= dt) > 0);
    if (!this.muerto && (this.tRayo -= dt) <= 0) { this.tRayo = azar(5, 11); this.relampago = 1; Sonido.tocar('trueno'); }
    this.quiebre = acercar(this.quiebre, this.fase > 1 ? 1 : 0, .7, dt); this.alto = acercar(this.alto, this.muerto ? 2300 : this.fase > 1 ? 0 : 640, this.muerto ? .45 : .8, dt); this.recarga = Math.min(1, this.recarga + dt / 3.2);
    if (this.muerto) return this.morir(dt);
    this.temblor = acercar(this.temblor, 0, 6, dt); this.boca = acercar(this.boca, 0, 5, dt); this.brazos.forEach(b => { b.ob = null; b.v = 2.6; });
    if (this.aturdido > 0) { this.aturdido -= dt; if (this.aturdido <= 0) this.espera = .9; }
    else if (this.ataque) { const a = this.ataque; this['at_' + a.tipo](a, dt); a.t += dt * (1 + .08 * (this.fase - 1)); if (a.fin && this.ataque === a) { this.ataque = null; this.espera = [1.4, 1.1, .8][this.fase - 1] * azar(.8, 1.2); } }
    else if ((this.espera -= dt) <= 0) this.elegir();
    this.moverBrazos(dt);
    if (this.fase === 3 && !this.avisado && J.plat && Math.abs(J.x + 60) < 90) mensaje(Tactil.activo ? 'La ballesta está lista: espera a que abra la boca' : 'E: disparar la ballesta. Espera a que abra la boca', .2);
  },
  moverBrazos(dt) {
    for (const b of this.brazos) { const vivo = b.f.includes(this.fase) && !b.cortado && !this.muerto; b.sale = acercar(b.sale, vivo ? 1 : 0, vivo ? 1.6 : 1.1, dt); const ob = b.ob || this.reposo(b), v = b.ob ? b.v : 3; b.pts.forEach((p, i) => { const k = i === 0 ? 3 : v; p.x = acercar(p.x, ob[i].x, k, dt); p.y = acercar(p.y, ob[i].y, k, dt); }); }
    this.posar();
  },
  libre(x, min = 0) { const l = this.brazos.filter(b => b.f.includes(this.fase) && !b.cortado && b.sale > .8 && J.parte?.t !== b.t && Math.abs(b.bx - x) >= min).sort((a, b) => Math.abs(a.bx - x) - Math.abs(b.bx - x)); return l[0]; },
  elegir() {
    const op = [], pone = (n, peso) => { if (n !== this.ultimo) op.push([n, peso]); }, en = J.modo === 'agarre' || J.modo === 'cornisa', brazo = J.parte?.t !== undefined;
    if (this.fase === 3 && ++this.turno % 2 === 0) { this.ultimo = 'aspirar'; this.ataque = { tipo: 'aspirar', t: 0 }; Sonido.tocar('aviso'); return; }
    if (en && (brazo || J.parte?.nombre === 'cabeza')) pone('sacudida', 6); if (!brazo) pone('agarron', 4);
    if (!en) { pone('golpe', 6); pone('barrido', 5); } if (J.y > -700) pone('ola', 3); pone('tinta', 4);
    let r = Math.random() * op.reduce((s, o) => s + o[1], 0); const el = op.find(o => (r -= o[1]) <= 0) || op[0]; this.ultimo = el[0]; this.ataque = { tipo: el[0], t: 0 }; Sonido.tocar('aviso');
  },
  // Azota la cubierta y se queda tendido un momento: es la ocasión de subirse
  at_golpe(a) {
    if (a.b === undefined) { const b = this.libre(J.x, 300) || this.libre(J.x); if (!b) { a.fin = true; return; } a.b = b.t; }
    const b = this.brazos[a.b]; if (a.t < .85) { a.x = clamp(J.x, this.fase > 1 ? -170 : -900, 900); a.yo = this.alturaCubierta(a.x); } const d = Math.sign(a.x - b.bx) || 1, y = a.yo; b.v = a.t > 1.2 ? 17 : 5;
    b.ob = a.t < 1.2 ? [{ x: b.bx, y: 230 }, { x: b.bx, y: -320 }, { x: b.bx - d * 60, y: -720 }, { x: lerp(b.bx, a.x, .5), y: -1080 }, { x: a.x, y: -1100 }] : [{ x: b.bx, y: 230 }, { x: b.bx - d * 50, y: y - 170 }, { x: lerp(b.bx, a.x, .4), y: y - 330 }, { x: a.x - d * 120, y: y - 110 }, { x: a.x + d * 170, y: y - 22 }];
    if (a.t > 1.38 && !a.hecho) { a.hecho = true; this.golpeBarco = 1; sacudirCamara(24); Sonido.tocar('golpe'); chispas(a.x, y, '#c98a50', 26); salpicon(b.bx, 14); if (Math.abs(J.x - a.x) < 150 && J.y > y - 170) golpearDavid(24, a.x, true); }
    if (a.t > 3.3) a.fin = true;
  },
  alturaCubierta(x) { const B = this.bote(); return (x < -560 || x >= 620 ? -314 : CUBIERTA) + B.y + x * B.r; },
  // Recorre la cubierta a ras: hay que saltarlo
  at_barrido(a) {
    if (a.b === undefined) { a.b = this.fase === 3 ? 6 : 3; a.s = 1; if (this.fase === 1 && !this.brazos[0].cortado && Math.random() < .5) { a.b = 0; a.s = -1; } if (J.parte?.t === a.b) { a.fin = true; return; } }
    const b = this.brazos[a.b], y = x => Math.min(this.alturaCubierta(clamp(x, -900, 900)) - 34, -150); mensaje('¡Barre la cubierta! Salta', a.t < 1.2 ? .2 : 0);
    const ini = a.s * 880, fin = this.fase > 1 ? -240 : -a.s * 880, k = clamp((a.t - 1.15) / 1.35, 0, 1), px = lerp(ini, fin, k); b.v = a.t < 1.1 ? 5 : 30;
    b.ob = [{ x: b.bx, y: 230 }, { x: b.bx, y: -230 }, { x: lerp(b.bx, px, .4), y: y(lerp(b.bx, px, .4)) - 30 }, { x: px + a.s * 170, y: y(px + a.s * 170) }, { x: px, y: y(px) - (a.t < 1.1 ? 110 : 0) }];
    if (a.t > 1.15 && a.t < 2.55) { if (!a.son) { a.son = true; Sonido.tocar('lanzar'); } const q = b.n.at(-1); if (Math.random() < .6) polvo(q.x, q.y + 20, 1, .5); if (J.modo !== 'agarre' && b.n.slice(-2).some(p => Math.hypot(J.x - p.x, J.y - 20 - p.y) < 50)) golpearDavid(18, J.x + a.s, true); }
    if (a.t > 2.9) a.fin = true;
  },
  // Lo enrosca con la punta, aprieta y lo lanza
  at_agarron(a, dt) {
    if (a.b === undefined) { const b = this.libre(J.x); if (!b) { a.fin = true; return; } a.b = b.t; }
    const b = this.brazos[a.b], hacia = (x, y, v) => { const d = Math.sign(x - b.bx) || 1; b.v = v; b.ob = [{ x: b.bx, y: 230 }, { x: b.bx, y: -280 }, { x: lerp(b.bx, x, .25) - d * 50, y: Math.min(-520, y - 160) }, { x: lerp(b.bx, x, .65), y: Math.min(y - 290, -560) }, { x, y }]; };
    if (!a.preso) {
      if (a.t < .95) { a.x = J.x; a.y = J.y - 20; }
      if (a.t < 1.3) return hacia(a.x + 120, a.y - 260, 6); hacia(a.x, a.y, 24);
      if (!a.hecho && a.t > 1.45) { a.hecho = true; Sonido.tocar('clavar'); if (Math.hypot(J.x - a.x, J.y - 20 - a.y) < 92 && J.inv <= 0) { a.preso = true; a.t0 = a.t; a.aprieta = .5; J.soltar(); J.modo = 'preso'; J.fuga = 0; J.cargando = false; sacudirCamara(12); Sonido.tocar('dano'); } }
      if (a.t > 2.1) a.fin = true; return;
    }
    const q = a.t - a.t0; if (J.modo !== 'preso') { if (q > .3) a.fin = true; return; }
    hacia(clamp(b.bx, -500, 700) + Math.sin(this.t * 5) * 200, -880, 4);
    if ((a.aprieta -= dt) <= 0) { a.aprieta = .5; J.hp = Math.max(1, J.hp - 3); Juego.dolor = .6; Sonido.tocar('dano'); sacudirCamara(5); }
    if (J.fuga >= 1) { J.soltar(0, -480, .2); J.inv = 1.2; Sonido.tocar('sello'); chispas(J.x, J.y, '#ffd58a', 24); mensaje('¡Te has soltado!', 1.5); a.fin = true; return; }
    if (q > 2.7) { J.soltar((J.x > 0 ? -1 : 1) * 700, -420, .6); J.tirado = 1; J.inv = .5; Sonido.tocar('lanzar'); sacudirCamara(16); a.fin = true; }
  },
  at_sacudida(a) { if (a.t < .95) { mensaje('¡Se retuerce! Mantente colgado con W', .2); return; } if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); } this.temblor = 1; sacudirCamara(4); if (a.t > 2.5) a.fin = true; },
  at_tinta(a) {
    a.n ||= 0; if (a.t < .6) return; const c = this.p.cabeza, total = 3 + this.fase;
    if (a.n < total && a.t > .6 + a.n * .2) { const x = c.x - 120, y = Math.min(c.y - 300, -90), t = azar(1, 1.35), g = 1100, ox = J.x + (a.n ? azar(-330, 330) : 0); this.tintas.push({ x, y, vx: (ox - x) / t, vy: (J.y - 20 - y) / t - .5 * g * t, g, t: 0, r: azar(18, 30) }); a.n++; Sonido.tocar('piedra'); }
    if (a.t > 2.4) a.fin = true;
  },
  // Muro de agua que cruza la cubierta
  at_ola(a, dt) {
    a.s ??= Math.random() < .5 ? -1 : 1; a.wx ??= -a.s * 2500; if (a.t < 2.1) mensaje('¡Ola gigante! Trepa alto o rueda a través de ella', .2); a.wx += a.s * (a.t < 1.1 ? 500 : 1150) * dt; this.ola = a;
    if (!a.son && Math.abs(a.wx) < 1300) { a.son = true; Sonido.tocar('ola'); }
    if (Math.abs(a.wx) < 900) { this.golpeBarco = Math.max(this.golpeBarco, .8); sacudirCamara(3); }
    if (Math.abs(J.x - a.wx) < 95 && J.y > -430 && J.modo !== 'preso' && golpearDavid(15, J.x - a.s, false)) { J.soltar(a.s * 420, -330, .3); salpicon(J.x, 16, J.y); }
    if (a.wx * a.s > 2500) { a.fin = true; this.ola = null; }
  },
  at_aspirar(a, dt) {
    if (a.t < .9) { this.boca = .4; mensaje('¡Va a abrir las fauces! Corre a la ballesta', .2); return; }
    if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); } this.boca = 1; sacudirCamara(3); const g = this.posSello(this.sellos.at(-1)), dx = g.x - J.x, d = Math.hypot(dx, g.y - J.y);
    if (J.modo !== 'agarre') J.vx += Math.sign(dx) * 780 * dt; if (Math.random() < .8) { const y = azar(-700, 0); particula(g.x - 900 + azar(-300, 300), g.y + y * .8 + 200, 900, -y * .5, 4, '#cfe8ea', .8, 0, 0, .7); }
    if (d < 190 && golpearDavid(22, g.x, true)) a.fin = true; if (a.t > 5) a.fin = true;
  },
  // Ballesta: tecla E cerca de ella
  puedeUsar() { return this.fase === 3 && this.recarga >= 1 && J.modo === 'suelo' && Math.abs(J.x + 60) < 90 && !this.muerto; },
  usar() {
    if (this.fase !== 3 || J.modo !== 'suelo' || Math.abs(J.x + 60) > 90) return; if (this.recarga < 1) return mensaje('Recargando la ballesta…', 1);
    const y = this.alturaCubierta(-60) - 84, g = this.posSello(this.sellos.at(-1)), a = Math.atan2(g.y - y, g.x + 60); this.recarga = 0; this.avisado = true; this.arpones.push({ x: 0, y, vx: Math.cos(a) * 2600, vy: Math.sin(a) * 2600, a, t: 0 }); Sonido.tocar('lanzar'); Sonido.tocar('flecha'); sacudirCamara(9);
  },
  moverArpones(dt) {
    for (const q of this.arpones) {
      if (q.fijo) continue; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const s = this.sellos.at(-1), g = this.posSello(s);
      if (q.x < g.x - 40) continue; const l = aLocal(this.p.cabeza, g.x - 40 + azar(-50, 50), g.y + azar(-60, 60));
      if (this.boca > .5 && !this.muerto) { q.fijo = l; this.clavarArpon(s, g); } else { q.fin = true; Sonido.tocar('metal'); chispas(q.x, q.y, '#ffd58a', 16); mensaje('Rebota en el pico: espera a que abra la boca', 2); }
    }
    this.arpones = this.arpones.filter(q => !q.fin);
  },
  clavarArpon(s, g) {
    s.golpe = 1; s.hp -= 25.1; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(g.x, g.y, '#7fe8d8', 70); sacudirCamara(30); Juego.lento = .4; this.ataque = null; this.boca = 0; this.aturdido = 2; this.turno = 0; J.hp = Math.min(100, J.hp + 8);
    if (s.hp > 0) return mensaje(['¡Un arpón más!', '¡Dos arpones más!', '¡En las fauces! Tres más'][Math.min(2, Math.floor(s.hp / 25.1))], 2.5);
    s.hp = 0; this.muerto = true; this.tintas = []; this.ola = null; finalizar(); this.aBordo(clamp(J.x, -100, 560));
  },
  moverTintas(dt) {
    for (const q of this.tintas) {
      q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; const d = Math.hypot(J.x - q.x, J.y - 20 - q.y);
      if (J.tajo > .7 && J.arma === 0 && d < 84) { q.fin = true; chispas(q.x, q.y, '#2a1440', 12); }
      else if (d < q.r + 14 && !this.muerto && golpearDavid(9, q.x)) { q.fin = true; for (let i = 0; i < 4; i++) this.manchas.push({ x: azar(.12, .88), y: azar(.15, .8), r: azar(.10, .2), t: azar(2, 3.4), f: azar(0, 6) }); }
      if (q.vy > 0 && (q.y > 0 || (Math.abs(q.x) < 950 && q.x > (this.fase > 1 ? -200 : -950) && q.y > this.alturaCubierta(q.x)))) { q.fin = true; chispas(q.x, q.y, '#2a1440', 14); }
    }
    this.tintas = this.tintas.filter(q => !q.fin && q.t < 5);
  },
  herir(s, dano, arma, cargada) {
    const p = this.posSello(s); if (s.arm > 0) return Quetzal.herir.call(this, s, dano, arma, cargada);
    if (s.fase === 3) { Sonido.tocar('metal'); mensaje('Las armas de David no bastan: usa la ballesta del barco', 2); return; }
    if (Math.hypot(J.x - p.x, J.y - 20 - p.y) > 480) { dano *= .2; mensaje('Desde lejos apenas lo rasguñas: trepa y golpea de cerca', 1.6); }
    s.golpe = 1; s.hp -= dano * { honda: .9, arco: .9, espada: 1 }[arma]; Sonido.tocar('sello'); chispas(p.x, p.y, '#4ff0e0', 10); if (s.hp > 0) return;
    s.hp = 0; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#4ff0e0', 70); sacudirCamara(28); Juego.lento = .5; if (J.modo === 'preso') J.soltar(0, -400); this.ataque = null; this.ola = null; this.aturdido = 2.2; J.hp = Math.min(100, J.hp + 20);
    if (s.parte.t !== undefined) { this.brazos[s.parte.t].cortado = true; if (J.parte?.t === s.parte.t) { J.soltar((J.x < 100 ? 1 : -1) * 260, -420, .3); J.inv = 1; } }
    if (!this.sellos.some(q => q.fase === this.fase && q.hp > 0)) { this.fase++; this.turno = 0; anunciarFase(); if (this.fase === 2) { Sonido.tocar('trueno'); this.golpeBarco = 2; sacudirCamara(40); } else if (J.parte?.nombre === 'cabeza') { J.soltar(-620, -520, .5); J.inv = 1.5; } } else mensaje(s.parte.t !== undefined ? 'El tentáculo se hunde en el mar' : 'Un ojo menos. ¡El Kraken aúlla!', 2.5);
  },
  soltarPlumas() {},
  morir(dt) {
    const t = this.tMuerte += dt; this.boca = clamp(2.5 - t, 0, 1); this.temblor = clamp(2.5 - t, 0, 1); this.calma = suave((t - 2) / 4.5); if (t < 4.5 && Math.random() < .5) salpicon(this.p.cabeza.x + azar(-600, 600), 5); this.moverBrazos(dt);
  },

  // ---------- Dibujo ----------
  sombras() {},
  dibujarSuelo(c, v) { this.dibujarMar(c, v, -34, ['#3f6670', '#1a3a45'], .0036, .8, 20); },
  dibujarMar(c, v, y0, col, f, vel, am) {
    const y = x => y0 + this.marea(x) + Math.sin(x * f + this.t * vel) * am * (1 - this.calma * .7), g = c.createLinearGradient(0, y0 - 20, 0, y0 + 260); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.beginPath(); c.moveTo(v.x1 - 20, v.y2 + 20); for (let x = v.x1 - 20; x < v.x2 + 30; x += 24) c.lineTo(x, y(x)); c.lineTo(v.x2 + 30, v.y2 + 20); c.fillStyle = g; c.fill();
    c.strokeStyle = '#cfe8e6'; c.globalAlpha = .55; c.lineWidth = 4; c.beginPath(); for (let x = v.x1 - 20, i = 0; x < v.x2 + 30; x += 24, i++) i ? c.lineTo(x, y(x)) : c.moveTo(x, y(x)); c.stroke(); c.globalAlpha = 1;
  },
  dibujarPieza(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); const g = this.tex[p.tipo];
    if (p.tipo === 'cabezaK') { c.drawImage(this.boca > .35 ? p.abierta : p.textura, ...p.caja.slice(0, 2), 1640, 2290); this.dibujarOjos(c); }
    else if (p.tipo === 'mastil') c.drawImage(Arte.g.k_mastil, -340, -1010, 680, 1040);
    else { const l = Math.max(p.e, p.largo / 175); c.save(); if (p.tipo === 'punta') { c.scale(p.e * 1.05, p.e * 1.05); c.drawImage(g, -90, -210, 180, 300); } else { c.scale(p.e, l); c.drawImage(g, -140, -130, 280, 260); } c.restore(); }
    for (const f of p.clavadas) { c.save(); c.translate(f.x, f.y); c.rotate(f.ang); dibujarFlecha(c); c.restore(); }
    for (const s of this.sellos) if (s.parte === p && p.tipo !== 'cabezaK') this.dibujarSello(c, s); c.restore();
  },
  dibujarOjos(c) {
    const l = aLocal(this.p.cabeza, J.x, J.y - 20);
    for (const s of this.sellos.slice(4, 6)) {
      const act = this.fase === 2 && s.hp > 0; c.save(); c.translate(s.x, s.y);
      if (s.hp > 0) { const a = Math.atan2(l.y - s.y, l.x - s.x), x = Math.cos(a) * 34, y = Math.sin(a) * 18; c.save(); c.beginPath(); c.ellipse(0, 6, 96, 60, s.x < 0 ? .25 : -.25, 0, TAU); c.clip(); const g = c.createRadialGradient(x, y, 6, x, y, 62); g.addColorStop(0, '#fff2a0'); g.addColorStop(.45, '#ffb21e'); g.addColorStop(.9, '#8a2a06'); g.addColorStop(1, '#1a0508'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 60, 0, TAU); c.fill(); c.fillStyle = '#080305'; c.beginPath(); c.roundRect(x - 44, y - 11, 88, 22, 11); c.fill(); c.fillStyle = '#ffffffc0'; c.beginPath(); c.arc(x - 20, y - 26, 9, 0, TAU); c.fill(); c.restore();
        const h = c.createRadialGradient(x, y, 20, x, y, 200); h.addColorStop(0, '#ffb21e50'); h.addColorStop(1, '#ffb21e00'); c.globalCompositeOperation = 'lighter'; c.fillStyle = h; c.fillRect(-220, -220, 440, 440); c.globalCompositeOperation = 'source-over'; }
      else { c.fillStyle = '#1a0610c0'; c.beginPath(); c.ellipse(0, 6, 104, 64, 0, 0, TAU); c.fill(); this.grietas(c, 88, 1, '#0a0406'); }
      if (s.arm > 0 && this.fase === 2) { c.drawImage(Arte.g.u_escudo, -118, -118, 236, 236); this.grietas(c, 92, 1 - s.arm / s.armMax, '#1a0a08'); }
      if (s.golpe > .4) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,210,${s.golpe * .6})`; c.beginPath(); c.arc(0, 0, 105, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
      if (act) { c.lineWidth = 9; c.strokeStyle = '#120609b0'; c.beginPath(); c.arc(0, 0, 132, 0, TAU); c.stroke(); c.strokeStyle = s.arm > 0 ? '#ffd58a' : '#4ff0e0'; c.beginPath(); c.arc(0, 0, 132, -Math.PI / 2, -Math.PI / 2 + TAU * (s.arm > 0 ? s.arm / s.armMax : s.hp / s.max)); c.stroke(); } c.restore();
    }
    if (this.fase === 3 && this.boca > .5) { c.strokeStyle = '#fff3c4'; c.lineWidth = 9; c.setLineDash([32, 20]); c.lineDashOffset = -this.t * 80; c.beginPath(); c.arc(0, -265, 265, 0, TAU); c.stroke(); c.setLineDash([]); }
    for (const q of this.arpones) if (q.fijo) { c.save(); c.translate(q.fijo.x, q.fijo.y); c.rotate(q.a); c.drawImage(Arte.g.k_arpon, -250, -26, 260, 52); c.restore(); }
  },
  dibujarBarco(c) {
    const B = this.bote(), im = Arte.g.k_barco, X = -1120, Y = -560, w = 2280, h = 710, corte = [[-190, -700], [-230, -230], [-150, -175], [-245, -120], [-165, -60], [-235, 10], [-170, 70], [-215, 200]], q = this.quiebre;
    const trozo = izq => { c.beginPath(); const lejos = izq ? -1300 : 1300; c.moveTo(lejos, -700); corte.forEach(p => c.lineTo(...p)); c.lineTo(lejos, 200); c.closePath(); };
    c.save(); c.translate(0, B.y); c.rotate(B.r); if (q < .02) c.drawImage(im, X, Y, w, h);
    else { c.save(); trozo(false); c.clip(); c.drawImage(im, X, Y, w, h); c.restore(); if (q < .97) { c.save(); c.translate(-560 - q * 160, q * 900); c.rotate(-q * .7); c.translate(560, 0); trozo(true); c.clip(); c.drawImage(im, X, Y, w, h); c.restore(); } } c.restore();
    if (this.fase === 3 || q > .5) { c.save(); c.translate(-60, this.alturaCubierta(-60) - 24); c.rotate(B.r); c.drawImage(Arte.g.k_ballesta, -150, -170, 320, 200); if (this.recarga >= 1 && this.fase === 3) c.drawImage(Arte.g.k_arpon, -110, -110, 250, 50); c.restore();
      if (this.fase === 3 && !this.muerto) { const x = -60, y = this.alturaCubierta(x) - 190; if (this.recarga < 1) { barra(c, x - 50, y, 100, 9, this.recarga, '#ffd58a'); } else { c.fillStyle = this.boca > .5 ? '#ffd24a' : '#4ff0e0'; const b = Math.sin(this.t * 6) * 8; c.beginPath(); c.moveTo(x, y + 26 + b); c.lineTo(x - 18, y + b); c.lineTo(x + 18, y + b); c.fill(); } } }
  },
  dibujar(c, visible) {
    const ver = p => visible(p.x, p.y, p.radio) && this.dibujarPieza(c, p); ver(this.p.cabeza); if (Juego.estado !== 'titulo') { ver(this.p.mastil); this.dibujarBarco(c); }
    for (const p of this.tablas || []) if (p.resto && this.quiebre > .5) c.drawImage(Arte.g.u_tabla, p.x1 - 8, p.y - 6, p.x2 - p.x1 + 16, 44);
    for (const b of this.brazos) if (b.sale > .02) b.n.forEach(ver);
  },
  dibujarFrente(c) {
    if (J.modo === 'preso') ver3(c, this.brazos[this.ataque?.b ?? 3]); const mx = W / 2 / cam.z + 40, my = H / 2 / cam.z + 40, v = { x1: cam.x - mx, x2: cam.x + mx, y2: cam.y + my };
    for (const q of this.arpones) if (!q.fijo) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.drawImage(Arte.g.k_arpon, -130, -26, 260, 52); c.restore(); }
    for (const q of this.tintas) { const g = c.createRadialGradient(q.x - q.r * .3, q.y - q.r * .4, 2, q.x, q.y, q.r * 1.15); g.addColorStop(0, '#8a6ab8'); g.addColorStop(.35, '#2a1440'); g.addColorStop(1, '#0a0412'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.beginPath(); c.arc(q.x - q.vx * .03, q.y - q.vy * .03, q.r * .6, 0, TAU); c.fill(); }
    if (this.ola) { const { wx, s } = this.ola, k = suave((2500 - Math.abs(wx)) / 500), h = 420 * k + 40; c.save(); c.translate(wx, 30); c.scale(s, 1); const g = c.createLinearGradient(0, -h, 0, 60); g.addColorStop(0, '#bfe6e4f0'); g.addColorStop(.25, '#3f8a92e8'); g.addColorStop(1, '#0c2a35f5'); c.fillStyle = g; c.beginPath(); c.moveTo(-620, 60); c.bezierCurveTo(-330, 20, -190, -h * .9, 30, -h); c.bezierCurveTo(150, -h * 1.02, 210, -h * .82, 175, -h * .66); c.bezierCurveTo(130, -h * .8, 55, -h * .6, 75, -h * .3); c.bezierCurveTo(90, -60, 150, 10, 260, 60); c.fill(); c.strokeStyle = '#f2fffd'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(-150, -h * .72); c.bezierCurveTo(-60, -h * .95, 0, -h, 60, -h); c.bezierCurveTo(150, -h * 1.02, 210, -h * .82, 175, -h * .66); c.stroke(); c.lineCap = 'butt'; c.restore(); if (Math.random() < .8) salpicon(wx + s * 150, 1, -h * .7); }
    this.dibujarMar(c, v, 14, ['#2f6470ee', '#081c26'], .0061, -1.1, 13);
  },
  dibujarHud(c, W, H) {
    const k = 1 - this.calma; if (this.calma > 0) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fb8c800'); g.addColorStop(.6, '#ffb56a'); g.addColorStop(1, '#ff8a5a'); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = this.calma; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (k > .02) { c.strokeStyle = '#cfe6ee'; c.globalAlpha = .3 * k; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 130; i++) { const v = 900 + i % 7 * 90, x = ((i * 197.3 - this.t * v * .35) % (W + 200) + W + 200) % (W + 200) - 60, y = ((i * 91.7 + this.t * v) % (H + 80)) - 40; c.moveTo(x, y); c.lineTo(x - 11, y + 31); } c.stroke(); c.globalAlpha = 1; }
    if (this.relampago > 0 && Juego.estado !== 'titulo') { c.fillStyle = '#dff2ff'; c.globalAlpha = (calmado ? .06 : .3) * this.relampago; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    for (const q of this.manchas) { const R = q.r * H; c.globalAlpha = Math.min(1, q.t) * .9; c.fillStyle = '#140a20'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * TAU / 26, r = R * (1 + Math.sin(a * 5 + q.f) * .16 + Math.sin(a * 9 + q.f * 2) * .1); c.lineTo(q.x * W + Math.cos(a) * r, q.y * H + Math.sin(a) * r + (3.4 - q.t) * 12); } c.fill(); c.globalAlpha = 1; }
  },
  dibujarDecorado() {},
  encuadre(z, o) { if (this.fase === 3 && J.modo !== 'preso') { o.x = lerp(o.x, 560, .85); o.y = Math.min(o.y, -400); return z * .43; } return z * .74; },
  camTitulo(W, H) { const z = H / 2100; return { z, x: this.p.cabeza.x - W / z * .19, y: -760 }; },
  camIntro(t) { const k = suave((t - 1) / 1.8), q = suave((t - 5) / 1.4); return { x: lerp(lerp(-700, 1300, k), J.x, q), y: lerp(lerp(-260, -620, k), J.y - 120, q) }; },
});
const ver3 = (c, b) => b.n.slice(-3).forEach(p => G.dibujarPieza(c, p));
function salpicon(x, n, y = -10) { for (let i = 0; i < n; i++) particula(x + azar(-50, 50), y, azar(-260, 260), azar(-620, -160), azar(3, 9), i % 3 ? '#cfe8e6' : '#7fb8bf', azar(.5, 1.1), 1300, 0, .85); }
COLOSOS.push(Kraken);
