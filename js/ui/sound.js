// The sound of a ballpoint on paper, made from noise. No recordings.
//
// A pen stroke is a hiss that gets brighter as the hand moves faster, broken up
// by the grain of the paper, over a softer rub from the page itself. No two are
// quite the same. The lengths and delays match the drawing in css/app.css.

// One stroke as samples between -1 and 1. Pure, so it can be tested.
export function stroke(seconds, rate, { soft = false, random = Math.random } = {}) {
  const n = Math.round(seconds * rate), out = new Float32Array(n);
  const slip = 0.42 + random() * 0.16; // where in the stroke the hand is fastest
  const near = (hz) => 1 - Math.exp((-2 * Math.PI * hz) / rate);
  const rub = near(520), floor = near(soft ? 260 : 1150);
  let bright = 0, bright2 = 0, low = 0, under = 0, grain = 0.5, target = 0.5, wait = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, speed = Math.sin(Math.PI * t ** (Math.log(0.5) / Math.log(slip))); // up and back down to a stop
    if (--wait <= 0) { target = 0.15 + 0.85 * random() ** 1.6; wait = rate / (350 + 900 * speed); } // the next bump in the paper
    grain += (target - grain) * near(700);
    const noise = random() * 2 - 1, open = near(soft ? 700 + 700 * speed : 1700 + 2900 * speed);
    bright += (noise - bright) * open;
    bright2 += (bright - bright2) * open;
    low += (bright2 - low) * floor;
    under += (noise - under) * rub;
    out[i] = ((bright2 - low) * grain * 1.5 + under * 0.5) * speed ** 0.7;
  }
  // Every stroke comes out equally loud, whatever the noise did.
  const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
  return out.map((v) => (v / peak) * 0.9);
}

let ctx = null;
function play(strokes) {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Audio) return;
  try {
    ctx ||= new Audio(); // made on the first tap, because browsers don't allow it sooner
    if (ctx.state !== 'running') ctx.resume();
    for (const [delay, seconds, volume, soft] of strokes) {
      const data = stroke(seconds, ctx.sampleRate, { soft }), buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buffer.getChannelData(0).set(data);
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      gain.gain.value = volume * (0.85 + Math.random() * 0.3);
      source.buffer = buffer;
      source.connect(gain).connect(ctx.destination);
      source.start(ctx.currentTime + 0.01 + delay);
    }
  } catch (e) { console.warn('Sound:', e); } // a silent tick is still a tick
}

const X = [[0, 0.16, 0.3], [0.15, 0.17, 0.34]];
const STRIKE = [0.33, 0.3, 0.38];
export const sounds = {
  x: () => play(X),
  xAndStrike: () => play([...X, STRIKE]),
  tally: () => play([[0, 0.12, 0.32]]),
  undo: () => play([[0, 0.2, 0.16, true]]),
};
