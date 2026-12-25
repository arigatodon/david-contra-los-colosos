// Talos: gigante de bronce. Por fuera usa el esqueleto de Goliat; por dentro es un pozo de máquinas que se llena de icor hirviendo.
const T_ANCHO = 600, T_NUCLEO = { x: 0, y: -3800 }, T_PLACAS = 3, T_MEDIA = .62;
const T_FIJAS = [[-330, 330, -60], [-580, -350, -150], [330, 580, -700], [150, 370, -1065], [-300, -20, -1140], [215, 570, -1880], [-590, -350, -2080], [-430, -230, -2330], [250, 570, -2660],
  [-130, 130, -3200], [-430, -240, -3290], [240, 430, -3290], [-590, -440, -3380], [440, 590, -3380], [-340, -220, -2170], [-595, -475, -2255], [60, 260, -1650]];
const T_CADENAS = [[-450, -500, -170, 110], [-130, -1590, -1150, 110], [-320, -2650, -2350, 110], [-520, -3800, -3390, 75], [520, -3800, -3390, 75]]; // x, cornisa de arriba, extremo de abajo, medio ancho
const T_VAPORES = [[500, -1240, -710], [60, -3240, -2420]];
const T_NORIAS = [{ x: 0, y: -640, R: 215, w: .5 }, { x: 60, y: -2120, R: 235, w: -.55 }];
const T_PISTONES = [[80, 200, -1700, -1870, .9]];
const T_REJAS = [-1500, -3000];

const Talos = Object.assign(Object.create(Goliat), {
  clave: 'talos', nombre: 'Talos', cartel: 'Talos, el gigante de bronce', lema: 'Una máquina de guerra con icor hirviendo en las venas. Arráncale el clavo del talón, entra por la herida y apaga su corazón desde dentro.',
  fin: 'Talos se apaga', finTexto: 'El bronce se enfría. Dentro ya no late nada.', sinHito: true,
  titulares: [['El clavo del talón', 'Rompe las válvulas de sus muslos y arranca el clavo'], ['Las entrañas', 'Sube entre engranajes: el icor hirviendo te persigue'], ['El corazón', 'Dispara a plena carga por los huecos del escudo giratorio']],
  nivel: {
    sinAves: true, x0: 760, catapultas: [], columnas: [], plataformas: [[1130, 1260, -85], [1290, 1450, -175], [-1320, -1180, -80], [-1520, -1360, -165]],
    panes: [[1370, -175], [-1440, -165], [450, -700], [-180, -1140], [470, -1880], [-330, -2330], [400, -2660], [-520, -3800], [520, -3800]],
    paleta: { cielo: ['#5b4a4e', '#2c2533', '#b06a45', '#f0a050', '#7a3a2c'], montes: [['#d99a68', .6], ['#8f5745', .55], ['#3d2a33', .5]], suelo: ['#c98a5555', '#4d2c2855', '#170d12f5'], fondo: '#170d12', borde: '#3d2a33' },
  },
  partes: [], p: {}, sellos: [], remaches: [], chorros: [], aros: [],

  crear() {
    const def = [['pieI', 'pie', -1], ['pieD', 'pie', 1], ['musloI', 'muslo', -1], ['musloD', 'muslo', 1], ['espinillaI', 'espinilla', -1], ['espinillaD', 'espinilla', 1], ['torso', 'torso', 1], ['pelvis', 'pelvis', 1],
      ['manoI', 'mano', -1], ['antebrazoI', 'antebrazo', -1], ['brazoI', 'brazo', -1], ['manoD', 'mano', 1], ['antebrazoD', 'antebrazo', 1], ['brazoD', 'brazo', 1], ['cabeza', 'cabeza', 1]];
    this.p = { garrote: { x: 0, y: 0, rot: 0 } };
    this.cuerpo = def.map(d => {
      const p = crearPieza(...d, 't_'); this.p[p.nombre] = p; // copia pequeña teñida de rojo, para cuando arde
      const [l, c] = Arte.lienzo(p.textura.width * .3, p.textura.height * .3); c.drawImage(p.textura, 0, 0, l.width, l.height); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ff4a10d0'; c.fillRect(0, 0, l.width, l.height); p.ardiente = l; return p;
    });
    this.fijo = { nombre: 'interior', tipo: 'interior', x: 0, y: 0, rot: 0 };
    this.cadenas = T_CADENAS.map(([x, y1, y2, m], i) => { const L = y2 - y1; return { nombre: 'cadena' + i, tipo: 'cadena', x, y: y1, rot: 0, ant: { x, y: y1, rot: 0 }, pts: [[-38, -46], [38, -46], [38, L], [-38, L]], cornisas: [{ x1: -m, x2: m, y1: 0, y2: 0, estilo: 'placa' }], agarres: [{ pts: [[0, -50], [0, L]], r: 60, pelo: true }], clavadas: [], radio: L + 160, L }; });
    this.partes = this.cuerpo;
  },
  reiniciar(fase = 1) {
    const S = (parte, x, y, r, f, hp, arm, nombre) => ({ parte: parte === 'interior' ? this.fijo : this.p[parte], x, y, r, fase: f, hp, max: hp, arm, armMax: arm, nombre, golpe: 0 });
    this.sellos = [S('musloI', 0, 330, 44, 1, 260, 0, 'válvula'), S('musloD', 0, 330, 44, 1, 260, 130, 'válvula'), S('pieD', 0, -8, 44, 1, 240, 120, 'clavo del talón'),
      S('interior', 280, -1160, 46, 2, 300, 0, 'bomba'), S('interior', -470, -2175, 46, 2, 280, 170, 'bomba'), S('interior', 420, -2755, 46, 2, 340, 0, 'bomba'), S('interior', T_NUCLEO.x, T_NUCLEO.y, 128, 3, 100, 0, 'corazón')];
    this.sellos.forEach(s => { if (s.fase < fase) s.hp = 0; });
    Object.assign(this, { fase, t: 0, bajada: 0, bajadaObj: 0, inclina: 0, ataque: null, espera: 2.2, cadena: 0, aturdido: 0, boca: 0, temblor: 0, calor: 0, muerto: false, tMuerte: 0, ultimo: '', puerta: false, guias: [], remaches: [], chorros: [], aros: [], fundido: 0, giroP: 0, sentido: 1, vel: .55, cierre: 0, lava: 140, reja: [0, 0], late: 0,
      pie: { I: { x: -330, y: -190 }, D: { x: 330, y: -190 } }, mI: { x: -800, y: -1230 }, mD: { x: 800, y: -1230 }, angG: 0 });
    this.cuerpo.forEach(p => { p.clavadas = []; }); this.cadenas.forEach(p => { p.clavadas = []; });
    if (fase > 1) this.entrar(fase); else { this.dentro = false; this.partes = this.cuerpo; if (G === this) cargarPlataformas(this.nivel); this.posar(); }
    this.guardar();
  },
  entrar(fase) {
    this.dentro = true; this.partes = this.cadenas; this.guias = []; this.fundido = 1; this.puerta = false; this.calor = 0;
    this.reja = fase === 3 ? [1, 0] : [0, 0]; this.lava = fase === 3 ? -2900 : 140; this.placas = [];
    for (const [x1, x2, y] of T_FIJAS) this.placas.push({ x1, x2, y, oculta: true });
    T_NORIAS.forEach((q, i) => { for (let k = 0; k < 4; k++) this.placas.push({ x1: 0, x2: 0, y: 0, oculta: true, noria: q, i, k }); });
    T_PISTONES.forEach(q => this.placas.push({ x1: q[0], x2: q[1], y: q[2], oculta: true, piston: q }));
    PLATAFORMAS = this.placas; CATAPULTAS = []; this.moverMaquinas(0);
    const x = fase === 3 ? 0 : -200, y = fase === 3 ? -3200 : -60; J.soltar(0, 0, 0); Object.assign(J, { modo: 'suelo', plat: this.placas[fase === 3 ? 9 : 0], x, y, inv: 1.5, tirado: 0 });
    cam.x = J.x; cam.y = J.y - 120;
  },
  retomar(rotos) {
    if (this.fase !== 2 || !rotos[3]) return; this.sellos[3].hp = 0; this.reja[0] = 1; if (rotos[5]) this.sellos[5].hp = 0;
    if (rotos[4]) { this.sellos[4].hp = 0; this.lava = -1950; Object.assign(J, { plat: this.placas[7], x: -330, y: -2330 }); } else { this.lava = -1100; J.x = -130; J.y = -1590; J.pisar(this.cadenas[1], this.cadenas[1].cornisas[0], 0); }
    cam.x = J.x; cam.y = J.y - 120;
  },
  moverMaquinas(dt) {
    for (const p of this.placas) {
      if (p.noria) { const q = p.noria, a = this.t * q.w + p.k * TAU / 4, x = q.x + Math.cos(a) * q.R, y = q.y + Math.sin(a) * q.R, dx = p.cx === undefined ? 0 : x - p.cx; p.cx = x; p.x1 = x - 62; p.x2 = x + 62; p.y = y; if (J.plat === p && J.modo === 'suelo' && dt) J.x += dx; }
      if (p.piston) { const [, , y1, y2, w] = p.piston; p.y = lerp(y1, y2, .5 - .5 * Math.cos(this.t * w)); }
    }
  },
  activos() {
    if (this.fase === 1) { const v = this.sellos.slice(0, 2).filter(s => s.hp > 0); return v.length ? v : this.sellos.slice(2, 3).filter(s => s.hp > 0); } // el clavo solo cede sin presión
    return this.sellos.filter(s => s.fase === this.fase && s.hp > 0 && (s === this.sellos[3] || this.sellos[3].hp <= 0 || this.fase === 3));
  },
  corriente(x, y) { return !!this.dentro && T_VAPORES.some(([vx, y1, y2], i) => Math.abs(x - vx) < 75 && y > (i && this.fase < 3 ? -2850 : y1) && y < y2); },
  alCaer() { if (this.dentro) return this.quemar(); J.tirado > 0 || J.vy > 1150 ? golpearDavid(16, J.x - J.dir) : 0; if (J.modo === 'aire') Object.assign(J, { modo: 'suelo', plat: null, y: 0, vy: 0, tirado: 0, parte: null, cornisa: null }); },
  quemar() { Sonido.tocar('dano'); chispas(J.x, J.y, '#ffb03a', 24); J.tirado = 0; if (J.inv <= 0) golpearDavid(13, J.x); if (J.hp <= 0) return; J.y = Math.min(J.y, this.lava) - 6; J.soltar(-Math.sign(J.x) * 120, -1080, .15); J.est = Math.max(J.est, 45); J.agotado = false; mensaje('¡El icor quema! Sigue subiendo', 1.4); },

  // ---------- Conducta ----------
  actualizar(dt) {
    if (this.fundido > 0) this.fundido -= dt * 1.3;
    this.calor = acercar(this.calor, this.arde ? 1 : 0, 3, dt); this.arde = false;
    if (!this.dentro || this.muerto) {
      Goliat.actualizar.call(this, dt);
      if (this.puerta && !this.muerto) {
        this.espera = 2; const w = aMundo(this.p.pieD, 0, -8); if (Math.random() < .7) particula(w.x + azar(-20, 20), w.y, azar(-90, 90), azar(-60, 40), azar(6, 14), '#ffb03a', 1.1, 900);
        if (Math.hypot(J.x - w.x, J.y - 20 - w.y) < 135 && J.modo !== 'preso') { this.fase = 2; this.entrar(2); anunciarFase(); Sonido.tocar('metal'); }
      }
      return;
    }
    this.guardar(); this.t += dt; this.sellos.forEach(s => { s.golpe = Math.max(0, s.golpe - dt * 4); }); this.temblor = acercar(this.temblor, 0, 6, dt); this.moverMaquinas(dt);
    for (const i of [0, 1]) this.reja[i] = acercar(this.reja[i], (i ? this.fase > 2 && J.y > -3080 && !this.arriba : this.sellos[3].hp <= 0) ? 1 : 0, 3, dt);
    if (this.fase === 3 && J.y < -3150) this.arriba = true; if (this.fase < 3) this.arriba = false;
    J.x = clamp(J.x, -T_ANCHO + 14, T_ANCHO - 14);
    T_REJAS.forEach((y, i) => { if (this.reja[i] < .6 && J.y - 40 < y && J.y > y - 20 && J.modo !== 'suelo') { J.y = y + 40; if (J.modo === 'agarre') J.soltar(0, 60, .2); else J.vy = Math.max(J.vy, 40); } });
    // El icor sube, pero espera debajo de cada reja cerrada
    const tope = this.fase === 3 ? -3070 : this.sellos[3].hp > 0 ? -560 : this.sellos[4].hp > 0 ? -1800 : -2230;
    if (this.t > 3) this.lava = Math.max(tope, this.lava - (this.lava > J.y + 900 ? 150 : 28) * dt);
    if (J.y > this.lava && J.modo !== 'preso') this.quemar();
    this.moverPeligros(dt); this.pararTiros();
    this.late += dt * (1 + (this.fase === 3 ? (100 - this.sellos[6].hp) / 60 : 0)); this.cierre = Math.max(0, this.cierre - dt); this.giroP += this.sentido * this.vel * dt * (this.cierre > 0 ? 7 : 1);
    if (this.aturdido > 0) { this.aturdido -= dt; if (this.aturdido <= 0) this.espera = .8; }
    else if (this.ataque) { const a = this.ataque; this['at_' + a.tipo](a, dt); a.t += dt * (1 + .1 * (this.fase - 1)); if (a.fin && this.ataque === a) { this.ataque = null; this.espera = (this.fase === 3 ? .8 : 2.8) * azar(.8, 1.2); } }
    else if ((this.espera -= dt) <= 0) this.elegir();
  },
  elegir() {
    const op = [], pone = (n, peso) => { if (n !== this.ultimo) op.push([n, peso]); }, en = J.modo === 'agarre' || J.modo === 'cornisa';
    if (this.dentro) { pone('vapor', 5); pone('remache', 5); pone('latido', 3); if (this.fase === 3) pone('aro', 9); }
    else if (en) { const o = this.p.brazoD; pone('alrojo', 4); pone('sacudida', 3); pone('rugido', 3); if (this.fase === 1 && Math.random() < .35) { this.espera = 1.6; return; } if (Math.hypot(J.x - o.x, J.y - o.y) < 1200) { pone('manotazo', 4); pone('agarron', 3); } }
    else { if (J.x < 100 && J.x > -1400) pone('garrotazo', 6); if (Math.abs(J.x) < 1150) pone('pisoton', 5); if (J.x > -120 && J.x < 1230) pone('agarron', 5); if (Math.abs(J.x) > 600) pone('pedrada', 6); pone('rugido', 1); }
    let r = Math.random() * op.reduce((s, o) => s + o[1], 0); const el = op.find(o => (r -= o[1]) <= 0) || op[0]; this.ultimo = el[0]; this.ataque = { tipo: el[0], t: 0 }; Sonido.tocar('aviso');
  },
  // Su cuerpo entero se pone al rojo: solo la cuerda y la madera protegen
  at_alrojo(a) {
    if (a.t < 1.5) { mensaje('¡Se pone al rojo! Ponte sobre madera o agárrate a una cuerda', .2); this.arde = a.t > .3; return; }
    this.arde = true; if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); }
    const pisa = J.modo === 'cornisa' && !/madera|lanza|flecha/.test(J.cornisa.estilo), pega = J.modo === 'agarre' && !J.enCuerda; if (pisa || pega) golpearDavid(9, J.x);
    if (J.parte && Math.random() < .5) particula(J.x + azar(-260, 260), J.y + azar(-160, 160), 0, -120, 5, '#ffb03a', .7, 0, 0, .8); if (a.t > 2.7) a.fin = true;
  },
  at_garrotazo(a) { // aquí es un puñetazo con la izquierda
    this.bajadaObj = 960; if (a.t < .85) a.x = clamp(J.x, -1200, -60);
    if (a.t < 1.25) return { objI: { x: a.x - 120, y: -1500 }, vI: 6 };
    if (a.t > 1.42 && !a.hecho) { a.hecho = true; sacudirCamara(26); Sonido.tocar('golpe'); Sonido.tocar('metal'); polvo(a.x, 0, 30); if (Math.abs(J.x - a.x) < 170 && J.y > -230) golpearDavid(28, a.x, true); onda(a.x, -1); onda(a.x, 1); salpicar(a.x, 3); }
    if (a.t > 2.6) a.fin = true; return { objI: { x: a.x, y: -210 }, vI: 22 };
  },
  at_vapor(a) { // chorros de lado a lado
    if (!a.f) a.f = Array.from({ length: this.fase }, (_, i) => ({ y: J.y - 20 - i * 175, s: Math.random() < .5 ? -1 : 1 }));
    a.sopla = a.t > 1 && a.t < 1.75; if (!a.sopla) { if (a.t > 1.9) a.fin = true; else mensaje('¡Vapor! Sal de la línea', .1); return; }
    if (!a.son) { a.son = true; Sonido.tocar('ola'); } for (const f of a.f) if (Math.abs(J.y - 20 - f.y) < 40) golpearDavid(12, J.x - f.s);
  },
  at_remache(a) {
    a.n ||= 0; const total = 3 + this.fase * 2; if (a.t < .6) return;
    if (a.n < total && a.t > .6 + a.n * .2) { const s = a.n % 2 ? 1 : -1, x = this.fase === 3 ? T_NUCLEO.x : s * T_ANCHO, y = this.fase === 3 ? T_NUCLEO.y : J.y - 250, g = Math.atan2(J.y - 20 - y, J.x - x) + azar(-.22, .22), v = 430; this.remaches.push({ x: x + Math.cos(g) * (this.fase === 3 ? 300 : 0), y: y + Math.sin(g) * (this.fase === 3 ? 300 : 0), vx: Math.cos(g) * v, vy: Math.sin(g) * v, t: 0 }); a.n++; Sonido.tocar('metal'); }
    if (a.t > 2.6) a.fin = true;
  },
  at_latido(a) { // se golpea el pecho: tiembla todo y caen piezas
    if (a.t < .9) { mensaje('¡Se golpea el pecho! Cuidado arriba', .2); return; }
    a.n ||= 0; if (a.n < 3 && a.t > .9 + a.n * .5) { a.n++; sacudirCamara(20); Sonido.tocar('golpe'); for (let i = 0; i < 2; i++) M.rocas.push({ x: clamp(J.x + azar(-260, 260), -560, 560), y: J.y - 620, vx: 0, vy: 60, g: 700, r: azar(17, 26), rot: 0, vr: azar(-6, 6) }); }
    if (a.t > 2.6) a.fin = true;
  },
  at_aro(a) { // anillos de fuego que nacen del corazón
    a.n ||= 0; if (a.t < .6) { mensaje(Tactil.activo ? '¡Anillo de fuego! Rueda a través de él' : '¡Anillo de fuego! Rueda con Shift a través de él', .8); return; }
    const total = this.sellos[6].hp < 50 ? 3 : 2; if (a.n < total && a.t > .6 + a.n * 1.05) { a.n++; this.aros.push({ r: 230, v: 330 }); Sonido.tocar('rayo'); sacudirCamara(8); } if (a.t > .8 + total * 1.05) a.fin = true;
  },
  moverPeligros(dt) {
    for (const q of this.remaches) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const d = Math.hypot(J.x - q.x, J.y - 20 - q.y); if (J.tajo > .7 && J.arma === 0 && d < 85) { q.fin = true; chispas(q.x, q.y, '#ffd24a', 8); } else if (d < 25 && golpearDavid(9, q.x)) q.fin = true; }
    this.remaches = this.remaches.filter(q => !q.fin && q.t < 4);
    for (const q of this.aros) { q.r += q.v * dt; if (Math.abs(Math.hypot(J.x - T_NUCLEO.x, J.y - 20 - T_NUCLEO.y) - q.r) < 24) golpearDavid(14, T_NUCLEO.x); }
    this.aros = this.aros.filter(q => q.r < 950);
  },
  tapado(ang) { if (this.cierre > 0) return true; for (let k = 0; k < T_PLACAS; k++) { const a = ang - this.giroP - k * TAU / T_PLACAS; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < T_MEDIA) return true; } return false; },
  // El escudo giratorio desvía lo que no pase por un hueco
  pararTiros() {
    if (this.fase !== 3) return;
    for (const q of M.tiros) { const dx = q.x - T_NUCLEO.x, dy = q.y - T_NUCLEO.y, d = Math.hypot(dx, dy); if (!q.fin && d < 305 && d > 225 && this.tapado(Math.atan2(dy, dx))) { q.fin = true; Sonido.tocar('metal'); chispas(q.x, q.y, '#ffd58a', 12); mensaje('El escudo lo desvió: espera el hueco', 1.2); } }
    M.tiros = M.tiros.filter(q => !q.fin);
  },
  herir(s, dano, arma, cargada) {
    const p = this.posSello(s);
    if (s.arm > 0) return Quetzal.herir.call(this, s, dano, arma, cargada);
    s.golpe = 1;
    if (s.fase === 3) {
      if (arma === 'espada' || cargada < .9) { Sonido.tocar('metal'); mensaje('Hace falta una piedra o una flecha a plena carga', 2); return; }
      s.hp -= 20.1; this.sentido *= -1; this.vel += .13; this.ataque = null; this.aturdido = .9; this.cierre = 2.4; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#ffd24a', 70); sacudirCamara(26); Juego.lento = .35;
      if (s.hp > 0) return mensaje(['¡Una más y se apaga!', '¡Dos más!', '¡Tres más!', '¡Se agrieta! Cuatro más'][Math.min(3, Math.floor(s.hp / 20.1))], 2.2);
      s.hp = 0; this.salir(); return;
    }
    s.hp -= dano * { honda: .9, arco: .9, espada: 1 }[arma]; Sonido.tocar('sello'); chispas(p.x, p.y, '#ffb03a', 10); if (s.hp > 0) return;
    s.hp = 0; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#ffb03a', 70); sacudirCamara(28); Juego.lento = .5; this.ataque = null; J.hp = Math.min(100, J.hp + 20);
    const i = this.sellos.indexOf(s);
    if (i < 2) { this.aturdido = 2.6; this.boca = 1; this.pie.I.y = this.pie.D.y = -190; mensaje(this.sellos[0].hp + this.sellos[1].hp > 0 ? '¡Válvula rota! Falta la otra' : '¡Sin presión! Ahora arranca el clavo del talón', 3); }
    else if (i === 2) { this.puerta = true; this.aturdido = 9999; this.guias = [{ nombre: 'entra', parte: this.p.pieD, x: 0, y: -8 }]; mensaje('¡El talón está abierto! Métete por la herida', 6); }
    else if (i === 3) { this.aturdido = 1; mensaje('¡Se abre la reja! El icor no espera', 3); }
    else if (i < 6 && this.sellos[4].hp + this.sellos[5].hp > 0) { this.aturdido = 1; mensaje('Una bomba menos: queda la otra', 2.5); }
    else { this.fase = 3; this.aturdido = 1.5; anunciarFase(); }
  },
  salir() {
    this.muerto = true; this.dentro = false; this.partes = this.cuerpo; this.fundido = 1.6; this.ataque = null; this.remaches = []; this.aros = []; this.aturdido = 0; cargarPlataformas(this.nivel);
    this.posar(); Object.assign(J, { modo: 'suelo', plat: null, parte: null, cornisa: null, x: -900, y: 0, vx: 0, vy: 0, dir: 1 }); finalizar(); cam.x = 0; cam.y = -1400; cam.z = .3;
  },
  soltarPlumas() {},
  morir(dt) { Goliat.morir.call(this, dt); if (Math.random() < .4) { const p = this.cuerpo[Math.random() * this.cuerpo.length | 0]; particula(p.x, p.y, azar(-60, 60), -160, 22, '#b4705f', 1.4, 0, 1, .6, true); } },

  // ---------- Dibujo ----------
  sombras(c) { if (!this.dentro) Goliat.sombras.call(this, c); },
  dibujarMirada() {},
  dibujarPieza(c, p) {
    Goliat.dibujarPieza.call(this, c, p); if (this.calor < .03) return;
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = this.calor * (.62 + Math.sin(this.t * 9) * .1); c.drawImage(p.ardiente, p.caja[0], p.caja[1], p.caja[2] - p.caja[0], p.caja[3] - p.caja[1]); c.restore();
  },
  dibujarFondo(c, W, H) { if (!this.dentro) return false; c.fillStyle = '#0d0807'; c.fillRect(0, 0, W, H); return true; },
  dibujarSuelo(c, v) {
    if (!this.dentro) return false;
    const im = Arte.g.t_pared, L = 600, x0 = -T_ANCHO; // pared del pozo
    for (let y = Math.floor(v.y1 / L) * L; y < v.y2; y += L) for (let x = x0; x < T_ANCHO; x += L) c.drawImage(im, x, y, L + 1, L + 1);
    const g = c.createLinearGradient(-T_ANCHO, 0, T_ANCHO, 0); g.addColorStop(0, '#0a0504f0'); g.addColorStop(.2, '#1a0d08b0'); g.addColorStop(.5, '#2a140a96'); g.addColorStop(.8, '#1a0d08b0'); g.addColorStop(1, '#0a0504f0'); c.fillStyle = g; c.fillRect(-T_ANCHO, v.y1, 2 * T_ANCHO, v.y2 - v.y1);
    const b = c.createLinearGradient(0, this.lava, 0, this.lava - 700); b.addColorStop(0, '#ff6a1890'); b.addColorStop(1, '#ff6a1800'); c.fillStyle = b; c.fillRect(-T_ANCHO, this.lava - 700, 2 * T_ANCHO, 700);
    c.fillStyle = '#0d0807'; c.fillRect(v.x1 - 9, v.y1, -T_ANCHO - v.x1 + 9, v.y2 - v.y1); c.fillRect(T_ANCHO, v.y1, v.x2 - T_ANCHO + 9, v.y2 - v.y1);
    c.save(); c.shadowColor = '#000'; for (const s of [-1, 1]) { c.fillStyle = '#6b4320'; c.fillRect(s * T_ANCHO - 12, v.y1, 24, v.y2 - v.y1); c.fillStyle = '#d99a4a70'; c.fillRect(s * T_ANCHO - 12, v.y1, 5, v.y2 - v.y1); } c.restore(); return true;
  },
  engranaje(c, x, y, R, a, al = 1) { const e = R / 300 * 345; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = al; c.drawImage(Arte.g.t_engranaje, -e, -e, 2 * e, 2 * e); c.restore(); },
  dibujar(c, visible) {
    if (!this.dentro) return Goliat.dibujar.call(this, c, visible);
    const t = this.t, ver = (x, y, r) => visible(x, y, r);
    for (const [x, y, R, w] of [[-420, -900, 260, .3], [470, -400, 200, -.4], [-430, -1750, 240, -.3], [430, -2300, 260, .25], [-150, -2800, 220, .4], [-560, -3650, 280, .2], [560, -3950, 280, -.2]]) if (ver(x, y, R + 60)) this.engranaje(c, x, y, R, t * w, .5);
    T_VAPORES.forEach(([x, y1, y2], i) => { const a = i && this.fase < 3 ? -2850 : y1, L = y2 - a; c.lineCap = 'round'; for (let k = 0; k < L / 48; k++) { const y = y2 - ((k * 48 + t * 380) % L), r = 48 + Math.sin(k * 1.9) * 16; if (!ver(x, y, 90)) continue; c.globalAlpha = .38; c.drawImage(Arte.humo[0], x - r + Math.sin(t * 3 + k) * 14, y - r, r * 2, r * 2); } c.globalAlpha = 1; c.lineCap = 'butt'; c.fillStyle = '#1a0d08'; c.fillRect(x - 60, y2, 120, 16); c.fillStyle = '#d99a4a'; c.fillRect(x - 60, y2, 120, 4); });
    for (const q of T_NORIAS) if (ver(q.x, q.y, 330)) this.engranaje(c, q.x, q.y, q.R - 10, t * q.w);
    for (const p of this.cadenas) if (ver(p.x, p.y + p.L / 2, p.L)) { c.save(); c.translate(p.x, p.y); dibujarCuerda(c, [[0, -40], [0, p.L]]); p.cornisas.forEach(k => dibujarCornisa(c, k)); for (const f of p.clavadas) { c.save(); c.translate(f.x, f.y); c.rotate(f.ang); dibujarFlecha(c); c.restore(); } c.restore(); }
    for (const p of this.placas) if (ver((p.x1 + p.x2) / 2, p.y, 260)) {
      if (p.noria) { c.strokeStyle = '#2a1a12'; c.lineWidth = 8; c.beginPath(); c.moveTo(p.cx, p.y - 34); c.lineTo(p.x1 + 8, p.y + 6); c.moveTo(p.cx, p.y - 34); c.lineTo(p.x2 - 8, p.y + 6); c.stroke(); }
      if (p.piston) { c.fillStyle = '#3a2a24'; c.fillRect((p.x1 + p.x2) / 2 - 24, p.y + 20, 48, -1500 - p.y); c.fillStyle = '#a08a7a80'; c.fillRect((p.x1 + p.x2) / 2 - 18, p.y + 20, 8, -1500 - p.y); }
      dibujarCornisa(c, { x1: p.x1, x2: p.x2, y1: p.y, estilo: 'placa' });
    }
    T_REJAS.forEach((y, i) => { if (!ver(0, y, 700)) return; const k = this.reja[i]; for (const s of [-1, 1]) { const x = s * k * 560; c.drawImage(Arte.g.u_viga, s < 0 ? -T_ANCHO + x : x, y - 24, T_ANCHO, 50); for (let q = 0; q < 8; q++) { c.fillStyle = '#d99a4a'; c.beginPath(); c.arc((s < 0 ? -T_ANCHO + x : x) + 40 + q * 74, y, 7, 0, TAU); c.fill(); } } });
    for (const s of this.sellos.slice(3, 6)) if (ver(s.x, s.y, 140)) { this.engranaje(c, s.x, s.y, 74, s.hp > 0 ? t * 1.6 : .4); const activo = this.activos().includes(s); c.save(); if (!activo && s.hp > 0) c.globalAlpha = .55; this.dibujarSello(c, s); c.restore(); }
    if (ver(T_NUCLEO.x, T_NUCLEO.y, 400)) this.dibujarCorazon(c);
  },
  dibujarCorazon(c) {
    const s = this.sellos[6], q = 1 + Math.pow(Math.max(0, Math.sin(this.late * 4.4)), 6) * .1, r = 240 * q; c.save(); c.translate(T_NUCLEO.x, T_NUCLEO.y);
    const g = c.createRadialGradient(0, 0, 30, 0, 0, 620); g.addColorStop(0, '#ffb04ab0'); g.addColorStop(.4, '#ff5a1840'); g.addColorStop(1, '#ff5a1800'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-620, -620, 1240, 1240); c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 4; i++) { c.save(); c.rotate(Math.PI / 4 + i * Math.PI / 2); c.fillStyle = '#4a2c18'; c.fillRect(150, -20, 520, 40); c.fillStyle = '#ff8a2a80'; c.fillRect(150, -5, 520, 10); c.restore(); }
    c.drawImage(Arte.g.t_corazon, -r, -r, 2 * r, 2 * r); this.grietas(c, 120, 1 - s.hp / 100, '#1a0502');
    if (s.golpe > .3) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,200,${s.golpe * .7})`; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
    for (let k = 0; k < T_PLACAS; k++) { c.save(); c.rotate(this.giroP + k * TAU / T_PLACAS); c.drawImage(Arte.g.t_placa, 130, -190, 190, 380); c.restore(); }
    if (this.cierre > 0) { c.globalAlpha = Math.min(.6, this.cierre); c.strokeStyle = '#ffd58a'; c.lineWidth = 26; c.beginPath(); c.arc(0, 0, 270, 0, TAU); c.stroke(); c.globalAlpha = 1; } // tras cada golpe gira tan rápido que nada pasa
    if (this.fase === 3) { c.lineWidth = 9; c.strokeStyle = '#120609b0'; c.beginPath(); c.arc(0, 0, 340, 0, TAU); c.stroke(); c.strokeStyle = '#ffd58a'; c.beginPath(); c.arc(0, 0, 340, -Math.PI / 2, -Math.PI / 2 + TAU * s.hp / 100); c.stroke(); } c.restore();
  },
  dibujarFrente(c) {
    if (!this.dentro) return Goliat.dibujarFrente.call(this, c);
    const a = this.ataque, t = this.t;
    if (a?.tipo === 'vapor' && a.f) for (const f of a.f) {
      if (!a.sopla) { if (a.t < 1) { c.strokeStyle = a.t > .65 ? '#ff3b2e' : '#ffe2a0'; c.globalAlpha = .8; c.lineWidth = 4 + a.t * 6; c.setLineDash([30, 18]); c.lineDashOffset = -t * 200 * f.s; c.beginPath(); c.moveTo(-T_ANCHO, f.y); c.lineTo(T_ANCHO, f.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; } }
      else { c.globalAlpha = .75; for (let i = 0; i < 22; i++) { const x = -T_ANCHO + i * 57, r = 52 + Math.sin(t * 40 + i * 2) * 14; c.drawImage(Arte.humo[0], x - r, f.y - r, r * 2, r * 2); } c.globalAlpha = 1; const g = c.createLinearGradient(0, f.y - 34, 0, f.y + 34); g.addColorStop(0, '#fff0'); g.addColorStop(.5, '#fffc'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(-T_ANCHO, f.y - 34, 2 * T_ANCHO, 68); }
    }
    for (const q of this.remaches) { const g = c.createRadialGradient(q.x, q.y, 2, q.x, q.y, 24); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ffb03a'); g.addColorStop(1, '#ff4a1000'); c.fillStyle = g; c.fillRect(q.x - 24, q.y - 24, 48, 48); }
    for (const q of this.aros) { c.globalCompositeOperation = 'lighter'; for (const [w, k] of [[46, '#ff5a1e50'], [24, '#ffb03ab0'], [8, '#fff']]) { c.lineWidth = w * (1 + Math.sin(t * 30) * .1); c.strokeStyle = k; c.beginPath(); c.arc(T_NUCLEO.x, T_NUCLEO.y, q.r, 0, TAU); c.stroke(); } c.globalCompositeOperation = 'source-over'; }
    // Icor hirviendo
    const y = x => this.lava + Math.sin(x * .017 + t * 2.1) * 9 + Math.sin(x * .041 - t * 3) * 5, g = c.createLinearGradient(0, this.lava - 10, 0, this.lava + 420); g.addColorStop(0, '#fff0a0'); g.addColorStop(.06, '#ffb02a'); g.addColorStop(.3, '#e8480c'); g.addColorStop(1, '#5a1204'); c.fillStyle = g; c.beginPath(); c.moveTo(-T_ANCHO, this.lava + 2500); for (let x = -T_ANCHO; x <= T_ANCHO; x += 24) c.lineTo(x, y(x)); c.lineTo(T_ANCHO, this.lava + 2500); c.fill();
    if (Math.random() < .5) particula(azar(-T_ANCHO, T_ANCHO), this.lava, azar(-40, 40), azar(-320, -80), azar(3, 8), '#ffb03a', .9, 500, 0, .9);
  },
  dibujarDecorado() {},
  dibujarHud(c, W, H) { if (this.fundido > 0) { c.fillStyle = this.muerto ? '#fff3dc' : '#0d0807'; c.globalAlpha = Math.min(1, this.fundido); c.fillRect(0, 0, W, H); c.globalAlpha = 1; } },
  dibujarCielo(c, W, H) { for (let i = 0; i < 26; i++) { const x = (i * 173 + this.t * (12 + i % 5 * 7)) % W, y = H - ((i * 97 + this.t * (26 + i % 4 * 14)) % H); c.fillStyle = '#ffb03a'; c.globalAlpha = .5; c.fillRect(x, y, 2.5, 2.5); } c.globalAlpha = 1; },
  encuadre(z, o) { if (!this.dentro) return z * .86; o.x *= .4; if (this.fase === 3 && J.y < -3100) { o.x = J.x * .3; o.y = lerp(o.y, T_NUCLEO.y + 120, .62); return z * .5; } return z * .72; },
});
COLOSOS.push(Talos);
