// Misión final. Los cinco colosos vencidos vuelven como aliados:
// 1) Goliat lanza a David contra los ojos de la corona, 2) David monta y dirige a Quetzalcóatl, 3) se lo pasan de mano en mano hasta la boca.
const D_C = { x: 1350, y: -2750 }, D_E = .85, D_R = 1150 * D_E; // centro, escala y radio de la corona
const D_N = { x: 0, y: -1150 }; // núcleo, dentro de la boca
const D_ISLAS = [[-150, 150, -230, 0, 0], [-560, -340, -420, 50, .5], [340, 560, -420, 50, .5], [-880, -690, -640, 0, .4], [690, 880, -640, 0, .4], [-500, -320, -860, 70, .6], [320, 500, -860, 70, .6], [-900, -700, -1180, 40, .5], [700, 900, -1180, 40, .5], [-560, -380, -1460, 60, .4], [380, 560, -1460, 60, .4], [-110, 110, -1640, 0, .3], [-330, -210, -1550, 0, .3], [210, 330, -1550, 0, .3]];
const D_SOPLOS = [[-790, -1690, -120], [790, -1690, -120], [0, -700, -120]];

const Devorador = Object.assign(Object.create(Goliat), {
  clave: 'devorador', nombre: 'El Devorador', cartel: 'El Devorador de Mundos', lema: 'Una boca del tamaño del cielo ha venido a tragarse el mundo. Tú solo no puedes. Los colosos que venciste vuelven para pelear a tu lado.',
  fin: 'El mundo sigue aquí', finTexto: 'David y los cinco colosos ven amanecer.', camFinal: { x: 350, w: 7200, h: 5000 }, sinHito: true, usarNombre: 'Mano de Goliat', radioPan: 38,
  titulares: [['El último suelo', 'Súbete a la mano de Goliat: él te lanzará contra los ojos'], ['El cielo roto', 'Dirige a Quetzalcóatl y dispara a los ojos de la corona'], ['Dentro de la boca', 'Rompe las tres venas y luego el corazón del Devorador']],
  nivel: {
    sinAves: true, x0: 620, catapultas: [], columnas: [], plataformas: [[-1320, -1180, -80], [-1520, -1360, -165]], panes: [[-1440, -165], [-900, 0], [1300, 0]],
    paleta: { cielo: ['#2a1640', '#0a0618', '#5a2458', '#a8456a', '#3a1636'], montes: [['#6a3a66', .7], ['#3f2048', .7], ['#1d0f28', .8]], suelo: ['#7a4a8055', '#2a143a66', '#0a0514f5'], fondo: '#0a0514', borde: '#1d0f28' },
  },
  partes: [], p: {}, sellos: [], orbes: [], aros: [], golpes: [],

  crear() {
    const cor = []; for (let i = 0; i <= 40; i++) cor.push([Math.cos(i * TAU / 40) * 1330 * D_E, Math.sin(i * TAU / 40) * 1330 * D_E]); for (let i = 40; i >= 0; i--) cor.push([Math.cos(i * TAU / 40) * 1000 * D_E, Math.sin(i * TAU / 40) * 1000 * D_E]);
    this.corona = { nombre: 'corona', tipo: 'corona', ...D_C, rot: 0, ant: { ...D_C, rot: 0 }, pts: cor, cornisas: [], agarres: [], clavadas: [], radio: 1350 * D_E };
    this.dentroP = { nombre: 'boca', tipo: 'boca', x: 0, y: 0, rot: 0 }; this.p = { corona: this.corona };
    // Aliados: comparten piezas y dibujo con las etapas anteriores, pero con estado propio
    this.gol = Object.create(Goliat); this.que = Object.create(Quetzal); this.ofa = Object.create(Ofanim); this.kra = Object.create(Kraken); this.tal = Object.create(Talos);
  },
  // ---------- Aliados ----------
  llamarAliados() {
    const quieto = { sellos: [], ataque: null, aturdido: 0, temblor: 0, boca: 0, muerto: false, tMuerte: 0, bajada: 0, bajadaObj: 0, inclina: 0, espera: 99, fase: 1, t: 0 };
    const pies = () => ({ pie: { I: { x: -330, y: -190 }, D: { x: 330, y: -190 } }, mI: { x: -800, y: -1230 }, mD: { x: 800, y: -1230 }, angG: .12 });
    Object.assign(this.gol, quieto, pies()); this.gol.partes = Goliat.partes; this.gol.p = Goliat.p; this.gol.partes.forEach(p => { p.clavadas = []; }); this.gol.posar(); this.gol.guardar();
    Object.assign(this.tal, quieto, pies(), { dentro: false, calor: 0, puerta: false }); this.tal.partes = Talos.cuerpo; this.tal.partes.forEach(p => { p.clavadas = []; }); this.tal.posar();
    Object.assign(this.que, quieto, { fase: 2, vuela: 1, plumas: [], aire: [], pts: Array.from({ length: 13 }, (_, i) => ({ x: -1500 - i * 330, y: -2300 + Math.sin(i) * 60 })) }); this.que.partes.forEach(p => { p.clavadas = []; p.ida = false; });
    Object.assign(this.ofa, quieto, { esc: 1, sube: 0, velo: 0, expuesto: 0, orbes: [], impulso: [1, 1, 1], destello: false, sellos: [{ parte: null, golpe: 0, fase: 9, hp: 0 }] });
    Object.assign(this.kra, quieto, { calma: 1, arpones: [], sellos: Array.from({ length: 7 }, (_, i) => ({ parte: null, x: i === 4 ? -335 : i === 5 ? 335 : 0, y: -690, hp: 1, max: 1, arm: 0, golpe: 0, fase: 9 })) });
    Object.assign(Kraken.p.cabeza, { x: 0, y: 0, rot: 0, clavadas: [] });
  },
  tentaculo(c, P) { // de la base a la punta
    const l = Kraken.curva(P, K_N); Kraken.brazos[0].n.forEach((p, i) => { const a = l[Math.max(0, i - 1)], d = l[Math.min(K_N - 1, i + 1)], rot = Math.atan2(d[1] - a[1], d[0] - a[0]) + Math.PI / 2, largo = Math.hypot(d[0] - a[0], d[1] - a[1]) / (i && i < K_N - 1 ? 2 : 1); c.save(); c.translate(...l[i]); c.rotate(rot); const k = 1.7 * p.e; if (p.tipo === 'punta') { c.scale(k, k); c.drawImage(Kraken.tex.punta, -90, -210, 180, 300); } else { c.scale(k, Math.max(k, largo / 175)); c.drawImage(Kraken.tex.anillo, -140, -130, 280, 260); } c.restore(); });
  },
  // Quetzalcóatl vuela hacia (vx, vy); el cuerpo sigue a la cabeza como una cuerda
  volarSerpiente(dt, vx, vy) {
    const q = this.que, h = q.pts[0]; h.x += vx * dt; h.y += vy * dt; q.t += dt; q.guardar();
    q.pts.forEach((p, i) => { if (!i) return; const a = q.pts[i - 1], dx = p.x - a.x, dy = p.y - a.y + Math.sin(q.t * 2 - i) * 2, d = Math.hypot(dx, dy) || 1, L = i < 5 ? 150 : 400; p.x = a.x + dx / d * L; p.y = a.y + dy / d * L; }); q.posar();
  },
  silla() { const p = this.que.p.q3, w = aMundo(p, 0, -112 * p.esc); return { ...w, rot: p.rot }; },

  reiniciar(fase = 1) {
    const S = (k, f, hp, arm) => { const a = (k + .5) * TAU / 16; return { parte: this.corona, x: Math.cos(a) * D_R, y: Math.sin(a) * D_R, a, r: 74, fase: f, hp, max: hp, arm, armMax: arm, nombre: 'ojo', golpe: 0, des: k * 1.3 }; };
    const V = (x, y, hp, arm, nombre, r = 52) => ({ parte: this.dentroP, x, y, r, fase: 3, hp, max: hp, arm, armMax: arm, nombre, golpe: 0, des: 0 });
    this.sellos = [S(6, 1, 560, 0), S(8, 1, 560, 0), S(10, 1, 620, 0), S(0, 2, 430, 0), S(4, 2, 380, 180), S(7, 2, 430, 0), S(12, 2, 380, 180), S(14, 2, 430, 0), V(-800, -760, 300, 0, 'vena'), V(800, -760, 300, 0, 'vena'), V(0, -1760, 320, 120, 'vena'), V(D_N.x, D_N.y, 1, 280, 'corazón', 120)];
    this.sellos.forEach(s => { if (s.fase < fase) s.hp = 0; });
    Object.assign(this, { fase, t: 0, ataque: null, espera: 4, aturdido: 0, boca: 0, temblor: 0, muerto: false, tMuerte: 0, ultimo: '', orbes: [], aros: [], golpes: [], guias: [], furia: .35, mano: 'reposo', tm: 0, manoX: 700, relevo: null, dentro: false, islas: [], fundido: 0, invitado: null, turnoAliado: 0, suelo: fase === 1 ? 1 : 0, radioPan: 38, cdE: 0, vq: { x: 0, y: 0 }, embiste: 0 });
    this.corona.clavadas = []; this.corona.cornisas = []; this.corona.rot = 0; this.partes = [...Goliat.partes, this.corona];
    this.llamarAliados(); if (G === this) cargarPlataformas(this.nivel);
    if (fase === 2) this.montarSerpiente(true); if (fase === 3) this.entrar();
    this.posar(); this.guardar();
  },
  retomar(rotos) { this.sellos.forEach((s, i) => { if (rotos[i] && s.fase === this.fase && i < 11) s.hp = 0; }); },
  guardar() { for (const p of this.partes) { p.ant.x = p.x; p.ant.y = p.y; p.ant.rot = p.rot; } },
  posar() { this.gol.t = this.tal.t = this.kra.t = this.t; if (this.fase < 3 || !this.dentro) this.gol.posar(); this.corona.rot = Math.sin(this.t * .22) * .1 + this.temblor * Math.sin(this.t * 30) * .012; },
  abierto(s) { return s.fase === 3 || s.arm > 0 || this.aturdido > 0 || (this.t + s.des) % 5.6 < 3.9; },
  activos() {
    if (this.relevo) return []; const l = this.sellos.filter(s => s.fase === this.fase && s.hp > 0);
    return this.fase === 3 && l.length > 1 ? l.slice(0, -1) : l; // el corazón, al final
  },
  corriente(x, y) { return this.dentro && D_SOPLOS.some(([vx, y1, y2]) => Math.abs(x - vx) < 85 && y > y1 && y < y2 + 130); },
  alCaer() {
    if (!this.dentro) { if (J.tirado > 0 || J.vy > 1150) golpearDavid(12, J.x - J.dir); if (J.modo === 'aire' && J.vy >= 0) Object.assign(J, { modo: 'suelo', plat: null, y: 0, vy: 0, tirado: 0, parte: null, cornisa: null }); return; }
    J.tirado = 0; golpearDavid(7, J.x); if (J.hp <= 0) return; J.y = -8; J.soltar(-Math.sign(J.x) * 200, -1230, .1); this.golpes.push({ tipo: 'serpiente', x: J.x, y: 0, t: 0 }); Sonido.tocar('lanzar'); mensaje('¡Quetzalcóatl te recoge!', 1.4);
  },

  // ---------- La mano de Goliat ----------
  usar() {
    if (this.fase !== 1 || this.muerto) return;
    if (J.modo === 'montado') { if (this.mano === 'lista') this.arrojar(); return; }
    if (this.puedeUsar()) { this.mano = 'baja'; this.tm = 0; this.manoX = clamp(J.x, 350, 1150); Sonido.tocar('aviso'); mensaje('Goliat baja la mano', 1.5); }
    else if (J.modo === 'suelo') mensaje('Ponte a la derecha de Goliat para que te alcance', 1.6);
  },
  puedeUsar() { return this.fase === 1 && (this.mano === 'lista' || (this.mano === 'reposo' && J.modo === 'suelo' && J.x > 200 && J.x < 1350)); },
  palma() { const p = Goliat.p.manoD; return aMundo(p, 0, 150); },
  moverMano(dt) {
    const g = this.gol; this.tm += dt; let o = { x: 820, y: -1250 }, v = 3, baja = 0;
    // Si David cae a su alcance, Goliat lo atrapa en el aire
    if (this.mano === 'reposo' && this.tm > 1.2 && J.modo === 'aire' && J.vy > 90 && J.x > 60 && J.x < 1500 && J.y < -900 && !this.invitado) { this.mano = 'atrapa'; this.tm = 0; }
    if (this.mano === 'atrapa') {
      o = { x: J.x + 20, y: J.y + 60 }; v = 11; const w = this.palma(); if (J.modo !== 'aire' || this.tm > 2.6 || J.y > -700) { this.mano = 'reposo'; this.tm = 0; }
      else if (Math.hypot(w.x - J.x, w.y - 34 - J.y) < 125) { this.mano = 'sube'; this.tm = .5; J.soltar(0, 0, 0); J.modo = 'montado'; J.tirado = 0; J.cargando = false; Sonido.tocar('bandera'); mensaje('¡Goliat te atrapa!', 1.2); sacudirCamara(6); }
    } else if (this.mano === 'baja') {
      baja = 960; o = { x: this.manoX, y: -165 }; v = 5; const w = this.palma();
      if (this.tm > .9 && J.modo === 'suelo' && Math.abs(J.x - w.x) < 190) { this.mano = 'sube'; this.tm = 0; J.modo = 'montado'; J.plat = null; J.cargando = false; Sonido.tocar('bandera'); mensaje('¡Arriba!', 1); } else if (this.tm > 6) this.mano = 'reposo';
    } else if (this.mano === 'sube' || this.mano === 'lista') {
      o = { x: 470 + Math.sin(this.t * 1.3) * 60, y: -3010 }; v = 3.2; if (this.mano === 'sube' && this.tm > 1.5) this.mano = 'lista';
      if (this.mano === 'lista') mensaje(Tactil.activo ? 'Toca «Mano de Goliat» para que te lance' : 'Apunta con el ratón y pulsa E o Espacio: ¡Goliat te lanza!', .2);
      if (J.modo !== 'montado') this.mano = 'reposo';
    } else if (this.mano === 'lanza') { o = { x: 1050, y: -2750 }; v = 16; if (this.tm > .6) { this.mano = 'reposo'; this.tm = 0; } }
    if (this.invitado?.tipo === 'puño') { const k = this.invitado.t; o = k < .7 ? { x: 250, y: -2950 } : { x: 1080, y: -2640 }; v = k < .7 ? 6 : 26; }
    g.bajadaObj = baja; g.bajada = acercar(g.bajada, baja, 4, dt); g.mD.x = acercar(g.mD.x, o.x, v, dt); g.mD.y = acercar(g.mD.y, o.y, v, dt); g.mI.y = -1230 + g.bajada * .4;
  },
  objetivo() { // el ojo más cercano a donde apunta David
    const l = this.activos(); if (!l.length) return null; const c = { x: J.x, y: J.y }, m = Tactil.activo || T.KeyJ || (!Raton.x && !Raton.y) ? null : pantallaAMundo(Raton.x, Raton.y);
    return l.map(s => { const p = this.posSello(s); return { s, p, d: m ? Math.hypot(p.x - m.x, p.y - m.y) : Math.hypot(p.x - c.x, p.y - c.y) + (this.abierto(s) ? 0 : 500) }; }).sort((a, b) => a.d - b.d)[0];
  },
  arrojar() {
    const o = this.objetivo(); if (!o) return; this.mano = 'lanza'; this.tm = 0; J.soltar(0, 0, 9); J.modo = 'montado'; this.tiro = { s: o.s, x: J.x, y: J.y, t: 0, dur: clamp(Math.hypot(o.p.x - J.x, o.p.y - J.y) / 2100, .3, .9) }; J.inv = 1; Sonido.tocar('lanzar'); Sonido.tocar('rugido'); sacudirCamara(16);
  },
  // David montado: en la mano, en el aire como proyectil o sobre la serpiente
  montado(dt, dx, dy, salta, rueda) {
    J.vx = J.vy = 0;
    if (this.relevo) return this.moverRelevo(dt, salta || rueda);
    if (this.tiro) {
      const q = this.tiro, p = this.posSello(q.s); q.t += dt / q.dur; const k = Math.min(1, q.t); J.x = lerp(q.x, p.x, k); J.y = lerp(q.y, p.y + 20, k) - Math.sin(k * Math.PI) * 130; J.rot = q.t * 16; particula(J.x, J.y - 20, 0, 0, 12, '#ffe2a0', .5, 0, 0, .7);
      if (k >= 1) { // impacto: golpe enorme y David queda agarrado junto al ojo
        this.tiro = null; J.rot = 0; Sonido.tocar('pedrada'); Sonido.tocar('golpe'); chispas(p.x, p.y, '#ff6ad0', 60); sacudirCamara(26); Juego.lento = .25; J.est = 100; J.agotado = false; J.inv = .6; J.agarrar({ parte: this.corona, lx: q.s.x + 14, ly: q.s.y + 62 }); if (q.s.hp > 0) { this.abierto(q.s) || mensaje('El ojo está cerrado: aguanta agarrado hasta que se abra', 2); this.herir(q.s, 130, 'choque', 1); }
      } return;
    }
    if (this.fase === 1) { const w = this.palma(); J.x = w.x; J.y = w.y - 34; if (salta && this.mano === 'lista') this.arrojar(); return; }
    // Fase 2: dirigir a Quetzalcóatl
    this.embiste -= dt; this.cdE -= dt; const n = Math.hypot(dx, dy) || 1; if ((salta || rueda) && this.cdE <= 0) { this.embiste = .38; this.cdE = 1.1; J.inv = Math.max(J.inv, .5); Sonido.tocar('ola'); if (!dx && !dy) this.dash = { x: Math.sign(this.vq.x) || 1, y: 0 }; else this.dash = { x: dx / n, y: dy / n }; }
    const h = this.que.pts[0], v = this.vq, q = this.embiste > 0; v.x = acercar(v.x, q ? this.dash.x * 1700 : dx / n * 720, q ? 14 : 3.2, dt); v.y = acercar(v.y, q ? this.dash.y * 1700 : dy / n * 720, q ? 14 : 3.2, dt); if (this.tira) { v.x += this.tira.x * dt; v.y += this.tira.y * dt; }
    if (!dx && !dy && !q) v.y += Math.sin(this.t * 1.6) * 60 * dt;
    this.volarSerpiente(dt, v.x, v.y);
    h.x = clamp(h.x, -1500, 4200); h.y = clamp(h.y, -5300, -420); const ex = h.x - D_C.x, ey = h.y - D_C.y, d = Math.hypot(ex, ey) || 1, m = D_R + 430; if (d < m) { h.x = D_C.x + ex / d * m; h.y = D_C.y + ey / d * m; }
    const s = this.silla(); J.x = s.x; J.y = s.y; J.rot = s.rot;
    if (q) this.orbes.forEach(o => { if (Math.hypot(o.x - h.x, o.y - h.y) < 420) { o.fin = true; chispas(o.x, o.y, '#ff6ad0', 6); } }), M.rocas.forEach(o => { if (Math.hypot(o.x - h.x, o.y - h.y) < 430) romperRoca(o); });
  },
  montarSerpiente(inicio) {
    this.partes = [this.corona]; this.radioPan = 260; PLATAFORMAS = []; this.tiro = null; this.vq = { x: 300, y: -60 }; const h = this.que.pts;
    h.forEach((p, i) => { p.x = -700 - (i < 5 ? i * 150 : 600 + (i - 4) * 400); p.y = -2500 + Math.sin(i * .8) * 90; }); this.que.posar(true); this.que.guardar();
    J.soltar(0, 0, 0); J.modo = 'montado'; J.inv = 2; const s = this.silla(); J.x = s.x; J.y = s.y; J.arma = J.arma || 1; if (inicio) { cam.x = J.x; cam.y = J.y; }
    M.panes = [[-700, -4300], [3300, -4300], [3500, -1200], [1350, -4700], [-600, -1000]].map(([x, y]) => ({ x, y, t: 0, fijo: true }));
  },

  // ---------- De mano en mano ----------
  iniciarRelevo() {
    this.orbes = []; M.rocas = []; M.cuervos = []; this.ataque = null; J.soltar(0, 0, 0); J.modo = 'montado'; J.cargando = false; J.inv = 99; this.boca = 1; this.tm = 0;
    this.relevo = { i: 0, t: 0, vuela: 0, bien: 0, de: { x: J.x, y: J.y } };
  },
  estacion(i) {
    if (i === 0) { const s = this.silla(); return { ...s, quien: 'Quetzalcóatl' }; }
    if (i === 1) { const w = this.palma(); return { x: w.x, y: w.y - 34, rot: 0, quien: 'Goliat' }; }
    if (i === 2) return { x: 900, y: -4560, rot: 0, quien: 'El Ofanim' };
    if (i === 3) return { x: 2350, y: -4620 + Math.sin(this.t * 2) * 20, rot: 0, quien: 'El Kraken' };
    if (i === 4) { const w = aMundo(Talos.p.manoI, 0, 150); return { x: w.x + 2950, y: w.y - 34, rot: 0, quien: 'Talos' }; }
    return { ...D_C, rot: 0 };
  },
  moverRelevo(dt, pulsa) {
    const r = this.relevo; r.t += dt; this.gol.mD.x = acercar(this.gol.mD.x, 470, 3, dt); this.gol.mD.y = acercar(this.gol.mD.y, -3010, 3, dt); this.tal.mI.x = acercar(this.tal.mI.x, -560, 3, dt); this.tal.mI.y = acercar(this.tal.mI.y, -2950, 3, dt); this.tal.posar();
    const h = this.que.pts[0]; this.volarSerpiente(dt, clamp((-500 - h.x) * 1.2, -900, 900), clamp((-3600 - h.y) * 1.2, -900, 900));
    if (r.vuela > 0) {
      const de = r.de, a = this.estacion(r.i); r.vuela += dt / (r.i === 5 ? 1 : .75); const k = Math.min(1, r.vuela - .001); J.x = lerp(de.x, a.x, k); J.y = lerp(de.y, a.y, k) - Math.sin(k * Math.PI) * (r.i === 5 ? 60 : 420); J.rot = k * 14; particula(J.x, J.y - 20, 0, 0, 14, r.bien ? '#ffe2a0' : '#b89ac8', .6, 0, 0, .7);
      if (r.vuela >= 1) { if (r.i === 5) { this.entrar(); Juego.lento = .4; sacudirCamara(30); Sonido.tocar('golpe'); titular(...this.titulares[2]); return; } r.vuela = 0; r.t = 0; J.rot = 0; Sonido.tocar('bandera'); sacudirCamara(12); mensaje(`¡${a.quien} te atrapa!`, 1); }
      return;
    }
    const e = this.estacion(r.i); if (r.i === 0 && r.t < 1) { const k = suave(r.t); J.x = lerp(r.de.x, e.x, k); J.y = lerp(r.de.y, e.y, k); } else { J.x = e.x; J.y = e.y; J.rot = e.rot; }
    if (r.i === 0 && r.t < 1.3) return; const q = (r.t - (r.i ? 0 : 1.3)) / 1.5; r.aro = clamp(1 - q, 0, 1); // un aro se cierra: hay que soltarse justo a tiempo
    mensaje(Tactil.activo ? '¡Pulsa Saltar cuando el aro se cierre!' : '¡Espacio cuando el aro se cierre!', .1);
    if (pulsa || q > 1.12) { r.bien = pulsa && r.aro < .3 && q <= 1.1; if (r.bien) { J.hp = Math.min(100, J.hp + 8); this.furia = Math.min(1, this.furia + .15); Sonido.tocar('cura'); chispas(J.x, J.y - 20, '#ffe2a0', 30); } else { J.hp = Math.max(10, J.hp - 5); Juego.dolor = .5; Sonido.tocar('dano'); }
      r.de = { x: J.x, y: J.y }; r.i++; r.vuela = .001; Sonido.tocar('lanzar'); if (r.i === 5) { Sonido.tocar('rugido'); this.fundido = 0; } }
  },
  entrar() {
    this.relevo = null; this.dentro = true; this.fundido = 1; this.partes = []; this.radioPan = 40; this.boca = 0; this.tira = null; this.espera = 3; this.aturdido = 0;
    this.islas = D_ISLAS.map(([x1, x2, y, am, w], i) => ({ x0: (x1 + x2) / 2, m: (x2 - x1) / 2, y0: y, am, w, f: i * 1.7, x1, x2, y, oculta: true })); PLATAFORMAS = this.islas; CATAPULTAS = [];
    M.panes = [[-790, -690], [790, -690], [0, -1700], [-470, -1510], [470, -1510]].map(([x, y]) => ({ x, y, t: 0, fijo: true })); M.rocas = []; M.cuervos = [];
    Object.assign(J, { modo: 'suelo', plat: this.islas[0], x: 0, y: -230, vx: 0, vy: 0, rot: 0, inv: 2, tirado: 0, pausa: 0 }); cam.x = 0; cam.y = -700;
  },

  // ---------- Conducta ----------
  actualizar(dt) {
    this.guardar(); this.t += dt; this.sellos.forEach(s => { s.golpe = Math.max(0, s.golpe - dt * 4); }); this.fundido = Math.max(0, this.fundido - dt * 1.2); this.tira = null;
    if (this.muerto) return this.morir(dt);
    this.temblor = acercar(this.temblor, 0, 6, dt); this.suelo = acercar(this.suelo, this.fase === 1 ? 1 : 0, .8, dt); this.moverPeligros(dt);
    if (this.relevo) { this.posar(); return; }
    this.furia = Math.min(1, this.furia + dt / 42); this.boca = acercar(this.boca, this.aturdido > 0 ? .7 : .12, 3, dt); if (this.invitado) this.moverInvitado(dt);
    if (this.fase === 1) { this.moverMano(dt); this.guias = J.modo === 'suelo' && this.mano === 'reposo' ? [] : this.mano === 'baja' ? [{ nombre: 'la mano de Goliat', parte: Goliat.p.manoD, x: 0, y: 150 }] : []; if (J.modo === 'suelo' && this.mano === 'reposo' && !this.ataque) mensaje(this.puedeUsar() ? (Tactil.activo ? 'Pulsa «Mano de Goliat» para subir' : 'E: pide a Goliat que te suba a su mano') : 'Goliat te espera a su derecha', .2); }
    if (this.dentro) for (const p of this.islas) { const x = p.x0 + Math.sin(this.t * p.w + p.f) * p.am, dx = x - (p.x1 + p.x2) / 2; p.x1 = x - p.m; p.x2 = x + p.m; p.y = p.y0 + Math.sin(this.t * .9 + p.f) * 10; if (J.plat === p && J.modo === 'suelo') J.x += dx; }
    if (this.dentro) J.x = clamp(J.x, -1050, 1050);
    if (this.aturdido > 0) { this.aturdido -= dt; if (this.aturdido <= 0) this.espera = .8; }
    else if (this.ataque) { const a = this.ataque; this['at_' + a.tipo](a, dt); a.t += dt * (1 + .06 * (this.fase - 1)); if (a.fin && this.ataque === a) { this.ataque = null; this.espera = (J.parte === this.corona ? 3.4 : [2, 1.2, 2.3][this.fase - 1]) * azar(.8, 1.2); } }
    else if ((this.espera -= dt) <= 0) this.elegir();
    this.posar();
  },
  boquete() { return this.dentro ? D_N : D_C; },
  elegir() {
    const op = [], pone = (n, peso) => { if (n !== this.ultimo) op.push([n, peso]); }, enC = J.parte === this.corona;
    if (this.dentro) { pone('aro', 5); pone('espiral', 5); pone('rayo', 4); pone('larvas', 2); }
    else { pone('rayo', enC ? 0 : 5); pone('escombros', enC ? 0 : 6); pone('aspirar', enC ? 0 : 4); pone('larvas', 3); if (enC) pone('sacudida', 8); if (this.fase === 2) { pone('espiral', 5); pone('barrido', 4); } }
    let r = Math.random() * op.reduce((s, o) => s + o[1], 0); const el = op.find(o => (r -= o[1]) <= 0) || op[0]; this.ultimo = el[0]; this.ataque = { tipo: el[0], t: 0 }; Sonido.tocar('aviso');
  },
  at_escombros(a) { // pedazos de mundo que la boca escupe
    a.n ||= 0; if (a.t < .7) { this.boca = .7; return; } const total = 1 + this.fase * 2; this.boca = .8;
    if (a.n < total && a.t > .7 + a.n * .42) { a.n++; const g0 = azar(0, TAU), x = D_C.x + Math.cos(g0) * 300, y = D_C.y + Math.sin(g0) * 300, d = Math.hypot(J.x - x, J.y - y), t = d / 1150, dv = this.fase === 2 ? .45 : 0; M.rocas.push({ x, y, vx: (J.x + this.vq.x * dv * t + (a.n > 1 ? azar(-260, 260) : 0) - x) / t, vy: (J.y - 20 + this.vq.y * dv * t - y) / t, g: 0, r: azar(38, 62), rot: 0, vr: azar(-4, 4), grande: true, dano: 15 }); Sonido.tocar('lanzar'); }
    if (a.t > 1.2 + total * .42) a.fin = true;
  },
  at_rayo(a) {
    a.n ||= 0; const total = this.dentro ? 1 + (this.activos().length < 3) : this.fase, q = a.t - a.n * 1.4, o = this.boquete(); if (q < .8) a.ang = Math.atan2(J.y - 20 - o.y, J.x - o.x); a.fijo = q >= .8; a.brilla = q > 1.12 && q < 1.45;
    this.boca = Math.max(this.boca, .5); if (a.brilla) { if (!a.son) { a.son = true; Sonido.tocar('rayo'); sacudirCamara(10); } if (this.toca(a.ang, 30)) golpearDavid(this.dentro ? 13 : 16, J.x - Math.cos(a.ang)); } if (q > 1.45) { a.son = false; if (++a.n >= total) a.fin = true; }
  },
  toca(ang, w) { const o = this.boquete(), dx = J.x - o.x, dy = J.y - 20 - o.y; return dx * Math.cos(ang) + dy * Math.sin(ang) > 60 && Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang)) < w + 12; },
  at_barrido(a, dt) {
    const o = D_C; a.d ??= Math.random() < .5 ? -1 : 1; a.ang ??= Math.atan2(J.y - o.y, J.x - o.x) - a.d * 1.1; a.brilla = a.t > 1.1 && a.t < 3.6; mensaje(Tactil.activo ? '¡Barrido! Huye o embiste con Saltar' : '¡Barrido! Huye o embiste con Espacio', .2); this.boca = .8;
    if (!a.brilla) { if (a.t > 3.7) a.fin = true; return; } if (!a.son) { a.son = true; Sonido.tocar('rayo'); } a.ang += a.d * .85 * dt; sacudirCamara(3); if (this.toca(a.ang, 34)) golpearDavid(16, J.x);
  },
  at_espiral(a, dt) {
    const o = this.boquete(), r0 = this.dentro ? 170 : 500, v = this.dentro ? 230 : 520; a.c = (a.c || 0) - dt; a.b ??= azar(0, TAU); a.d ??= Math.random() < .5 ? -1 : 1;
    if (a.t > .6 && a.t < 2.8 && a.c <= 0) { a.c = this.dentro ? .24 : .2; const br = this.dentro ? 2 : 3; for (let k = 0; k < br; k++) { const g = a.b + a.d * a.t * 1.2 + k * TAU / br; this.orbes.push({ x: o.x + Math.cos(g) * r0, y: o.y + Math.sin(g) * r0, vx: Math.cos(g) * v, vy: Math.sin(g) * v, t: 0 }); } } if (a.t > 3.4) a.fin = true;
  },
  at_larvas(a) { if (a.t < .5) return; if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); for (let i = 0; i < this.fase + 1; i++) M.llamarCuervo(); } if (a.t > 1.2) a.fin = true; },
  at_sacudida(a) { if (a.t < 1) { mensaje('¡Se retuerce! Aguanta agarrado con W', .2); return; } if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); } if (J.parte === this.corona) this.temblor = 1; sacudirCamara(4); if (a.t > 2.6) a.fin = true; },
  at_aro(a) {
    a.n ||= 0; if (a.t < .6) { mensaje(Tactil.activo ? '¡Onda! Rueda a través de ella' : '¡Onda! Rueda con Shift a través de ella', .8); return; }
    const total = this.activos()[0] === this.sellos[11] ? 3 : 2; if (a.n < total && a.t > .6 + a.n) { a.n++; this.aros.push({ r: 160, v: 360 }); Sonido.tocar('rayo'); sacudirCamara(8); } if (a.t > .8 + total) a.fin = true;
  },
  at_aspirar(a, dt) { // se traga todo lo que no esté bien agarrado
    if (a.t < 1) { this.boca = .6; mensaje(this.fase === 1 ? '¡Va a aspirar! Agárrate a Goliat o aléjate' : '¡Aspira! Vuela en contra', .2); return; }
    if (!a.hecho) { a.hecho = true; Sonido.tocar('rugido'); } this.boca = 1; sacudirCamara(3); const dx = D_C.x - J.x, dy = D_C.y - J.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    if (this.fase === 2) this.tira = { x: ux * 1500, y: uy * 1500 };
    else if (J.modo === 'suelo' && Math.abs(dx) < 1100 && a.t > 1.5) J.soltar(ux * 160, -420, 0); else if (J.modo === 'aire') { J.vx += ux * 900 * dt; J.vy += (uy * 1000 - 1500) * dt; J.vy = Math.max(J.vy, -620); }
    if (Math.random() < .9) { const g = azar(0, TAU), r = azar(1100, 1900); particula(D_C.x + Math.cos(g) * r, D_C.y + Math.sin(g) * r, -Math.cos(g) * 1200, -Math.sin(g) * 1200, azar(4, 12), '#e8b0ff', .9, 0, 0, .7); }
    if (this.fase === 1 && d < 520 && J.modo === 'aire') { golpearDavid(12, D_C.x); J.soltar(-1300, -300, .5); J.tirado = .7; a.fin = true; mensaje('¡Te escupe!', 1.2); }
    if (this.fase === 2 && Math.hypot(this.que.pts[0].x - D_C.x, this.que.pts[0].y - D_C.y) < D_R + 450) golpearDavid(12, D_C.x); if (a.t > 4) a.fin = true;
  },
  moverPeligros(dt) {
    for (const q of this.orbes) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const d = Math.hypot(J.x - q.x, J.y - 20 - q.y); if (J.tajo > .7 && J.arma === 0 && d < 85) { q.fin = true; chispas(q.x, q.y, '#ff6ad0', 6); } else if (d < 29 && golpearDavid(9, q.x)) q.fin = true; }
    this.orbes = this.orbes.filter(q => !q.fin && q.t < 5);
    for (const q of this.aros) { q.r += q.v * dt; if (Math.abs(Math.hypot(J.x - D_N.x, J.y - 20 - D_N.y) - q.r) < 25) golpearDavid(11, D_N.x); } this.aros = this.aros.filter(q => q.r < 1300);
    this.golpes.forEach(q => { q.t += dt; }); this.golpes = this.golpes.filter(q => q.t < 1.6);
  },

  // ---------- Los colosos responden a la llamada (tecla F) ----------
  aliado() { return this.fase === 1 ? 'Goliat golpea' : this.fase === 2 ? ['El Ofanim mira', 'El Kraken sujeta'][this.turnoAliado % 2] : ['Talos golpea', 'Los cinco golpean'][Math.min(1, this.turnoAliado)]; },
  especial() {
    if (this.muerto || this.relevo || this.invitado) return; if (this.furia < 1) return mensaje('Tus aliados aún toman fuerzas', 1.2); if (this.fase === 1 && J.modo === 'montado') return mensaje('Goliat te tiene en la mano: salta primero', 1.4);
    this.furia = 0; const tipo = this.fase === 1 ? 'puño' : this.fase === 2 ? ['mirada', 'abrazo'][this.turnoAliado % 2] : 'todos'; this.invitado = { tipo, t: 0, n: this.turnoAliado }; this.turnoAliado++; Sonido.tocar('rugido'); titular({ puño: '¡Goliat!', mirada: '¡Ofanim!', abrazo: '¡Kraken!', todos: this.invitado.n ? '¡Todos juntos!' : '¡Talos!' }[tipo], ''); Aviso.tg = 1.6;
  },
  moverInvitado(dt) {
    const v = this.invitado; v.t += dt; const pega = (n, q) => { for (const s of this.activos()) { this.herir(s, n, 'aliado', 1); if (this.invitado !== v) return; } if (q) this.aturdir(q); };
    if (v.tipo === 'puño' && v.t > .85 && !v.hecho) { v.hecho = true; sacudirCamara(40); Sonido.tocar('golpe'); chispas(D_C.x - D_R, D_C.y, '#ffd58a', 90); pega(110, 4); }
    if (v.tipo === 'mirada') { v.ang = Math.atan2(D_C.y + 4900 - 200, D_C.x + 900); if (v.t > 1.2 && v.t < 2.8) { v.c = (v.c || 0) - dt; sacudirCamara(5); if (v.c <= 0) { v.c = .4; Sonido.tocar('rayo'); pega(38, 1); } } if (v.t > 2.8 && !v.hecho) { v.hecho = true; this.aturdir(2); } }
    if (v.tipo === 'abrazo' && v.t > .9 && !v.hecho) { v.hecho = true; sacudirCamara(30); Sonido.tocar('golpe'); mensaje('¡El Kraken le sujeta las mandíbulas! Dispara', 2.5); pega(50, 6); }
    if (v.tipo === 'todos') { const total = v.n ? 5 : 2; v.i ||= 0; if (v.i < total && v.t > .6 + v.i * .45) { this.golpes.push({ tipo: v.n ? ['goliat', 'kraken', 'talos', 'kraken', 'goliat'][v.i] : 'talos', lado: v.i % 2 ? 1 : -1, t: 0 }); v.i++; sacudirCamara(26); Sonido.tocar('golpe'); pega(v.n ? 32 : 45, 3.5); } }
    if (this.invitado === v && v.t > (v.tipo === 'abrazo' ? 7 : 3.4)) this.invitado = null;
  },
  aturdir(s) { this.ataque = null; this.aros = []; this.aturdido = Math.max(this.aturdido, s); },
  herir(s, dano, arma, cargada) {
    const p = this.posSello(s), ali = arma === 'aliado' || arma === 'choque';
    if (s.arm > 0) { if (!ali) return Quetzal.herir.call(this, s, dano, arma, cargada); s.golpe = 1; s.arm = Math.max(0, s.arm - dano); Sonido.tocar('metal'); if (!s.arm) { Sonido.tocar('romper'); chispas(p.x, p.y, '#f0c36a', 40); } return; }
    if (s === this.sellos[11]) {
      if (ali) return; if (arma !== 'honda' || cargada < .95) { Sonido.tocar('metal'); mensaje('El corazón está al descubierto: ¡una sola piedra a plena carga!', 2); return; }
      s.hp = 0; this.acabar(p); return;
    }
    if (!ali && !this.abierto(s)) { Sonido.tocar('metal'); mensaje('El ojo está cerrado: espera a que lo abra', 1.2); return; }
    s.golpe = 1; s.hp -= dano * ({ honda: .9, arco: .9 }[arma] || 1); this.furia = Math.min(1, this.furia + (ali ? 0 : dano / 2600)); Sonido.tocar('sello'); chispas(p.x, p.y, '#ff6ad0', 10); if (s.hp > 0) return;
    s.hp = 0; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#ff6ad0', 80); sacudirCamara(28); Juego.lento = .5; J.hp = Math.min(100, J.hp + 18); this.aturdir(2.2);
    const quedan = this.sellos.filter(q => q.fase === this.fase && q.hp > 0);
    if (quedan.length > (this.fase === 3 ? 1 : 0)) return mensaje(this.fase === 3 ? `Vena cortada. ${quedan.length > 2 ? 'Faltan dos' : 'Falta una'}` : 'Un ojo menos. ¡El cielo grita!', 2.4);
    if (this.fase === 3) return mensaje('¡El corazón! Rompe su coraza con la honda y remata con una piedra a plena carga', 4);
    this.invitado = null; this.fase++; this.turnoAliado = 0; anunciarFase(); if (this.fase === 2) { this.tiro = null; sacudirCamara(45); Sonido.tocar('trueno'); this.fundido = .9; this.montarSerpiente(true); this.espera = 4; } else { this.iniciarRelevo(); titular('De mano en mano', 'Los colosos te llevan hasta la boca'); }
  },
  acabar(p) {
    this.muerto = true; this.ataque = null; this.invitado = null; this.orbes = []; this.aros = []; Sonido.tocar('romper'); Sonido.tocar('rugido'); chispas(p.x, p.y, '#fff', 120); sacudirCamara(40);
    this.dentro = false; this.fundido = 2.2; this.fase = 1; this.suelo = 1; this.partes = [this.corona]; cargarPlataformas(this.nivel); this.llamarAliados(); this.que.pts.forEach((q, i) => { q.x = 2600 - i * 380; q.y = -3650 + Math.sin(i * .9) * 200; });
    Object.assign(J, { modo: 'suelo', plat: null, parte: null, cornisa: null, x: 820, y: 0, vx: 0, vy: 0, rot: 0, dir: 1 }); finalizar(); cam.x = D_C.x; cam.y = D_C.y; cam.z = .35;
  },
  soltarPlumas() {},
  morir(dt) {
    const t = this.tMuerte += dt; this.boca = .4 + Math.sin(t * 9) * .3; this.temblor = clamp(3 - t, 0, 1); this.amanece = suave((t - 2.6) / 4);
    if (t < 3.4 && Math.random() < .8) { const g = azar(0, TAU), r = azar(200, 1000); chispas(D_C.x + Math.cos(g) * r, D_C.y + Math.sin(g) * r, '#ffb0f0', 14); } if (t > 3.2 && !this.estallo) { this.estallo = true; Sonido.tocar('romper'); Sonido.tocar('trueno'); sacudirCamara(50); }
    const h = this.que.pts[0]; this.volarSerpiente(dt, Math.cos(t * .5) * 420, Math.sin(t * .8) * 120); this.gol.mI.y = acercar(this.gol.mI.y, t > 4 ? -3100 : -1230, 1.5, dt); this.gol.mI.x = acercar(this.gol.mI.x, t > 4 ? -700 : -800, 1.5, dt); this.gol.angG = acercar(this.gol.angG, t > 4 ? Math.PI - .15 : .12, 1.5, dt); this.tal.mD.y = acercar(this.tal.mD.y, t > 4 ? -3100 : -1230, 1.5, dt); this.tal.posar(); this.ofa.partes.slice(0, 3).forEach((p, i) => { p.rot += (i % 2 ? -.3 : .3) * dt; }); this.posar();
  },

  // ---------- Dibujo ----------
  sombras(c) { if (!this.dentro && this.suelo > .9) this.gol.sombras(c); },
  dibujarMirada: Goliat.dibujarMirada,
  dibujarFondo(c, W, H) {
    if (this.dentro) { // la garganta gira y late alrededor
      c.fillStyle = '#12030c'; c.fillRect(0, 0, W, H); const x = (D_N.x - cam.x) * cam.z * .8 + W / 2, y = (D_N.y - cam.y) * cam.z * .8 + H / 2, im = Arte.g.m_garganta;
      for (const [e, w, al] of [[2.7, .03, 1], [1.45, -.05, .5]]) { const R = Math.max(W, H) * e * .5 * (1 + Math.sin(this.t * 2.2) * .015); c.save(); c.translate(x, y); c.rotate(this.t * w); c.globalAlpha = al; c.drawImage(im, -R, -R, 2 * R, 2 * R); c.restore(); }
      const g = c.createRadialGradient(x, y, H * .1, x, y, Math.max(W, H) * .75); g.addColorStop(0, '#6a0a5a50'); g.addColorStop(.5, '#1a041499'); g.addColorStop(1, '#0a0208e0'); c.fillStyle = g; c.fillRect(0, 0, W, H); return true;
    } return false;
  },
  dibujarCielo(c, W, H) {
    const x = (D_C.x - cam.x) * cam.z + W / 2, y = (D_C.y - cam.y) * cam.z + H / 2, R = Math.max(W, H), k = this.amanece && this.muerto ? 1 - this.amanece : 1;
    if (k < 1) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fb0c8'); g.addColorStop(.55, '#ffd9a0'); g.addColorStop(1, '#ff9a6a'); c.globalAlpha = (1 - k) * .85; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    for (let i = 0; i < 70; i++) { const d = ((i * 137 + this.t * -40 * (1 + i % 3)) % R + R) % R, a = i * 2.4 + 90 / (d + 60); c.fillStyle = i % 4 ? '#f0d0ff' : '#ff9ae0'; c.globalAlpha = k * .7 * Math.min(1, d / 200); c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.5, 2.5); } c.globalAlpha = 1; // estrellas que se traga
  },
  dibujarSuelo(c, v) {
    if (this.dentro) return true; if (this.suelo > .93) return false;
    const g = c.createLinearGradient(0, -900, 0, 300); g.addColorStop(0, '#0a051400'); g.addColorStop(1, '#0a0514'); c.fillStyle = g; c.fillRect(v.x1 - 9, -900, v.x2 - v.x1 + 18, Math.max(1200, v.y2 + 900));
    for (let i = 0; i < 16; i++) { const x = -1700 + i * 420 + Math.sin(i * 5) * 120, y = -140 - (1 - this.suelo) * (160 + (i * 97) % 420) + Math.sin(this.t * .8 + i) * 22, w = 170 + (i * 61) % 170; if (x + w < v.x1 || x - w > v.x2) continue; c.save(); c.translate(x, y); c.rotate(Math.sin(i * 3 + this.t * .3) * .14); c.drawImage(Arte.g.u_roca, -w, -w * .5, w * 2, w * 1.3); c.restore(); } return true;
  },
  dibujarBoca(c) {
    if (this.muerto && this.tMuerte > 3.4) return; const g = Arte.g, e = D_E * (this.muerto ? 1 - suave((this.tMuerte - 1.4) / 2) * .9 : 1), t = this.t; c.save(); c.translate(D_C.x, D_C.y); c.scale(e, e); c.rotate(this.corona.rot);
    const h = c.createRadialGradient(0, 0, 900, 0, 0, 1900); h.addColorStop(0, '#c040ff60'); h.addColorStop(1, '#c040ff00'); c.fillStyle = h; c.fillRect(-1900, -1900, 3800, 3800);
    c.save(); c.rotate(t * .12); c.drawImage(g.m_garganta, -1060, -1060, 2120, 2120); c.restore(); const q = 190 + Math.sin(t * 5) * 14; c.drawImage(g.m_nucleo, -q, -q, q * 2, q * 2);
    for (let i = 0; i < 8; i++) { const k = lerp(.98, -.42, suave(this.boca)) + Math.sin(t * 1.7 + i * 1.3) * .05; c.save(); c.rotate(i * TAU / 8 + .2); c.translate(1035, 0); c.rotate(Math.PI); c.scale(k, 1); c.drawImage(g.m_petalo, -190, -440, 1210, 880); if (k < 0) { c.globalAlpha = .4; } c.restore(); }
    c.drawImage(g.m_corona, -1520, -1520, 3040, 3040); c.restore();
    c.save(); c.translate(D_C.x, D_C.y); c.rotate(this.corona.rot); for (const f of this.corona.clavadas) { c.save(); c.translate(f.x, f.y); c.rotate(f.ang); dibujarFlecha(c); c.restore(); } if (!this.muerto) for (const s of this.sellos) if (s.parte === this.corona) this.dibujarOjo(c, s); c.restore();
  },
  dibujarOjo(c, s) {
    const act = s.fase === this.fase && s.hp > 0, ab = act && this.abierto(s), r = 104; if (!act && s.hp > 0) return; c.save(); c.translate(s.x, s.y); c.rotate(-this.corona.rot);
    if (act) { const g = c.createRadialGradient(0, 0, 20, 0, 0, 210); g.addColorStop(0, ab ? '#4ff0e0b0' : '#ffd58a50'); g.addColorStop(1, '#4ff0e000'); c.fillStyle = g; c.fillRect(-210, -210, 420, 420); }
    c.fillStyle = '#0a0410'; c.beginPath(); c.ellipse(0, 0, r, r * .8, 0, 0, TAU); c.fill();
    if (ab) { const a = Math.atan2(J.y - 20 - D_C.y - s.y, J.x - D_C.x - s.x), x = Math.cos(a) * 26, y = Math.sin(a) * 18; c.save(); c.beginPath(); c.ellipse(0, 0, r * .92, r * .7, 0, 0, TAU); c.clip(); c.fillStyle = '#f0c8e0'; c.fillRect(-r, -r, r * 2, r * 2); const g = c.createRadialGradient(x, y, 6, x, y, 58); g.addColorStop(0, '#ffe0f8'); g.addColorStop(.4, '#ff3ab0'); g.addColorStop(1, '#4a0840'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 56, 0, TAU); c.fill(); c.fillStyle = '#08020a'; c.beginPath(); c.ellipse(x, y, 12, 46, 0, 0, TAU); c.fill(); c.restore(); }
    else if (s.hp > 0) { c.fillStyle = '#4a2f48'; c.beginPath(); c.ellipse(0, 0, r * .94, r * .72, 0, 0, TAU); c.fill(); c.strokeStyle = '#150818'; c.lineWidth = 9; c.beginPath(); c.arc(0, -70, 108, .75, Math.PI - .75); c.stroke(); } else this.grietas(c, 90, 1, '#ff3ab080');
    if (s.arm > 0) { c.drawImage(Arte.g.u_escudo, -108, -108, 216, 216); this.grietas(c, 84, 1 - s.arm / s.armMax, '#1a0a08'); }
    if (s.golpe > .4) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,220,250,${s.golpe * .7})`; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
    if (act) { c.lineWidth = 11; c.strokeStyle = '#120609b0'; c.beginPath(); c.arc(0, 0, r + 26, 0, TAU); c.stroke(); c.strokeStyle = s.arm > 0 ? '#ffd58a' : ab ? '#4ff0e0' : '#8b7a88'; c.beginPath(); c.arc(0, 0, r + 26, -Math.PI / 2, -Math.PI / 2 + TAU * (s.arm > 0 ? s.arm / s.armMax : s.hp / s.max)); c.stroke(); } c.restore();
  },
  dibujarOfanim(c, x, y, e) { c.save(); c.translate(x, y); c.scale(e, e); c.translate(-O_CENTRO.x, -O_CENTRO.y); this.ofa.t = this.t; this.ofa.dibujar(c); c.restore(); },
  dibujar(c, visible) {
    if (this.dentro) return this.dibujarDentro(c, visible); const todo = this.muerto, v = this.invitado, t = this.t;
    if (todo) { const k = this.amanece; if (this.tMuerte > 2) this.dibujarOfanim(c, 1450, -2500 - (1 - k) * 3500, .42); }
    this.dibujarBoca(c);
    if (todo && this.estallo) { const k = clamp(1 - (this.tMuerte - 3.2) / 2.2, 0, 1), r = 400 + 2600 * (1 - k), g = c.createRadialGradient(D_C.x, D_C.y, 0, D_C.x, D_C.y, r); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ffd0f0a0'); g.addColorStop(1, '#ff6ad000'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k; c.fillStyle = g; c.fillRect(D_C.x - r, D_C.y - r, r * 2, r * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (v?.tipo === 'abrazo') { const k = suave(v.t / .9) * suave((7 - v.t) / .8), L = (x0, s, a) => { const X = D_C.x + s * Math.cos(a) * D_R, Y = D_C.y + Math.sin(a) * D_R; return [[x0, 500], [x0 + s * 200, -700], [lerp(x0, X + s * 520, k), lerp(200, -1900, k)], [lerp(x0, X + s * 160, k), lerp(300, Y, k)], [lerp(x0, X - s * 260, k), lerp(400, Y - 120, k)]].map(([x, y]) => ({ x, y: y + Math.sin(t * 2 + x) * 12 })); }; this.tentaculo(c, L(200, -1, .2)); this.tentaculo(c, L(2500, 1, .2)); this.tentaculo(c, L(-300, -1, -.7)); this.tentaculo(c, L(3000, 1, -.7)); }
    if (v?.tipo === 'mirada') this.dibujarOfanim(c, -900 - 1800 * suave(1 - v.t / .8), -4200, .62);
    if (this.relevo) { this.dibujarOfanim(c, 900, -5150, .5); const s = this.estacion(3); this.tentaculo(c, [[4300, -1500], [3700, -2600], [3300, -3900], [2750, -4650], [s.x - 20, s.y + 40]].map(([x, y]) => ({ x, y }))); c.save(); c.translate(2950, 0); this.tal.dibujar(c, () => true); c.restore(); }
    if (todo && this.tMuerte > 2) { c.save(); c.translate(2900, 0); this.tal.dibujar(c, () => true); c.restore(); const k = 1 - this.amanece; c.save(); c.translate(-2300, 200 + k * 2200); c.scale(1.15, 1.15); this.kra.dibujarPieza(c, Kraken.p.cabeza); c.restore(); for (const [x, s] of [[-3300, 1], [-1450, -1]]) this.tentaculo(c, [[x, 300 + k * 2000], [x + s * 60, -700 + k * 2000], [x - s * 80, -1500 + k * 2000], [x + s * 140, -2100 + k * 2000], [x + s * 20, -2600 + k * 2000]].map(([a, b], i) => ({ x: a + Math.sin(t * 1.5 + i) * 30, y: b }))); }
    if (this.fase !== 2 || this.suelo > .1 || this.relevo) { c.save(); if (this.fase > 1) c.translate(0, Math.sin(t) * 12); this.gol.dibujar(c, visible); c.restore(); }
    if (this.fase === 2 || this.relevo || (todo && this.tMuerte > 1.5)) this.que.partes.forEach(p => { if (visible(p.x, p.y, p.radio)) this.pintarAnillo(c, p); });
  },
  pintarAnillo(c, p) { const [x1, y1, x2, y2] = p.caja; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.e, 1); c.drawImage(this.que.tex[p.tipo === 'cabeza' && (this.embiste > 0 || J.cargando) ? 'abierta' : p.tipo], x1, y1, x2 - x1, y2 - y1); c.restore(); },
  dibujarDentro(c) {
    const g = Arte.g, t = this.t; D_SOPLOS.forEach(([x, y1, y2]) => { const L = y2 - y1; for (let k = 0; k < L / 62; k++) { const y = y2 - ((k * 62 + t * 340) % L), r = 62 + Math.sin(k * 1.7) * 20, a = t * 5 + k * 1.3; c.globalAlpha = .4 * Math.min(1, (y - y1) / 200); c.strokeStyle = k % 3 ? '#ffc8f4' : '#ffe2a0'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, r, 15, 0, a, a + 2.5); c.stroke(); } c.globalAlpha = 1; });
    // Los golpes de los aliados atraviesan las paredes
    for (const q of this.golpes) { const k = suave(q.t / .16) * suave((1.6 - q.t) / .5), s = q.lado; if (q.tipo === 'serpiente') { const u = q.t / 1.2; c.save(); c.globalAlpha = clamp(2 - u * 2, 0, 1); c.translate(q.x - 700 + u * 1400, 60 - Math.sin(u * Math.PI) * 330); c.rotate(-.5 + u); c.drawImage(this.que.tex.cabeza, -560, -520, 1080, 920); c.restore(); continue; }
      if (q.tipo === 'kraken') { const X = s * (1700 - 1250 * k); this.tentaculo(c, [[s * 2100, -300], [s * 1700, -900], [s * 1300, -1250], [X, -1230], [X - s * 220, -1160]].map(([x, y]) => ({ x, y }))); continue; }
      const P = q.tipo === 'talos' ? Talos.p : Goliat.p, X = s * (1900 - 1300 * k); c.save(); c.translate(X, D_N.y); c.rotate(s * Math.PI / 2); c.scale(1.25, 1.25); c.drawImage(P.antebrazoD.textura, -245, -200 - 560, 490, 855); c.drawImage(P.manoD.puno, -218, -135, 436, 473); c.restore(); }
    for (const p of this.islas) { const w = p.x2 - p.x1, x = (p.x1 + p.x2) / 2; c.drawImage(g.u_roca, x - w * .72, p.y - w * .22, w * 1.44, w * 1.05); c.drawImage(g.u_piedra, p.x1 - 6, p.y - 2, w + 12, 40); }
    const N = this.sellos[11], fin = this.activos()[0] === N, q = (fin ? 285 : 240) * (1 + Math.max(0, Math.sin(t * (fin ? 9 : 5))) ** 5 * .09);
    for (const s of this.sellos.slice(8, 11)) { c.strokeStyle = s.hp > 0 ? '#7a1040' : '#2a0a1a'; c.lineWidth = 34; c.beginPath(); c.moveTo(s.x, s.y); c.quadraticCurveTo((s.x + D_N.x) / 2 + Math.sin(t) * 30, (s.y + D_N.y) / 2 + 90, D_N.x, D_N.y); c.stroke(); if (s.hp > 0) { c.strokeStyle = '#ff5ac0'; c.lineWidth = 9; c.setLineDash([40, 60]); c.lineDashOffset = t * 160; c.stroke(); c.setLineDash([]); } }
    c.save(); c.translate(D_N.x, D_N.y); const h = c.createRadialGradient(0, 0, 40, 0, 0, 620); h.addColorStop(0, '#ff50c090'); h.addColorStop(1, '#ff50c000'); c.globalCompositeOperation = 'lighter'; c.fillStyle = h; c.fillRect(-620, -620, 1240, 1240); c.globalCompositeOperation = 'source-over'; c.save(); c.rotate(t * .4); c.drawImage(g.m_nucleo, -q, -q, 2 * q, 2 * q); c.restore();
    if (fin) { if (N.arm > 0) { c.drawImage(g.u_escudo, -170, -170, 340, 340); this.grietas(c, 135, 1 - N.arm / N.armMax, '#1a0a08'); } c.lineWidth = 11; c.strokeStyle = '#120609b0'; c.beginPath(); c.arc(0, 0, 205, 0, TAU); c.stroke(); c.strokeStyle = N.arm > 0 ? '#ffd58a' : '#4ff0e0'; if (N.arm <= 0) { c.setLineDash([32, 20]); c.lineDashOffset = -t * 80; } c.beginPath(); c.arc(0, 0, 205, -Math.PI / 2, -Math.PI / 2 + TAU * (N.arm > 0 ? N.arm / N.armMax : 1)); c.stroke(); c.setLineDash([]); } c.restore();
    for (const s of this.sellos.slice(8, 11)) { c.save(); c.translate(s.x, s.y); if (s.hp > 0) { const e = 120 + Math.sin(t * 6 + s.x) * 8; c.rotate(-t * .5); c.drawImage(g.m_nucleo, -e, -e, 2 * e, 2 * e); } c.restore(); if (s.hp > 0) this.dibujarSello(c, s); }
  },
  haz(c, ang, k) { const o = this.boquete(), L = 4500; c.save(); c.translate(o.x, o.y); c.rotate(ang); if (k < 1) { c.strokeStyle = k > .5 ? '#ff3b6e' : '#f0b0ff'; c.lineWidth = 5 + k * 7; c.globalAlpha = .8; c.setLineDash([46, 26]); c.lineDashOffset = -this.t * 340; c.beginPath(); c.moveTo(120, 0); c.lineTo(L, 0); c.stroke(); c.setLineDash([]); } else { c.globalCompositeOperation = 'lighter'; for (const [w, col] of [[110, '#a020ff50'], [66, '#ff4ac0b0'], [26, '#fff']]) { const e = w * (1 + Math.sin(this.t * 60) * .12); c.fillStyle = col; c.beginPath(); c.moveTo(60, -e * .3); c.lineTo(340, -e / 2); c.lineTo(L, -e / 2); c.lineTo(L, e / 2); c.lineTo(340, e / 2); c.lineTo(60, e * .3); c.fill(); } } c.restore(); },
  dibujarFrente(c) {
    const a = this.ataque, v = this.invitado, t = this.t; if ((a?.tipo === 'rayo' || a?.tipo === 'barrido') && a.ang !== undefined && !a.fin && a.t < (a.tipo === 'barrido' ? 3.6 : 99)) this.haz(c, a.ang, a.brilla ? 1 : a.fijo ? .8 : a.tipo === 'barrido' ? clamp(a.t, .1, .9) : .2);
    if (v?.tipo === 'mirada' && v.t > 1.2 && v.t < 2.8) { c.save(); c.translate(-900, -4200); c.rotate(Math.atan2(D_C.y + 4200, D_C.x + 900)); c.globalCompositeOperation = 'lighter'; const L = Math.hypot(D_C.y + 4200, D_C.x + 900); for (const [w, col] of [[230, '#ff9a2a50'], [130, '#ffd24ab0'], [50, '#fff']]) { const e = w * (1 + Math.sin(t * 50) * .1); c.fillStyle = col; c.fillRect(90, -e / 2, L - 90, e); } c.restore(); }
    for (const q of this.orbes) { const r = 30 + Math.sin(t * 12 + q.x) * 3, g = c.createRadialGradient(q.x, q.y, 2, q.x, q.y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ff6ad0'); g.addColorStop(1, '#a020ff00'); c.fillStyle = g; c.fillRect(q.x - r, q.y - r, r * 2, r * 2); }
    for (const q of this.aros) { c.globalCompositeOperation = 'lighter'; for (const [w, k] of [[50, '#a020ff50'], [26, '#ff4ac0b0'], [8, '#fff']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.arc(D_N.x, D_N.y, q.r, 0, TAU); c.stroke(); } c.globalCompositeOperation = 'source-over'; }
    if (this.mano === 'lista' && J.modo === 'montado' && !this.tiro) { const o = this.objetivo(); if (o) { c.strokeStyle = this.abierto(o.s) ? '#4ff0e0' : '#ffd58a'; c.lineWidth = 6; c.setLineDash([30, 22]); c.lineDashOffset = -t * 260; c.beginPath(); c.moveTo(J.x, J.y - 20); c.quadraticCurveTo((J.x + o.p.x) / 2, (J.y + o.p.y) / 2 - 150, o.p.x, o.p.y); c.stroke(); c.setLineDash([]); } }
    if (this.fase === 2 && !this.relevo && !this.muerto) { c.strokeStyle = '#fff3dc'; c.globalAlpha = .55; c.lineWidth = 5; c.beginPath(); c.arc(J.x, J.y - 20, 58, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    const r = this.relevo; if (r && !r.vuela && r.aro !== undefined && (r.i || r.t > 1.3)) { const bien = r.aro < .3; c.lineWidth = 9; c.strokeStyle = '#fff3dc'; c.beginPath(); c.arc(J.x, J.y - 20, 62, 0, TAU); c.stroke(); c.strokeStyle = bien ? '#4ff0e0' : '#ff9a5a'; c.lineWidth = 12; c.beginPath(); c.arc(J.x, J.y - 20, 62 + r.aro * 330, 0, TAU); c.stroke(); }
  },
  dibujarDecorado() {},
  dibujarHud(c, W, H) {
    if (this.fundido > 0) { c.fillStyle = this.muerto ? '#fff' : '#0a0208'; c.globalAlpha = Math.min(1, this.fundido); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (Juego.estado !== 'juego' || this.relevo) return; const tac = Tactil.activo, w = tac ? 150 : 210, x = tac ? W / 2 - w / 2 : 27, y = tac ? 66 : 27, ll = this.furia >= 1; barra(c, x, y, w, 9, this.furia, ll ? '#fff3a8' : '#c98aff'); if (!tac) texto(c, `${ll ? 'F: ' : ''}${this.aliado()}`, x, y + 30, 18, 'left', ll ? '#fff3a8' : '#c9a8d8');
  },
  encuadre(z, o) {
    if (this.relevo) { o.x = lerp(J.x, D_C.x, .4); o.y = lerp(J.y, D_C.y, .35); return z * .2; }
    if (this.dentro) { o.x = lerp(o.x, D_N.x, .5); o.y = lerp(o.y, D_N.y, .55); return z * .47; }
    if (this.fase === 2) { o.x = lerp(J.x + this.vq.x * .25, D_C.x, .42); o.y = lerp(J.y + this.vq.y * .2, D_C.y, .4); return z * .25; }
    if (J.modo === 'montado') { o.x = lerp(J.x, D_C.x, .5); o.y = lerp(J.y, D_C.y, .5); return z * .36; } if (J.parte === this.corona) return z * .72; if (this.ataque || this.mano === 'baja') { o.y -= 90; return z * .6; } return z * .72;
  },
  camTitulo(W, H) { const z = H / 2700; return { z, x: D_C.x - W / z * .2, y: D_C.y + 60 }; },
  camIntro(t) { const k = suave((t - .4) / 2.6), q = suave((t - 5) / 1.4); cam.z *= lerp(.42, 1, q); return { x: lerp(lerp(-300, D_C.x, k), J.x, q), y: lerp(lerp(-1400, D_C.y, k), -200, q) }; },
});
COLOSOS.push(Devorador);
