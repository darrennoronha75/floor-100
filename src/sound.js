// All sound is made in the browser, so there are no audio files to load or license.

let ac, master, motor, air, airTone, drone, on = false;

function setup() {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  master = ac.createGain();
  master.gain.value = 0;
  master.connect(ac.destination);

  const noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const loop = (type, freq, gain) => {
    const src = ac.createBufferSource(), filter = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noise; src.loop = true;
    filter.type = type; filter.frequency.value = freq; g.gain.value = gain;
    src.connect(filter).connect(g).connect(master);
    src.start();
    return { filter, gain: g.gain };
  };
  const tone = (type, freq, out) => {
    const o = ac.createOscillator();
    o.type = type; o.frequency.value = freq; o.connect(out); o.start();
    return o;
  };

  motor = loop('lowpass', 130, 0);
  const a = loop('bandpass', 420, 0);
  air = a.gain; airTone = a.filter.frequency;
  const low = ac.createGain();
  low.gain.value = 0.1;
  low.connect(master);
  drone = [tone('sine', 55, low), tone('triangle', 82.6, low), tone('sine', 110.7, low)];
}

export async function setSound(want) {
  if (want && !ac) setup();
  if (!ac) return false;
  if (want) await ac.resume();
  on = want;
  master.gain.setTargetAtTime(want ? 0.8 : 0, ac.currentTime, 0.25);
  return on;
}

// Called every frame. The drone sinks in pitch as the lift goes down.
export function updateSound({ depth, speed, door }) {
  if (!on) return;
  const t = ac.currentTime, moving = door < 0.02 ? speed : 0;
  motor.gain.setTargetAtTime(0.12 + moving * 1.1, t, 0.15);
  air.setTargetAtTime(door * 0.07, t, 0.3);
  airTone.setTargetAtTime(700 - Math.max(0, depth) * 5, t, 0.5);
  drone.forEach((o, i) => o.frequency.setTargetAtTime([55, 82.6, 110.7][i] * (1 - depth * 0.0042) , t, 0.6));
}

// The arrival bell goes flat further down.
export function bell(depth) {
  if (!on) return;
  depth = Math.max(0, depth);
  const t = ac.currentTime, base = 880 * (1 - depth * 0.005);
  [[1, 0, 0.16], [0.794, 0.32, 0.14]].forEach(([k, delay, vol]) => {
    for (const [mult, v] of [[1, 1], [2.76, 0.25]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = base * k * mult;
      g.gain.setValueAtTime(0, t + delay);
      g.gain.linearRampToValueAtTime(vol * v, t + delay + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, t + delay + 1.8);
      o.connect(g).connect(master);
      o.start(t + delay); o.stop(t + delay + 1.9);
    }
  });
}

// A soft clunk as each floor goes by.
export function clunk() {
  if (!on) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
  g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.16);
  o.connect(g).connect(master); o.start(t); o.stop(t + 0.18);
}
