// Small synthesized sound effects (no audio files needed)
const Sound = (() => {
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem('mm_muted') === '1'; } catch (e) {}
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type = 'sine', vol = 0.18) {
    const c = ac(); if (!c || muted) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  return {
    pop() { tone(660, 0, 0.12, 'triangle', 0.2); tone(990, 0.03, 0.1, 'sine', 0.1); },
    unpop() { tone(440, 0, 0.1, 'triangle', 0.15); },
    good() { [784, 988, 1175].forEach((f, i) => tone(f, i * 0.09, 0.35, 'sine', 0.16)); },
    bad() { tone(220, 0, 0.25, 'sawtooth', 0.08); tone(196, 0.12, 0.3, 'sawtooth', 0.08); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.5, 'triangle', 0.15)); },
    toggleMute() { muted = !muted; try { localStorage.setItem('mm_muted', muted ? '1' : '0'); } catch (e) {} return muted; },
    get muted() { return muted; }
  };
})();
