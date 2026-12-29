// Procedural Web Audio: stone rumble, granite clicks, brush hiss
// and a soft dusk chime for scoring. No audio files, no network.

let ctx = null;
let master = null;
let muted = false;
let rumble = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function burst({ freq, q = 1, gain = 0.2, dur = 0.15, type = 'bandpass' }) {
  if (!ctx || muted) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur + 0.05);
  const filter = ctx.createBiquadFilter();
  filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(); src.stop(ctx.currentTime + dur + 0.05);
}

export function playRelease() { burst({ freq: 320, gain: 0.12, dur: 0.25 }); }
export function playBrush() { burst({ freq: 2600, q: 0.6, gain: 0.05, dur: 0.09, type: 'highpass' }); }

// Granite on granite: a short bright click scaled by impact.
export function playClick(strength) {
  if (!ctx || muted) return;
  const s = Math.min(1, strength / 260);
  burst({ freq: 1900 + s * 900, q: 6, gain: 0.08 + s * 0.3, dur: 0.07 });
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.value = 640 + s * 380;
  g.gain.setValueAtTime(0.05 + s * 0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(g).connect(master);
  osc.start(); osc.stop(ctx.currentTime + 0.13);
}

export function playChime(good) {
  if (!ctx || muted) return;
  const notes = good ? [523.25, 659.25, 783.99] : [392, 329.63, 261.63];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    const t = ctx.currentTime + i * 0.13;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    osc.connect(g).connect(master);
    osc.start(t); osc.stop(t + 0.6);
  });
}

// Looping low rumble while a stone slides; level follows speed.
export function setRumble(speed, sweeping) {
  if (!ctx || muted) return;
  if (speed > 24 && !rumble) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(1.2); src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 240;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(filter).connect(g).connect(master);
    src.start();
    rumble = { src, g, filter };
  }
  if (rumble) {
    const target = speed > 24 ? Math.min(0.16, speed / 2600) : 0;
    rumble.g.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
    rumble.filter.frequency.setTargetAtTime(sweeping ? 520 : 240, ctx.currentTime, 0.08);
    if (speed <= 24) {
      const old = rumble; rumble = null;
      setTimeout(() => { try { old.src.stop(); } catch { /* already stopped */ } }, 350);
    }
  }
}
