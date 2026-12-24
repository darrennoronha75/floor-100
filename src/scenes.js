// HAND-DRAWN FLOORS. Most floors are built from the set kit (kit.js); these four are drawn by hand.
//
//   ctx    canvas context, already clipped to the doorway
//   r      the doorway on screen: { x, y, w, h }
//   p      0 to 1, how far you have scrolled through this stop
//   env    { t: seconds, speed: 0 to 1 scroll speed, feed: last frame, dpr, still: reduced motion }

import { camera, clamp, css, glow, lerp, mix, seeded, smooth } from './draw.js';

const bump = (z, at, width) => Math.exp(-(((z - at) / width) ** 2));

/* ---------- −72 Office, again ---------- */

function drawOffice(ctx, r, p, env, again = true) {
  const cam = camera(ctx, r, { z: lerp(-1.6, 3, p), eye: 1.55, horizon: 0.47 });
  // On a phone the desks move closer to the aisle so they stay in view.
  const narrow = r.w < r.h * 0.8, aisle = narrow ? 1.6 : 2.5, litRow = narrow ? 11.2 : 7.8;
  const flick = env.still ? 0.7 : 0.62 + 0.2 * Math.sin(env.t * 5) * Math.sin(env.t * 1.7);
  const lamps = again
    ? [[2, 0.1], [6, 0.1], [10, 0.1], [14, 0.1], [18, 0.1]]
    : [[2, 0.95], [6, flick], [10, 0.04], [14, 0.8], [18, 0.1]];
  const light = z => (again ? 0.3 : 0.13) + lamps.reduce((s, [at, on]) => s + on * bump(z, at, 1.9), 0) * 0.85;
  const colors = again
    ? { floor: [96, 26, 22], wall: [112, 30, 25], ceiling: [70, 20, 18] }
    : { floor: [84, 98, 88], wall: [150, 164, 142], ceiling: [168, 178, 160] };

  ctx.fillStyle = '#040605';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  cam.face(-4.4, 4.4, 0, 2.7, 21, css(colors.wall, light(20) * 0.7));
  cam.face(-0.55, 0.55, 0, 2.05, 20.95, '#070a09');
  cam.room(4.4, 2.7, 21, colors, light);
  cam.face(-0.35, 0.35, 2.2, 2.42, 20.9, again ? '#ff4a2e' : '#7dffb2');
  cam.glow(0, 2.3, 20.8, 2.2, again ? [255, 60, 30] : [80, 255, 150], 0.4);

  for (const [z, on] of [...lamps].reverse()) for (const x of [-2.3, 2.3]) {
    if (z < cam.z + 0.8) continue;
    cam.poly([[x - 0.75, 2.69, z - 0.35], [x + 0.75, 2.69, z - 0.35], [x + 0.75, 2.69, z + 0.35], [x - 0.75, 2.69, z + 0.35]],
      css([228, 244, 214], 0.16 + on));
    cam.glow(x, 2.6, z, 1.9, [190, 220, 170], on * 0.24);
  }

  for (const z of [18, 14.6, 11.2, 7.8, 4.6]) for (const x of [-aisle, aisle]) {
    if (z < cam.z + 0.9) continue;
    const k = light(z), wood = again ? [120, 40, 32] : [134, 124, 100];
    const lit = again || (z === litRow && x < 0);
    cam.box(x - 1, x + 1, 0.08, 0.7, z + 0.1, z + 0.75, wood, k * 0.45);
    cam.box(x - 1.05, x + 1.05, 0.7, 0.76, z, z + 0.85, wood, k);
    cam.box(x - 0.06, x + 0.06, 0.76, 0.95, z + 0.45, z + 0.5, [40, 42, 42], k);
    cam.box(x - 0.46, x + 0.46, 0.92, 1.48, z + 0.4, z + 0.46, [38, 42, 42], k);
    if (lit) officeScreen(cam, x, z + 0.39, again, env);
    else cam.face(x - 0.42, x + 0.42, 0.96, 1.44, z + 0.39, css([22, 30, 28], 0.6 + k * 0.6));
    // Chair, pushed in
    const dark = again ? [46, 14, 12] : [36, 46, 44];
    const cx = x + (lit ? Math.sign(x) * 0.72 : z % 3 < 1 ? 0.35 : -0.3);
    cam.box(cx - 0.03, cx + 0.03, 0.08, 0.46, z - 0.35, z - 0.3, dark, k);
    cam.box(cx - 0.25, cx + 0.25, 0.44, 0.5, z - 0.55, z - 0.1, dark, k + 0.2);
    cam.box(cx - 0.24, cx + 0.24, 0.6, 1.08, z - 0.6, z - 0.55, dark, k + 0.25);
  }
}

function officeScreen(cam, x, z, again, env) {
  const w = 0.42, y0 = 0.96, y1 = 1.44;
  if (again) {
    cam.face(x - w, x + w, y0, y1, z, '#5a0f0a');
    cam.face(x - 0.12, x + 0.12, y0 + 0.05, y1 - 0.07, z, '#ffd9b8');
    cam.face(x - 0.035, x + 0.035, y0 + 0.05, y0 + 0.24, z, '#1a0302');
    cam.face(x - 0.02, x + 0.02, y0 + 0.25, y0 + 0.3, z, '#1a0302');
    cam.glow(x, 1.2, z - 0.05, 1.5, [255, 70, 40], 0.36);
    return;
  }
  cam.face(x - w, x + w, y0, y1, z, '#bfe9ff');
  [0.6, 0.72, 0.4, 0.66].forEach((len, i) =>
    cam.face(x - w + 0.06, x - w + 0.06 + len, y1 - 0.1 - i * 0.08, y1 - 0.065 - i * 0.08, z, '#3c7796'));
  if (env.still || env.t % 1.2 < 0.7) cam.face(x - w + 0.06, x - w + 0.1, y0 + 0.05, y0 + 0.11, z, '#0b2633');
  cam.glow(x, 1.2, z - 0.05, 2.4, [120, 210, 255], 0.55);
}

/* ---------- −16 Flooded car park ---------- */

function carpark(ctx, r, p, env) {
  const cam = camera(ctx, r, { z: lerp(-1.2, 5.6, p), eye: 1.35, horizon: 0.5 });
  const sputter = env.still ? 1 : 0.85 + 0.15 * Math.sin(env.t * 9);
  const on = p < 0.56 ? 1 : p < 0.6 ? 0.35 * sputter : 0;
  const lamps = [[4, 0.9], [14, 0.55], [24, 1], [32, 0.7]];
  const light = z => 0.1 + lamps.reduce((s, [at, k]) => s + k * bump(z, at, 3.2), 0) * 0.75;
  const haze = [66, 34, 10];

  const world = dim => {
    for (let z = 37; z > cam.z - 1; z -= 1) {
      const n = Math.max(z, cam.z + 0.13), k = light(z) * dim, far = clamp(z / 42);
      const c = mix([150, 98, 48], haze, far);
      cam.poly([[-13, 2.55, n], [13, 2.55, n], [13, 2.55, z + 1.06], [-13, 2.55, z + 1.06]], css(c, k));
      if (z % 5 === 0) cam.box(-13, 13, 2.25, 2.55, z, z + 0.3, c, k * 0.8);
    }
    for (const [z, k] of [...lamps].reverse()) for (const x of [-5.6, 0, 5.6]) {
      if (z < cam.z + 0.5) continue;
      cam.face(x - 0.8, x + 0.8, 2.36, 2.43, z, css([255, 206, 130], dim, 0.35 + k * 0.6));
      cam.glow(x, 2.4, z, 2.6, [255, 150, 50], k * 0.32 * dim);
    }
    let carDone = false;
    for (const z of [34, 29, 24, 19, 14, 9, 4]) {
      if (!carDone && z < 17) { car(cam, dim, on, light(16)); carDone = true; }
      for (const x of [-8.6, -3, 3, 8.6]) {
        const c = mix([168, 128, 84], haze, clamp(z / 42)), k = light(z - 0.6) * dim;
        cam.box(x - 0.32, x + 0.32, 0, 2.55, z, z + 0.64, c, k);
        cam.face(x - 0.32, x + 0.32, 0.75, 1.15, z - 0.01, css([232, 178, 44], k * 0.9));
      }
    }
  };

  ctx.fillStyle = css(haze, 0.55);
  ctx.fillRect(r.x, r.y, r.w, r.h);
  cam.flip = -1;
  world(0.55);
  cam.flip = 1;
  ripple(ctx, r, cam.oy, env);
  const tint = ctx.createLinearGradient(0, cam.oy, 0, r.y + r.h);
  tint.addColorStop(0, 'rgba(20,14,8,.1)');
  tint.addColorStop(1, 'rgba(2,8,10,.72)');
  ctx.fillStyle = tint;
  ctx.fillRect(r.x, cam.oy, r.w, r.h);
  world(1);
}

function car(cam, dim, on, k) {
  const x = 0.7, z = 16.5, body = [92, 104, 108];
  cam.poly([[x - 0.68, 0.8, z + 0.6], [x + 0.68, 0.8, z + 0.6], [x + 0.52, 1.32, z + 1.2], [x - 0.52, 1.32, z + 1.2]], css(body, k * 0.8 * dim));
  cam.poly([[x - 0.6, 0.83, z + 0.58], [x + 0.6, 0.83, z + 0.58], [x + 0.47, 1.25, z + 1.1], [x - 0.47, 1.25, z + 1.1]], '#0b0d0d');
  cam.box(x - 0.88, x + 0.88, 0, 0.82, z, z + 1, body, k * 0.8 * dim);
  cam.face(x - 0.42, x + 0.42, 0.36, 0.58, z - 0.01, '#0d0f0f');
  for (const s of [-0.66, 0.66]) {
    cam.face(x + s - 0.15, x + s + 0.15, 0.46, 0.64, z - 0.02, on ? css([255, 250, 224], 1, 0.4 + on * 0.6) : '#2b2f2e');
    cam.glow(x + s, 0.55, z - 0.05, 2.6, [255, 240, 200], on * 0.85 * dim);
    cam.glow(x + s, 0.55, z - 0.05, 0.6, [255, 255, 240], on * dim);
  }
}

// Redraws what is already below the waterline in shifted strips.
function ripple(ctx, r, top, env) {
  const { canvas } = ctx, k = env.dpr, h = 4;
  for (let y = Math.max(0, top); y < Math.min(r.y + r.h, canvas.height / k); y += h) {
    const near = (y - top) / r.h;
    const dx = Math.sin(y * 0.16 / (0.35 + near * 2) - env.t * 1.3) * (1 + near * 13)
      + Math.sin(y * 0.05 + env.t * 0.7) * near * 8;
    ctx.drawImage(canvas, 0, y * k, canvas.width, h * k, dx, y, canvas.width / k, h);
  }
}

/* ---------- −47 Forest ---------- */

const rnd = seeded(47);
const trees = Array.from({ length: 130 }, () => {
  const z = 2.5 + rnd() * 38, side = rnd() < 0.5 ? -1 : 1;
  return {
    z, x: side * (1.5 + rnd() * (4 + z * 0.55)), w: 0.12 + rnd() * 0.22, lean: (rnd() - 0.5) * 0.9,
    branches: Array.from({ length: 6 }, () => ({ y: 2 + rnd() * 6, len: (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 1.5), up: rnd() * 0.8 - 0.1 })),
  };
}).sort((a, b) => b.z - a.z);
const motes = Array.from({ length: 90 }, () => [rnd() * 12 - 6, rnd() * 4.5, rnd() * 16, rnd() * 6]);

function forest(ctx, r, p, env) {
  const cam = camera(ctx, r, { z: lerp(-1.4, 8.5, p), eye: 1.6, horizon: 0.56, x: 0.15 });
  const fog = [92, 128, 146], near = [5, 11, 14], liftZ = 23;
  const sky = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, '#0b1922'); sky.addColorStop(0.55, css(fog, 0.95));
  sky.addColorStop(0.575, css(fog, 0.6)); sky.addColorStop(1, '#070d0e');
  ctx.fillStyle = sky;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  const mx = r.x + r.w * 0.3, my = r.y + r.h * 0.2;
  glow(ctx, mx, my, r.h * 0.65, [150, 190, 205], 0.5);
  ctx.fillStyle = '#e4eeea';
  ctx.beginPath(); ctx.arc(mx, my, r.h * 0.034, 0, 7); ctx.fill();

  let liftDrawn = false;
  let veil = 34;
  for (const t of trees) {
    if (!liftDrawn && t.z < liftZ) { otherLift(ctx, cam, liftZ, p); liftDrawn = true; }
    if (t.z < veil) { mist(ctx, r, cam, fog); veil -= 8; }
    if (t.z < cam.z + 0.5) continue;
    const c = mix(near, fog, clamp((t.z - cam.z) / 38) ** 0.8 * 0.92), fill = css(c);
    cam.poly([[t.x - t.w, -0.1, t.z], [t.x + t.w, -0.1, t.z], [t.x + t.lean + t.w * 0.35, 12, t.z], [t.x + t.lean - t.w * 0.35, 12, t.z]], fill);
    for (const b of t.branches) {
      const bx = t.x + t.lean * b.y / 12;
      cam.poly([[bx, b.y - 0.05, t.z], [bx, b.y + 0.07, t.z], [bx + b.len, b.y + b.up, t.z]], fill);
    }
  }
  ctx.fillStyle = 'rgba(214,232,236,.5)';
  for (const [x, y, z, phase] of motes) {
    const pz = cam.z + 0.8 + ((z - cam.z) % 16 + 16) % 16;
    const [a, b] = cam.p(x + Math.sin(env.t * 0.4 + phase) * 0.3, (y + 9 - env.t * 0.12) % 4.5, pz);
    const s = Math.min(3, cam.scale(pz) * 0.008);
    ctx.fillRect(a, b, s, s);
  }
}

function mist(ctx, r, cam, fog) {
  const g = ctx.createLinearGradient(0, cam.oy - r.h * 0.2, 0, cam.oy + r.h * 0.13);
  g.addColorStop(0, css(fog, 1, 0)); g.addColorStop(0.6, css(fog, 1, 0.17)); g.addColorStop(1, css(fog, 1, 0));
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
}

function otherLift(ctx, cam, z, p) {
  const x = 0.5;
  cam.glow(x, 1.2, z, 6, [255, 170, 90], 0.42);
  cam.poly([[x - 0.6, 0, z], [x + 0.6, 0, z], [x + 1.6, 0, z - 6], [x - 1.6, 0, z - 6]], 'rgba(255,190,110,.24)');
  cam.face(x - 1.05, x + 1.05, 0, 2.75, z, '#16211f');
  cam.face(x - 0.62, x + 0.62, 0, 2.15, z, '#ffd694');
  cam.face(x - 0.44, x + 0.44, 0.12, 2, z, '#ffe9bd');
  cam.face(x - 0.2, x + 0.2, 2.35, 2.52, z, '#ff5a36');
  const there = smooth(0.52, 0.6, p);
  if (there) cam.person(x, z, 1.78, `rgba(20,12,8,${there})`);
}

/* ---------- −100 The room ---------- */

function room(ctx, r, p, env) {
  const cam = camera(ctx, r, { z: lerp(-1.7, r.w < r.h * 0.8 ? -0.7 : 0.75, p), eye: 1.5, horizon: 0.46 });
  const light = z => (0.1 + 0.75 * bump(z, 3.6, 1.5)) * (1 - 0.6 * smooth(0.8, 0.88, p));
  ctx.fillStyle = '#020405';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  const colors = { floor: [58, 62, 72], wall: [70, 88, 108], ceiling: [40, 50, 64] };
  cam.face(-2.3, 2.3, 0, 2.6, 4.4, css(colors.wall, 0.62));
  cam.room(2.3, 2.6, 4.4, colors, light, 0.2);
  // A shelf, and a calendar nobody has turned
  cam.box(-2.05, -1.15, 1.75, 1.8, 4.15, 4.38, [80, 74, 70], 0.7);
  [0, 0.09, 0.2, 0.28, 0.4, 0.5, 0.58].forEach((x, i) =>
    cam.face(-2 + x, -1.93 + x, 1.8, 2.03 + (i % 3) * 0.05, 4.2, css([[120, 60, 50], [70, 100, 110], [140, 120, 80]][i % 3], 0.6)));
  cam.face(1.3, 1.75, 1.5, 2.12, 4.38, css([190, 190, 176], 0.55));
  cam.face(1.3, 1.75, 1.98, 2.12, 4.37, css([190, 60, 40], 0.7));

  // Desk and monitor. The monitor plays the last frame of this page.
  cam.box(-1.25, 1.25, 0.7, 0.76, 3, 3.95, [96, 84, 74], 0.75);
  cam.box(-1.2, 1.2, 0, 0.7, 3.8, 3.9, [50, 46, 46], 0.3);
  cam.box(-0.1, 0.1, 0.76, 1, 3.6, 3.64, [24, 26, 28], 0.8);
  cam.box(-0.86, 0.86, 0.94, 1.98, 3.5, 3.56, [22, 25, 28], 0.9);
  const [x0, y0] = cam.p(-0.82, 1.94, 3.49), [x1, y1] = cam.p(0.82, 0.98, 3.49);
  const w = x1 - x0, h = y1 - y0, { feed } = env;
  ctx.fillStyle = '#0a1210';
  ctx.fillRect(x0, y0, w, h);
  const k = Math.max(w / feed.width, h / feed.height), sw = w / k, sh = h / k;
  ctx.drawImage(feed, (feed.width - sw) / 2, (feed.height - sh) / 2, sw, sh, x0, y0, w, h);
  const off = smooth(0.8, 0.88, p); // you switch the screen off
  ctx.fillStyle = `rgba(3,5,7,${off})`;
  ctx.fillRect(x0, y0, w, h);
  cam.glow(0, 1.45, 3.4, 2.6, [110, 170, 200], 0.32 * (1 - off));
  cam.box(0.72, 0.84, 0.76, 0.9, 3.2, 3.3, [170, 70, 50], 0.7);

  // The person. Their arm moves only while you scroll.
  const s = cam.scale(2.45), [px, py] = cam.p(-0.42, 1.24, 2.45);
  const jog = Math.sin(env.t * 11) * env.speed * 0.022 * s;
  const breath = env.still ? 0 : Math.sin(env.t * 1.4) * 0.004 * s;
  const rim = ctx.createLinearGradient(px, py - 0.2 * s, px + 0.5 * s, py + 0.2 * s);
  rim.addColorStop(0, '#04070a'); rim.addColorStop(1, '#0b141b');
  ctx.save();
  ctx.translate(px, py - breath);
  ctx.fillStyle = rim;
  ctx.strokeStyle = 'rgba(150,205,230,.5)';
  ctx.lineWidth = Math.max(1, 0.008 * s);
  // Arm resting on the desk, hand on the mouse
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [width, color] of [[0.125, 'rgba(120,170,195,.55)'], [0.108, '#070d12']]) {
    ctx.strokeStyle = color; ctx.lineWidth = width * s;
    ctx.beginPath();
    ctx.moveTo(0.22 * s, 0.3 * s);
    ctx.quadraticCurveTo(0.36 * s, 0.56 * s, 0.4 * s + jog * 0.4, 0.55 * s);
    ctx.lineTo(0.56 * s + jog, 0.43 * s + jog * 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(150,205,230,.5)';
  ctx.lineWidth = Math.max(1, 0.008 * s);
  ctx.beginPath(); // shoulders
  ctx.moveTo(-0.06 * s, 0.08 * s);
  ctx.bezierCurveTo(-0.1 * s, 0.19 * s, -0.3 * s, 0.14 * s, -0.32 * s, 0.4 * s);
  ctx.lineTo(-0.34 * s, 1.4 * s); ctx.lineTo(0.3 * s, 1.4 * s); ctx.lineTo(0.29 * s, 0.4 * s);
  ctx.bezierCurveTo(0.27 * s, 0.14 * s, 0.1 * s, 0.19 * s, 0.06 * s, 0.08 * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.save(); // head, which starts to turn at the very end
  ctx.rotate(smooth(0.86, 1, p) * 0.2);
  ctx.beginPath(); ctx.ellipse(0, -0.02 * s, 0.098 * s, 0.13 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); // chair
  ctx.roundRect(-0.27 * s, 0.42 * s, 0.5 * s, 0.62 * s, 0.06 * s);
  ctx.fillStyle = '#030506'; ctx.fill();
  ctx.restore();
}

// `tint` is the light each floor throws back into the lift.
export const handmade = {
  carpark: { draw: carpark, tint: [230, 130, 40] },
  forest: { draw: forest, tint: [90, 140, 165] },
  officeAgain: { draw: drawOffice, tint: [220, 40, 24] },
  room: { draw: room, tint: [60, 105, 130] },
};
