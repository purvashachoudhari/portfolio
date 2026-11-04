/* SOUND: waves, footsteps, applause at the finish */
export const sound = { on: false };
let ctx = null, waves = null;
function audio() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; }
function noise(sec) { const a = audio(), b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function hit(t, dur, freq, q, gain, type = "bandpass") {
  const a = audio(), src = a.createBufferSource(); src.buffer = noise(dur + 0.05);
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = a.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + 0.05);
}
export function footstep() { try { const a = audio(); hit(a.currentTime, 0.06, 180, 1, 0.22, "lowpass"); hit(a.currentTime, 0.025, 2400, 3, 0.025); } catch (e) {} }
export function applause(level = 1) { try { const a = audio(), t0 = a.currentTime, n = Math.floor(90 * level), len = 1.6 + level; for (let i = 0; i < n; i++) { const t = t0 + Math.random() * len; hit(t, 0.03 + Math.random() * 0.03, 900 + Math.random() * 1700, 1.4, 0.05 * level * (1 - (t - t0) / (len + 0.5))); } } catch (e) {} }
function startAmbience() {
  const a = audio();
  const ws = a.createBufferSource(); ws.buffer = noise(4); ws.loop = true;
  const wf = a.createBiquadFilter(); wf.type = "lowpass"; wf.frequency.value = 520;
  const wg = a.createGain(); wg.gain.value = 0.05;
  const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.12; lg.gain.value = 0.035; lfo.connect(lg).connect(wg.gain); lfo.start();
  ws.connect(wf).connect(wg).connect(a.destination); ws.start(); waves = wg;
}
/* returns the new on/off state */
export function toggleSound() {
  sound.on = !sound.on;
  if (sound.on) { if (!waves) startAmbience(); else waves.gain.value = 0.05; }
  else { if (waves) waves.gain.value = 0; }
  return sound.on;
}
