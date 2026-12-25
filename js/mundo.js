// Escenario, partículas, cuervos, escombros y proyectiles
const LIMITE = 3000;
// Los datos de cada etapa vienen de G.nivel
let PLATAFORMAS = [], CATAPULTAS = [];
function cargarPlataformas(n) { PLATAFORMAS = n.plataformas.map(([x1, x2, y, oculta]) => ({ x1, x2, y, oculta })); CATAPULTAS = n.catapultas; }
function cargarNivel(n) { cargarPlataformas(n); Arte.tintar(n.paleta); }
const catapultaCerca = () => J.y > -30 ? CATAPULTAS.find(x => Math.abs(J.x - x) < 80) : undefined;

const M = {
  part: [], ondas: [], rocas: [], cuervos: [], tiros: [], panes: [], tCuervo: 5,
  reiniciar() {
    Object.assign(this, { part: [], ondas: [], rocas: [], cuervos: [], tiros: [], tCuervo: 5 });
    this.panes = G.nivel.panes.map(([x, y]) => ({ x, y, t: 0, fijo: true }));
  },
  actualizar(dt) {
    for (const p of this.part) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= 1 - p.f * dt; if (p.f) p.vy *= 1 - p.f * dt; }
    this.part = this.part.filter(p => p.t < p.vida);
    if (this.part.length > 700) this.part.splice(0, this.part.length - 700);

    for (const o of this.ondas) {
      o.t += dt; o.x += o.d * (430 + G.fase * 45) * dt;
      if (Math.random() < .5) polvo(o.x, 0, 1, .7);
      if (!o.dio && Math.abs(J.x - o.x) < 26 && J.y > -48 && J.modo !== 'agarre' && J.modo !== 'cornisa') { o.dio = true; golpearDavid(19, o.x); }
    }
    this.ondas = this.ondas.filter(o => o.t < 1.7);

    for (const e of this.rocas) {
      e.vy += e.g * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt; e.t = (e.t || 0) + dt;
      if (e.grande && Math.random() < .7) polvo(e.x, e.y, 1, .5);
      if (Math.hypot(J.x - e.x, J.y - 20 - e.y) < e.r * .85 + 14 && golpearDavid(e.dano || (e.grande ? 28 : 10), e.x, e.grande)) romperRoca(e);
      else if (e.y > -e.r * .4 && e.vy > 0) romperRoca(e);
    }
    this.rocas = this.rocas.filter(e => !e.roto && e.t < 6);

    this.moverCuervos(dt);
    this.tiros.forEach(p => this.moverTiro(p, dt));
    this.tiros = this.tiros.filter(p => !p.fin);

    for (const p of this.panes) {
      if (p.t > 0) { p.t -= dt; continue; }
      if (!p.fijo) { p.y = Math.min(p.y + 130 * dt, -2); p.edad = (p.edad || 0) + dt; }
      if (J.hp < 100 && Math.hypot(J.x - p.x, J.y - 15 - p.y) < (G.radioPan || 38)) { J.hp = Math.min(100, J.hp + 20); p.t = 40; p.usado = true; Sonido.tocar('cura'); chispas(p.x, p.y - 10, '#ffd58a', 12); }
    }
    this.panes = this.panes.filter(p => p.fijo || (!p.usado && p.edad < 14));
  },
  llamarCuervo() {
    if (this.cuervos.length >= (G.nivel.maxAves || G.fase + 2)) return;
    const s = Math.random() < .5 ? -1 : 1; this.cuervos.push({ x: J.x + s * 850, y: J.y - 350, vx: 0, vy: 0, t: azar(0, 2), a: azar(0, 6) }); Sonido.tocar('cuervo');
  },
  moverCuervos(dt) {
    if (G.fase > 1 && !G.nivel.sinAves && !G.muerto && J.y < -900 && (this.tCuervo -= dt) <= 0) { this.tCuervo = G.nivel.tAves || (G.fase === 3 ? 4.5 : 6); this.llamarCuervo(); }
    for (const q of this.cuervos) {
      q.t += dt; q.a += dt * 14;
      const picando = q.t % 3.2 > 2.2, d = Math.hypot(J.x - q.x, J.y - 20 - q.y) || 1;
      if (picando && !q.antes) Sonido.tocar('cuervo');
      q.antes = picando;
      const ox = picando ? J.x : J.x + Math.cos(q.t * 1.3 + q.a * .02) * 270, oy = picando ? J.y - 20 : J.y - 210 + Math.sin(q.t * 2) * 60;
      const v = picando ? 500 : 280, od = Math.hypot(ox - q.x, oy - q.y) || 1;
      q.vx = acercar(q.vx, (ox - q.x) / od * v, 3, dt); q.vy = acercar(q.vy, (oy - q.y) / od * v, 3, dt);
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (picando && d < 28 && golpearDavid(10, q.x)) { q.t = 0; J.est = Math.max(0, J.est - 12); }
    }
    this.cuervos = this.cuervos.filter(q => !q.muerto && !G.muerto);
  },
  matarCuervo(q) {
    q.muerto = true; chispas(q.x, q.y, '#26112a', 16); Sonido.tocar('cuervo');
    if (Math.random() < .5) this.panes.push({ x: q.x, y: q.y, t: 0 });
  },
  moverTiro(p, dt) {
    const x0 = p.x, y0 = p.y;
    p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.ang = Math.atan2(p.vy, p.vx);
    const toca = (x, y, r) => distSegmento(x, y, x0, y0, p.x, p.y) < r;
    for (const q of this.cuervos) if (!q.muerto && toca(q.x, q.y, 26)) { this.matarCuervo(q); if (p.tipo === 'honda') { p.fin = true; return; } }
    for (const e of this.rocas) if (!e.roto && toca(e.x, e.y, e.r + 8)) { if (!e.grande || p.tipo === 'honda') romperRoca(e); p.fin = true; return; }
    for (const s of G.activos()) {
      const q = G.posSello(s);
      if (toca(q.x, q.y, s.r + (s.arm > 0 ? 14 : 6))) { if (p.tipo === 'honda') impactoPiedra(p); G.herir(s, p.dano, p.tipo, p.carga); p.fin = true; return; }
    }
    // La "mecha" es el tiempo hasta el punto apuntado: ahí el proyectil se clava en el cuerpo
    if (p.t >= p.mecha && !p.paso) {
      p.paso = true;
      const c = G.parteEn(p.x, p.y);
      if (c && !G.muerto) {
        p.fin = true;
        if (p.tipo === 'arco') clavarFlecha(c, p);
        else impactoPiedra(p);
        return;
      }
    }
    if (p.tipo === 'honda') particula(x0, y0, 0, 0, 3 + p.carga * 4, p.carga > .95 ? '#ffc25a' : '#d8c4b0', .28, 0, 0, .7);
    if (p.y > 0) { p.fin = true; if (p.tipo === 'honda') impactoPiedra(p); else polvo(p.x, 0, 3, .5); }
    if (p.t > 5) p.fin = true;
  },

  dibujarFondo(c, W, H, cam) {
    if (G.dibujarFondo?.(c, W, H)) return;
    const alt = clamp(-cam.y / 3000, 0, 1), z = Math.min(1, cam.z / 1.3), P = G.nivel.paleta, k = P.cielo, g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, alt > .5 ? k[1] : k[0]); g.addColorStop(.38, k[2]); g.addColorStop(.62, k[3]); g.addColorStop(1, k[4]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const px = f => -cam.x * f, base = H * .56 - cam.y * .1 * z, sx = W * .22 + px(.015), sy = H * .4 - cam.y * .05, s = c.createRadialGradient(sx, sy, 4, sx, sy, H * .75);
    s.addColorStop(0, '#fffbe6'); s.addColorStop(.055, '#fff3c4'); s.addColorStop(.075, '#ffd98ac0'); s.addColorStop(.3, '#ffb86a50'); s.addColorStop(1, '#ff9a5a00'); c.fillStyle = s; c.fillRect(0, 0, W, H); G.dibujarCielo?.(c, W, H, sx, sy);
    for (let i = 0; i < 10; i++) {
      const w = 340 + (i * 137) % 420, per = W + 900, x = (((i * 397 + G.t * (3 + i % 3 * 2) + px(.04 + i % 3 * .025)) % per) + per) % per - 700, y = ((i * 211) % H) * .85 - cam.y * .03 - 150;
      c.globalAlpha = .55 + (i % 3) * .18; c.drawImage(Arte.nubes[i % 4], x, y, w, w * .4);
    }
    c.globalAlpha = 1;
    [[.04, .52, -.24], [.08, .62, -.1], [.15, .72, .06]].forEach(([f, e, dy], n) => {
      const im = Arte.montes[n], h = H * e * .75, w = im.width * h / im.height, y = base + H * dy; let x = px(f) % w; if (x > 0) x -= w;
      for (; x < W; x += w - 1) c.drawImage(im, x, y, w, h);
      const b = c.createLinearGradient(0, y + h * .3, 0, y + h); b.addColorStop(0, P.montes[n][0] + '00'); b.addColorStop(1, P.montes[n][0]); c.fillStyle = b; c.fillRect(0, y + h * .3, W, H);
    });
  },
  dibujarSuelo(c, v) {
    if (G.dibujarSuelo && G.dibujarSuelo(c, v) !== false) return;
    c.fillStyle = G.nivel.paleta.fondo; c.fillRect(v.x1 - 10, 200, v.x2 - v.x1 + 20, Math.max(400, v.y2));
    const im = Arte.suelo, w = im.width / RS, h = im.height / RS;
    for (let x = Math.floor(v.x1 / w) * w; x < v.x2; x += w) c.drawImage(im, x, -46, w + 1, h);
    const g = c.createLinearGradient(0, -60, 0, -20); g.addColorStop(0, G.nivel.paleta.borde); g.addColorStop(1, G.nivel.paleta.borde + '00'); c.fillStyle = g; c.fillRect(v.x1, -47, v.x2 - v.x1, 30);
  },
  dibujarRuinas(c, v) {
    for (const [x1, x2, al] of G.nivel.columnas) {
      if (x2 < v.x1 || x1 > v.x2) continue;
      for (let x = x1; x < x2; x += 95) { const h = -al - ((x * 13) % 90 + 90) % 90; for (let y = 0; y < h; y += 200) c.drawImage(Arte.g.u_columna, 0, y ? 40 : 0, 125, y ? 480 : 520, x - 10, -h + y, 60, Math.min(212, h - y + 4)); }
    }
    G.dibujarDecorado?.(c);
    for (const p of PLATAFORMAS) if (!p.oculta) c.drawImage(Arte.g.u_piedra, p.x1 - 6, p.y - 2, p.x2 - p.x1 + 12, 40);
    for (const x of CATAPULTAS) {
      c.save(); c.translate(x, 4); c.drawImage(Arte.g.u_catapulta, -65, -80, 130, 84);
      c.save(); c.translate(4, -64); c.rotate(J.modo === 'lanzado' && J.ox === x ? -1.9 : -.05); c.drawImage(Arte.g.u_palanca, -20, -18, 120, 36); c.restore();
      if (catapultaCerca() === x) { c.fillStyle = '#fff3dc'; c.strokeStyle = '#1a0a12'; c.lineWidth = 4; c.font = '800 16px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; const t = J.hito ? (Tactil.activo ? 'Catapulta: vuelve a tu estandarte' : 'E: volver a tu estandarte') : 'Planta antes tu estandarte en una cornisa'; c.strokeText(t, 0, -110); c.fillText(t, 0, -110); }
      c.restore();
    }
  },
  dibujar(c) {
    for (const p of this.panes) if (p.t <= 0) { const y = p.y - 14 + Math.sin(G.t * 3) * 3, g = c.createRadialGradient(p.x, y, 2, p.x, y, 28); g.addColorStop(0, '#ffe9a8b0'); g.addColorStop(1, '#ffe9a800'); c.fillStyle = g; c.fillRect(p.x - 28, y - 28, 56, 56); c.drawImage(Arte.g.u_pan, p.x - 19, y - 14, 38, 28); }
    for (const e of this.rocas) dibujarRoca(c, e.x, e.y, e.r, e.rot);
    for (const o of this.ondas) { const a = 1 - o.t / 1.7, g = c.createLinearGradient(0, -50, 0, 4); g.addColorStop(0, `rgba(255,214,160,0)`); g.addColorStop(1, `rgba(190,120,84,${a * .95})`); c.fillStyle = g; c.beginPath(); c.moveTo(o.x - o.d * 60, 4); c.quadraticCurveTo(o.x - o.d * 6, -12, o.x + o.d * 4, -50); c.quadraticCurveTo(o.x + o.d * 34, -28, o.x + o.d * 28, 4); c.fill(); }
    for (const q of this.cuervos) { c.save(); c.translate(q.x, q.y); c.scale(q.vx < 0 ? -1 : 1, 1); c.rotate(clamp(q.vy / 900, -.5, .5)); const f = [0, 1, 2, 3, 2, 1][Math.floor(q.a / 1.05) % 6]; c.drawImage(G === Goliat ? Arte.g['u_cuervo' + f] : Arte.aves[f], -42, -36, 76, 67); c.restore(); }
    for (const p of this.tiros) { c.save(); c.translate(p.x, p.y); c.rotate(p.tipo === 'arco' ? p.ang : p.t * 18); if (p.tipo === 'arco') dibujarFlecha(c); else c.drawImage(Arte.g.u_guijarro, -10, -10, 20, 20); c.restore(); }
    // Marcas de peligro
    const a = G.ataque;
    if (a?.x !== undefined && !a.hecho) {
      if (a.tipo === 'agarron' && a.t > .3) mensaje('¡Quiere atraparte! Rueda con Shift', .2);
      const mano = !['garrotazo', 'pisoton', 'coletazo', 'golpe'].includes(a.tipo), p = clamp(a.t / 1.5, 0, 1), cerca = mano ? a.t > .95 : a.t > .85;
      c.strokeStyle = cerca ? '#ff2d2d' : '#fff3dc'; c.lineWidth = 5; c.fillStyle = '#e0322b44'; c.beginPath();
      if (mano) { c.arc(a.x, a.y, 105, 0, TAU); c.fill(); c.setLineDash([22, 14]); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(a.x, a.y, 105 * (1 - p) + 8, 0, TAU); c.stroke(); }
      else { c.ellipse(a.x, a.yo || 0, 165, 24, 0, 0, TAU); c.fill(); c.setLineDash([22, 14]); c.stroke(); c.setLineDash([]); }
    }
  },
  dibujarParticulas(c) {
    for (const p of this.part) { c.globalAlpha = (1 - p.t / p.vida) * p.a; if (p.crece) { const r = p.r * (1.5 + p.t * 3); c.drawImage(Arte.humo[p.col === '#e8b08a' ? 0 : 1], p.x - r, p.y - r, r * 2, r * 2); continue; } c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r * (p.crece ? 1 + p.t * 2 : 1 - p.t / p.vida * .6), 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
  // Jirones de nube por delante del cuerpo: dan sensación de altura
  dibujarBruma(c, v) {
    if (G.dentro) return;
    for (let i = 0; i < 8; i++) {
      const y = -1150 - i * 260, w = 330 + i % 3 * 90, x = ((i * 733 + G.t * (14 + i * 3)) % 4200) - 2100;
      if (x + w < v.x1 || x - w > v.x2 || y + 90 < v.y1 || y - 90 > v.y2) continue;
      c.globalAlpha = .4; c.drawImage(Arte.nubes[i % 4], x - w, y - 130, w * 2, 260); c.globalAlpha = 1;
    }
  },
};

const particula = (x, y, vx, vy, r, col, vida, g = 0, f = 0, a = 1, crece = false) => M.part.push({ x, y, vx, vy, r, col, vida, g, f, a, crece, t: 0 });
function polvo(x, y, n, e = 1) { for (let i = 0; i < n; i++) particula(x + azar(-60, 60) * e, y, azar(-230, 230) * e, azar(-170, -10) * e, azar(8, 26) * e, i % 2 ? '#e8b08a' : '#b4705f', azar(.5, 1.3), 0, 2, .55, true); }
function chispas(x, y, col, n) { for (let i = 0; i < n; i++) { const a = azar(0, TAU), v = azar(60, 200 + n * 6); particula(x, y, Math.cos(a) * v, Math.sin(a) * v, azar(2, 6), col, azar(.25, .9), 500); } }
function onda(x, d) { M.ondas.push({ x, d, t: 0 }); }
// Piedras que saltan del suelo cuando Goliat lo golpea
function salpicar(x, n) { for (let i = 0; i < n; i++) M.rocas.push({ x: x + azar(-60, 60), y: -25, vx: (i % 2 ? 1 : -1) * azar(160, 620), vy: azar(-950, -560), g: 1300, r: azar(13, 21), rot: 0, vr: azar(-9, 9) }); }
function dibujarRoca(c, x, y, r, rot) { const e = r * 1.42; c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(Arte.g.u_roca, -e, -e, e * 2, e * 2); c.restore(); }
function romperRoca(e) {
  e.roto = true; chispas(e.x, e.y, '#b08a72', e.grande ? 30 : 9); polvo(e.x, e.y, e.grande ? 16 : 3, e.grande ? 1 : .5);
  if (e.grande) { sacudirCamara(16); Sonido.tocar('golpe'); for (let i = 0; i < 4; i++) M.rocas.push({ x: e.x, y: Math.min(e.y, -30), vx: azar(-380, 380), vy: azar(-560, -260), g: 1300, r: azar(11, 16), rot: 0, vr: azar(-9, 9) }); }
}
// Pedrada de David: golpe seco, esquirlas y un instante de pausa
function impactoPiedra(p) {
  const k = p.carga; Sonido.tocar(k > .6 ? 'pedrada' : 'clavar'); chispas(p.x, p.y, '#e0c0a0', 8 + k * 16); polvo(p.x, p.y, 3 + k * 7, .35 + k * .3);
  particula(p.x, p.y, 0, 0, 16 + k * 26, '#fff0cc', .12, 0, 0, .9); sacudirCamara(3 + k * 7); if (k > .9) Juego.pausa = .05;
  particula(p.x, p.y, -p.vx * .18 + azar(-60, 60), -260, 6, '#8a7468', .8, 1300);
}
function dibujarFlecha(c) { c.drawImage(Arte.g.u_flecha, -41, -4.4, 52, 8.5); }
// Una flecha bien cargada sirve de peldaño
function clavarFlecha(c, p) {
  Sonido.tocar('clavar'); chispas(p.x, p.y, '#c98263', 6);
  const f = { x: c.lx, y: c.ly, ang: p.ang - c.parte.rot };
  c.parte.clavadas.push(f);
  if (p.carga > .5) {
    const d = Math.cos(p.ang) < 0 ? 1 : -1, a = aLocal(c.parte, p.x + d * 44, p.y), b = aLocal(c.parte, p.x - d * 10, p.y), [i, k] = a.x < b.x ? [a, b] : [b, a];
    f.ang = (d > 0 ? Math.PI : 0) - c.parte.rot;
    f.cornisa = { x1: i.x, y1: i.y, x2: k.x, y2: k.y, estilo: 'flecha' };
    c.parte.cornisas.push(f.cornisa);
  }
  // Máximo 12 flechas clavadas en total
  M.orden = (M.orden || []).filter(o => o.parte.clavadas.includes(o.f)); M.orden.push({ parte: c.parte, f });
  if (M.orden.length > 12) { const o = M.orden.shift(); quitarFlecha(o.parte, o.f); }
}
function quitarFlecha(parte, f) {
  parte.clavadas = parte.clavadas.filter(q => q !== f);
  parte.cornisas = parte.cornisas.filter(q => q !== f.cornisa);
}
