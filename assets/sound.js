/* Synthesised sounds (no audio files): page turn, soft tick, gentle ambient pad. Off when the user mutes; remembered on this device. */
(function () {
  const KEY = 'ptx.book.sound';
  let ctx = null, master = null, noise = null, pad = null;
  const on = () => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } };
  function ac() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function noiseBuf() {
    if (noise) return noise; const n = ctx.sampleRate * 0.6; noise = ctx.createBuffer(1, n, ctx.sampleRate); const d = noise.getChannelData(0);
    let b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = 0.86 * b + 0.14 * w; d[i] = b * 2.2; } return noise;
  }
  const S = {
    get on() { return on(); },
    set(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {} if (!v) S.padStop(); else if (S._padWanted) S.pad(); },
    flip(speed = 1) {
      if (!on() || !ac()) return; const t = ctx.currentTime, src = ctx.createBufferSource(); src.buffer = noiseBuf();
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9; bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3800, t + 0.22 / speed); bp.frequency.exponentialRampToValueAtTime(1400, t + 0.42 / speed);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.05); g.gain.exponentialRampToValueAtTime(0.12, t + 0.24 / speed); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 / speed);
      src.connect(bp); bp.connect(g); g.connect(master); src.start(t); src.stop(t + 0.6);
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t + 0.42 / speed); o.frequency.exponentialRampToValueAtTime(60, t + 0.55 / speed);
      og.gain.setValueAtTime(0.0001, t + 0.42 / speed); og.gain.exponentialRampToValueAtTime(0.12, t + 0.44 / speed); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.6 / speed); o.connect(og); og.connect(master); o.start(t + 0.4 / speed); o.stop(t + 0.65 / speed);
    },
    tick(f = 1800) {
      if (!on() || !ac()) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.05);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.09);
    },
    chime() {
      if (!on() || !ac()) return; const t = ctx.currentTime; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.exponentialRampToValueAtTime(0.07, t + i * 0.07 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.9); o.connect(g); g.connect(master); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 1); });
    },
    pad() { // slow, quiet chord pad that changes every few seconds
      S._padWanted = true; if (!on() || !ac() || pad) return;
      const out = ctx.createGain(); out.gain.value = 0.0001; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4; lp.connect(out); out.connect(master);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 380; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      const chords = [[196, 246.94, 293.66, 392], [174.61, 220, 261.63, 349.23], [164.81, 207.65, 246.94, 329.63], [174.61, 233.08, 293.66, 349.23]];
      const osc = chords[0].map((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = (i - 1.5) * 4; g.gain.value = 0.25; o.connect(g); g.connect(lp); o.start(); return o; });
      out.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 3);
      let k = 0; const iv = setInterval(() => { k = (k + 1) % chords.length; const t = ctx.currentTime; osc.forEach((o, i) => o.frequency.setTargetAtTime(chords[k][i], t, 1.2)); }, 7000);
      pad = {out, osc, lfo, iv};
    },
    padStop() { if (!pad) return; const p = pad; pad = null; clearInterval(p.iv); const t = ctx.currentTime; p.out.gain.cancelScheduledValues(t); p.out.gain.setTargetAtTime(0.0001, t, 0.4); setTimeout(() => { p.osc.forEach(o => o.stop()); p.lfo.stop(); }, 1600); },
    unlock() { if (ac() && S._padWanted && on()) S.pad(); }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => S.unlock(), {once: true, passive: true}));
  window.BookSound = S;
})();
