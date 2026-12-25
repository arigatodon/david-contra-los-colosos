// Utilidades compartidas. Escala del mundo: 20 px = 1 metro; suelo en y = 0 y hacia arriba es negativo.
const TAU = Math.PI * 2;
const METRO = 20;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const azar = (a, b) => a + Math.random() * (b - a);
const suave = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// Interpolación exponencial independiente de los fps
const acercar = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

// Generador determinista: las texturas salen siempre iguales
function semilla(s) {
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Suaviza un polígono cerrado con Catmull-Rom
function suavizar(pts, n = 6) {
  const r = [], L = pts.length;
  for (let i = 0; i < L; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[(i + k + L) % L]);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      r.push([0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * t +
        (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3)));
    }
  }
  return r;
}

function enPoligono(pts, x, y) {
  let dentro = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

function distSegmento(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

// Cambio entre coordenadas locales de una pieza {x,y,rot} y el mundo
function aMundo(p, lx, ly) {
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  return { x: p.x + lx * c - ly * s, y: p.y + lx * s + ly * c };
}
function aLocal(p, x, y) {
  const c = Math.cos(p.rot), s = Math.sin(p.rot), dx = x - p.x, dy = y - p.y;
  return { x: dx * c + dy * s, y: -dx * s + dy * c };
}

function trazar(c, pts, cerrar = true) {
  c.beginPath();
  pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  if (cerrar) c.closePath();
}
