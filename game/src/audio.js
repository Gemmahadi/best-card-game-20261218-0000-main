// audio.js — tiny WebAudio warung sounds, no files: card slap, coin, sambal hiss.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'triangle', vol = 0.12, slide = 0) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { /* sound is decoration, never a crash */ }
}
export const sfx = {
  play: () => tone(520, 0.09, 'triangle', 0.1, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.12, -90),
  block: () => tone(300, 0.12, 'square', 0.07, -60),
  coin: () => { tone(880, 0.08); setTimeout(() => tone(1320, 0.12), 70); },
  hiss: () => tone(1800, 0.2, 'sawtooth', 0.04, -1200),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22), i * 130)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'sine'), i * 160)),
};
