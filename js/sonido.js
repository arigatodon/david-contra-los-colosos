// Todo el audio se sintetiza con WebAudio: no hay archivos externos.
const Sonido = {
  ac: null, mudo: false, ruido: null, sig: 0, paso: 0,
  iniciar() {
    if (this.ac) return this.ac.resume();
    try {
      this.ac = new AudioContext();
      this.salida = this.ac.createGain();
      this.salida.gain.value = this.mudo ? 0 : 0.5;
      this.salida.connect(this.ac.destination);
      const b = this.ac.createBuffer(1, this.ac.sampleRate * 2, this.ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.ruido = b;
    } catch (e) { console.warn('Sin audio en este navegador:', e.message); this.ac = null; }
  },
  alternar() { this.mudo = !this.mudo; if (this.ac) this.salida.gain.value = this.mudo ? 0 : 0.5; },
  env(vol, dur, t) {
    const g = this.ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    g.connect(this.salida);
    return g;
  },
  tono(tipo, f1, f2, dur, vol, t = this.ac.currentTime) {
    const o = this.ac.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o.connect(this.env(vol, dur, t));
    o.start(t); o.stop(t + dur);
  },
  soplo(tipo, f1, f2, dur, vol, t = this.ac.currentTime) {
    const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter();
    s.buffer = this.ruido; f.type = tipo;
    f.frequency.setValueAtTime(f1, t);
    f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    s.connect(f); f.connect(this.env(vol, dur, t));
    s.start(t, Math.random()); s.stop(t + dur);
  },
  tocar(n) {
    if (!this.ac || this.mudo) return;
    const T = (...a) => this.tono(...a), S = (...a) => this.soplo(...a);
    ({
      salto: () => T('sine', 260, 480, .12, .12),
      espada: () => S('bandpass', 3500, 900, .16, .35),
      piedra: () => S('bandpass', 900, 2400, .18, .4),
      flecha: () => { S('highpass', 2500, 5000, .12, .3); T('triangle', 320, 120, .1, .2); },
      clavar: () => { T('square', 180, 70, .07, .12); S('lowpass', 1800, 300, .08, .4); },
      pedrada: () => { T('sine', 190, 45, .2, .5); S('lowpass', 2600, 150, .22, .7); T('square', 420, 110, .06, .12); },
      metal: () => { T('square', 1250, 900, .22, .09); T('triangle', 2140, 1800, .3, .12); },
      sello: () => { T('sine', 700, 340, .22, .25); S('lowpass', 1500, 200, .15, .4); },
      romper: () => { T('sine', 900, 60, 1.1, .4); S('lowpass', 4000, 80, 1.2, .8); T('triangle', 1400, 500, .8, .2); },
      golpe: () => { T('sine', 110, 30, .6, .8); S('lowpass', 700, 50, .7, .9); },
      rugido: () => { T('sawtooth', 95, 38, 1.9, .3); T('sawtooth', 71, 31, 2, .3); S('lowpass', 600, 120, 1.9, .7); },
      aviso: () => { T('sawtooth', 60, 88, .8, .2); },
      dano: () => { T('square', 220, 70, .2, .18); S('lowpass', 1200, 200, .15, .4); },
      cura: () => { T('sine', 520, 780, .15, .2); T('sine', 780, 1180, .25, .15); },
      rayo: () => { T('sawtooth', 1500, 240, .5, .16); T('sine', 420, 90, .6, .4); S('bandpass', 5000, 900, .5, .5); },
      trueno: () => { S('lowpass', 900, 40, 2.2, .8); T('sine', 70, 28, 1.6, .4); },
      ola: () => { S('lowpass', 300, 1800, .9, .5); S('bandpass', 1600, 300, 1.8, .5); },
      cuervo: () => T('sawtooth', 620, 380, .16, .08),
      lanzar: () => { S('bandpass', 300, 2200, .8, .7); T('sine', 90, 260, .5, .4); },
      bandera: () => { T('triangle', 660, 660, .1, .15); T('triangle', 880, 880, .2, .12); },
    })[n]?.();
  },
  // Tambores de guerra que se aceleran con cada fase
  musica(fase, calma) {
    if (!this.ac || this.mudo) return;
    const ahora = this.ac.currentTime;
    if (this.sig < ahora) this.sig = ahora + .05;
    while (this.sig < ahora + .12) {
      const t = this.sig, p = this.paso++ % 16, v = calma ? .16 : .3;
      if ([0, 3, 6, 10].includes(p)) this.tono('sine', 95, 42, .32, v, t);
      if (!calma && [4, 12, 14].includes(p)) this.soplo('bandpass', 420, 260, .13, .3, t);
      if (fase > 1 && p % 2) this.soplo('highpass', 6000, 7000, .03, .06, t);
      if (p === 0 || p === 8) this.tono('sawtooth', [55, 55, 65.4, 49][(this.paso >> 4) % 4], [55, 55, 65.4, 49][(this.paso >> 4) % 4], .9, .055, t);
      // Flauta de barro y sonajas para la serpiente
      if (G === Quetzal) { const m = [0, , , 3, , , 5, , 7, , , 5, , 3, , ,][p]; if (m !== undefined && (this.paso >> 4) % 2) { const f = 440 * 2 ** ((m - (this.paso >> 5) % 2 * 5) / 12); this.tono('triangle', f, f * .985, .34, .07, t); } if (p % 4 === 2) this.soplo('highpass', 5200, 7800, .07, .08, t); }
      // Coro grave y campanas para las ruedas
      if (G === Ofanim) { const r = [110, 98, 130.8, 87.3][(this.paso >> 4) % 4]; if (p === 0) for (const k of [1, 1.5, 2, 3]) this.tono('sine', r * k, r * k * 1.003, 2.6, .055, t); if (p % 5 === 2) this.tono('triangle', r * [8, 6, 9, 12][p % 4], r * [8, 6, 9, 12][p % 4], .7, .035, t); }
      // Oleaje y bajo de marineros para el Kraken
      if (G === Kraken) { if (p === 0) this.soplo('lowpass', 260, 900, 1.6, .16, t); const n = [73.4, , , 73.4, , 87.3, , , 82.4, , , 73.4, , 65.4, , ,][p]; if (n) this.tono('sawtooth', n, n * .99, .3, .07, t); if (!calma && p === 8 && (this.paso >> 4) % 2) this.tono('triangle', 293.7, 277.2, 1.1, .05, t); }
      // Yunques y engranajes para Talos
      if (G === Talos) { if ([0, 4, 7, 10, 12].includes(p)) { this.tono('square', p % 4 ? 1480 : 1110, p % 4 ? 1400 : 1040, .09, .035, t); this.soplo('bandpass', 2600, 1800, .06, .16, t); } const n = [55, , 55, , 58.3, , , 55, , , 82.4, , 77.8, , 58.3, ,][p]; if (n) this.tono('sawtooth', n, n * .99, .22, .08, t); }
      // El Devorador: disonancia grave; con los colosos al lado, una fanfarria
      if (G === Devorador) { const r = [73.4, 73.4, 87.3, 65.4][(this.paso >> 4) % 4]; if (p === 0) { this.tono('sawtooth', r / 2, r / 2 * 1.01, 2.2, .1, t); this.tono('sine', r * 2.12, r * 2, 2.2, .04, t); } const m = [0, , 7, , 12, , , 10, 7, , 12, , 15, , 14, ,][p]; if (m !== undefined && !calma && (fase > 1 || (this.paso >> 5) % 2)) { const f = r * 4 * 2 ** (m / 12); this.tono('triangle', f, f * .995, .3, .055, t); this.tono('sawtooth', f / 2, f / 2, .22, .025, t); } }
      this.sig += [.17, .155, .14][fase - 1] || .17;
    }
  },
};
