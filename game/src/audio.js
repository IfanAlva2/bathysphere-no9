// Synthesised sound, no audio files: sonar pings, dial clunks, chain snaps, the
// hatch groaning open, and a slow bubble ambience once the player first clicks.

let ctx = null;
let ambientStarted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.14, lowpass = 900, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sounds = {
  click() { tone(660, 0.07, 'triangle', 0.06); },
  pickup() { tone(520, 0.12, 'triangle', 0.1); tone(780, 0.16, 'triangle', 0.09, null, 0.08); },
  combine() { noise(0.16, 0.16, 2400); tone(220, 0.2, 'square', 0.05, 160, 0.05); },
  dialTurn() { tone(180, 0.06, 'square', 0.05); noise(0.05, 0.06, 3000); },
  clunk() { tone(92, 0.32, 'sine', 0.22, 55); noise(0.2, 0.14, 500); },
  refuse() { tone(140, 0.28, 'sawtooth', 0.07, 110); },
  key() { tone(1180, 0.09, 'sine', 0.08); },
  ping() { tone(1560, 0.7, 'sine', 0.1, 1420); tone(1560, 0.7, 'sine', 0.05, 1420, 0.45); },
  buzz() { tone(110, 0.35, 'sawtooth', 0.09); },
  snap() { noise(0.12, 0.24, 4200); tone(2400, 0.2, 'triangle', 0.08, 900); },
  wheel() { tone(70, 0.7, 'sawtooth', 0.06, 96); noise(0.6, 0.07, 700); },
  escape() {
    tone(392, 0.5, 'triangle', 0.12);
    tone(523, 0.5, 'triangle', 0.12, null, 0.16);
    tone(659, 0.8, 'triangle', 0.13, null, 0.32);
    noise(1.4, 0.05, 1600, 0.1);
  },
};

/** Slow bubbles and hull ticks, started on the first user gesture. */
export function startAmbience() {
  if (ambientStarted || !ensure()) return;
  ambientStarted = true;
  const bubble = () => {
    tone(300 + Math.random() * 500, 0.35, 'sine', 0.025, 900 + Math.random() * 600);
    setTimeout(bubble, 900 + Math.random() * 2600);
  };
  bubble();
}
