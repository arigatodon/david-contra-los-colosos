// Bucle principal, cámara, interfaz y estados
const $ = id => document.getElementById(id);
const lienzo = $('lienzo'), ctx = lienzo.getContext('2d');
const calmado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cam = { x: 0, y: -2600, z: .8, temblor: 0 };
let W = 0, H = 0, DPR = 1, calidad = 1;

function medir() {
  DPR = Math.min(window.devicePixelRatio || 1, 1.5) * calidad; W = innerWidth; H = innerHeight;
  lienzo.width = W * DPR; lienzo.height = H * DPR;
}
addEventListener('resize', medir); medir();

const zoomBase = () => clamp(H / 490, .8, 2.3);
const pantallaAMundo = (x, y) => ({ x: (x - W / 2) / cam.z + cam.x, y: (y - H / 2) / cam.z + cam.y });
const sacudirCamara = f => { cam.temblor = Math.max(cam.temblor, calmado ? f * .15 : f); };
const Aviso = { txt: '', t: 0, grande: '', tg: 0 };
function mensaje(txt, dur) { Aviso.txt = Tactil.activo ? txt.replace('con W', 'con la palanca hacia arriba').replace('Rueda con Shift', 'Pulsa Rodar').replace('Pulsa teclas', 'Toca la pantalla') : txt; Aviso.t = dur; }
function titular(txt, sub) { Aviso.grande = txt; Aviso.sub = sub; Aviso.tg = 4; }
function anunciarFase() {
  titular(...G.titulares[G.fase - 1]);
}

const Juego = {
  estado: 'titulo', t: 0, tiempo: 0, muertes: 0, lento: 0, dolor: 0, pausa: 0,
  // Cambia de etapa: coloso, escenario y colores
  elegir(coloso) {
    G = coloso; cargarNivel(G.nivel); J.hito = null; J.reiniciar(); G.reiniciar(); M.reiniciar(); $('lema').textContent = G.lema; $('record').textContent = '';
    const r = leer(G.clave); if (r) $('record').textContent = `Tu mejor tiempo contra ${G.nombre}: ${reloj(r)}`;
    // Solo se muestran los colosos ya descubiertos; con uno solo no hay nada que elegir
    const vistos = COLOSOS.filter(descubierto); $('colosos').hidden = vistos.length < 2;
    $('colosos').replaceChildren(...vistos.map(k => {
      const b = document.createElement('button'); b.textContent = `${COLOSOS.indexOf(k) + 1} ${k.nombre}`; b.setAttribute('aria-pressed', k === G); b.classList.toggle('vencido', !!leer(k.clave));
      b.onclick = () => { this.elegir(k); $('colosos').querySelector('[aria-pressed=true]').focus(); }; return b;
    }));
  },
  nueva() { this.tiempo = 0; this.muertes = 0; this.preparar(1); this.estado = 'intro'; this.t = 0; },
  preparar(fase, conservarEstandarte = false) {
    // Las flechas-peldaño se retiran antes de reiniciar
    G.partes.forEach(p => { p.cornisas = p.cornisas.filter(k => k.estilo !== 'flecha'); });
    G.cayo = false; G.lucero = null; G.destello = false; G.partes.forEach(p => { p.ida = false; }); J.reiniciar(conservarEstandarte); G.reiniciar(fase); M.reiniciar(); this.lento = this.dolor = 0; Aviso.t = Aviso.tg = 0;
  },
  derrota() {
    this.estado = 'muerto'; this.muertes++;
    setTimeout(() => this.panel('David ha caído', 'Vuelves al inicio de esta fase.' + (J.hito ? '\nTu estandarte sigue en pie: usa la catapulta para volver a él.' : ''), 'Reintentar', () => { this.reintentar(); this.estado = 'juego'; anunciarFase(); }), 900);
  },
  // En las etapas largas se conserva lo ya roto en esta fase
  reintentar() { const rotos = G.sellos.map(s => s.hp <= 0); this.preparar(G.fase, true); G.retomar?.(rotos); },
  panel(t, txt, boton, fn) {
    $('avisoTitulo').textContent = t; $('avisoTexto').textContent = txt; $('avisoBoton').textContent = boton; $('aviso').hidden = false;
    $('avisoBoton').onclick = () => { $('aviso').hidden = true; soltarTeclas(); Sonido.iniciar(); fn(); }; $('avisoBoton').focus();
  },
  pausar() {
    if (this.estado !== 'juego') return;
    this.estado = 'pausa'; soltarTeclas(); this.panel('Pausa', `${G.nombre} espera. Aprovecha para respirar.`, 'Continuar', () => { this.estado = 'juego'; });
  },
};
function finalizar() { Juego.estado = 'final'; Juego.t = 0; Juego.lento = 1.4; M.cuervos = []; M.rocas = []; if (J.modo !== 'suelo') J.soltar(J.dir * 200, -200, 99); J.inv = 99; }
const reloj = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const marcas = {}; // respaldo en memoria para navegadores sin almacenamiento
const leer = k => { try { return +localStorage.getItem('colosos.' + k) || marcas[k] || 0; } catch { return marcas[k] || 0; } };
// Un coloso aparece al vencer al anterior
const descubierto = (k, i) => i === 0 || !!leer(k.clave) || !!leer(COLOSOS[i - 1].clave);
function victoria() {
  Juego.estado = 'victoria';
  const mejor = leer(G.clave), nuevo = !mejor || Juego.tiempo < mejor, sig = COLOSOS[COLOSOS.indexOf(G) + 1];
  if (nuevo) marcas[G.clave] = Juego.tiempo;
  if (nuevo) try { localStorage.setItem('colosos.' + G.clave, Juego.tiempo); } catch { /* sin almacenamiento */ }
  const marca = nuevo ? 'Es tu mejor tiempo.' : `Tu mejor tiempo: ${reloj(mejor)}`;
  Juego.panel(G.fin, `${G.finTexto ? G.finTexto + '\n' : ''}Tiempo: ${reloj(Juego.tiempo)}. Caídas: ${Juego.muertes}.\n${marca}`, sig ? 'Seguir' : 'Volver a los colosos', () => {
    if (sig) { Juego.elegir(sig); Juego.nueva(); } else { Juego.estado = 'titulo'; Juego.elegir(G); $('titulo').hidden = false; } });
}

// ---------- Entrada ----------
function soltarTeclas() { for (const k in T) delete T[k]; Raton.boton = false; Tactil.limpiar(); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (Juego.estado === 'intro') { Juego.t = 99; e.preventDefault(); return; }
  if (e.code === 'KeyM' && !e.repeat) Sonido.alternar();
  if (['KeyP', 'Escape'].includes(e.code) && !e.repeat) { if (Juego.estado === 'pausa') $('avisoBoton').click(); else Juego.pausar(); return; }
  if (Juego.estado !== 'juego' && Juego.estado !== 'final') return;
  if (/^(Space|Arrow|Tab|Quote|Slash)/.test(e.code)) e.preventDefault();
  T[e.code] = true;
  const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (n >= 0) cambiarArma(n);
  if (e.code === 'KeyE' && !e.repeat) J.lanzar();
  if (e.code === 'KeyF' && !e.repeat) G.especial?.();
});
addEventListener('keyup', e => { delete T[e.code]; });
addEventListener('blur', () => { soltarTeclas(); Juego.pausar(); });
function cambiarArma(n) { J.arma = n; J.carga = 0; J.cargando = false; }
lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; Tactil.mira = null; Raton.x = e.clientX; Raton.y = e.clientY; });
lienzo.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') { if (Juego.estado === 'intro') Juego.t = 99; else if (J.modo === 'preso') J.toque(); return; }
  Raton.x = e.clientX; Raton.y = e.clientY; if (Juego.estado === 'intro') Juego.t = 99; else if (Juego.estado === 'juego' && e.button === 0) Raton.boton = true; });
addEventListener('pointerup', e => { if (e.pointerType !== 'touch') Raton.boton = false; });
lienzo.addEventListener('contextmenu', e => e.preventDefault());
let girado = 0;
lienzo.addEventListener('wheel', e => { e.preventDefault(); if (Juego.estado !== 'juego' || performance.now() - girado < 140) return; girado = performance.now(); cambiarArma((J.arma + (e.deltaY > 0 ? 1 : 2)) % 3); }, { passive: false });
$('jugar').onclick = () => {
  if (!Arte.suelo) return; $('titulo').hidden = true; $('jugar').blur(); Sonido.iniciar(); Tactil.pantallaCompleta(); Juego.nueva(); };

// ---------- Simulación ----------
function paso(dt) {
  const e = Juego.estado; Juego.t += dt; Aviso.t -= dt; Aviso.tg -= dt; Juego.dolor = Math.max(0, Juego.dolor - dt * 2);
  if (e === 'titulo' || e === 'intro' || e === 'victoria') { G.guardar(); if (e !== 'victoria') { G.t += dt; G.posar(); } }
  else { G.actualizar(dt); if (e !== 'muerto') J.actualizar(dt); M.actualizar(dt); }
  if (e === 'juego') Juego.tiempo += dt;
  if (e === 'intro' && Juego.t > 6.5) { Juego.estado = 'juego'; soltarTeclas(); anunciarFase(); }
  if (e === 'final' && Juego.t > 8.5) victoria();
}
function camara(dt) {
  const z = zoomBase(), e = Juego.estado; cam.temblor = acercar(cam.temblor, 0, 5, dt);
  if (e === 'titulo') { Object.assign(cam, G.camTitulo(W, H)); return; }
  if (e === 'intro') { // recorrido de los pies a la cabeza, y de vuelta a David
    cam.z = z * .85; Object.assign(cam, G.camIntro(Juego.t)); return;
  }
  if (e === 'final' || e === 'victoria') { const k = Juego.t > 1.6 || e === 'victoria'; const zf = Math.min(H / G.camFinal.h, W / G.camFinal.w); cam.z = acercar(cam.z, k ? zf : z, k ? 1.3 : 3, dt); if (k) { cam.x = acercar(cam.x, G.camFinal.x, 1.3, dt); cam.y = acercar(cam.y, -H / zf * .4, 1.3, dt); } return; }
  const m = J.punteria(), usaRaton = J.cargando && !T.KeyJ;
  let ox = J.x + J.dir * 40 + (usaRaton ? clamp(m.x - J.x, -500, 500) * .22 : 0), oy = J.y - 70 + (usaRaton ? clamp(m.y - J.y, -300, 300) * .22 : 0);
  const o = { x: ox, y: oy }, zg = G.encuadre ? G.encuadre(z, o) : z; ox = o.x; oy = o.y;
  cam.z = acercar(cam.z, T.KeyQ ? z * .42 : J.modo === 'preso' ? z * .8 : zg, zg === z ? 5 : 2.5, dt);
  oy = Math.min(oy, 110 - H / 2 / cam.z);
  const k = J.modo === 'lanzado' || J.tirado > 0 || J.vy > 700 ? 12 : 6;
  cam.x = acercar(cam.x, ox, k, dt); cam.y = acercar(cam.y, oy, k, dt);
}

// ---------- Dibujo ----------
function dibujar() {
  const c = ctx; c.setTransform(DPR, 0, 0, DPR, 0, 0);
  M.dibujarFondo(c, W, H, cam);
  const mx = W / 2 / cam.z, my = H / 2 / cam.z, v = { x1: cam.x - mx, x2: cam.x + mx, y1: cam.y - my, y2: cam.y + my };
  const visible = (x, y, r) => x + r > v.x1 && x - r < v.x2 && y + r > v.y1 && y - r < v.y2;
  c.save(); c.translate(W / 2 + azar(-1, 1) * cam.temblor, H / 2 + azar(-1, 1) * cam.temblor); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  M.dibujarSuelo(c, v); M.dibujarRuinas(c, v);
  G.sombras(c);
  G.dibujar(c, visible);
  if (Juego.estado !== 'titulo') { M.dibujar(c); J.dibujar(c); G.dibujarFrente(c); M.dibujarParticulas(c); }
  M.dibujarBruma(c, v);
  c.restore();
  G.dibujarHud?.(c, W, H);
  if (Juego.dolor > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .65); g.addColorStop(0, '#e0322b00'); g.addColorStop(1, '#e0322b'); c.globalAlpha = Juego.dolor * .6; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  if (['juego', 'pausa', 'muerto'].includes(Juego.estado)) interfaz(c);
  if (Juego.estado === 'intro') { texto(c, G.cartel, W / 2, H - 66, 'min(8vw,54px)', 'center', '#fff3dc', true); texto(c, Tactil.activo ? 'Toca para saltar' : 'Cualquier tecla para saltar', W / 2, H - 28, 17, 'center'); }
}
function texto(c, t, x, y, tam, al = 'left', col = '#fff3dc', cartel = false) {
  if (typeof tam === 'string') tam = Math.min(W * .08, 54);
  c.font = `${cartel ? 400 : 800} ${tam}px ${cartel ? '"Caesar Dressing",' : ''}"Alegreya Sans",system-ui,sans-serif`;
  c.textAlign = al; c.lineJoin = 'round'; c.strokeStyle = '#26112a'; c.lineWidth = Math.max(4, tam * .16); c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y);
}
function barra(c, x, y, w, h, f, col) { c.fillStyle = '#26112a'; c.fillRect(x - 3, y - 3, w + 6, h + 6); c.fillStyle = '#6c3350'; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x, y, w * clamp(f, 0, 1), h); }
function interfaz(c) {
  const tac = Tactil.activo, corto = tac ? clamp(W * .16, 70, 150) : 190;
  // Coloso
  const bw = Math.min(W * (tac ? .34 : .46), 560); texto(c, G.nombre, W / 2, 34, 28, 'center', '#fff3dc', true); barra(c, W / 2 - bw / 2, 44, bw, 13, G.vida(), '#17c5bd');
  // David
  const by = tac ? 62 : H - 34; texto(c, 'Vida', 24, by - 26, 16); barra(c, 76, by - 39, corto, 14, J.hp / 100, J.hp < 30 ? '#ff3b2e' : '#e0322b');
  texto(c, 'Fuerza', 24, by + 1, 16); barra(c, 76, by - 11, corto, 11, J.est / 100, J.agotado ? '#8b6a78' : J.est < 30 ? '#ff9b3d' : '#ffd58a');
  // Armas
  if (!tac) ['Espada', 'Honda', 'Arco'].forEach((n, i) => { const x = W / 2 + (i - 1) * 104, on = J.arma === i; c.fillStyle = on ? '#e0322b' : '#26112acc'; c.fillRect(x - 48, H - 50, 96, 32); texto(c, `${i + 1} ${n}`, x, H - 28, 17, 'center', on ? '#fff' : '#e8c9a8'); });
  if (J.cargando) barra(c, W / 2 - 60, H - 68, 120, 8, J.carga, J.carga >= 1 ? '#fff' : '#ffd58a');
  // Medidor de altura
  const x = W - 34, y1 = tac ? H * .44 : H - 60, y0 = tac ? 62 : Math.min(100, H * .2), Y = y => lerp(y1, y0, clamp(-y / 3050, 0, 1)), m = Math.max(0, Math.round(-J.y / METRO));
  c.fillStyle = '#26112a'; c.fillRect(x - 4, y0 - 3, 8, y1 - y0 + 6); c.fillStyle = '#c98263'; c.fillRect(x - 1, y0, 2, y1 - y0);
  for (const s of G.activos()) { const p = Y(G.posSello(s).y); c.fillStyle = '#26112a'; c.beginPath(); c.arc(x, p, 9, 0, TAU); c.fill(); c.fillStyle = s.arm > 0 ? '#ffd58a' : '#4ff0e0'; c.beginPath(); c.arc(x, p, 6, 0, TAU); c.fill(); }
  if (J.hito) { c.fillStyle = '#4ff0e0'; const p = Y(J.hito.alt); c.fillRect(x + 5, p - 1, 12, 3); }
  const yj = Y(J.y); c.fillStyle = '#e0322b'; c.beginPath(); c.moveTo(x - 6, yj); c.lineTo(x - 19, yj - 8); c.lineTo(x - 19, yj + 8); c.fill(); texto(c, `${m} m`, x - 24, yj + 6, 18, 'right');
  // Flechas hacia los sellos fuera de pantalla
  if (Aviso.tg <= 0) for (const s of [...G.activos(), ...(G.guias || [])]) {
    const p = G.posSello(s), sx = (p.x - cam.x) * cam.z + W / 2, sy = (p.y - cam.y) * cam.z + H / 2;
    if (sx > 20 && sx < W - 20 && sy > 20 && sy < H - 20) continue;
    const a = Math.atan2(sy - H / 2, sx - W / 2), k = Math.min((W / 2 - 110) / Math.abs(Math.cos(a) || .001), (H / 2 - 110) / Math.abs(Math.sin(a) || .001));
    c.save(); c.translate(W / 2 + Math.cos(a) * k, H / 2 + Math.sin(a) * k); texto(c, s.nombre, 0, Math.sin(a) < 0 ? 32 : -22, 16, 'center', '#d8fffa'); c.rotate(a); c.fillStyle = '#4ff0e0'; c.strokeStyle = '#26112a'; c.lineWidth = 5; trazar(c, [[18, 0], [-10, -12], [-4, 0], [-10, 12]]); c.stroke(); c.fill(); c.restore();
  }
  if (Aviso.tg > 0) { c.globalAlpha = clamp(Aviso.tg, 0, 1); texto(c, Aviso.grande, W / 2, H * .25, Math.min(W * .09, 64), 'center', '#fff3dc', true); texto(c, Aviso.sub, W / 2, H * .25 + 36, Math.min(W * .035, 21), 'center'); c.globalAlpha = 1; }
  else if (Aviso.t > 0) texto(c, Aviso.txt, W / 2, H * .3, Math.min(W * .042, 25), 'center', '#ffe9a8');
}

// ---------- Bucle con paso fijo ----------
const PASO = 1 / 60; let antes = 0, acum = 0, media = 16;
function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  const dt = Math.min((ahora - antes) / 1000, .1); antes = ahora;
  // Resolución adaptativa: si el equipo no llega a unos 45 fps, se dibuja con menos píxeles
  media = lerp(media, dt * 1000, .02);
  if (media > 22 && calidad > .5) { calidad -= .17; media = 16; medir(); }
  if (Juego.estado !== 'pausa') {
    if (Juego.pausa > 0) { Juego.pausa -= dt; dibujar(); return; } // golpe seco
    let esc = 1; if (Juego.lento > 0) { Juego.lento -= dt; esc = .22; }
    acum += dt * esc; while (acum >= PASO) { paso(PASO); acum -= PASO; }
    camara(dt);
  }
  if (['juego', 'final', 'intro'].includes(Juego.estado)) Sonido.musica(G.fase, Juego.estado !== 'juego');
  dibujar(); Tactil.refrescar();
}
Tactil.iniciar();
$('jugar').disabled = true;
const listo = Arte.cargar(p => { $('jugar').textContent = `Cargando ${Math.round(p * 100)} %`; }).then(() => {
  COLOSOS.forEach(k => k.crear()); Juego.elegir(COLOSOS.find(k => !leer(k.clave)) || Goliat); $('jugar').textContent = 'Empezar'; $('jugar').disabled = false;
  requestAnimationFrame(t => { antes = t; cuadro(t); });
}).catch(e => { console.error(e); $('jugar').textContent = 'No se pudieron cargar los gráficos. Recarga la página'; });
