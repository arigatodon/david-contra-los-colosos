// Ofanim: tres ruedas concéntricas llenas de ojos alrededor de un gran ojo con alas.
// Cada rueda tiene su propia gravedad: David camina por fuera o por dentro de ellas (modo "anillo").
const O_RUEDAS = [{ R: 1150, w: .09, n: 21 }, { R: 800, w: -.15, n: 15 }, { R: 450, w: .23, n: 9 }];
const O_BORDE = 45, O_CENTRO = { x: 0, y: -1330 };
const difAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const Ofanim = Object.assign(Object.create(Goliat), {
  clave: 'ofanim', nombre: 'Ofanim', cartel: 'Ofanim, la rueda dentro de la rueda', lema: 'Ruedas dentro de ruedas, llenas de ojos. En ellas no hay arriba ni abajo: camina por dentro, ciega sus ojos y sostén la mirada del último.',
  fin: 'El ojo se cierra', finTexto: '«No temas», dice una voz. La rueda vuelve al cielo.', camFinal: { x: 0, w: 4200, h: 3300 },
  titulares: [['La rueda mayor', 'Salta bajo la rueda para subirte y ciega sus tres ojos'], ['Rueda dentro de la rueda', 'Mantén el salto para pasar a las ruedas interiores'], ['La mirada', 'Esquiva sus rayos y dispárale a plena carga cuando abra las alas']],
  nivel: {
    sinAves: true, x0: 900, catapultas: [], columnas: [],
    plataformas: [[480, 640, -90], [-640, -480, -90], [720, 880, -180], [-880, -720, -180], [1250, 1420, -95], [-1420, -1250, -95]],
    panes: [[0, -355], [975, -1330], [-975, -1330], [0, -2305], [0, -705], [0, -1955], [1335, -95]],
    paleta: { cielo: ['#3a2f66', '#17123a', '#7a4f84', '#eaa75c', '#7c3440'], montes: [['#b98aa0', .6], ['#7a5480', .55], ['#352650', .5]], suelo: ['#c99ad055', '#4a306055', '#110a20f5'], fondo: '#110a20', borde: '#352650' },
  },
  partes: [], p: {}, sellos: [], orbes: [],

  crear() {
    this.partes = O_RUEDAS.map((q, i) => ({ nombre: 'rueda' + i, tipo: 'rueda', i, ...O_CENTRO, rot: 0, ant: { ...O_CENTRO, rot: 0 }, pts: [], cornisas: [], agarres: [], clavadas: [], radio: q.R }));
    this.partes.push({ nombre: 'centro', tipo: 'centro', i: 3, ...O_CENTRO, rot: 0, ant: { ...O_CENTRO, rot: 0 }, pts: [], cornisas: [], agarres: [], clavadas: [], radio: 300 });
    this.partes.forEach(p => { this.p[p.nombre] = p; });
    // Cada rueda se parte en tramos: así no se pintan sus enormes zonas vacías ni lo que queda fuera de pantalla
    this.tramos = O_RUEDAS.map(({ R }, i) => {
      const im = Arte.g['o_rueda' + (i + 1)], K = [28, 20, 12][i], e = im.width / (2 * R + 220), an = 220, al = 2 * (R + 110) * Math.tan(Math.PI / K) + 4;
      return { K, an, al, x: R - 110, im: Array.from({ length: K }, (_, k) => { const [l, c] = Arte.lienzo(an * e, al * e); c.scale(e, e); c.translate(-(R - 110), al / 2); c.rotate(-k * TAU / K); c.drawImage(im, -R - 110, -R - 110, 2 * R + 220, 2 * R + 220); return l; }) };
    });
  },
  dibujarRueda(c, i) {
    const q = this.tramos[i], m = c.getTransform(), R = O_RUEDAS[i].R, z = Math.hypot(m.a, m.b), margen = q.al * Math.max(z, Math.hypot(m.c, m.d));
    for (let k = 0; k < q.K; k++) {
      const a = k * TAU / q.K, x = Math.cos(a) * R, y = Math.sin(a) * R, px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f;
      if (px < -margen || py < -margen || px > lienzo.width + margen || py > lienzo.height + margen) continue;
      c.save(); c.rotate(a); c.drawImage(q.im[k], q.x, -q.al / 2, q.an, q.al); c.restore();
    }
  },
  reiniciar(fase = 1) {
    const S = (i, k, f, hp, arm, nombre) => { const q = O_RUEDAS[i], a = q && k * TAU / q.n; return { parte: this.partes[i], x: q ? Math.cos(a) * q.R : 0, y: q ? Math.sin(a) * q.R : 0, a: a || 0, r: q ? 56 : 105, fase: f, hp, max: hp, arm, armMax: arm, nombre, golpe: 0, des: k * 1.7 }; };
    this.sellos = [S(0, 2, 1, 280, 0, 'ojo'), S(0, 9, 1, 280, 0, 'ojo'), S(0, 16, 1, 300, 0, 'ojo'), S(1, 3, 2, 300, 0, 'ojo'), S(1, 11, 2, 240, 160, 'ojo'), S(2, 2, 2, 300, 0, 'ojo'), S(2, 6, 2, 240, 160, 'ojo'), S(3, 0, 3, 100, 0, 'el ojo')];
    this.sellos.forEach(s => { if (s.fase < fase) s.hp = 0; });
    Object.assign(this, { fase, t: 0, ataque: null, espera: 2.8, aturdido: 0, boca: 0, temblor: 0, muerto: false, tMuerte: 0, ultimo: '', orbes: [], impulso: [1, 1, 1], esc: 1, sube: 0, velo: 0, expuesto: 0, turno: 0, aviso: 0 });
    this.partes.forEach((p, i) => { p.rot = i * .7; }); this.guardar();
    if (fase > 1) { J.modo = 'anillo'; J.ani = { i: fase === 2 ? 0 : 2, lado: fase === 2 ? -1 : 1, a: Math.PI / 2, h: 0, vh: 0, wa: 0 }; this.colocar(); }
  },
  abierto(s) { return s.fase === 3 ? this.expuesto > 0 : s.arm > 0 || this.aturdido > 0 || (this.t + s.des) % 4.4 < 3; },
  activos() { return this.sellos.filter(s => s.fase === this.fase && s.hp > 0 && (s.fase < 3 || this.expuesto > 0)); },
  parteEn: () => null,

  // ---------- David sobre las ruedas ----------
  colocar() {
    const q = J.ani, r = O_RUEDAS[q.i].R + q.lado * (O_BORDE + 20 + q.h);
    J.x = O_CENTRO.x + Math.cos(q.a) * r; J.y = O_CENTRO.y + Math.sin(q.a) * r + 20;
    J.rot = Math.atan2(q.lado * Math.cos(q.a), -q.lado * Math.sin(q.a)); return r;
  },
  // La gravedad de la rueda más cercana atrapa a quien cae o salta junto a ella
  capturar() {
    if (this.muerto || J.pausa > 0) return false;
    const dx = J.x - O_CENTRO.x, dy = J.y - 20 - O_CENTRO.y, r = Math.hypot(dx, dy) || 1; let m = null;
    O_RUEDAS.forEach((q, i) => { for (const lado of [1, -1]) { const h = lado * (r - q.R) - O_BORDE - 20; if (h > -O_BORDE - 21 && (!m || h < m.h)) m = { i, lado, h }; } });
    if (!m || (m.i === 0 && m.lado === 1 && m.h > 55)) return false;
    const a = Math.atan2(dy, dx); J.modo = 'anillo'; J.tirado = 0; J.plat = J.parte = J.cornisa = null;
    J.ani = { i: m.i, lado: m.lado, a, h: Math.max(0, m.h), vh: 0, wa: clamp((-Math.sin(a) * J.vx + Math.cos(a) * J.vy) / r, -.8, .8) }; J.vx = J.vy = 0;
    if (!this.aviso) { this.aviso = 1; mensaje('Aquí la gravedad es de la rueda. Empuja contra ella para atravesarla', 5); }
    return true;
  },
  andar(dt, dx, dy, salta) {
    const q = J.ani, R = O_RUEDAS[q.i], w = this.giro(q.i), ux = q.lado * Math.cos(q.a), uy = q.lado * Math.sin(q.a), n = Math.hypot(dx, dy) || 1, ctl = (-uy * dx + ux * dy) / n, r = R.R + q.lado * (O_BORDE + 20 + q.h);
    const m = Math.abs(ctl) > .3 ? Math.sign(ctl) : 0; if (m) J.dir = m;
    if (J.rodar > .22) J.sentido = m || J.dir;
    if (q.h <= 0 && q.vh <= 0) {
      J.vx = J.rodar > 0 ? J.sentido * 560 : acercar(J.vx, m * (J.cargando ? 190 : 295), 16, dt); J.paso += Math.abs(J.vx) * dt * .045;
      q.a += (w + q.lado * J.vx / r) * dt;
      // Empujar contra la rueda: se pasa al otro lado
      const empuja = -(dx * ux + dy * uy) / n > .8; q.emp = empuja ? (q.emp || 0) + dt : 0;
      if (q.emp > .16 && !q.usado) { q.usado = true; q.lado *= -1; J.inv = Math.max(J.inv, .2); Sonido.tocar('lanzar'); chispas(J.x, J.y - 20, '#ffe2a0', 14); }
      if (!empuja) q.usado = false;
      if (salta) { q.vh = 760; q.h = 1; q.wa = w + q.lado * J.vx / r; Sonido.tocar('salto'); }
    } else {
      if (!T.Space && q.vh > 330) q.vh -= 2600 * dt;
      q.vh -= 1500 * dt; q.h += q.vh * dt; q.a += (q.wa + (J.rodar > 0 ? q.lado * J.sentido * 480 : q.lado * m * 170) / r) * dt;
      const v = q.i - q.lado; // rueda vecina hacia la que salta
      if (O_RUEDAS[v] && (q.lado > 0 ? v < q.i : v > q.i)) {
        const hueco = Math.abs(O_RUEDAS[v].R - R.R) - 2 * O_BORDE;
        if (q.h + 20 > hueco / 2) { q.i = v; q.lado *= -1; q.h = hueco - q.h - 40; q.vh *= -.7; J.dir *= -1; Sonido.tocar('bandera'); }
      } else if (q.lado < 0 && q.h > 130) { q.h = 130; q.vh = Math.min(q.vh, -80); }
      if (q.h <= 0) { const w2 = this.giro(q.i); J.vx = clamp(q.lado * (q.wa - w2) * O_RUEDAS[q.i].R, -295, 295); if (q.vh < -500) polvo(J.x, J.y - 20, 4, .4); q.h = 0; q.vh = 0; }
    }
    this.colocar();
  },
  giro(i) { return O_RUEDAS[i].w * [1, 1.2, 1.35][this.fase - 1] * this.impulso[i]; },

  // ---------- Conducta ----------
  actualizar(dt) {
    this.guardar(); this.t += dt; this.sellos.forEach(s => s.golpe = Math.max(0, s.golpe - dt * 4));
    this.moverOrbes(dt); if (this.muerto) return this.morir(dt);
    this.impulso = this.impulso.map(v => acercar(v, 1, 1.6, dt));
    this.velo = acercar(this.velo, this.fase === 3 && this.expuesto <= 0 ? 1 : 0, 6, dt); this.expuesto -= dt;
    if (this.aturdido > 0) { this.aturdido -= dt; if (this.aturdido <= 0) this.espera = .8; }
    else if (this.ataque) {
      const a = this.ataque; this['at_' + a.tipo](a, dt); a.t += dt * (1 + .08 * (this.fase - 1));
      if (a.fin && this.ataque === a) { this.ataque = null; this.espera = [1.5, 1.15, .7][this.fase - 1] * azar(.8, 1.2);
        if (this.fase === 3 && ++this.turno % 2 === 0) { this.expuesto = 3.6; this.espera = 3.7; Sonido.tocar('cura'); mensaje('¡Abre las alas! Dispárale al ojo a plena carga', 2.5); } }
    } else if ((this.espera -= dt) <= 0) this.elegir();
    this.partes.forEach((p, i) => { if (i < 3) p.rot += this.giro(i) * dt; });
    if (J.modo === 'suelo' && Math.abs(J.x) < 260 && !this.aviso) mensaje('Salta: la rueda te atrapará', .2);
  },
  elegir() {
    const op = [], pone = (n, peso) => { if (n !== this.ultimo) op.push([n, peso]); };
    pone('rayo', 5); pone('ascuas', 4); if (J.modo === 'anillo') { pone('fuego', 5); pone('freno', 3); } if (this.fase === 3) pone('barrido', 9);
    let r = Math.random() * op.reduce((s, o) => s + o[1], 0); const el = op.find(o => (r -= o[1]) <= 0) || op[0];
    this.ultimo = el[0]; this.ataque = { tipo: el[0], t: 0 }; Sonido.tocar('aviso');
  },
  angDavid: () => Math.atan2(J.y - 20 - O_CENTRO.y, J.x - O_CENTRO.x),
  tocaRayo(ang, ancho) { const dx = J.x - O_CENTRO.x, dy = J.y - 20 - O_CENTRO.y, d = dx * Math.cos(ang) + dy * Math.sin(ang); return d > 150 && Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang)) < ancho + 12; },
  // La mirada sigue a David, se fija un instante y quema
  at_rayo(a) {
    a.n ||= 0; const total = this.fase, q = a.t - a.n * 1.35;
    if (q < .75) a.ang = this.angDavid();
    a.brilla = q > 1.08 && q < 1.4 ? 1 : 0; a.fijo = q >= .75;
    if (a.brilla) { if (!a.son) { a.son = true; Sonido.tocar('rayo'); sacudirCamara(10); } if (this.tocaRayo(a.ang, 24)) golpearDavid(18, J.x - Math.cos(a.ang), false); }
    if (q > 1.4) { a.son = false; if (++a.n >= total) a.fin = true; }
  },
  // Tramos de la rueda se ponen al rojo y arden
  at_fuego(a) {
    if (!a.arcos) { if (J.modo !== 'anillo') { a.fin = true; return; } const q = J.ani, n = Math.max(3, Math.round(TAU * O_RUEDAS[q.i].R / 760)); a.i = q.i; a.lado = q.lado; a.ancho = 175 / O_RUEDAS[q.i].R; const b = q.a - this.partes[q.i].rot; a.arcos = Array.from({ length: n }, (_, k) => b + k * TAU / n); }
    a.arde = a.t > 1.05 && a.t < 2.3; if (a.arde && !a.son) { a.son = true; Sonido.tocar('golpe'); }
    const q = J.ani; if (a.arde && J.modo === 'anillo' && q.i === a.i && q.lado === a.lado && q.h < 80 && a.arcos.some(b => Math.abs(difAng(q.a, b + this.partes[a.i].rot)) < a.ancho)) golpearDavid(14, J.x);
    if (a.t > 2.5) a.fin = true;
  },
  // Espiral de ascuas; la espada las corta
  at_ascuas(a, dt) {
    a.c = (a.c || 0) - dt; a.b ??= azar(0, TAU); a.d ??= Math.random() < .5 ? -1 : 1;
    if (a.t > .6 && a.t < 3 && a.c <= 0) { a.c = .17; const br = this.fase + 1; for (let k = 0; k < br; k++) { const g = a.b + a.d * a.t * 1.1 + k * TAU / br; this.orbes.push({ x: O_CENTRO.x + Math.cos(g) * 230, y: O_CENTRO.y + Math.sin(g) * 230, vx: Math.cos(g) * 250, vy: Math.sin(g) * 250, t: 0 }); } if (Math.random() < .5) Sonido.tocar('salto'); }
    if (a.t > 3.6) a.fin = true;
  },
  // Las ruedas se aceleran y frenan en seco: quien esté pisándolas sale despedido
  at_freno(a) {
    if (a.t < 1.35) { this.impulso = this.impulso.map(v => Math.min(4, v + .06)); mensaje(a.t < .95 ? 'Las ruedas se aceleran…' : '¡Van a frenar! ¡Salta!', .2); return; }
    this.impulso = [0, 0, 0];
    if (!a.hecho) { a.hecho = true; sacudirCamara(26); Sonido.tocar('golpe'); Sonido.tocar('metal'); if (J.modo === 'anillo' && J.ani.h <= 0) golpearDavid(14, J.x, true); }
    if (a.t > 2) a.fin = true;
  },
  // Dos rayos opuestos barren todo el círculo
  at_barrido(a, dt) {
    a.ang ??= this.angDavid() + Math.PI / 2; a.d ??= Math.random() < .5 ? -1 : 1; mensaje(Tactil.activo ? '¡Rueda a través del rayo!' : '¡Rueda con Shift a través del rayo!', .2);
    a.brilla = a.t > 1 && a.t < 4.6 ? 1 : 0; if (!a.brilla) { if (a.t > 4.7) a.fin = true; return; }
    if (!a.son) { a.son = true; Sonido.tocar('rayo'); } a.ang += a.d * 1.25 * dt; sacudirCamara(2);
    if (this.tocaRayo(a.ang, 20) || this.tocaRayo(a.ang + Math.PI, 20)) golpearDavid(16, J.x);
  },
  moverOrbes(dt) {
    for (const q of this.orbes) {
      q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const d = Math.hypot(J.x - q.x, J.y - 20 - q.y);
      if (J.tajo > .7 && J.arma === 0 && d < 85) { q.fin = true; chispas(q.x, q.y, '#ffe2a0', 6); } else if (d < 27 && !this.muerto && golpearDavid(9, q.x)) q.fin = true;
      if (q.y > 0) q.fin = true;
    }
    this.orbes = this.orbes.filter(q => !q.fin && q.t < 7);
  },
  herir(s, dano, arma, cargada) {
    const p = this.posSello(s);
    if (s.arm > 0) return Quetzal.herir.call(this, s, dano, arma, cargada);
    if (!this.abierto(s)) { Sonido.tocar('metal'); mensaje('El ojo está cerrado: espera a que lo abra', 1.4); return; }
    s.golpe = 1;
    if (s.fase === 3) {
      if (arma === 'espada' || cargada < .9) { Sonido.tocar('metal'); mensaje('Solo una piedra o una flecha a plena carga puede cegarlo', 2); return; }
      s.hp -= 20.1; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#ffd24a', 60); sacudirCamara(26); Juego.lento = .35; this.expuesto = 0; this.aturdido = 1; this.turno = 0;
      if (s.hp > 0) return mensaje(['¡Una más!', '¡Dos más!', '¡Tres más!', '¡Parpadea! Cuatro más'][Math.min(3, Math.floor(s.hp / 20.1))], 2.2);
      s.hp = 0; this.muerto = true; this.orbes = []; this.ataque = null; return finalizar();
    }
    s.hp -= dano * { honda: .9, arco: .9, espada: 1 }[arma]; Sonido.tocar('sello'); chispas(p.x, p.y, '#4ff0e0', 10); if (s.hp > 0) return;
    s.hp = 0; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#ffe2a0', 70); sacudirCamara(26); Juego.lento = .5; this.ataque = null; this.orbes = []; this.aturdido = 2.4; J.hp = Math.min(100, J.hp + 20);
    if (!this.sellos.some(q => q.fase === this.fase && q.hp > 0)) { this.fase++; this.turno = 0; anunciarFase(); } else mensaje('Un ojo menos. La rueda entera se estremece', 2.5);
  },
  soltarPlumas() {},
  // No muere: cierra el ojo, se recoge y asciende convertido en luz
  morir(dt) {
    const t = this.tMuerte += dt; this.velo = acercar(this.velo, 1, 2, dt); const k = suave((t - 1.5) / 4.3);
    this.partes.forEach((p, i) => { if (i < 3) p.rot += (i % 2 ? -1 : 1) * (.3 + t * .9) * dt; }); this.esc = 1 - .86 * k; this.sube = -1150 * k ** 1.5;
    if (t > 5.9 && !this.destello) { this.destello = true; Sonido.tocar('romper'); Sonido.tocar('cura'); sacudirCamara(14); }
    if (t < 5.9 && Math.random() < .6) { const g = azar(0, TAU), r = 1200 * this.esc; particula(O_CENTRO.x + Math.cos(g) * r, O_CENTRO.y + this.sube + Math.sin(g) * r, -Math.cos(g) * 300, -Math.sin(g) * 300 - 100, 9, '#ffe2a0', 1, 0, 0, .8); }
  },

  // ---------- Dibujo ----------
  sombras(c) { if (this.muerto) return; const g = c.createRadialGradient(0, 0, 20, 0, 0, 700); g.addColorStop(0, '#07031090'); g.addColorStop(1, '#07031000'); c.save(); c.translate(0, 6); c.scale(1, .06); c.fillStyle = g; c.fillRect(-700, -700, 1400, 1400); c.restore(); },
  dibujarCielo(c, W, H) { // rayos de gloria que giran detrás
    const x = (O_CENTRO.x - cam.x) * cam.z + W / 2, y = (O_CENTRO.y + this.sube - cam.y) * cam.z + H / 2, R = Math.max(W, H) * 1.3, g = c.createRadialGradient(x, y, 20, x, y, R); g.addColorStop(0, '#ffe6a8'); g.addColorStop(.35, '#ffb05a60'); g.addColorStop(1, '#ff905000');
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .26 + Math.sin(this.t) * .04; c.fillStyle = g; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + this.t * .05, b = .1 + (i % 3) * .035; c.moveTo(x, y); c.lineTo(x + Math.cos(a - b) * R, y + Math.sin(a - b) * R); c.lineTo(x + Math.cos(a + b) * R, y + Math.sin(a + b) * R); } c.fill(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  },
  dibujar(c) {
    if (this.destello) return;
    const g = Arte.g, t = this.t; c.save(); c.translate(O_CENTRO.x, O_CENTRO.y + this.sube); c.scale(this.esc, this.esc);
    // Seis alas grandes detrás de las ruedas
    for (let k = 2; k >= 0; k--) for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate([-.95, -.22, .55][k] + Math.sin(t * 1.3 - k * .6) * .09); c.translate(70, 0); c.scale(1.12, 1.12); c.drawImage(g.o_ala, -90, -330, 1050, 800); c.restore(); }
    // Aros que giran en profundidad, como un giroscopio
    for (const [e, v, f] of [[1.16, .5, 0], [1.02, -.38, 1.2]]) { const q = .5 + .45 * Math.cos(t * v + f); c.save(); c.rotate(f + t * .06); c.scale(e, e * q); c.globalAlpha = .55; this.dibujarRueda(c, 2); c.restore(); }
    this.dibujarOjo(c);
    const a = this.ataque;
    this.partes.slice(0, 3).forEach((p, i) => {
      c.save(); c.rotate(p.rot); this.dibujarRueda(c, i);
      if (a?.tipo === 'fuego' && a.i === i && a.arcos) this.dibujarFuego(c, a, i);
      for (const s of this.sellos) if (s.parte === p) this.dibujarSello(c, s); c.restore();
    });
    if (this.velo > .02) for (let k = 0; k < 6; k++) { const b = k * TAU / 6 + .3; c.save(); c.rotate(b); c.translate(235, 0); c.rotate(this.velo * (Math.PI - .32) + Math.sin(t * 2 + k) * .03); c.scale(.4, .4 * (k % 2 ? 1 : -1)); c.globalAlpha = Math.min(1, this.velo * 1.6); c.drawImage(g.o_ala, -90, -330, 1050, 800); c.restore(); }
    c.restore();
  },
  dibujarOjo(c) {
    const s = this.sellos.at(-1); c.drawImage(Arte.g.o_centro, -330, -330, 660, 660);
    const a = this.ataque, ang = a?.ang ?? this.angDavid(), d = Juego.estado === 'titulo' ? 0 : 58, x = Math.cos(ang) * d, y = Math.sin(ang) * d, e = 1 + Math.sin(this.t * 2) * .04;
    c.save(); c.beginPath(); c.arc(0, 0, 186, 0, TAU); c.clip(); c.translate(x, y); c.scale(e, e); c.drawImage(Arte.g.o_iris, -115, -115, 230, 230); c.restore();
    if (this.expuesto > 0) { c.lineWidth = 9; c.strokeStyle = '#fff3c4'; c.setLineDash([30, 18]); c.lineDashOffset = -this.t * 80; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.stroke(); c.setLineDash([]); }
    if (s.golpe > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,90,40,${s.golpe * .7})`; c.beginPath(); c.arc(0, 0, 200, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
  },
  dibujarFuego(c, a, i) {
    const r = O_RUEDAS[i].R + a.lado * O_BORDE, k = clamp(a.t / 1.05, 0, 1); c.lineCap = 'round';
    for (const b of a.arcos) {
      if (!a.arde) { c.strokeStyle = a.t > .75 ? '#ff3b1e' : '#ff9b3d'; c.globalAlpha = .35 + k * .6; c.lineWidth = 10 + k * 12; c.beginPath(); c.arc(0, 0, r, b - a.ancho, b + a.ancho); c.stroke(); }
      else { c.globalCompositeOperation = 'lighter'; for (let q = -8; q <= 8; q++) { const g = b + q * a.ancho / 8, L = (70 + Math.sin(this.t * 23 + q * 2.1) * 30) * a.lado, w = a.ancho / 7; c.fillStyle = q % 2 ? '#ff7a1ecc' : '#ffd24acc'; c.beginPath(); c.moveTo(Math.cos(g - w) * r, Math.sin(g - w) * r); c.quadraticCurveTo(Math.cos(g - w * .5) * (r + L * .6), Math.sin(g - w * .5) * (r + L * .6), Math.cos(g) * (r + L), Math.sin(g) * (r + L)); c.quadraticCurveTo(Math.cos(g + w) * (r + L * .4), Math.sin(g + w) * (r + L * .4), Math.cos(g + w) * r, Math.sin(g + w) * r); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    }
    c.globalAlpha = 1; c.lineCap = 'butt';
  },
  dibujarSello(c, s) {
    const act = s.fase === this.fase && s.hp > 0, ab = s.hp > 0 && this.abierto(s) && act, r = 96; c.save(); c.translate(s.x, s.y); c.rotate(s.a - Math.PI / 2);
    if (act) { const g = c.createRadialGradient(0, 0, 20, 0, 0, 170); g.addColorStop(0, ab ? '#4ff0e0b0' : '#ffd58a60'); g.addColorStop(1, '#4ff0e000'); c.fillStyle = g; c.fillRect(-170, -170, 340, 340); }
    if (!act && s.hp > 0) { c.restore(); return; }
    c.drawImage(Arte.g[ab ? 'o_ojo' : 'o_ojoCerrado'], -r, -r, r * 2, r * 2);
    if (ab && s.arm <= 0) { const l = aLocal({ ...O_CENTRO, rot: s.parte.rot }, J.x, J.y - 20), g = Math.atan2(l.y - s.y, l.x - s.x) - (s.a - Math.PI / 2); c.save(); c.beginPath(); c.ellipse(0, 0, 46, 38, 0, 0, TAU); c.clip(); c.drawImage(Arte.g.o_iris, Math.cos(g) * 16 - 30, Math.sin(g) * 10 - 30, 60, 60); c.restore(); }
    if (s.hp <= 0) this.grietas(c, 60, 1, '#0a0406');
    if (s.arm > 0) { c.drawImage(Arte.g.u_escudo, -74, -74, 148, 148); this.grietas(c, 56, 1 - s.arm / s.armMax, '#1a0a08'); }
    if (s.golpe > .4) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,210,${s.golpe * .7})`; c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
    if (act) { c.lineWidth = 7; c.strokeStyle = '#120609b0'; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.stroke(); c.strokeStyle = s.arm > 0 ? '#ffd58a' : ab ? '#4ff0e0' : '#8b7a88'; c.beginPath(); c.arc(0, 0, 100, -Math.PI / 2, -Math.PI / 2 + TAU * (s.arm > 0 ? s.arm / s.armMax : s.hp / s.max)); c.stroke(); }
    c.restore();
  },
  haz(c, ang, k) { // k 0..1: aviso; 1 o más: rayo encendido
    c.save(); c.translate(O_CENTRO.x, O_CENTRO.y); c.rotate(ang); const L = 3200;
    if (k < 1) { c.strokeStyle = k > .5 ? '#ff3b2e' : '#ffe2a0'; c.lineWidth = 3 + k * 6; c.globalAlpha = .75; c.setLineDash([36, 20]); c.lineDashOffset = -this.t * 300; c.beginPath(); c.moveTo(190, 0); c.lineTo(L, 0); c.stroke(); c.setLineDash([]); }
    else { c.globalCompositeOperation = 'lighter'; for (const [w, col] of [[74, '#ff5a1e50'], [44, '#ffb03ab0'], [18, '#ffffff']]) { const e = w * (1 + Math.sin(this.t * 60) * .12); c.fillStyle = col; c.beginPath(); c.moveTo(150, -e * .3); c.lineTo(420, -e / 2); c.lineTo(L, -e / 2); c.lineTo(L, e / 2); c.lineTo(420, e / 2); c.lineTo(150, e * .3); c.fill(); } }
    c.restore();
  },
  dibujarFrente(c) {
    const a = this.ataque; if (a?.tipo === 'rayo' && a.ang !== undefined && !a.fin) this.haz(c, a.ang, a.brilla ? 1 : a.fijo ? .8 : .2);
    if (a?.tipo === 'barrido' && a.ang !== undefined && a.t < 4.6) for (const q of [0, Math.PI]) this.haz(c, a.ang + q, a.brilla ? 1 : clamp(a.t, .1, .9));
    for (const q of this.orbes) { const r = 26 + Math.sin(this.t * 12 + q.x) * 3, g = c.createRadialGradient(q.x, q.y, 2, q.x, q.y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#ffd24a'); g.addColorStop(1, '#ff5a1e00'); c.fillStyle = g; c.fillRect(q.x - r, q.y - r, r * 2, r * 2); }
    if (this.destello) { const y = O_CENTRO.y + this.sube, k = clamp(1 - (this.tMuerte - 5.9) / 2.4, 0, 1), r = 300 + 1500 * k, g = c.createRadialGradient(0, y, 0, 0, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.1, '#fff3c4'); g.addColorStop(.4, '#ffb05a50'); g.addColorStop(1, '#ffb05a00'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-r, y - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; }
  },
  encuadre(z, o) { if (J.modo !== 'anillo') return z * .7; const k = this.fase === 3 ? .42 : .2; o.x = lerp(o.x, O_CENTRO.x, k); o.y = lerp(o.y + 50, O_CENTRO.y, k); return z * (this.fase === 3 ? .52 : .68); },
  camTitulo(W, H) { const z = H / 1750; return { z, x: -W / z * .21, y: O_CENTRO.y }; },
  // La cámara gira con la rueda mayor y termina frente al ojo
  camIntro(t) { const k = suave(t / 4), a = Math.PI / 2 + k * TAU * .75, r = 1150 * (1 - suave((t - 2.4) / 1.8)), q = suave((t - 5) / 1.4); return { x: lerp(O_CENTRO.x + Math.cos(a) * r, J.x, q), y: lerp(O_CENTRO.y + Math.sin(a) * r, -200, q) }; },
});
COLOSOS.push(Ofanim);
