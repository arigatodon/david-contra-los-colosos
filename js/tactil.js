// Controles para celular: palanca a la izquierda y botones a la derecha.
// Escriben en las mismas teclas virtuales (T) que usa el teclado, así el resto del juego no cambia.
const Tactil = {
  activo: false, mira: null, palanca: null,
  activar(si) { if (this.activo === si) return; this.activo = si; document.body.classList.toggle('tactil', si); if (!si) { this.mira = null; this.limpiar(); } },
  limpiar() { this.palanca = null; $('perilla').style.translate = ''; document.querySelectorAll('#mandos .on').forEach(b => b.classList.remove('on')); },
  mover(e) {
    const r = $('palanca').getBoundingClientRect(), R = r.width / 2; let x = e.clientX - r.left - R, y = e.clientY - r.top - R; const d = Math.hypot(x, y), k = d > R * .75 ? R * .75 / d : 1;
    $('perilla').style.translate = `${x * k}px ${y * k}px`;
    const a = Math.atan2(y, x), fuera = d > R * .26, pon = (t, si) => { if (si) T[t] = true; else delete T[t]; };
    // Ocho direcciones; la vertical pide algo más de inclinación para no agarrarse sin querer al correr
    pon('KeyD', fuera && Math.cos(a) > .42); pon('KeyA', fuera && Math.cos(a) < -.42); pon('KeyS', fuera && Math.sin(a) > .5); pon('KeyW', fuera && Math.sin(a) < -.5);
  },
  iniciar() {
    const pal = $('palanca');
    pal.addEventListener('pointerdown', e => { e.preventDefault(); if (this.palanca !== null) return; this.palanca = e.pointerId; pal.setPointerCapture(e.pointerId); this.mover(e); });
    pal.addEventListener('pointermove', e => { if (e.pointerId === this.palanca) this.mover(e); });
    const fin = e => { if (e.pointerId !== this.palanca) return; this.limpiarDireccion(); };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pal.addEventListener(n, fin);

    const boton = (id, abajo, arriba = () => {}) => {
      const b = $(id); let quien = null;
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (quien !== null) return; quien = e.pointerId; b.setPointerCapture(quien); b.classList.add('on'); if (Juego.estado === 'juego') abajo(e); });
      const f = e => { if (e.pointerId !== quien) return; quien = null; b.classList.remove('on'); arriba(e); };
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, f);
      return b;
    };
    boton('bSaltar', () => { T.Space = true; }, () => { delete T.Space; });
    boton('bRodar', () => { T.ShiftLeft = true; }, () => { delete T.ShiftLeft; });
    boton('bArma', () => cambiarArma((J.arma + 1) % 3));
    boton('bCatapulta', () => J.lanzar());
    boton('bAliado', () => G.especial?.());
    boton('bPausa', () => {}, e => { if (e.type === 'pointerup') Juego.pausar(); });
    // Atacar: tocar apunta solo; arrastrar desde el botón apunta a mano
    let ox = 0, oy = 0;
    const at = boton('bAtacar', e => { ox = e.clientX; oy = e.clientY; this.mira = null; T.KeyJ = true; }, () => { delete T.KeyJ; Raton.boton = false; });
    at.addEventListener('pointermove', e => {
      if (!at.classList.contains('on') || Juego.estado !== 'juego') return;
      const x = e.clientX - ox, y = e.clientY - oy, d = Math.hypot(x, y); if (d < 22 && !this.mira) return;
      delete T.KeyJ; Raton.boton = true; const L = clamp(120 + (d - 22) * 8, 120, 850); this.mira = { x: x / (d || 1) * L, y: y / (d || 1) * L };
    });
    $('mandos').addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.activar(true); }, true);
    addEventListener('keydown', () => this.activar(false), true);
    if (matchMedia('(pointer:coarse)').matches) this.activar(true);
  },
  limpiarDireccion() { this.palanca = null; $('perilla').style.translate = ''; for (const k of ['KeyA', 'KeyD', 'KeyW', 'KeyS']) delete T[k]; },
  refrescar() {
    if (!this.activo) return;
    const m = $('mandos'), ver = Juego.estado === 'juego'; if (m.hidden === ver) m.hidden = !ver;
    if (!ver) return;
    const n = ['Espada', 'Honda', 'Arco'][J.arma]; if ($('bArma').textContent !== n) $('bArma').textContent = n;
    const c = G.usar ? G.puedeUsar() : J.modo === 'suelo' && !J.plat && catapultaCerca() !== undefined && !!J.hito, tx = G.usarNombre || 'Catapulta'; if ($('bCatapulta').textContent !== tx) $('bCatapulta').textContent = tx; if ($('bCatapulta').hidden === c) $('bCatapulta').hidden = !c;
    const al = !!G.especial && G.furia >= 1 && !G.relevo; if ($('bAliado').hidden === al) $('bAliado').hidden = !al; if (al && $('bAliado').textContent !== G.aliado()) $('bAliado').textContent = G.aliado();
  },
  // Pantalla completa y horizontal donde el navegador lo permita (iPhone no lo permite: se juega igual)
  async pantallaCompleta() {
    if (!this.activo) return;
    try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* no disponible */ }
  },
};
