// audio.js — tiny WebAudio synth: card snaps, burn whoosh, clash thuds.
// No files, no network; starts on the first user gesture.

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { /* silent table is fine */ }
}
function noise(dur, gain, freq) {
  try {
    const a = ac(), len = a.sampleRate * dur, buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(a.destination); src.start();
  } catch { /* ignore */ }
}

export const sfx = {
  select: () => tone(660, 0.06, 'triangle', 0.05),
  deal:   () => noise(0.12, 0.12, 2400),
  burn:   () => { noise(0.45, 0.2, 700); tone(180, 0.4, 'sawtooth', 0.05, 520); },
  clash:  () => { tone(120, 0.25, 'square', 0.12, 55); noise(0.2, 0.18, 900); },
  win:    () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.1), i * 130)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.1), i * 160)),
};
