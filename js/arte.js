// Carga de sprites prerenderizados en Blender (ver herramientas/generar.sh)
const Arte = {
  g: {},
  nombres: ['david', 'd_brazo0', 'd_brazo1', 'd_brazo2',
    ...['torso', 'cabeza', 'cabezaRugido', 'cabezaCerrada', 'brazo', 'antebrazo', 'mano', 'puno', 'pelvis', 'muslo', 'espinilla', 'pie', 'garrote'].map(n => 'g_' + n),
    ...['cuerda', 'viga', 'tabla', 'lanza', 'piedra', 'columna', 'roca', 'guijarro', 'flecha', 'pan', 'cuervo0', 'cuervo1', 'cuervo2', 'cuervo3', 'escudo', 'sello', 'catapulta', 'palanca', 'lejos', 'medio', 'cerca', 'suelo'].map(n => 'u_' + n),
    ...['cuerpo', 'collar', 'cola', 'cabeza', 'cabezaAbierta', 'pluma', 'templo'].map(n => 'q_' + n),
    ...['rueda1', 'rueda2', 'rueda3', 'ojo', 'ojoCerrado', 'centro', 'iris', 'ala'].map(n => 'o_' + n),
    ...['anillo', 'punta', 'cabeza', 'cabezaAbierta', 'barco', 'mastil', 'ballesta', 'arpon'].map(n => 'k_' + n),
    ...['cabeza', 'cabezaRugido', 'cabezaCerrada', 'torso', 'pelvis', 'brazo', 'antebrazo', 'muslo', 'espinilla', 'pie', 'mano', 'puno', 'engranaje', 'corazon', 'placa', 'pared'].map(n => 't_' + n),
    ...['petalo', 'corona', 'garganta', 'nucleo'].map(n => 'm_' + n)],
  async cargar(progreso) {
    let n = 0;
    await Promise.all(this.nombres.map(k => new Promise((ok, mal) => {
      const i = new Image();
      i.onload = () => { this.g[k] = i; progreso(++n / this.nombres.length); ok(); };
      i.onerror = () => mal(new Error(`No se pudo cargar img/${k}.webp`));
      i.src = `img/${k}.webp`;
    })));
    this.preparar(); this.tintar(Goliat.nivel.paleta);
  },
  lienzo(w, h) { const l = document.createElement('canvas'); l.width = Math.ceil(w); l.height = Math.ceil(h); return [l, l.getContext('2d')]; },
  tenir(k, color) { const i = this.g[k], [l, c] = this.lienzo(i.width, i.height); c.drawImage(i, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = color; c.fillRect(0, 0, l.width, l.height); return l; },
  // Tiñe montañas y suelo con la paleta de cada etapa
  tintar(pal) {
    // Montañas: dos copias en espejo por loseta (sin costura) con bruma según la distancia
    this.montes = ['u_lejos', 'u_medio', 'u_cerca'].map((k, n) => {
      const [col, a] = pal.montes[n];
      const i = this.g[k], [l, c] = this.lienzo(i.width * 2, i.height);
      c.drawImage(i, 0, 0); c.translate(l.width, 0); c.scale(-1, 1); c.drawImage(i, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, l.height); g.addColorStop(0, col + Math.round(a * 200).toString(16)); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(0, 0, l.width, l.height); return l;
    });
    { const i = this.g.u_suelo, [l, c] = this.lienzo(i.width * 2, i.height); c.drawImage(i, 0, 0); c.translate(l.width, 0); c.scale(-1, 1); c.drawImage(i, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, l.height); g.addColorStop(0, pal.suelo[0]); g.addColorStop(.35, pal.suelo[1]); g.addColorStop(1, pal.suelo[2]); c.fillStyle = g; c.fillRect(0, 0, l.width, l.height); this.suelo = l; }
  },
  preparar() {
    this.selloFrio = this.tenir('u_sello', '#1b1018b5');
    this.aves = [0, 1, 2, 3].map(i => this.tenir('u_cuervo' + i, '#12a07890'));
    this.plumas = ['#00000000', '#0c8a4cd0', '#0f5fb0d0', '#20c0a8c0'].map(k => this.tenir('q_pluma', k));
    this.humo = ['#e8b08a', '#b4705f'].map(col => { const [l, c] = this.lienzo(64, 64), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.5, col + '90'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return l; });
    // Nubes: cientos de bocanadas suaves, iluminadas desde abajo a la izquierda
    this.nubes = [1, 2, 3, 4].map(s => {
      const [l, c] = this.lienzo(640, 260), R = semilla(s * 991);
      const bola = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col + a); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
      const p = Array.from({ length: 150 }, () => { const u = R() * 2 - 1, h = (1 - u * u) * 70; return [320 + u * 235, 165 - R() * h, 18 + R() * 46 * (1 - Math.abs(u) * .5)]; });
      p.forEach(([x, y, r]) => bola(x, y + 10, r, '#9c6470', '38')); p.forEach(([x, y, r]) => bola(x - r * .25, y - r * .2, r * .8, '#ffd9b0', '30')); p.forEach(([x, y, r], i) => i % 2 && bola(x - r * .4, y - r * .4, r * .45, '#fff4dc', '40')); return l;
    });
  },
};
