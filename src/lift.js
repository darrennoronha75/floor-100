// THE LIFT. Cabin, sliding doors, floor indicator and the shaft passing by.

import { clamp, css, lerp, seeded } from './draw.js';

// gate: how you see out. slot and round are solid doors with windows; lattice and glass show every floor go by.
export const LIFTS = {
  office: { gate: 'slot', wall: [38, 82, 72], frame: [172, 178, 166], door: [150, 158, 150], lamp: [255, 226, 170] },
  goods: { gate: 'lattice', wall: [116, 104, 78], frame: [214, 164, 44], door: [62, 60, 54], lamp: [255, 206, 140], hazard: true },
  brass: { gate: 'lattice', wall: [108, 58, 32], frame: [206, 158, 78], door: [206, 158, 78], lamp: [255, 200, 120], dial: true, planks: true },
  glass: { gate: 'glass', wall: [64, 88, 104], frame: [196, 214, 222], door: [196, 214, 222], lamp: [214, 236, 255] },
  white: { gate: 'slot', wall: [186, 194, 194], frame: [120, 132, 136], door: [214, 220, 220], lamp: [255, 255, 255] },
  red: { gate: 'slot', wall: [128, 30, 26], frame: [96, 90, 84], door: [118, 74, 62], lamp: [255, 170, 120] },
  small: { gate: 'round', wall: [204, 128, 56], frame: [104, 62, 36], door: [178, 104, 52], lamp: [255, 220, 150], dial: true, planks: true },
};

// The doorway on screen. step 0: you stand in the lift. step 1: the scene fills the screen.
export function doorway(W, H, step, shakeY) {
  const h0 = Math.min(H * 0.7, W * 1.45), w0 = Math.min(W * 0.76, h0 * 1.16);
  const s = lerp(1, Math.max(W / w0, H / h0) * 1.03, step);
  const w = w0 * s, h = h0 * s;
  return { x: W / 2 - w / 2, y: lerp(H * 0.57, H / 2, step) - h / 2 + shakeY, w, h };
}

// Concrete going past the door windows, with a painted number on each floor.
export function drawShaft(ctx, r, depth, label) {
  ctx.fillStyle = '#1b1f1d';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  const gap = r.h * 1.25, first = Math.floor(depth) - 1;
  for (let i = first; i < first + 4; i++) {
    const y = r.y + (i - depth) * gap;
    const g = ctx.createLinearGradient(0, y, 0, y + gap);
    g.addColorStop(0, '#0a0c0b'); g.addColorStop(0.16, '#0a0c0b'); g.addColorStop(0.17, '#c89a55');
    g.addColorStop(0.2, '#6d5a3b'); g.addColorStop(0.55, '#2c302c'); g.addColorStop(1, '#121514');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, y, r.w, gap + 1);
    ctx.fillStyle = 'rgba(240,226,196,.75)';
    ctx.font = `600 ${r.h * 0.1}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const x of [0.5]) ctx.fillText(label(i).replace('-', '−'), r.x + r.w * x, y - r.h * 0.12);
  }
}

const rnd = seeded(9);
const scuffs = Array.from({ length: 26 }, () => [rnd(), 0.45 + rnd() * 0.55, 0.02 + rnd() * 0.1, rnd() - 0.5]);
const brush = Array.from({ length: 70 }, () => [rnd(), rnd()]);

export function drawDoors(ctx, r, open, dim, L) {
  if (L.gate === 'lattice') return drawLattice(ctx, r, open, dim, L);
  if (L.gate === 'glass') return drawGlass(ctx, r, open, dim, L);
  const round = L.gate === 'round';
  const pw = r.w / 2, slide = open * pw * 1.01;
  for (const side of [-1, 1]) {
    const x = side < 0 ? r.x - slide : r.x + pw + slide;
    if (x + pw < r.x || x > r.x + r.w) continue;
    const win = round
      ? { x: x + pw / 2 - Math.min(pw * 0.34, r.h * 0.14), y: r.y + r.h * 0.2, w: Math.min(pw * 0.68, r.h * 0.28), h: Math.min(pw * 0.68, r.h * 0.28) }
      : { x: x + pw * 0.34, y: r.y + r.h * 0.14, w: pw * 0.32, h: r.h * 0.44 };
    const curve = round ? win.w / 2 : r.h * 0.012;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, r.y, pw, r.h);
    ctx.roundRect(win.x, win.y, win.w, win.h, curve);
    ctx.clip('evenodd');
    const g = ctx.createLinearGradient(x, 0, x + pw, 0);
    const tones = side < 0 ? [0.55, 0.92, 0.74, 0.62] : [0.66, 0.8, 0.95, 0.5];
    tones.forEach((t, i) => g.addColorStop(i / 3, css(L.door, t * dim)));
    ctx.fillStyle = g;
    ctx.fillRect(x, r.y, pw, r.h);
    for (const [u, v] of brush) {
      ctx.fillStyle = v > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)';
      ctx.fillRect(x + u * pw, r.y, 1 + v * 2, r.h);
    }
    ctx.strokeStyle = 'rgba(0,0,0,.2)';
    ctx.lineWidth = 1;
    for (const [u, v, len, tilt] of scuffs) {
      const a = x + ((u + side * 0.21 + 1) % 1) * pw, b = r.y + v * r.h;
      ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + len * pw, b + tilt * len * pw); ctx.stroke();
    }
    const fall = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    fall.addColorStop(0, 'rgba(0,0,0,.45)'); fall.addColorStop(0.12, 'rgba(0,0,0,0)'); fall.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = fall;
    ctx.fillRect(x, r.y, pw, r.h);
    ctx.restore();

    // Wired glass
    ctx.save();
    ctx.beginPath(); ctx.roundRect(win.x, win.y, win.w, win.h, curve); ctx.clip();
    ctx.strokeStyle = 'rgba(10,14,12,.4)'; ctx.lineWidth = 1;
    const cell = r.h * 0.03;
    ctx.beginPath();
    for (let d = -win.h; d < win.w; d += cell) {
      ctx.moveTo(win.x + d, win.y); ctx.lineTo(win.x + d + win.h, win.y + win.h);
      ctx.moveTo(win.x + d + win.h, win.y); ctx.lineTo(win.x + d, win.y + win.h);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = css([44, 50, 47], dim); ctx.lineWidth = r.h * 0.012;
    ctx.beginPath(); ctx.roundRect(win.x, win.y, win.w, win.h, curve); ctx.stroke();

    // Rubber edge where the doors meet
    ctx.fillStyle = '#080a09';
    ctx.fillRect(side < 0 ? x + pw - r.h * 0.006 : x, r.y, r.h * 0.006, r.h);
  }
}

function drawLattice(ctx, r, open, dim, L) {
  const pw = (r.w / 2) * (1 - open * 0.86), n = 4, rows = 7, rh = r.h / rows;
  for (const [width, color] of [[r.h * 0.017, 'rgba(0,0,0,.55)'], [r.h * 0.009, css(L.door, 1.05 * dim)]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath();
    for (const side of [0, 1]) {
      const x = side ? r.x + r.w - pw : r.x, cw = pw / n;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < rows; j++) {
          ctx.moveTo(x + i * cw, r.y + j * rh); ctx.lineTo(x + (i + 1) * cw, r.y + (j + 1) * rh);
          ctx.moveTo(x + (i + 1) * cw, r.y + j * rh); ctx.lineTo(x + i * cw, r.y + (j + 1) * rh);
        }
      }
      for (const i of [0, n]) { ctx.moveTo(x + i * cw, r.y); ctx.lineTo(x + i * cw, r.y + r.h); }
    }
    ctx.stroke();
  }
}

function drawGlass(ctx, r, open, dim, L) {
  const pw = r.w / 2;
  for (const side of [-1, 1]) {
    const x = side < 0 ? r.x - open * pw : r.x + pw + open * pw;
    ctx.fillStyle = 'rgba(200,226,240,.05)'; ctx.fillRect(x, r.y, pw, r.h);
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    ctx.beginPath(); ctx.moveTo(x + pw * 0.2, r.y); ctx.lineTo(x + pw * 0.45, r.y); ctx.lineTo(x + pw * 0.15, r.y + r.h); ctx.lineTo(x, r.y + r.h); ctx.lineTo(x, r.y + r.h * 0.7); ctx.fill();
    ctx.fillStyle = css(L.door, dim, 0.85);
    ctx.fillRect(side < 0 ? x + pw - r.h * 0.007 : x, r.y, r.h * 0.007, r.h);
    ctx.fillRect(x, r.y + r.h * 0.6, pw, r.h * 0.008);
  }
}

export function drawCabin(ctx, W, H, r, text, dim, tint, spill, L) {
  const u = r.h, cx = r.x + r.w / 2, cy = r.y + r.h * 0.45;
  const left = r.x - u * 0.24, R = r.x + r.w + u * 0.24, T = r.y - u * 0.27, B = r.y + r.h;
  const out = (x, y, k = 4) => [cx + (x - cx) * k, cy + (y - cy) * k];
  const shape = (pts, fill) => {
    ctx.fillStyle = fill; ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath(); ctx.fill();
  };
  const green = L.wall;

  // Front wall with the doorway cut out
  ctx.beginPath();
  ctx.rect(left, T, R - left, B - T + 1);
  ctx.rect(r.x, r.y, r.w, r.h);
  const wall = ctx.createLinearGradient(0, T, 0, B);
  wall.addColorStop(0, css(green, 1.25 * dim)); wall.addColorStop(0.45, css(green, 0.82 * dim)); wall.addColorStop(1, css(green, 0.36 * dim));
  ctx.fillStyle = wall;
  ctx.fill('evenodd');
  if (L.planks) {
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    for (let x = left; x < R; x += u * 0.08) if (x < r.x - u * 0.03 || x > r.x + r.w + u * 0.03) ctx.fillRect(x, T, u * 0.006, B - T);
  }

  // Side walls, ceiling, floor
  for (const x of [left, R]) {
    const far = x < cx ? -1 : 1;
    const g = ctx.createLinearGradient(x, 0, x + far * u * 0.75, 0);
    g.addColorStop(0, css(green, 0.7 * dim)); g.addColorStop(1, css(green, 0.2 * dim));
    shape([[x, T], out(x, T), out(x, B), [x, B]], g);
    for (const k of [1.32, 1.8]) shape([out(x, T, k), out(x, T, k * 1.012), out(x, B, k * 1.012), out(x, B, k)], 'rgba(0,0,0,.35)');
    const rail = r.y + r.h * 0.6;
    shape([out(x, rail, 1.04), out(x, rail, 4), out(x, rail + u * 0.03, 4), out(x, rail + u * 0.03, 1.04)], css([176, 172, 150], 0.72 * dim));
    shape([out(x, rail + u * 0.03, 1.04), out(x, rail + u * 0.03, 4), out(x, rail + u * 0.045, 4), out(x, rail + u * 0.045, 1.04)], 'rgba(0,0,0,.4)');
  }
  shape([[left, T], [R, T], out(R, T), out(left, T)], css([66, 74, 64], 0.8 * dim));
  shape([out(left + u * 0.3, T, 1.12), out(R - u * 0.3, T, 1.12), out(R - u * 0.3, T, 2.2), out(left + u * 0.3, T, 2.2)], css(L.lamp, dim));
  const floor = ctx.createLinearGradient(0, B, 0, B + u * 0.3);
  floor.addColorStop(0, css([54, 40, 34], 0.55 * dim)); floor.addColorStop(1, css([54, 40, 34], 0.9 * dim));
  shape([[left, B], [R, B], out(R, B), out(left, B)], floor);
  shape([[r.x, B], [r.x + r.w, B], out(r.x + r.w, B, 1.05), out(r.x, B, 1.05)], css([150, 150, 136], 0.6 * dim));

  // Steel frame
  const f = u * 0.032;
  ctx.fillStyle = css(L.frame, 0.72 * dim);
  ctx.fillRect(r.x - f, r.y - f, f, r.h + f);
  ctx.fillRect(r.x + r.w, r.y - f, f, r.h + f);
  ctx.fillStyle = css(L.frame, 0.95 * dim);
  ctx.fillRect(r.x - f, r.y - f, r.w + f * 2, f);
  if (L.hazard) {
    ctx.fillStyle = 'rgba(16,14,10,.88)';
    for (let x = r.x - f; x < r.x + r.w; x += f * 2) shape([[x, r.y], [x + f, r.y], [x + f * 2, r.y - f], [x + f, r.y - f]], ctx.fillStyle);
  }

  // Light from the ceiling and from the open doors
  ctx.globalCompositeOperation = 'lighter';
  const lamp = ctx.createRadialGradient(cx, T, 0, cx, T, u * 0.75);
  lamp.addColorStop(0, css(L.lamp, 1, 0.2 * dim)); lamp.addColorStop(1, css(L.lamp, 1, 0));
  ctx.fillStyle = lamp;
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill('evenodd');
  if (spill > 0) {
    const g = ctx.createRadialGradient(cx, r.y + r.h * 0.6, r.h * 0.3, cx, r.y + r.h * 0.6, r.h * 1.3);
    g.addColorStop(0, css(tint, 1, 0.4 * spill)); g.addColorStop(1, css(tint, 1, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill('evenodd');
  }
  ctx.globalCompositeOperation = 'source-over';

  (L.dial ? drawDial : drawIndicator)(ctx, cx, r.y - u * (L.dial ? 0.05 : 0.135), u * (L.dial ? 0.19 : 0.105), text, L);
}

// Brass half-circle with a needle, for the older lifts.
function drawDial(ctx, cx, cy, h, text, L) {
  ctx.fillStyle = css(L.frame, 0.9); ctx.beginPath(); ctx.arc(cx, cy, h * 1.06, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#efe2bd'; ctx.beginPath(); ctx.arc(cx, cy, h * 0.94, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#3a2614'; ctx.lineWidth = Math.max(1, h * 0.015);
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI, k = i % 5 ? 0.82 : 0.74; ctx.moveTo(cx + Math.cos(a) * h * 0.9, cy + Math.sin(a) * h * 0.9); ctx.lineTo(cx + Math.cos(a) * h * k, cy + Math.sin(a) * h * k); }
  ctx.stroke();
  const a = Math.PI + clamp(Math.abs(parseFloat(text) || 0) / 100) * Math.PI;
  ctx.fillStyle = '#3a2614'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 ${h * 0.36}px "Barlow Condensed", sans-serif`;
  ctx.fillText(text.replace('-', '−'), cx, cy - h * 0.3);
  ctx.strokeStyle = '#c23a24'; ctx.lineWidth = h * 0.035;
  ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * h * 0.52, cy + Math.sin(a) * h * 0.52); ctx.lineTo(cx + Math.cos(a) * h * 0.88, cy + Math.sin(a) * h * 0.88); ctx.stroke();
}

// Seven-segment display. Bits: top, upper right, lower right, bottom, lower left, upper left, middle.
const SEG = {
  0: 0b1111110, 1: 0b0110000, 2: 0b1101101, 3: 0b1111001, 4: 0b0110011, 5: 0b1011011, 6: 0b1011111, 7: 0b1110000,
  8: 0b1111111, 9: 0b1111011, '-': 0b0000001, H: 0b0110111, E: 0b1001111, L: 0b0001110, P: 0b1100111, N: 0b0010101, O: 0b1111110, U: 0b0111110, ' ': 0,
};
function drawIndicator(ctx, cx, cy, h, text) {
  const w = h * 0.52, gap = h * 0.24, total = w * 4 + gap * 3, t = h * 0.13;
  ctx.fillStyle = '#0b0605';
  ctx.beginPath(); ctx.roundRect(cx - total / 2 - h * 0.34, cy - h * 0.76, total + h * 0.68, h * 1.52, h * 0.1); ctx.fill();
  const bars = [[t, 0, w - 2 * t, t], [w - t, t * 0.6, t, h / 2 - t * 0.9], [w - t, h / 2 + t * 0.3, t, h / 2 - t * 0.9], [t, h - t, w - 2 * t, t],
    [0, h / 2 + t * 0.3, t, h / 2 - t * 0.9], [0, t * 0.6, t, h / 2 - t * 0.9], [t, h / 2 - t / 2, w - 2 * t, t]];
  const lit = text.padStart(4, ' ').slice(-4);
  ctx.save();
  for (const pass of [0, 1]) {
    ctx.fillStyle = pass ? '#ff5a36' : 'rgba(255,90,54,.07)';
    ctx.shadowColor = 'rgba(255,80,40,.9)'; ctx.shadowBlur = pass ? h * 0.35 : 0;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) bars.forEach(([x, y, bw, bh], b) => {
      if (!pass || SEG[lit[i]] & (1 << (6 - b))) ctx.rect(cx - total / 2 + i * (w + gap) + x, cy - h / 2 + y, bw, bh);
    });
    ctx.fill();
  }
  ctx.restore();
}

// Film grain and darkened corners, over everything.
let grain;
export function drawFilm(ctx, W, H, still) {
  if (!grain) {
    grain = document.createElement('canvas');
    grain.width = grain.height = 256;
    const g = grain.getContext('2d'), d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 20; }
    g.putImageData(d, 0, 0);
  }
  const ox = still ? 0 : Math.random() * 256, oy = still ? 0 : Math.random() * 256;
  for (let x = -ox; x < W; x += 256) for (let y = -oy; y < H; y += 256) ctx.drawImage(grain, x, y);
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.72)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
