// David: 2 metros (40 px). Modos: aire, suelo, cornisa, agarre, lanzado. (x, y) son los pies.
const ARMAS = ['espada', 'honda', 'arco'];
const T = {}; // teclas pulsadas
const Raton = { x: 0, y: 0, boton: false };

const J = {
  reiniciar(conservar) {
    const hito = conservar ? this.hito : null;
    Object.assign(this, {
      x: G.nivel.x0, y: 0, vx: 0, vy: 0, modo: 'suelo', parte: null, lx: 0, ly: 0, cornisa: null, plat: null, hp: 100, est: 100, agotado: false,
      arma: this.arma || 0, carga: 0, cargando: false, cd: 0, inv: 1, dir: -1, rodar: 0, rx: 0, ry: 0, cdRodar: 0, pausa: 0, coyote: 0, tajo: 0, angTajo: 0,
      paso: 0, planea: false, saltoPrev: false, rodarPrev: false, hito, capa: Array.from({ length: 7 }, (_, i) => ({ x: G.nivel.x0, y: -34 + i * 4 })), aim: -Math.PI, tLanz: 0, combo: 0, tCombo: 0, tirado: 0, fuga: 0, prevT: 0, rot: 0, ani: null,
    });
  },
  soltar(vx = 0, vy = 0, pausa = .25) { this.modo = 'aire'; this.parte = this.cornisa = this.plat = null; this.vx = vx; this.vy = vy; this.pausa = pausa; },
  fijar(parte, x, y) { const l = aLocal(parte, x, y); this.parte = parte; this.lx = l.x; this.ly = l.y; },
  agarrar(c) { this.modo = 'agarre'; this.parte = c.parte; this.lx = c.lx; this.ly = c.ly; this.cornisa = this.plat = null; this.vx = this.vy = 0; },
  pisar(parte, k, lx, corriendo = false) {
    if (this.modo === 'aire' && this.vy > 500) polvo(this.x, this.y, 3, .4);
    this.modo = 'cornisa'; this.parte = parte; this.cornisa = k; this.lx = clamp(lx, k.x1, k.x2); this.vy = 0; this.pausa = .16;
    if (!G.sinHito && k.estilo !== 'flecha' && !(this.hito && this.y > this.hito.alt - (corriendo ? 260 : 60)) && !/garrote|mano/.test(parte.tipo)) {
      this.hito = { parte, k, lx: this.lx, alt: this.y }; Sonido.tocar('bandera');
    }
  },

  // Dirección y objetivo del disparo
  punteria() {
    const c = { x: this.x, y: this.y - 24 };
    if (T.KeyJ || this.autoAim) {
      const cand = [...G.activos().map(s => ({ ...G.posSello(s), duro: s.arm > 0 && this.arma !== 1 })), ...M.cuervos].map(o => ({ x: o.x, y: o.y, d: Math.hypot(o.x - c.x, o.y - c.y) + (o.duro ? 450 : 0) })).sort((a, b) => a.d - b.d)[0];
      return cand && cand.d < 900 ? cand : { x: c.x + this.dir * 300, y: c.y - 60 };
    }
    if (Tactil.mira) return { x: c.x + Tactil.mira.x, y: c.y + Tactil.mira.y };
    return pantallaAMundo(Raton.x, Raton.y);
  },
  trayectoria() {
    const o = this.punteria(), c = { x: this.x, y: this.y - 26 }, honda = this.arma === 1, k = this.carga;
    let dx = o.x - c.x, dy = o.y - c.y; const d = Math.hypot(dx, dy) || 1, al = Math.min(d, honda ? 520 + 330 * k : 600 + 450 * k);
    dx *= al / d; dy *= al / d;
    const v = honda ? 950 + 650 * k : 900 + 700 * k, g = honda ? 900 : 500, t = Math.max(.03, al / v);
    return { x: c.x, y: c.y, vx: dx / t, vy: dy / t - .5 * g * t, g, mecha: t };
  },
  armas(dt) {
    this.cd -= dt; this.tajo = Math.max(0, this.tajo - dt * 8);
    const pulsa = Raton.boton || T.KeyJ, o = this.punteria();
    this.aim = Math.atan2(o.y - (this.y - 26), o.x - this.x);
    if (pulsa || this.cargando) this.dir = Math.cos(this.aim - this.rot) < 0 ? -1 : 1;
    this.tCombo -= dt;
    if (this.arma === 0) {
      this.cargando = false; this.carga = 0;
      if (!pulsa || this.cd > 0) return;
      // Tajos muy rápidos; cada cuarto golpe es un remate más fuerte y amplio
      this.combo = this.tCombo > 0 ? (this.combo + 1) % 4 : 0; this.tCombo = .5; const remate = this.combo === 3; this.remate = remate;
      this.cd = remate ? .24 : .12; this.tajo = 1; this.angTajo = this.aim; this.lado = -(this.lado || 1); Sonido.tocar('espada');
      const cx = this.x, cy = this.y - 22, cerca = (x, y, r) => Math.hypot(x - cx, y - cy) < r;
      for (const s of G.activos()) { const p = G.posSello(s); if (cerca(p.x, p.y, s.r + (remate ? 80 : 60))) { G.herir(s, remate ? 22 : 9, 'espada', 1); if (remate) { Juego.pausa = .045; sacudirCamara(5); } break; } }
      M.cuervos.forEach(q => cerca(q.x, q.y, 80) && M.matarCuervo(q));
      M.rocas.forEach(e => !e.grande && cerca(e.x, e.y, 76) && romperRoca(e));
      return;
    }
    if (pulsa && this.cd <= 0) { this.autoAim = !!T.KeyJ; this.cargando = true; this.carga = Math.min(1, this.carga + dt / (this.arma === 1 ? .5 : .38)); }
    else if (this.cargando) {
      const honda = this.arma === 1, t = this.trayectoria();
      M.tiros.push({ ...t, tipo: ARMAS[this.arma], t: 0, carga: this.carga, ang: this.aim, dano: honda ? 14 + 32 * this.carga : 9 + 22 * this.carga });
      Sonido.tocar(honda ? 'piedra' : 'flecha'); this.cargando = this.autoAim = false; this.carga = 0; this.cd = .08;
    }
  },

  actualizar(dt) {
    const dx = (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), dy = (T.KeyS || T.ArrowDown ? 1 : 0) - (T.KeyW || T.ArrowUp ? 1 : 0);
    const salta = T.Space && !this.saltoPrev, rueda = (T.ShiftLeft || T.ShiftRight) && !this.rodarPrev;
    this.saltoPrev = T.Space; this.rodarPrev = T.ShiftLeft || T.ShiftRight;
    this.inv -= dt; this.pausa -= dt; this.cdRodar -= dt; this.rodar -= dt; this.planea = false;
    if (dx) this.dir = dx;

    if (this.modo === 'preso') return this.forcejear(dt);
    if (this.modo === 'lanzado') return this.volar(dt);
    if (this.modo === 'montado') { G.montado(dt, dx, dy, salta, rueda); if (this.modo === 'montado') { this.est = Math.min(100, this.est + 40 * dt); if (!G.muerto && !G.relevo) this.armas(dt); this.moverCapa(dt); } return; }
    if (rueda && this.cdRodar <= 0 && this.est > 12 && !this.agotado) {
      this.rodar = .24; this.cdRodar = .55; this.est -= 12; this.inv = Math.max(this.inv, .3);
      const l = Math.hypot(dx, dy) || 1; this.rx = dx || dy ? dx / l : this.dir; this.ry = dy / l; Sonido.tocar('salto');
    }
    if (this.modo !== 'anillo') this.rot = 0;
    if (this.modo === 'anillo') G.andar(dt, dx, dy, salta);
    else if (this.modo === 'agarre') this.trepar(dt, dx, dy, salta);
    else if (this.modo === 'aire') this.caer(dt, dx, dy);
    else this.caminar(dt, dx, dy, salta);

    if (this.modo !== 'agarre') this.est = Math.min(100, this.est + (this.modo === 'aire' ? (this.planea ? -9 : 0) : 48) * dt);
    if (this.est <= 0) { this.est = 0; this.agotado = true; }
    if (this.est > 28) this.agotado = false;
    this.x = clamp(this.x, -LIMITE, LIMITE);
    if (!G.muerto) this.armas(dt); else this.cargando = false;
    this.moverCapa(dt);
  },

  caminar(dt, dx, dy, salta) {
    const v = this.rodar > 0 ? this.rx * 560 : dx * (this.cargando ? 190 : 295);
    this.vx = this.rodar > 0 ? v : acercar(this.vx, v, 16, dt); this.paso += Math.abs(this.vx) * dt * .045;
    if (this.modo === 'cornisa') {
      const p = this.parte, k = this.cornisa;
      if (!p.cornisas.includes(k) || Math.cos(p.rot) < .55) { const c = G.vecina && !this.agotado && G.parteEn(this.x, this.y + 14, p); return c ? this.agarrar(c) : this.soltar(0, 0, 0); }
      this.lx += this.vx * dt;
      const f = (this.lx - k.x1) / (k.x2 - k.x1 || 1);
      this.ly = lerp(k.y1, k.y2, clamp(f, 0, 1));
      const w = aMundo(p, this.lx, this.ly); this.x = w.x; this.y = w.y;
      const q = (f < 0 || f > 1) && G.vecina?.(p, f > 1 ? 1 : -1);
      if (q && !salta) { // del lomo de un anillo al siguiente; si es muy empinado, se agarra solo
        if (Math.cos(q.rot) > .62) return this.pisar(q, q.cornisas[0], aLocal(q, this.x, this.y).x, true);
        const c = !this.agotado && G.parteEn(this.x, this.y + 20, q); if (c) return this.agarrar(c);
      }
      if (f < 0 || f > 1) { this.soltar(this.vx, 0, 0); this.coyote = .1; return; }
      if (G.temblor > .5) { mensaje(`¡${G.nombre} te ha sacudido! Cuélgate con W cuando ruja`, 2); return this.soltar(azar(-420, 420), -430, .35); }
    } else {
      this.x += this.vx * dt;
      const p = this.plat; this.y = p ? p.y : 0;
      if (p && (this.x < p.x1 - 6 || this.x > p.x2 + 6)) { this.soltar(this.vx, 0, 0); this.coyote = .1; return; }
    }
    if (salta) { this.soltar(this.vx, -590, .22); Sonido.tocar('salto'); return; }
    if (dy && this.pausa <= 0 && !this.agotado) {
      const c = G.parteEn(this.x, this.y - 20 + (dy > 0 ? 30 : -4), this.parte);
      if (c && !(dy > 0 && this.modo === 'suelo')) return this.agarrar(c);
      if (dy > 0 && (this.plat || this.modo === 'cornisa')) { this.y += 6; this.soltar(this.vx, 60, .1); }
    }
  },
  caer(dt, dx, dy) {
    const p0 = { x: this.x, y: this.y };
    this.coyote -= dt;
    if (T.Space && this.coyote > 0) { this.vy = -590; this.coyote = 0; Sonido.tocar('salto'); }
    if (this.rodar > 0) { this.vx = this.rx * 560; this.vy = this.ry * 480; }
    else {
      if (this.tirado > 0) { this.tirado -= dt * .55; this.vx *= 1 - .12 * dt; } else this.vx = acercar(this.vx, dx * 295, dx ? 6 : 2, dt);
      if (this.vy < 0 && !T.Space && this.vy > -560) this.vy += 1400 * dt; // salto corto
      this.vy = Math.min(this.vy + 1500 * dt, 1300);
      if (this.planea) this.tirado = 0;
      if ((T.Space && this.tirado < .6 && (this.vy > 60 || G.corriente?.(this.x, this.y)) && !this.agotado) || G.muerto) { this.planea = true; const sube = G.corriente?.(this.x, this.y); this.vy = acercar(this.vy, sube ? -470 : 135, sube ? 5 : 9, dt); if (sube) this.est = Math.min(100, this.est + 12 * dt); }
    }
    this.x += this.vx * dt; this.y += this.vy * dt;
    // Cornisas del gigante: cruce comprobado en coordenadas locales, así funciona aunque la pieza se mueva
    if (this.vy > 0) {
      for (const p of G.partes) {
        if (!p.cornisas.length || Math.hypot(this.x - p.x, this.y - p.y) > p.radio || Math.cos(p.rot) < .6) continue;
        const a = aLocal(p.ant, p0.x, p0.y), b = aLocal(p, this.x, this.y);
        for (const k of p.cornisas) {
          if (b.x < k.x1 - 5 || b.x > k.x2 + 5) continue;
          const y = lerp(k.y1, k.y2, clamp((b.x - k.x1) / (k.x2 - k.x1 || 1), 0, 1));
          if (a.y <= y + 2 && b.y >= y) { const w = aMundo(p, b.x, y); this.x = w.x; this.y = w.y; return this.pisar(p, k, b.x); }
        }
      }
      for (const p of PLATAFORMAS) if (p0.y <= p.y + 2 && this.y >= p.y && this.x > p.x1 - 6 && this.x < p.x2 + 6) return this.aterrizar(p);
    }
    if (G.capturar?.()) return;
    if (this.y >= 0) return this.aterrizar(null);
    if (dy < 0 && this.pausa <= 0 && !this.agotado && this.rodar <= 0) { const c = G.parteEn(this.x, this.y - 20); if (c) this.agarrar(c); }
  },
  aterrizar(plat) {
    if (!plat && G.alCaer) return G.alCaer(); // en el mar no hay suelo
    const golpe = this.vy; this.modo = 'suelo'; this.plat = plat; this.y = plat ? plat.y : 0; this.vy = 0; this.parte = this.cornisa = null;
    if (golpe > 500) polvo(this.x, this.y, 6, .5);
    if (this.tirado > 0) { this.tirado = 0; this.inv = 0; sacudirCamara(16); polvo(this.x, this.y, 18, .8); golpearDavid(20, this.x - Math.sign(this.vx)); } // sin planear, el golpe duele
    else if (golpe > 1150) golpearDavid(14, this.x - this.dir);
  },
  trepar(dt, dx, dy, salta) {
    const p = this.parte, w = aMundo(p, this.lx, this.ly), l = dx && dy ? .707 : 1, imp = this.rodar > 0;
    const vx = imp ? this.rx * 620 : dx * 185 * l, vy = imp ? this.ry * 620 : dy * 185 * l, y0 = aLocal(p, w.x, w.y + 20).y;
    let c = null;
    for (const [mx, my] of [[1, 1], [0, 1], [1, 0], [0, 0]]) if ((c = G.parteEn(w.x + vx * mx * dt, w.y + vy * my * dt, p))) break;
    // Si el borde del cuerpo corta el paso, se desliza por el contorno
    if ((vx || vy) && (!c || Math.hypot(c.lx - this.lx, c.ly - this.ly) < .5)) {
      for (const g of [.6, -.6, 1.1, -1.1, 1.5, -1.5]) {
        const co = Math.cos(g) * dt, se = Math.sin(g) * dt, q = G.parteEn(w.x + vx * co - vy * se, w.y + vx * se + vy * co, p);
        if (q && (!this.giro || Math.sign(g) === this.giro)) { c = q; this.giro = Math.sign(g); break; }
      }
    } else this.giro = 0;
    if (!c) { this.x = w.x; this.y = w.y + 20; return this.soltar(0, 0, .1); }
    this.parte = c.parte; this.lx = c.lx; this.ly = c.ly;
    const q = aMundo(c.parte, c.lx, c.ly); this.x = q.x; this.y = q.y + 20;
    if (this.y > 0) return this.aterrizar(null); // bajó hasta el suelo
    this.paso += Math.hypot(vx, vy) * dt * .05;
    // Al subir más allá de una cornisa, David se pone de pie en ella
    if (dy < 0 && c.parte === p && Math.cos(p.rot) > .6 && G.temblor < .5) {
      const b = aLocal(p, this.x, this.y);
      for (const k of p.cornisas) if (b.x > k.x1 && b.x < k.x2) { const y = lerp(k.y1, k.y2, (b.x - k.x1) / (k.x2 - k.x1 || 1)); if (y0 > y + .01 && b.y <= y) { const m = aMundo(p, b.x, y); this.x = m.x; this.y = m.y; return this.pisar(p, k, b.x); } }
    }
    this.enCuerda = G.enCuerda(c.parte, c.lx, c.ly);
    const mov = dx || dy;
    this.est -= ((this.enCuerda ? (mov ? 2 : -14) : mov ? 11 : 5) + (G.temblor > .5 ? (this.enCuerda ? 13 : 23) : 0)) * dt;
    this.est = Math.min(this.est, 100);
    if (this.est <= 0) { mensaje('Sin fuerzas: descansa en una cornisa', 2); return this.soltar(0, 0, .3); }
    if (salta) { this.est -= 5; Sonido.tocar('salto'); this.soltar(dx * 290, dy > 0 ? 60 : -500, .3); }
  },
  lanzar() {
    if (G.usar) return G.usar();
    const cat = catapultaCerca(); if (this.modo !== 'suelo' || cat === undefined || this.plat) return;
    if (!this.hito) return mensaje('Escala primero: tu estandarte se planta en la cornisa más alta', 2.5);
    this.modo = 'lanzado'; this.tLanz = 0; this.inv = 3; this.ox = cat; this.cargando = false; Sonido.tocar('lanzar'); polvo(this.x, 0, 12, .7);
  },
  // Atrapado en el puño: cada pulsación nueva afloja los dedos
  toque() { this.fuga += .075; Sonido.tocar('clavar'); sacudirCamara(2); },
  forcejear(dt) {
    const n = Object.keys(T).length + (Raton.boton ? 1 : 0); if (n > this.prevT) this.toque(); this.prevT = n;
    this.fuga = Math.max(0, this.fuga - dt * .12); const c = G.presa ? G.presa() : aMundo(G.p.manoD, 0, 95); this.x = c.x; this.y = c.y - 92; this.vx = this.vy = 0; this.moverCapa(dt); mensaje('¡Pulsa teclas sin parar para soltarte!', .2);
  },
  volar(dt) {
    this.tLanz += dt / 1.5; const t = this.tLanz, h = this.hito, m = aMundo(h.parte, h.lx, lerp(h.k.y1, h.k.y2, .5)), x0 = this.x, y0 = this.y;
    this.x = lerp(this.ox, m.x, t) + Math.sin(t * Math.PI) * 260; this.y = lerp(0, m.y, 1 - (1 - t) ** 2) - Math.sin(t * Math.PI) * 160;
    this.vx = (this.x - x0) / dt; this.vy = (this.y - y0) / dt; this.moverCapa(dt);
    if (Math.random() < .6) particula(this.x, this.y - 15, 0, 0, 8, '#ffe2a0', .5, 0, 0, .6);
    if (t >= 1) { this.x = m.x; this.y = m.y; this.vy = this.vx = 0; if (Math.cos(h.parte.rot) < .6) this.agarrar({ parte: h.parte, lx: 0, ly: 0 }); else this.pisar(h.parte, h.k, h.lx); }
  },
  moverCapa(dt) {
    const a = this.capa, co = Math.cos(this.rot), se = Math.sin(this.rot); a[0].x = this.x - this.dir * 3 * co + 12 * se; a[0].y = this.y - 20 - this.dir * 3 * se - 12 * co; // giradas con David
    for (let i = 1; i < a.length; i++) {
      const p = a[i], q = a[i - 1]; const cae = (this.planea ? -60 : 130) * dt, lado = (-this.dir * 24 + Math.sin(G.t * 7 + i) * 26 - 20) * dt; p.x += lado * co - cae * se; p.y += lado * se + cae * co;
      const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1, L = 5; p.x = q.x + dx / d * L; p.y = q.y + dy / d * L;
    }
  },

  dibujar(c) {
    if (this.hito) { // estandarte
      const h = this.hito, m = aMundo(h.parte, h.lx, h.k.y1); c.fillStyle = '#26112a'; c.fillRect(m.x - 2, m.y - 62, 5, 62); c.fillStyle = '#4ff0e0'; c.beginPath(); c.moveTo(m.x + 3, m.y - 60); c.quadraticCurveTo(m.x + 20, m.y - 66 + Math.sin(G.t * 5) * 5, m.x + 36, m.y - 52); c.lineTo(m.x + 3, m.y - 38); c.fill();
    }
    if (this.cargando) { // trayectoria prevista
      const t = this.trayectoria(); c.fillStyle = this.carga >= 1 ? '#fff' : '#fff3dcaa';
      for (let i = 1; i <= 16; i++) { const s = t.mecha * i / 16; c.beginPath(); c.arc(t.x + t.vx * s, t.y + t.vy * s + .5 * t.g * s * s, i === 16 ? 7 : 3, 0, TAU); c.fill(); }
      if (this.arma === 2 && this.carga > .5) { c.fillStyle = '#ffeebb'; c.fillRect(t.x + t.vx * t.mecha - 27, t.y + t.vy * t.mecha + .5 * t.g * t.mecha ** 2 - 2, 54, 4); }
    }
    // Capa con pliegues
    const a = this.capa, izq = a.map((p, i) => [p.x - 3 - i * 1.3, p.y]), der = a.map((p, i) => [p.x + 3 + i * 1.3, p.y + 1]);
    const g = c.createLinearGradient(a[3].x - 9, 0, a[3].x + 9, 0); [[0, '#7a0f12'], [.3, '#d3261f'], [.48, '#8f1416'], [.68, '#c4221c'], [1, '#4c090e']].forEach(q => g.addColorStop(...q));
    c.fillStyle = g; trazar(c, [...izq, ...der.reverse()]); c.fill();
    if (this.inv > 0 && !['lanzado', 'preso'].includes(this.modo) && Math.sin(this.inv * 40) > .3) c.globalAlpha = .45;

    // Cuerpo: fotograma de la hoja prerenderizada + brazo armado que gira hacia el objetivo
    const trepa = this.modo === 'agarre', aire = this.modo === 'aire' || this.modo === 'lanzado' || (this.modo === 'anillo' && this.ani.h > 0), aim = this.aim - this.rot, corre = Math.abs(this.vx) > 25, usa = this.cargando || this.tajo > 0;
    let f, h = [-1.5, -31], rep = -.35;
    if (this.modo === 'preso') f = 16; else if (this.rodar > 0 || this.tirado > 0) f = 15;
    else if (trepa) { f = 17 + Math.floor(this.paso * 1.1) % 4; h = [0, -31]; }
    else if (aire) { f = this.planea ? 14 : (this.rot || this.modo === 'anillo' ? -this.ani.vh : this.vy) < 0 ? 12 : 13; h = this.planea ? [2.5, -29.5] : [0, -31]; rep = .5; }
    else if (corre) { f = 4 + Math.floor(this.paso * 1.15) % 8; h = [2, -30]; rep = .75 + Math.sin(this.paso * .9) * .3; }
    else f = Math.floor(G.t * 5) % 4;
    if (this.arma > 0 && !usa) rep = 1.1;
    c.save(); c.translate(this.x, this.y); if (this.rot) { c.translate(0, -20); c.rotate(this.rot); c.translate(0, 20); }
    if (f === 15) { c.translate(0, -16); c.rotate(this.dir * G.t * 24); c.translate(0, 16); }
    c.scale(trepa ? 1 : this.dir, 1);
    c.drawImage(Arte.g.david, f * 200, 0, 200, 250, -20, -47, 40, 50);
    if (f !== 15 && f !== 16 && (!trepa || usa)) {
      const giro = trepa ? aim : this.dir > 0 ? aim : Math.PI - aim;
      c.translate(...h); c.rotate(this.tajo > 0 ? giro + (this.lado || 1) * lerp(1.5, -1.5, this.tajo) : usa ? giro : rep);
      if (this.arma === 2) { const t = this.carga * 8, x = 13.5; c.strokeStyle = '#efe2c4'; c.lineWidth = .7; c.beginPath(); c.moveTo(x - 3.5, -13); c.lineTo(x - 2 - t, 2); c.lineTo(x - 3.5, 17); c.stroke(); }
      c.drawImage(Arte.g['d_brazo' + this.arma], -6, -20, 46, 40);
      if (this.arma === 2 && this.cargando) { c.translate(24 - this.carga * 8, 2); c.scale(.6, .6); dibujarFlecha(c); }
      if (this.arma === 1) { // honda girando
        const w = this.cargando ? G.t * (16 + this.carga * 26) : 1.2, L = this.cargando ? 19 : 11; c.translate(13, 2); c.strokeStyle = '#4a2c1a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(w) * L, Math.sin(w) * L); c.stroke();
        if (this.cargando) { c.strokeStyle = `rgba(255,236,200,${.15 + this.carga * .35})`; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, L, w - 1.9, w); c.stroke(); }
        c.drawImage(Arte.g.u_guijarro, Math.cos(w) * L - 7, Math.sin(w) * L - 7, 14, 14);
      }
    }
    c.restore(); c.globalAlpha = 1;
    if (this.tajo > 0) {
      const R = this.remate ? 92 : 68; c.save(); c.translate(this.x, this.y - 26); c.rotate(this.angTajo); c.scale(1, this.lado || 1); c.globalAlpha = this.tajo;
      const e = c.createRadialGradient(0, 0, R * .45, 0, 0, R); e.addColorStop(0, '#ffffff00'); e.addColorStop(.8, this.remate ? '#ffd58ae0' : '#e8fbffd0'); e.addColorStop(1, '#ffffff'); c.fillStyle = e; c.beginPath(); c.arc(0, 0, R, -1.35, 1.35); c.arc(-R * .25, 0, R * .84, 1.15, -1.15, true); c.fill(); c.restore();
    }
    if (this.modo === 'preso') { const w = 90; c.fillStyle = '#1a0a12'; c.fillRect(this.x - w / 2 - 2, this.y - 66, w + 4, 11); c.fillStyle = '#4ff0e0'; c.fillRect(this.x - w / 2, this.y - 64, w * clamp(this.fuga, 0, 1), 7); }
  },
};

function golpearDavid(d, xo, tirar) {
  if (J.inv > 0 || J.modo === 'preso' || J.hp <= 0 || G.muerto || Juego.estado !== 'juego') return false;
  J.hp = Math.max(0, J.hp - d); J.inv = .75; Juego.dolor = 1; Sonido.tocar('dano'); sacudirCamara(9); chispas(J.x, J.y - 20, '#e0322b', 12);
  if (J.modo !== 'montado' && (tirar || J.modo === 'suelo')) J.soltar((J.x < xo ? -1 : 1) * (tirar ? 430 : 240), tirar ? -420 : -260, tirar ? .45 : .2);
  if (J.hp <= 0) Juego.derrota();
  return true;
}
