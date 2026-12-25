// Goliat: esqueleto con cinemática inversa, texturas procedurales, sellos y ataques.
// Cada pieza tiene su origen en la articulación. "I" y "D" son izquierda y derecha de la pantalla.
const RS = 1.25; // resolución de las texturas (la misma de Blender)
// Encuadre de cada render: debe coincidir con CAJAS en herramientas/goliat3d.py
const CAJAS = { pie: [-282, -150, 282, 300], espinilla: [-275, -245, 275, 800], muslo: [-310, -200, 310, 840], pelvis: [-520, -240, 520, 510], torso: [-710, -1015, 710, 160], brazo: [-285, -250, 285, 750],
  antebrazo: [-245, -200, 245, 655], mano: [-218, -135, 218, 338], garrote: [-248, -330, 248, 1120], cabeza: [-336, -780, 336, 345] };
const LARGOS = { muslo: 710, espinilla: 660, brazo: 600, antebrazo: 540 };

// Refleja media silueta (lado x>0, de arriba a abajo) para obtener el polígono completo
const simetrica = m => [...m, ...m.filter(p => p[0] !== 0).reverse().map(([x, y]) => [-x, y])];

const FORMAS = {
  pie: simetrica([[95, -40], [122, 60], [168, 130], [172, 190]]),
  espinilla: simetrica([[0, -135], [115, -108], [150, 50], [165, 200], [130, 420], [95, 630], [0, 690]]),
  muslo: simetrica([[0, -90], [180, -60], [200, 120], [180, 380], [142, 620], [100, 730]]),
  pelvis: simetrica([[330, -130], [368, 20], [410, 330], [230, 370], [0, 400]]),
  torso: simetrica([[0, -905], [200, -890], [470, -845], [600, -750], [560, -620], [470, -480], [370, -310], [320, -120], [330, 50]]),
  brazo: simetrica([[0, -140], [145, -95], [175, 80], [150, 300], [115, 540], [0, 640]]),
  antebrazo: simetrica([[0, -90], [112, -60], [135, 120], [105, 380], [76, 545]]),
  mano: simetrica([[70, -25], [108, 70], [102, 185], [55, 228]]),
  garrote: simetrica([[28, -220], [44, 200], [105, 660], [138, 880], [92, 1010]]),
  cabeza: simetrica([[0, -625], [150, -575], [216, -450], [226, -300], [205, -130], [170, 20], [95, 150], [0, 235]]),
};
// Cornisas donde se puede estar de pie: [x1, x2, y, estilo]. lado = -1 izquierda, 1 derecha
const CORNISAS = {
  pie: () => [[-130, 130, 72, 'placa']],
  espinilla: l => [[-108, 108, -102, 'placa'], [-162, 162, 165, 'placa'], [l > 0 ? 40 : -255, l > 0 ? 255 : -40, 300, 'lanza'], [-130, 130, 455, 'placa']],
  muslo: l => [[-60, 190, 210, 'lanza'], [-168, 168, 440, 'placa']],
  pelvis: () => [[-352, 352, -95, 'placa'], [-385, -170, 100, 'madera'], [170, 385, 100, 'madera']],
  torso: () => [[-330, -70, -230, 'madera'], [80, 400, -330, 'lanza'], [-230, 60, -425, 'placa'], [200, 480, -500, 'placa'], [-520, -230, -570, 'lanza'], [-370, 370, -790, 'placa']],
  brazo: () => [[-138, 138, -108, 'placa'], [-150, 150, 230, 'placa'], [-120, 130, 460, 'madera']],
  antebrazo: () => [[-132, 132, 130, 'placa'], [-105, 105, 380, 'placa']],
  mano: () => [], garrote: () => [],
  cabeza: () => [[-85, 85, -125, 'natural'], [-32, 32, -232, 'natural'], [-205, 205, -398, 'natural'], [-75, 75, -612, 'natural']],
};
// Cuerdas y pelo: trepar por ellos casi no cansa. {pts, r}
const AGARRES = {
  espinilla: l => [{ pts: [[60 * l, 640], [-50 * l, 420], [60 * l, 180], [70 * l, -90]], r: 36 }],
  muslo: l => [{ pts: [[-70 * l, 700], [60 * l, 480], [-80 * l, 240], [-40 * l, -70]], r: 36 }],
  pelvis: () => [{ pts: [[-250, 330], [-260, -110]], r: 36 }, { pts: [[250, 330], [260, -110]], r: 36 }],
  torso: () => [{ pts: [[-250, 20], [-170, -220], [-90, -430], [-350, -590], [-330, -810]], r: 36 }, { pts: [[250, 20], [190, -320], [330, -510], [300, -810]], r: 36 }],
  brazo: () => [{ pts: [[0, 610], [50, 440], [-50, 220], [0, -110]], r: 36 }],
  antebrazo: () => [{ pts: [[0, 530], [-40, 350], [40, 120], [0, -80]], r: 36 }],
  garrote: () => [{ pts: [[0, 950], [30, 600], [-15, 250], [0, -200]], r: 40 }],
  cabeza: () => [{ pts: [[0, 200], [0, -110]], r: 130, pelo: true }, { pts: [[-205, 0], [-212, -370]], r: 45, pelo: true }, { pts: [[205, 0], [212, -370]], r: 45, pelo: true }, { pts: [[-90, -420], [-60, -600]], r: 45, pelo: true }, { pts: [[90, -420], [60, -600]], r: 45, pelo: true }],
};

function crearPieza(nombre, tipo, lado, pre = 'g_') {
  const pts = suavizar(FORMAS[tipo]);
  const p = { nombre, tipo, lado, pts, x: 0, y: 0, rot: 0, ant: { x: 0, y: 0, rot: 0 } };
  p.cornisas = CORNISAS[tipo](lado).map(([x1, x2, y, estilo]) => ({ x1, x2, y1: y, y2: y, estilo }));
  p.agarres = (AGARRES[tipo]?.(lado)) || [];
  p.caja = CAJAS[tipo];
  p.radio = Math.hypot(Math.max(-p.caja[0], p.caja[2]), Math.max(-p.caja[1], p.caja[3]));
  p.textura = pintarPieza(p, pre + tipo);
  if (tipo === 'mano') p.puno = pintarPieza(p, pre + 'puno');
  if (tipo === 'cabeza') { p.rugido = pintarPieza(p, pre + 'cabezaRugido'); p.cerrada = pintarPieza(p, pre + 'cabezaCerrada'); }
  return p;
}

// Compone la textura de una pieza: render de Blender + cuerdas + cornisas, con sombra de contacto
function pintarPieza(p, clave) {
  const [x1, y1, x2, y2] = p.caja, [lz, c] = Arte.lienzo((x2 - x1) * RS, (y2 - y1) * RS);
  c.scale(RS, RS); c.translate(-x1, -y1);
  const espejo = (p.tipo === 'pie' && p.lado < 0) || (p.tipo === 'mano' && p.lado > 0);
  c.save(); if (espejo) c.scale(-1, 1);
  if (p.tipo === 'pelvis') { c.beginPath(); c.rect(x1, -112, x2 - x1, y2 + 112); c.clip(); } // el forro no debe tapar el vientre
  c.shadowColor = '#1a0a14a0'; c.shadowBlur = 26; c.shadowOffsetY = 8;
  c.drawImage(Arte.g[clave], espejo ? -x2 : x1, y1, x2 - x1, y2 - y1); c.restore();
  c.save(); c.shadowColor = '#12060cd0'; c.shadowBlur = 16; c.shadowOffsetX = 8; c.shadowOffsetY = 12;
  for (const a of p.agarres) if (!a.pelo) dibujarCuerda(c, a.pts);
  p.cornisas.forEach(k => dibujarCornisa(c, k)); c.restore();
  return lz;
}
function dibujarCuerda(c, pts) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 76));
    c.save(); c.translate(ax, ay); c.rotate(Math.atan2(ax - bx, by - ay));
    for (let k = 0; k < n; k++) c.drawImage(Arte.g.u_cuerda, -19, k * L / n, 38, L / n + 1);
    c.restore();
  }
}
function dibujarCornisa(c, k) {
  const { x1, x2, y1: y, estilo } = k, w = x2 - x1, i = { placa: ['u_viga', 0, 46], madera: ['u_tabla', -4, 38], lanza: ['u_lanza', -14, 80] }[estilo];
  if (!i) return;
  if (estilo === 'lanza') c.drawImage(Arte.g.u_lanza, x1 - w * .02, y - 14, w * 1.09, 80); else c.drawImage(Arte.g[i[0]], x1 - 2, y + i[1], w + 4, i[2]);
  c.fillStyle = '#fff0c2b0'; c.fillRect(x1, y - 1, w, 3); // canto de luz: "aquí se puede pisar"
}

// Articulación de dos huesos: devuelve codo/rodilla y extremo alcanzable
function ik(ax, ay, bx, by, l1, l2, s) {
  const dx = bx - ax, dy = by - ay, d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 60, l1 + l2 - 2);
  const a = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return { mx: ax + Math.cos(a + s * k) * l1, my: ay + Math.sin(a + s * k) * l1, ex: ax + Math.cos(a) * d, ey: ay + Math.sin(a) * d };
}

const Goliat = {
  clave: 'goliat', nombre: 'Goliat', cartel: 'Goliat, 150 metros', lema: 'Tú mides 2 metros. Él mide 150. Trépalo, rompe sus sellos y termina con una piedra en la frente.',
  fin: 'Goliat ha caído', finTexto: '', camFinal: { x: 500, w: 5200, h: 3700 },
  titulares: [['Las rodillas', 'Trepa por sus piernas y rompe los dos sellos'], ['El torso', 'Vientre, brazo y corazón: tres sellos más arriba'], ['La frente', 'Rompe el casco con piedras y remata con una a plena carga']],
  nivel: {
    x0: 480, catapultas: [-1850, 780, 1850], columnas: [[1110, 1510, -640], [-1570, -1170, -430]],
    plataformas: [[1130, 1260, -85], [1290, 1450, -175], [1130, 1270, -270], [1310, 1480, -365], [1120, 1280, -460], [1300, 1500, -560], [-1320, -1180, -80], [-1520, -1360, -165], [-1330, -1190, -260], [-1560, -1370, -350]],
    panes: [[1410, -560], [1200, -460], [-1470, -350], [-1250, -260]],
    paleta: { cielo: ['#2f6b7c', '#1f4f66', '#c99a7c', '#f0955a', '#c4523c'], montes: [['#f0a070', .62], ['#c4685a', .5], ['#54304a', .42]], suelo: ['#e08a5a55', '#5a2c3055', '#1d0f1df5'], fondo: '#1d0f1d', borde: '#54304a' },
  },
  sombras(c) { c.fillStyle = '#12060c80'; for (const k of ['I', 'D']) { const f = clamp(1 + (this.pie[k].y + 190) / 700, .4, 1); c.beginPath(); c.ellipse(this.pie[k].x, 4, 230 * f, 20 * f, 0, 0, TAU); c.fill(); } },
  camTitulo(W, H) { const z = H / 1000; return { z, x: -W / z * .2, y: -2620 + Math.sin(this.t * .25) * 50 }; },
  camIntro(t) { return t < 4.6 ? { x: 0, y: lerp(-200, -2680, suave(t / 3.6)) } : { x: lerp(0, J.x, suave((t - 4.6) / 1.6)), y: lerp(-2680, -200, suave((t - 4.6) / 1.6)) }; },
  partes: [], p: {}, sellos: [],
  crear() {
    const def = [['pieI', 'pie', -1], ['pieD', 'pie', 1], ['musloI', 'muslo', -1], ['musloD', 'muslo', 1], ['espinillaI', 'espinilla', -1], ['espinillaD', 'espinilla', 1],
      ['torso', 'torso', 1], ['pelvis', 'pelvis', 1], ['garrote', 'garrote', 1], ['manoI', 'mano', -1], ['antebrazoI', 'antebrazo', -1], ['brazoI', 'brazo', -1],
      ['manoD', 'mano', 1], ['antebrazoD', 'antebrazo', 1], ['brazoD', 'brazo', 1], ['cabeza', 'cabeza', 1]];
    this.partes = def.map(d => crearPieza(...d));
    this.partes.forEach(p => this.p[p.nombre] = p);
  },
  reiniciar(fase = 1) {
    const S = (parte, x, y, r, f, hp, arm, nombre) => ({ parte: this.p[parte], x, y, r, fase: f, hp, max: hp, arm, armMax: arm, nombre, golpe: 0 });
    this.sellos = [
      S('espinillaI', 0, 20, 44, 1, 240, 0, 'rodilla'), S('espinillaD', 0, 20, 44, 1, 240, 150, 'rodilla'),
      S('torso', 0, -215, 48, 2, 340, 0, 'vientre'), S('brazoD', 0, 350, 44, 2, 300, 0, 'brazo'), S('torso', 215, -590, 52, 2, 340, 220, 'corazón'),
      S('cabeza', 0, -478, 50, 3, 1, 260, 'frente'),
    ];
    this.sellos.forEach(s => { if (s.fase < fase) s.hp = 0; });
    Object.assign(this, {
      fase, t: 0, bajada: 0, bajadaObj: 0, inclina: 0, ataque: null, espera: 2.2, cadena: 0, aturdido: 0, boca: 0, temblor: 0, muerto: false, tMuerte: 0,
      pie: { I: { x: -330, y: -190 }, D: { x: 330, y: -190 } }, mI: { x: -800, y: -1230 }, mD: { x: 800, y: -1230 }, angG: .12, ultimo: '',
    });
    this.partes.forEach(p => p.clavadas = []);
    this.posar(); this.guardar();
  },
  guardar() { for (const p of this.partes) { p.ant.x = p.x; p.ant.y = p.y; p.ant.rot = p.rot; } },
  activos() { return this.sellos.filter(s => s.fase === this.fase && s.hp > 0); },
  posSello: s => aMundo(s.parte, s.x, s.y),
  vida() { const v = s => s.hp / s.max * .7 + (s.armMax ? s.arm / s.armMax * .3 : (s.hp / s.max) * .3); return this.sellos.reduce((a, s) => a + (s.hp > 0 ? v(s) : 0), 0) / this.sellos.length; },

  // Pieza trepable más cercana al espectador en ese punto
  parteEn(x, y, preferida) {
    const dentro = p => {
      if (Math.hypot(x - p.x, y - p.y) > p.radio) return null;
      const l = aLocal(p, x, y);
      return enPoligono(p.pts, l.x, l.y) ? { parte: p, lx: l.x, ly: l.y } : null;
    };
    const pref = preferida && dentro(preferida);
    if (pref) return pref;
    for (let i = this.partes.length - 1; i >= 0; i--) { const r = dentro(this.partes[i]); if (r) return r; }
    return null;
  },
  enCuerda(p, lx, ly) {
    return p.agarres.some(a => a.pts.some((q, i) => i && distSegmento(lx, ly, ...a.pts[i - 1], ...q) < a.r));
  },

  posar() {
    const P = this.p, t = this.t, vivo = this.muerto ? 0 : 1;
    const sac = this.temblor * Math.sin(t * 31) * 46, ox = Math.sin(t * .55) * 16 * vivo + sac;
    const pon = (p, x, y, rot) => { p.x = x; p.y = y; p.rot = rot; };
    const caida = this.inclina; // 0 de pie, 1 tumbado
    const pelY = Math.min(-1560 + this.bajada + Math.sin(t * 1.1) * 7 * vivo, -230);
    pon(P.pelvis, ox * .7 + caida * 260, pelY, caida * .75 + Math.sin(t * .55) * .008);
    pon(P.torso, P.pelvis.x, P.pelvis.y, caida * 1.42 + Math.sin(t * .8) * .012 * vivo + this.temblor * Math.sin(t * 27) * .035);
    const cu = aMundo(P.torso, 0, -850), mira = vivo ? clamp((J.x - cu.x) / 5000, -.1, .1) : .15;
    pon(P.cabeza, cu.x, cu.y, P.torso.rot + mira + (this.aturdido > 0 ? Math.sin(t * 2) * .07 : 0) + this.temblor * Math.sin(t * 29 + 1) * .05);
    for (const [k, s] of [['I', -1], ['D', 1]]) {
      const h = aMundo(P.pelvis, 195 * s, 55), pie = this.pie[k];
      const q = ik(h.x, h.y, pie.x, pie.y, LARGOS.muslo, LARGOS.espinilla, -s);
      pon(P['muslo' + k], h.x, h.y, Math.atan2(h.x - q.mx, q.my - h.y));
      pon(P['espinilla' + k], q.mx, q.my, Math.atan2(q.mx - q.ex, q.ey - q.my));
      pon(P['pie' + k], q.ex, q.ey, 0);
      const o = aMundo(P.torso, 565 * s, -755), m = this['m' + k];
      const b = ik(o.x, o.y, m.x + ox * .5, m.y, LARGOS.brazo, LARGOS.antebrazo, -s);
      pon(P['brazo' + k], o.x, o.y, Math.atan2(o.x - b.mx, b.my - o.y));
      const ra = Math.atan2(b.mx - b.ex, b.ey - b.my);
      pon(P['antebrazo' + k], b.mx, b.my, ra);
      pon(P['mano' + k], b.ex, b.ey, ra);
    }
    const mano = aMundo(P.manoI, 0, 110);
    pon(P.garrote, mano.x, mano.y, this.angG);
  },

  actualizar(dt) {
    this.guardar();
    this.t += dt;
    this.sellos.forEach(s => s.golpe = Math.max(0, s.golpe - dt * 4));
    if (this.muerto) return this.morir(dt);
    this.temblor = acercar(this.temblor, 0, 6, dt);
    this.boca = acercar(this.boca, 0, 3, dt);
    this.bajadaObj = this.fase === 1 ? 0 : 60;
    const reposo = { I: { x: -800, y: -1230 + this.bajada }, D: { x: 800, y: -1230 + this.bajada } };
    let vI = 3, vD = 3, objI = reposo.I, objD = reposo.D, ang = .12 + Math.sin(this.t * .7) * .02, vA = 3;

    if (this.aturdido > 0) {
      this.aturdido -= dt; this.bajadaObj = 330;
      objI = { x: -900, y: -1000 }; objD = { x: 900, y: -900 };
      if (this.aturdido <= 0) this.espera = .8;
    } else if (this.ataque) {
      const a = this.ataque, r = this['at_' + a.tipo](a, dt) || {};
      a.t += dt * (1 + .13 * (this.fase - 1)); // más rápido en cada fase
      objI = r.objI || objI; objD = r.objD || objD; vI = r.vI || vI; vD = r.vD || vD; ang = r.ang ?? ang; vA = r.vA || vA;
      if (a.fin) { this.ataque = null; this.espera = [1.35, .95, .65][this.fase - 1] * azar(.75, 1.2);
        // Encadena golpes sin dar respiro
        if (this.cadena < this.fase && Math.random() < .2 + this.fase * .13) { this.cadena++; this.espera = .12; } else this.cadena = 0; }
    } else if ((this.espera -= dt) <= 0) this.elegir();

    for (const k of ['x', 'y']) { this.mI[k] = acercar(this.mI[k], objI[k], vI, dt); this.mD[k] = acercar(this.mD[k], objD[k], vD, dt); }
    this.angG = acercar(this.angG, ang, vA, dt);
    this.bajada = acercar(this.bajada, this.bajadaObj, this.aturdido > 0 ? 4 : 5, dt);
    this.posar();
  },

  elegir() {
    const op = [], pone = (n, peso) => { if (n !== this.ultimo) op.push([n, peso]); };
    const enCuerpo = J.modo === 'agarre' || J.modo === 'cornisa';
    if (enCuerpo) {
      const o = this.p.brazoD, brazoD = /D$/.test(J.parte.nombre) && /razo|mano/.test(J.parte.nombre);
      if (Math.hypot(J.x - o.x, J.y - o.y) < 1200 && !brazoD) { pone('manotazo', 5); pone('agarron', 5); }
      pone('sacudida', 4); if (this.fase > 1) pone('rugido', 2);
      if (brazoD) pone('sacudida', 4);
    } else {
      if (J.x < 350 && J.x > -1500 && J.y > -420) pone('garrotazo', 6);
      if (Math.abs(J.x) < 1150 && J.y > -420) pone('pisoton', 5);
      if (J.x > -120 && J.x < 1230 && J.y > -330) pone('agarron', 6);
      if (Math.abs(J.x) > 700 || J.y < -300) pone('pedrada', 6);
      pone('rugido', 1);
    }
    let r = Math.random() * op.reduce((s, o) => s + o[1], 0);
    const el = op.find(o => (r -= o[1]) <= 0) || op[0];
    if (!el) { this.ultimo = ''; return; }
    this.ultimo = el[0];
    this.ataque = { tipo: el[0], t: 0 };
    Sonido.tocar('aviso');
  },

  at_manotazo(a) {
    if (a.t < 1.0) { a.x = J.x; a.y = J.y - 20; } // sigue a David; después el punto queda fijo
    const f = this.p.antebrazoD.rot, dx = -Math.sin(f) * 110, dy = Math.cos(f) * 110;
    if (a.t < 1.42) return { objD: { x: a.x + 330 - dx, y: a.y - 130 - dy }, vD: 5 };
    if (a.t > 1.54 && !a.hecho) {
      a.hecho = true; sacudirCamara(16); Sonido.tocar('golpe'); polvo(a.x, a.y, 14);
      if (Math.hypot(J.x - a.x, J.y - 20 - a.y) < 105) golpearDavid(24, a.x, true);
    }
    if (a.t > 2.0) a.fin = true;
    return { objD: { x: a.x - dx, y: a.y - dy }, vD: 30 };
  },
  at_garrotazo(a) {
    if (a.t < .85) a.x = clamp(J.x, -1450, 380);
    if (a.t < 1.25) { this.bajadaObj = -10; return { objI: { x: -1050, y: -1950 }, vI: 5, ang: 2.3, vA: 5 }; }
    this.bajadaObj = 330;
    const hx = clamp(a.x, -950, -150), dx = clamp(hx - a.x, -800, 800);
    if (a.t > 1.5 && !a.hecho) {
      a.hecho = true; const tip = aMundo(this.p.garrote, 0, 1000); sacudirCamara(26); Sonido.tocar('golpe'); polvo(a.x, 0, 34); a.tip = tip.x;
      if (Math.abs(J.x - a.x) < 150 && J.y > -230) golpearDavid(34, a.x, true);
      onda(a.x, -1); onda(a.x, 1); salpicar(a.x, 3 + this.fase);
    }
    if (a.t > 3.9) a.fin = true; // queda clavado un rato: es una vía para trepar
    return { objI: { x: hx, y: -Math.sqrt(1010 * 1010 - dx * dx) - 110 }, vI: 16, ang: Math.asin(dx / 1010), vA: 16 };
  },
  at_pisoton(a, dt) {
    const k = a.k ||= Math.abs(J.x - this.pie.I.x) < Math.abs(J.x - this.pie.D.x) ? 'I' : 'D', pie = this.pie[k], c = k === 'I' ? -400 : 400;
    if (a.t < .7) a.x = clamp(J.x, c - 170, c + 170);
    if (a.t < 1.05) { pie.x = acercar(pie.x, a.x, 5, dt); pie.y = acercar(pie.y, -470, 5, dt); return; }
    pie.y = Math.min(-190, pie.y + 2600 * dt);
    if (pie.y >= -190 && !a.hecho) {
      a.hecho = true; sacudirCamara(24); Sonido.tocar('golpe'); polvo(pie.x, 0, 30);
      if (Math.abs(J.x - pie.x) < 180 && J.y > -60 && J.modo !== 'agarre' && J.modo !== 'cornisa') golpearDavid(32, pie.x, true);
      onda(pie.x - 150, -1); onda(pie.x + 150, 1); if (this.fase > 1) salpicar(pie.x, 2 + this.fase);
    }
    if (a.t > 1.8) a.fin = true;
  },
  at_sacudida(a) {
    if (a.t < .95) { mensaje('¡Agárrate! Mantente colgado con W', .2); return { objI: { x: -950, y: -1500 }, objD: { x: 950, y: -1500 } }; }
    if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); }
    this.temblor = 1; this.boca = .6; sacudirCamara(5);
    if (a.t > 2.9) a.fin = true;
    return { objI: { x: -950, y: -1500 }, objD: { x: 950, y: -1500 } };
  },
  // El rugido empuja a David y le quita fuerzas; más arriba, llama a los cuervos
  at_rugido(a, dt) {
    if (a.t < .55) return;
    if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); if (this.fase > 1) { M.llamarCuervo(); M.llamarCuervo(); } }
    this.boca = 1; sacudirCamara(7);
    if (J.modo !== 'agarre') { J.vx += (J.x < 0 ? -1 : 1) * 1500 * dt; if (J.modo === 'cornisa') J.vx += (J.x < 0 ? -1 : 1) * 1500 * dt; }
    J.est = Math.max(0, J.est - (J.modo === 'agarre' ? 17 : 40) * dt);
    if (a.t > 1.9) a.fin = true;
  },
  // Coge una roca y la lanza adonde va a estar David
  at_pedrada(a) {
    const m = this.p.manoD, c = aMundo(m, 0, 110);
    if (a.t < 1.05) { a.roca = c; return { objD: { x: 1000, y: a.t < .45 ? -950 : -2650 }, vD: 7 }; }
    if (!a.hecho) {
      a.hecho = true; a.roca = null; Sonido.tocar('lanzar');
      const t = clamp(Math.hypot(J.x - c.x, J.y - c.y) / 1500, .75, 1.35), g = 1100, ox = J.x + clamp(J.vx, -300, 300) * t * .75, oy = J.y - 20;
      M.rocas.push({ x: c.x, y: c.y, vx: (ox - c.x) / t, vy: (oy - c.y) / t - .5 * g * t, g, r: 50, rot: 0, vr: azar(-5, 5), grande: true });
    }
    if (a.t > 1.6) a.fin = true;
    return { objD: { x: clamp(J.x, -200, 1500), y: -1700 }, vD: 16 };
  },
  // Lo atrapa con la mano, aprieta y lo arroja lejos. Machacar teclas libera a David
  at_agarron(a, dt) {
    const f = this.p.antebrazoD.rot, dx = -Math.sin(f) * 135, dy = Math.cos(f) * 135;
    if (!a.preso) {
      const suelo = J.y > -420 && J.modo !== 'agarre' && J.modo !== 'cornisa';
      if (suelo || a.suelo) { a.suelo = true; this.bajadaObj = 960; }
      if (a.t < .95) { a.x = J.x; a.y = J.y - 20; }
      if (a.t < 1.3) return { objD: { x: a.x + 210 - dx, y: a.y - 190 - dy }, vD: 6 };
      if (!a.hecho && a.t > 1.42) {
        a.hecho = true; Sonido.tocar('clavar');
        if (Math.hypot(J.x - a.x, J.y - 20 - a.y) < 92 && J.inv <= 0 && J.modo !== 'lanzado') { a.preso = true; a.t0 = a.t; a.aprieta = .5; J.soltar(); J.modo = 'preso'; J.fuga = 0; J.cargando = false; sacudirCamara(14); Sonido.tocar('dano'); }
        else polvo(a.x, a.y, 8);
      }
      if (a.t > 2) a.fin = true;
      return { objD: { x: a.x - dx, y: a.y - dy }, vD: 26 };
    }
    const q = a.t - a.t0;
    if (J.modo !== 'preso') { if (q > .3) a.fin = true; return; } // se soltó o murió
    this.bajadaObj = 60;
    if (q < 2.5) {
      this.boca = q > 1 ? 1 : .2;
      if ((a.aprieta -= dt) <= 0) { a.aprieta = .5; J.hp = Math.max(1, J.hp - 3); Juego.dolor = .6; Sonido.tocar('dano'); sacudirCamara(5); }
      if (J.fuga >= 1) { J.soltar(0, -520, .2); J.inv = 1.2; J.est = Math.max(J.est, 50); Sonido.tocar('sello'); chispas(J.x, J.y, '#ffd58a', 24); mensaje('¡Te has soltado!', 1.5); a.t = a.t0 = 9; return; }
      return { objD: { x: 430, y: -2130 + this.bajada }, vD: 4 };
    }
    if (q < 3.05) { a.lado ||= Math.random() < .5 ? -1 : 1; return { objD: { x: 560 - a.lado * 520, y: -2850 + this.bajada }, vD: 7 }; } // toma impulso
    if (q > 3.2) {
      J.soltar(a.lado * 1750, -520, .7); J.tirado = 1; J.inv = .5; Sonido.tocar('lanzar'); Sonido.tocar('rugido'); sacudirCamara(18); a.fin = true;
    }
    return { objD: { x: 560 + a.lado * 900, y: -2300 + this.bajada }, vD: 22 };
  },

  // Devuelve true si el golpe conectó con un sello activo
  herir(s, dano, arma, cargada) {
    s.golpe = 1;
    const p = this.posSello(s);
    if (s.arm > 0) {
      s.arm -= dano * { honda: 1, arco: .15, espada: .12 }[arma];
      Sonido.tocar('metal'); chispas(p.x, p.y, '#ffd58a', 8);
      if (arma !== 'honda') mensaje('La coraza solo cede ante las piedras de la honda', 1.6);
      if (s.arm <= 0) { s.arm = 0; Sonido.tocar('romper'); chispas(p.x, p.y, '#f0c36a', 40); sacudirCamara(12); mensaje(s.fase === 3 ? '¡La frente está al descubierto! Una piedra a plena carga' : '¡Coraza rota!', 3); }
      return;
    }
    if (s.fase === 3) {
      if (arma !== 'honda' || cargada < .95) { Sonido.tocar('metal'); mensaje('Solo una piedra a plena carga puede acabar con él', 2); return; }
      s.hp = 0; this.muerto = true; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#fff', 90); sacudirCamara(35); return finalizar();
    }
    s.hp -= dano * { honda: .9, arco: .9, espada: 1 }[arma];
    Sonido.tocar('sello'); chispas(p.x, p.y, '#4ff0e0', 10);
    if (s.hp > 0) return;
    s.hp = 0; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#4ff0e0', 70); sacudirCamara(28); Juego.lento = .5;
    this.ataque = null; this.aturdido = 2.8; this.cadena = 0; this.boca = 1; this.pie.I.y = this.pie.D.y = -190;
    J.hp = Math.min(100, J.hp + 20);
    if (!this.activos().length) { this.fase++; anunciarFase(); } else mensaje(`Sello roto: ${s.nombre}. Goliat se tambalea`, 2.5);
  },
  morir(dt) {
    const t = this.tMuerte += dt;
    this.temblor = 0; this.boca = clamp(1.5 - t * .3, 0, 1);
    this.pie.I.y = this.pie.D.y = -190;
    this.bajada = 1330 * suave((t - .6) / 3) ** 1.3;
    this.inclina = clamp((t - 2.6) / 2.1, 0, 1) ** 2.4;
    for (const k of ['I', 'D']) { const s = k === 'I' ? -1 : 1, m = this['m' + k]; m.x = acercar(m.x, s * 900 + this.inclina * 1300, 2, dt); m.y = acercar(m.y, Math.min(-230, -1300 + this.bajada), 2, dt); }
    this.angG = acercar(this.angG, 1.45, 1.5, dt);
    if (t > 4.6 && !this.cayo) { this.cayo = true; sacudirCamara(50); Sonido.tocar('golpe'); for (let x = -900; x < 2300; x += 130) polvo(x, 0, 9, 4); }
    this.posar();
  },

  manoDelante() { return ['manotazo', 'agarron'].includes(this.ataque?.tipo); },
  dibujar(c, visible) {
    const delante = this.manoDelante();
    for (const p of this.partes) if (visible(p.x, p.y, p.radio) && !(delante && p.nombre === 'manoD')) this.dibujarPieza(c, p);
  },
  // La mano que ataca se dibuja por delante de David
  dibujarFrente(c) {
    if (this.ataque?.roca) { const r = this.ataque.roca; dibujarRoca(c, r.x, r.y, 50, this.t); }
    if (this.manoDelante()) { this.dibujarPieza(c, this.p.manoD); this.dibujarPieza(c, this.p.antebrazoD); }
  },
  dibujarPieza(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    const cerrado = this.muerto || (this.aturdido <= 0 && this.t % 4.3 < .13);
    const im = p.tipo === 'cabeza' ? (cerrado && this.boca < .35 ? p.cerrada : this.boca > .35 ? p.rugido : p.textura)
      : p.nombre === 'manoI' || (p.nombre === 'manoD' && (J.modo === 'preso' || this.ataque?.roca || (this.ataque?.tipo === 'agarron' && this.ataque.hecho && this.ataque.t < 1.8))) ? p.puno : p.textura;
    c.drawImage(im, p.caja[0], p.caja[1], p.caja[2] - p.caja[0], p.caja[3] - p.caja[1]);
    if (p.tipo === 'cabeza' && im !== p.cerrada) this.dibujarMirada(c);
    for (const f of p.clavadas) { c.save(); c.translate(f.x, f.y); c.rotate(f.ang); dibujarFlecha(c); c.restore(); }
    for (const s of this.sellos) if (s.parte === p) this.dibujarSello(c, s);
    c.restore();
  },
  // Iris y pupila siguen a David; el resto del rostro viene del render
  dibujarMirada(c) {
    const l = aLocal(this.p.cabeza, J.x, J.y), a = Math.atan2(l.y + 304, l.x), d = clamp(Math.hypot(l.x, l.y + 304) / 30, 0, 1), ira = this.fase === 3;
    for (const s of [-1, 1]) {
      c.save(); c.beginPath(); c.ellipse(s * 84, -301, 33, 12, s * .13, 0, TAU); c.clip();
      const x = s * 84 + Math.cos(a) * 15 * d, y = -303 + Math.sin(a) * 5 * d, g = c.createRadialGradient(x, y, 3, x, y, 15);
      g.addColorStop(0, ira ? '#ffd24a' : '#c98a3a'); g.addColorStop(.7, ira ? '#e02a10' : '#6b3512'); g.addColorStop(1, '#1a0805');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); c.fillStyle = '#080304'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.fillStyle = '#ffffffd0'; c.beginPath(); c.arc(x - 5, y - 5, 2.6, 0, TAU); c.fill();
      const h = c.createLinearGradient(0, -316, 0, -300); h.addColorStop(0, '#0a0406e0'); h.addColorStop(1, '#0a040600'); c.fillStyle = h; c.fillRect(s * 84 - 40, -318, 80, 18);
      c.restore();
      if (ira) { const b = c.createRadialGradient(x, y, 2, x, y, 48); b.addColorStop(0, '#ff5a2070'); b.addColorStop(1, '#ff5a2000'); c.fillStyle = b; c.fillRect(x - 48, y - 48, 96, 96); }
    }
  },
  dibujarSello(c, s) {
    c.save(); c.translate(s.x, s.y);
    const act = s.fase === this.fase && s.hp > 0, pul = 1 + Math.sin(this.t * 5) * .06, r = s.r, q = r * 1.15 / 100 * 110;
    if (act) { const g = c.createRadialGradient(0, 0, r * .4, 0, 0, r * 2.4); g.addColorStop(0, '#4ff0e0a0'); g.addColorStop(1, '#4ff0e000'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.4 * pul, 0, TAU); c.fill(); }
    if (act || s.hp > 0 || s.fase < 3) c.drawImage(act ? Arte.g.u_sello : Arte.selloFrio, -q, -q, q * 2, q * 2);
    if (s.hp <= 0) this.grietas(c, r, 1, '#0a0406');
    if (s.arm > 0) {
      const e = q * 1.16; c.drawImage(Arte.g.u_escudo, -e, -e, e * 2, e * 2);
      if (act) { const g = c.createRadialGradient(0, 0, 2, 0, 0, 30); g.addColorStop(0, '#d8fffa'); g.addColorStop(1, '#4ff0e000'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 30 * pul, 0, TAU); c.fill(); }
      this.grietas(c, r, 1 - s.arm / s.armMax, '#1a0a08');
    }
    if (s.golpe > .4) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,210,${s.golpe * .7})`; c.beginPath(); c.arc(0, 0, r * 1.15, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
    if (act && (s.fase < 3 || s.arm > 0)) {
      c.lineWidth = 7; c.strokeStyle = '#120609b0'; c.beginPath(); c.arc(0, 0, r + 24, 0, TAU); c.stroke();
      c.strokeStyle = s.arm > 0 ? '#ffd58a' : '#4ff0e0'; c.beginPath(); c.arc(0, 0, r + 24, -Math.PI / 2, -Math.PI / 2 + TAU * (s.arm > 0 ? s.arm / s.armMax : s.hp / s.max)); c.stroke();
    }
    c.restore();
  },
  grietas(c, r, k, col) {
    c.strokeStyle = col; c.lineWidth = 4; c.lineJoin = 'round';
    const R = semilla(77); // grietas irregulares y ramificadas, siempre iguales
    for (let i = 0; i < 7; i++) {
      let a = i * .9 + R() * 1.1, x = (R() - .5) * r * .5, y = (R() - .5) * r * .5; const n = 2 + (R() * 4 | 0), ver = i < k * 7; c.beginPath(); c.moveTo(x, y);
      for (let q = 0; q < n; q++) { a += (R() - .5) * 1.7; const L = r * (.14 + R() * .3); x += Math.cos(a) * L; y += Math.sin(a) * L; if (Math.hypot(x, y) > r * 1.05) break; c.lineTo(x, y); }
      if (ver) { c.lineWidth = 2 + R() * 4; c.stroke(); } else R();
    }
  },
};
let G = Goliat; // coloso actual
