// THE SET KIT. Draws any floor in story.js from a set (room or outdoors) and a list of props.
// Prop signature: (E, x, z, a, b, text). E.f = lit face, E.b = lit box, E.raw = unlit face, E.g = glow.

import { camera, clamp, css, glow, lerp, mix, seeded } from './draw.js';

const PAL = { // wall, floor, ceiling, lamp light
  grey: [[128, 132, 128], [86, 88, 86], [104, 108, 106], [236, 240, 220]],
  green: [[118, 146, 116], [84, 92, 78], [140, 152, 132], [226, 244, 206]],
  teal: [[58, 112, 114], [44, 66, 70], [54, 88, 92], [190, 240, 236]],
  aqua: [[104, 178, 184], [110, 150, 152], [150, 196, 196], [226, 252, 250]],
  cream: [[206, 190, 150], [142, 108, 74], [214, 204, 176], [255, 234, 190]],
  brown: [[128, 88, 56], [84, 54, 34], [92, 64, 44], [255, 206, 140]],
  amber: [[196, 128, 62], [112, 66, 34], [150, 96, 50], [255, 196, 110]],
  gold: [[204, 156, 74], [132, 78, 40], [214, 180, 110], [255, 222, 150]],
  rust: [[150, 78, 44], [74, 52, 44], [96, 58, 42], [255, 170, 90]],
  red: [[142, 32, 28], [84, 22, 22], [84, 22, 22], [255, 90, 60]],
  wine: [[124, 34, 48], [84, 26, 34], [64, 22, 32], [255, 190, 130]],
  rose: [[204, 122, 118], [128, 74, 74], [214, 156, 146], [255, 214, 190]],
  violet: [[98, 58, 142], [58, 38, 84], [64, 40, 92], [220, 130, 255]],
  moss: [[92, 128, 84], [64, 78, 48], [126, 158, 132], [226, 246, 200]],
  white: [[214, 220, 220], [174, 182, 184], [230, 234, 232], [255, 255, 255]],
  ice: [[148, 184, 206], [140, 166, 182], [178, 206, 220], [222, 242, 255]],
  night: [[56, 70, 96], [44, 50, 66], [34, 42, 58], [160, 190, 230]],
};
const SKY = { // top, horizon, ground, light
  night: [[8, 14, 34], [44, 62, 92], [30, 36, 44], 0.55], street: [[10, 14, 28], [70, 62, 74], [38, 40, 46], 0.6],
  dawn: [[88, 122, 160], [244, 190, 150], [88, 100, 78], 0.85], day: [[74, 140, 200], [206, 228, 236], [120, 150, 110], 1],
  gold: [[96, 128, 168], [255, 196, 108], [120, 110, 56], 0.95], dusk: [[50, 44, 94], [232, 122, 92], [72, 62, 66], 0.7],
  storm: [[26, 34, 42], [92, 108, 114], [42, 52, 52], 0.55], deep: [[10, 70, 104], [6, 36, 66], [60, 78, 84], 0.6],
  space: [[2, 3, 10], [10, 12, 32], [2, 3, 8], 0.7], noon: [[92, 158, 196], [250, 226, 180], [198, 142, 82], 1],
  winter: [[116, 142, 168], [222, 230, 234], [190, 206, 214], 0.95], fogday: [[142, 156, 164], [196, 204, 206], [110, 118, 122], 0.8],
};
const rnd = seeded(100), R = Array.from({ length: 400 }, () => rnd());
const hue = i => [[176, 60, 48], [58, 104, 128], [204, 156, 70], [92, 122, 76], [136, 82, 124], [206, 190, 158]][i % 6];
const INK = [16, 18, 22];

export const parse = text => text.split(';').map(s => s.trim()).filter(Boolean).map(s => {
  const [name, x = 0, z = 1.5, a, b, ...rest] = s.split(/\s+/), n = v => (v === undefined ? undefined : +v);
  if (!P[name]) console.error('Unknown prop: ' + name);
  return { name, x: +x, z: +z, a: n(a), b: n(b), text: rest.join(' ').replace(/~/g, ' ') };
}).sort((p, q) => q.z - p.z);

function person(E, x, z, h = 1.74, color = INK) { if (z > E.cam.z + 0.5) E.cam.person(x, z, h, E.c(color, z)); }
function line(E, pts, width, fill) {
  if (pts.some(q => q[2] < E.cam.z + 0.3)) return;
  const { ctx, cam } = E;
  ctx.strokeStyle = fill; ctx.lineWidth = Math.max(1, width * cam.scale(pts[0][2])); ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach((q, i) => { const [a, b] = cam.p(...q); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke();
}
function disc(E, x, y, z, rx, ry, fill, from = 0, to = 7) {
  if (z < E.cam.z + 0.3) return;
  const [a, b] = E.cam.p(x, y, z), s = E.cam.scale(z);
  E.ctx.fillStyle = fill; E.ctx.beginPath(); E.ctx.ellipse(a, b, rx * s, ry * s, 0, from, to); E.ctx.fill();
}
function words(E, x, y, z, size, text, fill) {
  if (z < E.cam.z + 0.4) return;
  const [a, b] = E.cam.p(x, y, z), { ctx } = E;
  ctx.font = `600 ${size * E.cam.scale(z)}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fill; ctx.fillText(text, a, b);
}
function clockFace(E, x, y, z, r, k = 1) {
  disc(E, x, y, z, r, r, E.c([60, 44, 32], z, k)); disc(E, x, y, z - 0.01, r * 0.86, r * 0.86, E.c([240, 232, 206], z, k + 0.2));
  const hand = (t, l, w) => line(E, [[x, y, z - 0.02], [x + Math.sin(t) * l * r, y + Math.cos(t) * l * r, z - 0.02]], w * r, '#181410');
  hand(9.78 / 12 * Math.PI * 2, 0.45, 0.12); hand(47 / 60 * Math.PI * 2, 0.7, 0.08);
}

const P = {
  desk(E, x, z) { E.b(x - 0.9, x + 0.9, 0.68, 0.76, z, z + 0.8, [150, 118, 82]); for (const s of [-0.84, 0.74]) E.b(x + s, x + s + 0.1, 0, 0.68, z + 0.05, z + 0.7, [70, 60, 54]); E.b(x - 0.35, x + 0.35, 0.86, 1.28, z + 0.4, z + 0.45, [34, 38, 42]); },
  lampdesk(E, x, z) {
    E.b(x - 0.8, x + 0.8, 0.68, 0.76, z, z + 0.8, [150, 118, 82], 1.6); E.b(x - 0.74, x - 0.64, 0, 0.68, z + 0.05, z + 0.7, [70, 60, 54]); E.b(x + 0.64, x + 0.74, 0, 0.68, z + 0.05, z + 0.7, [70, 60, 54]);
    line(E, [[x + 0.4, 0.76, z + 0.4], [x + 0.46, 1.1, z + 0.4], [x + 0.2, 1.28, z + 0.4]], 0.03, '#23312c');
    E.cam.poly([[x + 0.08, 1.16, z + 0.4], [x + 0.3, 1.16, z + 0.4], [x + 0.25, 1.32, z + 0.4], [x + 0.15, 1.32, z + 0.4]], '#2f7a5c'); E.g(x + 0.18, 1.1, z + 0.35, 1.5, [255, 206, 120], 0.75);
  },
  screen(E, x, z) { P.desk(E, x, z); E.raw(x - 0.32, x + 0.32, 0.89, 1.25, z + 0.39, '#ffd9c4'); for (let i = 0; i < 4; i++) E.raw(x - 0.27, x - 0.27 + 0.5 * ((R[i + 9] * 5 + E.t * 0.15 * (i + 1)) % 1), 1.18 - i * 0.075, 1.2 - i * 0.075, z + 0.38, '#8c2a1c'); E.g(x, 1.05, z + 0.3, 1.2, [255, 120, 80], 0.4); },
  chair(E, x, z) { const c = [66, 82, 88]; E.b(x - 0.24, x + 0.24, 0.42, 0.48, z, z + 0.44, c, 1.2); for (const s of [-0.22, 0.18]) E.b(x + s, x + s + 0.04, 0, 0.42, z + 0.02, z + 0.4, c, 0.7); E.b(x - 0.24, x + 0.24, 0.6, 1, z + 0.4, z + 0.44, c); },
  table(E, x, z, w = 0.75) { E.b(x - w, x + w, 0.7, 0.77, z, z + 0.8, [172, 122, 76], 1.1); for (const s of [-w + 0.04, w - 0.12]) E.b(x + s, x + s + 0.08, 0, 0.7, z + 0.05, z + 0.12, [96, 66, 44]); },
  tray(E, x, z) { E.b(x - 0.22, x + 0.22, 0.77, 0.8, z + 0.2, z + 0.5, [196, 70, 48]); E.b(x - 0.08, x + 0.08, 0.8, 0.88, z + 0.3, z + 0.4, [240, 236, 226]); steam(E, x, 0.92, z + 0.3); },
  soup(E, x, z) { E.b(x - 0.13, x + 0.13, 0.77, 0.87, z + 0.2, z + 0.4, [60, 100, 128]); steam(E, x, 0.92, z + 0.2); },
  counter(E, x, z) { E.b(x - 1.5, x + 1.5, 0, 1, z, z + 0.7, [150, 160, 164]); E.b(x - 1.56, x + 1.56, 1, 1.06, z - 0.05, z + 0.75, [226, 230, 230]); },
  copier(E, x, z) { E.b(x - 0.45, x + 0.45, 0, 1, z, z + 0.7, [178, 182, 178]); E.b(x - 0.45, x + 0.45, 1, 1.12, z, z + 0.7, [90, 96, 98]); E.raw(x - 0.38, x + 0.38, 1, 1.03, z - 0.01, '#d8ffe0'); E.g(x - 0.38 + ((E.t * 0.4) % 1) * 0.76, 1.05, z - 0.05, 0.9, [170, 255, 200], 0.6); },
  papers(E, x, z, n = 5) { for (let i = 0; i < n; i++) { const o = (R[(i * 7 + n) % 400] - 0.5) * 0.12; E.b(x - 0.22 + o, x + 0.22 + o, i * 0.11, i * 0.11 + 0.1, z, z + 0.3, [226, 222, 204], 0.8 + (i % 2) * 0.25); } },
  boxes(E, x, z, n = 3) { for (let i = 0; i < n; i++) { const c = i % 2, l = i >> 1, o = (R[i + n * 5] - 0.5) * 0.12; E.b(x - 0.6 + c * 0.62 + o, x + c * 0.62 - 0.04 + o, l * 0.52, l * 0.52 + 0.5, z, z + 0.55, [182, 134, 82]); E.f(x - 0.36 + c * 0.62 + o, x - 0.28 + c * 0.62 + o, l * 0.52, l * 0.52 + 0.5, z - 0.01, [220, 190, 130]); } },
  crate(E, x, z) { E.b(x - 0.6, x + 0.6, 0, 1.1, z, z + 1, [142, 98, 56]); for (let i = 0; i < 5; i++) E.f(x - 0.57 + i * 0.24, x - 0.38 + i * 0.24, 0.04, 1.06, z - 0.01, [176, 124, 70]); },
  cabinet(E, x, z, open) { E.b(x - 0.45, x + 0.45, 0, 1.9, z, z + 1.4, [98, 116, 104]); for (let i = 0; i < 4; i++) { const o = open && i === 2 ? 0.4 : 0.01; if (open && i === 2) E.b(x - 0.4, x + 0.4, 0.98, 1.4, z - 0.4, z, [128, 148, 132]); E.f(x - 0.41, x + 0.41, 0.05 + i * 0.46, 0.46 + i * 0.46, z - o, [122, 142, 126]); E.f(x - 0.1, x + 0.1, 0.28 + i * 0.46, 0.33 + i * 0.46, z - o - 0.01, [214, 214, 190]); } if (open) E.raw(x - 0.3, x + 0.3, 1.4, 1.52, z - 0.2, '#f6eed2'); },
  lockers(E, x, z) { for (let i = 0; i < 3; i++) { const a = x - 0.75 + i * 0.5; E.b(a, a + 0.47, 0, 1.95, z, z + 0.5, hue(i + 1)); for (let j = 0; j < 3; j++) E.f(a + 0.12, a + 0.35, 1.6 + j * 0.07, 1.63 + j * 0.07, z - 0.01, INK); } },
  rack(E, x, z) { E.b(x - 0.45, x + 0.45, 0, 2.1, z, z + 1.2, [36, 42, 54]); for (let i = 0; i < 44; i++) { const on = E.still || Math.sin(E.t * (1 + R[i] * 4) + i + z) > -0.2; if (on) E.raw(x - 0.38 + (i % 4) * 0.22, x - 0.33 + (i % 4) * 0.22, 0.12 + (i >> 2) * 0.17, 0.15 + (i >> 2) * 0.17, z - 0.01, i % 5 ? '#58e6b0' : '#ffb03a'); } E.g(x, 1.1, z - 0.1, 1.3, [50, 220, 170], 0.2); },
  shelf(E, x, z, h = 2) { E.f(x - 0.75, x + 0.75, 0, h, z + 0.3, [54, 38, 28]); const n = Math.floor(h / 0.45); for (let j = 0; j < n; j++) { E.b(x - 0.78, x + 0.78, j * 0.45 + 0.04, j * 0.45 + 0.08, z, z + 0.3, [150, 104, 64]); let u = x - 0.7; for (let i = 0; u < x + 0.6; i++) { const q = R[(i * 3 + j * 17 + Math.round(z * 11 + x * 5) + 90) % 400]; const w = 0.05 + q * 0.1; if (q > 0.12) E.f(u, u + w - 0.012, j * 0.45 + 0.08, j * 0.45 + 0.24 + q * 0.16, z + 0.1, hue(Math.floor(q * 60)), 0.85); u += w; } } },
  clock(E, x, z, y = 2.2, r = 0.35) { clockFace(E, x, y, z, r); },
  clocks(E, x, z) { for (let i = 0; i < 40; i++) clockFace(E, -2.3 + (i % 8) * 0.64 + (i >> 3) % 2 * 0.2, 0.45 + (i >> 3) * 0.5, z, 0.14 + R[i] * 0.1); },
  cards(E, x, z) { for (let i = 0; i < 100; i++) { const a = x - 2.05 + (i % 20) * 0.206, y = 0.55 + Math.floor(i / 20) * 0.38; E.f(a, a + 0.16, y, y + 0.3, z - 0.02, [236, 220, 176], 1.1); E.f(a + 0.03, a + 0.13, y + 0.19, y + 0.23, z - 0.03, [186, 50, 38], 1.1); } },
  phone(E, x, z, y = 1.5, ring) { E.b(x - 0.16, x + 0.16, y - 0.26, y + 0.26, z - 0.1, z, ring ? [196, 48, 36] : [60, 62, 60], 1.4); E.f(x - 0.12, x - 0.04, y - 0.2, y + 0.2, z - 0.12, INK); E.raw(x + 0.03, x + 0.12, y + 0.08, y + 0.17, z - 0.12, ring ? '#ffe9a8' : '#4a5450'); line(E, [[x - 0.08, y - 0.2, z - 0.12], [x - 0.02, y - 0.55, z - 0.12], [x + 0.08, y - 0.26, z - 0.12]], 0.02, '#0c0c0c'); if (ring) E.g(x, y, z - 0.2, 2.1, [255, 206, 130], 0.5 + (E.still ? 0 : 0.15 * Math.sin(E.t * 3))); },
  plant(E, x, z, s = 1.2) { E.b(x - 0.16, x + 0.16, 0, 0.3, z, z + 0.3, [170, 88, 56]); for (let i = 0; i < 16; i++) { const a = (i / 15 - 0.5) * 2.5, l = s * (0.65 + R[i + 30] * 0.5), sw = Math.sin(E.t * 0.8 + i) * 0.02; const tx = x + Math.sin(a) * l * 0.75 + sw, ty = 0.3 + Math.cos(a) * l; const mx = x + Math.sin(a) * l * 0.25, my = 0.3 + l * 0.62; E.cam.poly([[x, 0.28, z], [mx - 0.05 * s, my, z], [tx, ty, z], [mx + 0.07 * s, my - 0.04, z]], E.c(mix([44, 92, 46], [112, 158, 70], R[i + 60]), z)); } },
  bed(E, x, z) { E.b(x - 0.8, x + 0.8, 0.1, 0.45, z, z + 1.9, [116, 76, 50]); E.b(x - 0.78, x + 0.78, 0.45, 0.62, z, z + 1.9, [92, 128, 160]); E.b(x - 0.6, x + 0.6, 0.62, 0.76, z + 1.4, z + 1.8, [240, 236, 226]); E.f(x - 0.85, x + 0.85, 0, 1.15, z + 1.92, [116, 76, 50]); },
  sofa(E, x, z) { const c = [152, 74, 54]; E.b(x - 0.95, x + 0.95, 0.35, 0.9, z + 0.6, z + 0.8, c, 0.8); E.b(x - 0.95, x + 0.95, 0.08, 0.45, z, z + 0.7, c); for (const s of [-1.05, 0.87]) E.b(x + s, x + s + 0.18, 0.08, 0.64, z, z + 0.8, c, 0.9); },
  piano(E, x, z) { E.b(x - 0.8, x + 0.8, 0, 1.3, z + 0.3, z + 0.7, [44, 30, 28]); E.b(x - 0.8, x + 0.8, 0.66, 0.76, z, z + 0.3, [230, 226, 212], 1.2); for (let i = 0; i < 15; i++) if (i % 7 !== 2 && i % 7 !== 6) E.f(x - 0.72 + i * 0.1, x - 0.67 + i * 0.1, 0.7, 0.76, z - 0.01, INK); E.b(x - 0.35, x + 0.35, 0.4, 0.48, z - 0.7, z - 0.4, [70, 40, 34]); E.f(x - 0.25, x + 0.25, 1, 1.24, z + 0.29, [246, 240, 220], 1.2); },
  tv(E, x, z, y = 0.8) { const f = 0.75 + (E.still ? 0 : 0.25 * Math.sin(E.t * 3 + x * 9)); E.b(x - 0.42, x + 0.42, y - 0.28, y + 0.34, z, z + 0.3, [28, 32, 34]); E.raw(x - 0.37, x + 0.37, y - 0.23, y + 0.29, z - 0.01, css([126, 206, 214], f)); E.raw(x - 0.08, x + 0.08, y - 0.18, y + 0.16, z - 0.02, 'rgba(255,240,206,.9)'); E.raw(x - 0.025, x + 0.025, y - 0.18, y + 0.02, z - 0.03, '#10201f'); E.g(x, y, z - 0.1, 0.9, [110, 210, 220], 0.35 * f); },
  screenwall(E, x, z) { E.raw(x - 1, x + 1, 1.2, 2.3, z - 0.01, '#d9e6ee'); [0.4, 0.65, 0.5, 0.8].forEach((h, i) => E.raw(x - 0.8 + i * 0.42, x - 0.52 + i * 0.42, 1.3, 1.3 + h, z - 0.02, ['#4d8fb0', '#e2694a', '#4d8fb0', '#e2b04a'][i])); E.g(x, 1.7, z - 0.1, 2, [190, 220, 240], 0.3); },
  window(E, x, z, y = 1.6) { E.raw(x - 0.75, x + 0.75, y - 0.65, y + 0.7, z - 0.01, '#0e1730'); for (let i = 0; i < 26; i++) { const q = R[(i * 5 + Math.round(x * 13) + 60) % 400], u = x - 0.68 + (i % 9) * 0.155, v = y - 0.58 + Math.floor(i / 9) * 0.2; if (q > 0.35) E.raw(u, u + 0.06, v, v + 0.08, z - 0.02, q > 0.7 ? '#ffd98a' : '#7d93b8'); } for (const s of [-0.78, -0.02, 0.72]) E.f(x + s, x + s + 0.06, y - 0.7, y + 0.75, z - 0.03, [220, 214, 196]); E.f(x - 0.8, x + 0.8, y - 0.74, y - 0.65, z - 0.04, [230, 224, 206]); },
  door(E, x, z, lit) { if (Math.abs(x) > 1.2 && z < E.depth - 0.5) { const c = E.c([120, 82, 58], z); E.cam.poly([[x, 0, z], [x, 2.05, z], [x, 2.05, z + 0.9], [x, 0, z + 0.9]], c); return; } E.f(x - 0.5, x + 0.5, 0, 2.12, z - 0.01, [220, 212, 190]); E.f(x - 0.43, x + 0.43, 0, 2.05, z - 0.02, lit ? [178, 62, 42] : [112, 84, 62]); E.raw(x + 0.28, x + 0.35, 0.96, 1.03, z - 0.03, '#f0d28a'); if (lit) { E.raw(x - 0.43, x + 0.43, 0, 0.04, z - 0.04, '#fff0c0'); E.g(x, 0.1, z - 0.1, 1.4, [255, 210, 130], 0.6); } },
  person(E, x, z, h) { person(E, x, z, h); },
  couple(E, x, z) { const s = Math.sin(E.t * 1.2 + x) * 0.07; person(E, x - 0.17 + s, z, 1.78); person(E, x + 0.17 + s, z + 0.05, 1.66, [70, 24, 30]); },
  coat(E, x, z) { E.b(x - 0.02, x + 0.02, 0, 1.8, z, z + 0.04, [60, 44, 34]); E.b(x - 0.4, x + 0.4, 1.74, 1.79, z, z + 0.04, [90, 66, 48]); const c = [76, 86, 104]; E.cam.poly([[x - 0.1, 1.72, z - 0.05], [x + 0.1, 1.72, z - 0.05], [x + 0.28, 1.5, z - 0.05], [x + 0.32, 0.55, z - 0.05], [x - 0.32, 0.55, z - 0.05], [x - 0.28, 1.5, z - 0.05]], E.c(c, z, 0.9 + (Math.abs(x) % 0.7))); line(E, [[x, 1.66, z - 0.06], [x, 0.57, z - 0.06]], 0.015, E.c(INK, z)); E.f(x - 0.09, x + 0.09, 1.35, 1.7, z - 0.07, [190, 58, 42]); },
  suitcase(E, x, z) { E.b(x - 0.26, x + 0.26, 0, 0.42, z, z + 0.2, [128, 70, 42], 1.1); E.f(x - 0.18, x - 0.13, 0, 0.42, z - 0.01, [216, 176, 108]); E.f(x + 0.13, x + 0.18, 0, 0.42, z - 0.01, [216, 176, 108]); line(E, [[x - 0.08, 0.42, z], [x - 0.08, 0.5, z], [x + 0.08, 0.5, z], [x + 0.08, 0.42, z]], 0.03, E.c(INK, z)); },
  umbrella(E, x, z, h = 1.1) { line(E, [[x, 0, z], [x, h, z]], 0.03, E.c([90, 70, 54], z)); disc(E, x, h - 0.12, z, h * 0.55, h * 0.36, E.c([206, 54, 44], z, 1.2), Math.PI, 2 * Math.PI); disc(E, x, h - 0.12, z - 0.01, h * 0.18, h * 0.36, E.c([240, 224, 196], z, 1.2), Math.PI, 2 * Math.PI); },
  cello(E, x, z) { const c = E.c([64, 48, 44], z, 1.2); disc(E, x, 0.42, z, 0.3, 0.4, c); disc(E, x, 0.92, z, 0.22, 0.28, c); E.f(x - 0.06, x + 0.06, 1.1, 1.75, z, [64, 48, 44], 1.2); E.raw(x - 0.03, x + 0.1, 0.6, 0.72, z - 0.01, '#c9a35c'); },
  candle(E, x, z, y = 0.8) { E.b(x - 0.03, x + 0.03, y, y + 0.2, z + 0.3, z + 0.35, [240, 230, 204], 1.6); flame(E, x, y + 0.24, z + 0.3, 2.4, 0.8); },
  cake(E, x, z) { E.b(x - 0.3, x + 0.3, 0.77, 0.99, z + 0.2, z + 0.6, [240, 206, 196], 1.5); E.f(x - 0.3, x + 0.3, 0.87, 0.9, z + 0.19, [180, 50, 60], 1.5); for (let i = 0; i < 7; i++) { E.raw(x - 0.25 + i * 0.08, x - 0.235 + i * 0.08, 0.99, 1.09, z + 0.3, '#fff'); flame(E, x - 0.243 + i * 0.08, 1.12, z + 0.3, 0.7, 0.35); } },
  balloon(E, x, z) { const y = (E.out ? 3 : 1.75) + Math.sin(E.t * 0.7 + x) * 0.06, i = Math.round(Math.abs(x * 10)); line(E, [[x, 0.7, z], [x, y - 0.2, z]], 0.008, 'rgba(240,240,230,.6)'); disc(E, x, y, z, 0.2, 0.25, E.c(hue(i), z, 1.6)); disc(E, x - 0.07, y + 0.09, z, 0.04, 0.06, 'rgba(255,255,255,.5)'); },
  washer(E, x, z) { E.b(x - 0.44, x + 0.44, 0, 1, z, z + 0.7, [226, 230, 230]); E.f(x - 0.4, x + 0.4, 0.86, 0.96, z - 0.01, [120, 140, 150]); disc(E, x, 0.44, z - 0.02, 0.3, 0.3, E.c([120, 130, 136], z)); disc(E, x, 0.44, z - 0.03, 0.24, 0.24, '#12222c'); const a = E.t * 5 + x; for (let i = 0; i < 3; i++) disc(E, x + Math.cos(a + i * 2.1) * 0.12, 0.44 + Math.sin(a + i * 2.1) * 0.12, z - 0.04, 0.09, 0.07, E.c(hue(i + Math.round(x * 3) + 6), z, 1.1)); },
  fridge(E, x, z) { E.raw(x - 0.4, x + 0.4, 0, 1.9, z - 0.01, '#eefaff'); for (let j = 0; j < 4; j++) { E.raw(x - 0.4, x + 0.4, 0.4 + j * 0.4, 0.42 + j * 0.4, z - 0.02, '#8aa4ae'); for (let i = 0; i < 4; i++) E.raw(x - 0.34 + i * 0.18, x - 0.22 + i * 0.18, 0.42 + j * 0.4, 0.56 + j * 0.4 + R[i + j * 4] * 0.1, z - 0.03, css(hue(i + j), 1)); } E.g(x, 1, z - 0.2, 2.4, [200, 236, 255], 0.5); },
  boiler(E, x, z) { E.b(x - 0.7, x + 0.7, 0, 2, z, z + 1, [112, 62, 44]); disc(E, x, 1.1, z - 0.01, 0.42, 0.42, E.c([60, 40, 34], z)); disc(E, x, 1.1, z - 0.02, 0.32, 0.32, '#ff8a34'); E.g(x, 1.1, z - 0.1, 2, [255, 120, 40], 0.55 + (E.still ? 0 : 0.12 * Math.sin(E.t * 4 + x))); clockFace(E, x + 0.45, 1.75, z - 0.01, 0.12); },
  pipes(E, x, z) { for (let i = 0; i < 4; i++) E.b(-6, 6, 2.1 + i * 0.13, 2.18 + i * 0.13, z + i * 0.3, z + 0.1 + i * 0.3, hue(i), 0.7); },
  ladder(E, x, z) { for (const s of [-0.22, 0.18]) E.b(x + s, x + s + 0.05, 0, 2.3, z, z + 0.05, [204, 164, 96]); for (let i = 1; i < 8; i++) E.b(x - 0.2, x + 0.2, i * 0.28, i * 0.28 + 0.04, z, z + 0.05, [204, 164, 96]); },
  mops(E, x, z) { for (let i = 0; i < 9; i++) { const u = x - 1.2 + i * 0.3, l = (R[i] - 0.5) * 0.3; line(E, [[u, 0.2, z], [u + l, 1.6, z]], 0.035, E.c([206, 164, 104], z, 1.2)); disc(E, u, 0.14, z, 0.14, 0.17, E.c([210, 206, 190], z, 1.1)); } E.b(x + 0.5, x + 0.95, 0, 0.4, z - 0.8, z - 0.4, [214, 170, 40]); },
  sign(E, x, z, y = 2, s = 0.4, text = '') { E.g(x, y, z - 0.1, s * (1.5 + text.length * 0.35), [255, 90, 54], 0.4); words(E, x, y, z - 0.05, s, text, '#ffd2bd'); },
  board(E, x, z, a, b, text) { E.f(x - 1.7, x + 1.7, 0.95, 2.3, z - 0.01, [150, 104, 64]); E.f(x - 1.62, x + 1.62, 1.02, 2.23, z - 0.02, [38, 74, 60]); words(E, x, 1.75, z - 0.03, 0.46, text, 'rgba(240,244,232,.92)'); for (let i = 0; i < 3; i++) E.raw(x - 1.2, x - 0.2 + R[i] * 1.2, 1.4 - i * 0.12, 1.415 - i * 0.12, z - 0.03, 'rgba(240,244,232,.6)'); },
  pool(E, x, z, d = 10) { E.cam.poly([[-2, 0, z], [2, 0, z], [2, 0, z + d], [-2, 0, z + d]], E.c([40, 150, 176], z, 1.3)); for (const u of [-0.7, 0.7]) for (let i = 0; i < d * 2; i++) E.cam.poly([[u - 0.05, 0.02, z + i * 0.5], [u + 0.05, 0.02, z + i * 0.5], [u + 0.05, 0.02, z + i * 0.5 + 0.28], [u - 0.05, 0.02, z + i * 0.5 + 0.28]], i % 2 ? '#e8543c' : '#f4efe2'); for (let i = 0; i < 26; i++) { const u = -1.8 + R[i] * 3.2, v = z + 0.3 + R[i + 40] * (d - 1); E.cam.poly([[u, 0.01, v], [u + 0.5 + Math.sin(E.t + i) * 0.15, 0.01, v], [u + 0.4, 0.01, v + 0.05]], 'rgba(220,250,255,.4)'); } },
  phonebox(E, x, z) { E.b(x - 0.45, x + 0.45, 0, 2.3, z, z + 0.9, [186, 36, 32], 1.5); for (let i = 0; i < 12; i++) E.raw(x - 0.34 + (i % 3) * 0.24, x - 0.14 + (i % 3) * 0.24, 0.4 + Math.floor(i / 3) * 0.4, 0.74 + Math.floor(i / 3) * 0.4, z - 0.01, '#ffe6a6'); E.raw(x - 0.38, x + 0.38, 2.06, 2.2, z - 0.01, '#fff4d8'); E.g(x, 1.2, z - 0.1, 1.8, [255, 210, 130], 0.4); },
  train(E, x, z) { E.b(-7, 7, 0.3, 2.7, z, z + 1, [36, 92, 104]); E.f(-7, 7, 1, 1.12, z - 0.01, [236, 196, 90]); for (let i = -4; i < 5; i++) { E.raw(i * 1.45 - 0.5, i * 1.45 + 0.5, 1.3, 2.2, z - 0.01, '#ffeec0'); if (i % 2) E.cam.person(i * 1.45, z - 0.02, 0, 'none'); } E.raw(-0.62, 0.62, 0.35, 2.4, z - 0.02, '#fff6da'); E.f(-0.02, 0.02, 0.35, 2.4, z - 0.02, INK); E.g(0, 1.4, z - 0.1, 3, [255, 226, 160], 0.45); E.cam.poly([[-0.7, 0, z], [0.7, 0, z], [1.3, 0, z - 2.5], [-1.3, 0, z - 2.5]], 'rgba(255,230,170,.22)'); },
  bench(E, x, z) { E.b(x - 0.8, x + 0.8, 0.42, 0.48, z, z + 0.4, [134, 92, 58]); E.b(x - 0.8, x + 0.8, 0.6, 0.92, z + 0.4, z + 0.44, [134, 92, 58]); for (const s of [-0.7, 0.62]) E.b(x + s, x + s + 0.08, 0, 0.42, z, z + 0.4, [44, 46, 50]); },
  cinema(E, x, z) { E.raw(x - 2.6, x + 2.6, 1.1, 3.6, z - 0.01, '#e9e2cf'); E.raw(x - 2.6, x + 2.6, 1.1, 1.9, z - 0.02, '#8f8a7c'); E.cam.person(x - 0.35, z - 0.03, 0, 'none'); for (const [u, h] of [[-0.3, 1.7], [0.35, 1.6]]) { disc(E, x + u, 1.1 + h * 0.62, z - 0.03, 0.12, 0.15, '#23211d'); E.raw(x + u - 0.17, x + u + 0.17, 1.12, 1.1 + h * 0.53, z - 0.03, '#23211d'); } E.g(x, 2.3, z - 0.2, 5, [240, 230, 200], 0.4); },
  seats(E, x, z) { for (let i = 0; i < 9; i++) { const u = x - 3.2 + i * 0.72; E.b(u, u + 0.62, 0, 1, z, z + 0.4, [150, 34, 44], 1.2); } },
  curtain(E, x, z) { for (let i = 0; i < 8; i++) E.f(x - 0.8 + i * 0.2, x - 0.6 + i * 0.2, 0, 4.3, z, [156, 30, 42], 0.7 + (i % 2) * 0.5); },
  pillar(E, x, z) { E.b(x - 0.22, x + 0.22, 0, 6, z, z + 0.44, [214, 190, 146]); E.b(x - 0.32, x + 0.32, 0, 0.3, z - 0.1, z + 0.54, [170, 140, 100]); },
  chandelier(E, x, z) { const y = E.h - 1; line(E, [[x, E.h, z], [x, y, z]], 0.04, '#6b4c22'); for (let i = 0; i < 9; i++) { const u = x - 0.8 + i * 0.2, v = y - 0.25 * Math.sin((i / 8) * Math.PI); line(E, [[x, y, z], [u, v, z]], 0.02, '#c79a4a'); E.raw(u - 0.025, u + 0.025, v, v + 0.13, z, '#fff3cf'); } E.g(x, y, z, 3.4, [255, 206, 120], 0.6); },
  lamp(E, x, z) { E.b(x - 0.02, x + 0.02, 0, 1.4, z, z + 0.04, [70, 56, 44]); E.cam.poly([[x - 0.24, 1.35, z], [x + 0.24, 1.35, z], [x + 0.15, 1.72, z], [x - 0.15, 1.72, z]], '#ffe2a4'); E.g(x, 1.5, z - 0.05, 2.2, [255, 196, 110], 0.6); },
  radio(E, x, z) { E.b(x - 0.3, x + 0.3, 0.77, 1.14, z + 0.2, z + 0.45, [146, 82, 44], 1.3); disc(E, x - 0.12, 0.95, z + 0.19, 0.12, 0.12, '#2c1a10'); E.raw(x + 0.05, x + 0.25, 0.98, 1.07, z + 0.19, '#ffe39a'); line(E, [[x + 0.25, 1.14, z + 0.2], [x + 0.45, 1.65, z + 0.2]], 0.012, '#d9d4c4'); E.g(x + 0.1, 1, z + 0.1, 1.4, [255, 200, 110], 0.55); for (let i = 0; i < 3; i++) { const q = (E.t * 0.35 + i / 3) % 1; E.ctx.lineWidth = 2; E.ctx.strokeStyle = `rgba(255,226,160,${0.5 * (1 - q)})`; const [a, b] = E.cam.p(x - 0.12, 0.95, z + 0.19); E.ctx.beginPath(); E.ctx.arc(a, b, (0.15 + q * 0.9) * E.cam.scale(z), Math.PI * 1.1, Math.PI * 1.9); E.ctx.stroke(); } },
  birds(E, x, z, n = 8) { for (let i = 0; i < n; i++) { const u = x + ((R[i] * 8 + E.t * (0.25 + R[i + 9] * 0.3)) % 8) - 4, v = 1.5 + R[i + 50] * (E.out ? 3.5 : 1), q = z - 2 + R[i + 70] * 4, f = Math.sin(E.t * 7 + i * 2) * 0.09, w = 0.16; line(E, [[u - w, v + f, q], [u, v, q], [u + w, v + f, q]], 0.03, E.out ? 'rgba(24,26,34,.85)' : '#f2ead2'); } },
  drift(E, x, z) { disc(E, x, 0, z, 1.1, 0.42, E.c([238, 246, 250], z, 1.2), Math.PI, 2 * Math.PI); },
  mirror(E, x, z) { E.f(x - 0.45, x + 0.45, 0.45, 2.25, z - 0.01, [196, 164, 96]); E.raw(x - 0.39, x + 0.39, 0.51, 2.19, z - 0.02, E.c([176, 206, 214], z, 0.8)); disc(E, x + 0.05, 1.72, z - 0.03, 0.09, 0.12, '#1b2429'); E.raw(x - 0.13, x + 0.23, 0.51, 1.55, z - 0.03, '#1b2429'); E.cam.poly([[x - 0.35, 1.5, z - 0.04], [x - 0.1, 2.19, z - 0.04], [x + 0.02, 2.19, z - 0.04], [x - 0.35, 1.2, z - 0.04]], 'rgba(255,255,255,.16)'); },
  barber(E, x, z) { E.b(x - 0.1, x + 0.1, 1.2, 2.1, z - 0.2, z, [244, 240, 232], 1.2); for (let i = 0; i < 6; i++) { const y = 1.2 + ((i * 0.15 + E.t * 0.1) % 0.9), y1 = Math.min(y + 0.07, 2.08); E.f(x - 0.1, x + 0.1, y, y1, z - 0.21, i % 2 ? [46, 84, 160] : [206, 48, 44], 1.2); } },
  plinth(E, x, z, k) { E.b(x - 0.3, x + 0.3, 0, 1, z, z + 0.6, [230, 224, 206]); if (k === 1) { E.b(x - 0.18, x + 0.18, 1, 1.06, z + 0.2, z + 0.3, INK); E.b(x - 0.18, x + 0.14, 1.1, 1.18, z + 0.2, z + 0.3, [190, 50, 40]); } else if (k === 2) { E.b(x - 0.1, x + 0.1, 1, 1.24, z + 0.2, z + 0.35, [240, 240, 232], 1.2); steam(E, x, 1.3, z + 0.2); } else clockFace(E, x, 1.2, z + 0.2, 0.18); E.g(x, 1.3, z, 1, [255, 240, 200], 0.3); },
  frame(E, x, z, card) { E.f(x - 0.45, x + 0.45, 1.25, 1.95, z - 0.01, card ? [240, 230, 206] : [176, 132, 64]); const i = Math.round(Math.abs(x * 3)); E.f(x - 0.38, x + 0.38, 1.32, 1.88, z - 0.02, card ? [104, 168, 190] : hue(i + 1), 1.1); E.f(x - 0.38, x + 0.38, 1.32, 1.52, z - 0.03, card ? [214, 180, 120] : hue(i + 3), 0.9); if (card) { disc(E, x + 0.15, 1.72, z - 0.04, 0.07, 0.07, '#ffe39a'); disc(E, x, 1.96, z - 0.04, 0.035, 0.035, '#d6402c'); E.g(x, 1.6, z - 0.1, 1.4, [255, 210, 140], 0.35); } },
  pine(E, x, z) { const k = E.c([22, 40, 36], z); E.cam.face(x - 0.1, x + 0.1, 0, 0.9, z, k); for (let i = 0; i < 5; i++) E.cam.poly([[x - 1.1 + i * 0.18, 0.6 + i * 0.75, z], [x + 1.1 - i * 0.18, 0.6 + i * 0.75, z], [x, 2.1 + i * 0.85, z]], k); },
  wheat(E, x, z) { for (let i = 0; i < 150; i++) { const u = -7 + i * 0.094 + R[i] * 0.1, q = z + R[i + 100] * 2.4, h = 0.6 + R[i + 200] * 0.4, sw = Math.sin(E.t * 1.1 + u * 0.8) * 0.09; if (E.path && Math.abs(u) < 0.75) continue; E.cam.poly([[u - 0.02, 0, q], [u + 0.02, 0, q], [u + sw + 0.045, h, q], [u + sw, h + 0.13, q], [u + sw - 0.03, h, q]], E.c([206 + R[i] * 40, 158, 64], q)); } },
  towel(E, x, z) { for (let i = 0; i < 5; i++) E.cam.poly([[x - 0.5 + i * 0.2, 0.02, z], [x - 0.3 + i * 0.2, 0.02, z], [x - 0.3 + i * 0.2, 0.02, z + 1.8], [x - 0.5 + i * 0.2, 0.02, z + 1.8]], E.c(i % 2 ? [240, 232, 214] : [44, 116, 150], z, 1.2)); },
  boat(E, x, z) { const y = Math.sin(E.t * 0.8) * 0.06; E.cam.poly([[x - 1, 0.5 + y, z], [x + 1, 0.5 + y, z], [x + 0.7, 0, z], [x - 0.7, 0, z]], E.c([158, 56, 44], z)); E.cam.poly([[x, 0.6 + y, z], [x, 2.6 + y, z], [x + 0.9, 0.8 + y, z]], E.c([238, 228, 206], z)); },
  lighthouse(E, x, z) { for (let i = 0; i < 6; i++) { const w = 0.95 - i * 0.09; E.cam.poly([[x - w, i * 1.05, z], [x + w, i * 1.05, z], [x + w - 0.09, i * 1.05 + 1.05, z], [x - w + 0.09, i * 1.05 + 1.05, z]], E.c(i % 2 ? [236, 230, 216] : [184, 50, 44], z, 1.3)); } E.raw(x - 0.36, x + 0.36, 6.3, 7, z, '#fff2c0'); const a = E.still ? 0.4 : Math.sin(E.t * 0.5), l = 13 * a; E.cam.poly([[x, 6.65, z], [x + l, 7.9, z], [x + l, 5.4, z]], 'rgba(255,240,190,.24)'); E.g(x, 6.65, z, 3.5, [255, 236, 180], 0.8); },
  mast(E, x, z) { for (let i = 0; i < 8; i++) { const w = 0.8 - i * 0.09, y = i * 0.85; line(E, [[x - w, y, z], [x + w - 0.09, y + 0.85, z]], 0.05, '#17151f'); line(E, [[x + w, y, z], [x - w + 0.09, y + 0.85, z]], 0.05, '#17151f'); } const on = E.still || E.t % 2 < 1.2; disc(E, x, 6.9, z, 0.1, 0.1, on ? '#ff5038' : '#54201a'); if (on) E.g(x, 6.9, z, 1.8, [255, 70, 40], 0.7); },
  ferris(E, x, z) { const y = 5; line(E, [[x - 1.8, 0, z], [x, y, z], [x + 1.8, 0, z]], 0.14, '#4c5068'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + E.t * 0.12, u = x + Math.cos(a) * 4, v = y + Math.sin(a) * 4; line(E, [[x, y, z], [u, v, z]], 0.04, '#7a7e9a'); const b = a + 0.5236; line(E, [[u, v, z], [x + Math.cos(b) * 4, y + Math.sin(b) * 4, z]], 0.07, '#ffd98a'); E.cam.face(u - 0.3, u + 0.3, v - 0.6, v - 0.1, z - 0.1, css(hue(i), 1.3)); E.g(u, v, z - 0.1, 0.9, [255, 190, 90], 0.5); } },
  tent(E, x, z) { for (let i = 0; i < 6; i++) E.cam.poly([[x - 1.2 + i * 0.4, 0, z], [x - 0.8 + i * 0.4, 0, z], [x, 2.1, z]], E.c(i % 2 ? [242, 226, 192] : [196, 70, 46], z, 1.7)); E.cam.poly([[x - 0.2, 0, z - 0.02], [x + 0.2, 0, z - 0.02], [x, 1.2, z - 0.02]], '#ffcf7c'); E.g(x, 0.6, z - 0.1, 2, [255, 180, 90], 0.45); },
  fire(E, x, z) { for (let i = 0; i < 3; i++) line(E, [[x - 0.3 + i * 0.1, 0.04, z], [x + 0.3 - i * 0.1, 0.16, z]], 0.07, '#3a2418'); for (let i = 0; i < 4; i++) flame(E, x - 0.15 + i * 0.1, 0.35 + (i % 2) * 0.12, z, i ? 0 : 4.5, 0.8, 3.5); },
  weed(E, x, z) { for (let i = 0; i < 6; i++) { const u = x + i * 0.13 - 0.3, h = 1 + R[i + 5] * 1.4; const pts = [0, 0.33, 0.66, 1].map(q => [u + Math.sin(E.t * 0.9 + q * 3 + i) * 0.16 * q, h * q, z]); line(E, pts, 0.07, E.c([34, 116, 88], z)); } },
  fish(E, x, z, n = 16) { for (let i = 0; i < n; i++) { const u = ((R[i] * 10 + E.t * 0.5) % 10) - 5, v = 1 + R[i + 60] * 2.6 + Math.sin(E.t + i) * 0.06, q = z - 2 + R[i + 90] * 3; const c = E.c([240, 176, 96], q, 1.3); disc(E, u, v, q, 0.14, 0.06, c); E.cam.poly([[u - 0.12, v, q], [u - 0.25, v + 0.08, q], [u - 0.25, v - 0.08, q]], c); } },
  whale(E, x, z) { const u = x + lerp(5, -5, E.p), y = 3.1 + Math.sin(E.t * 0.6) * 0.15, c = E.c([24, 52, 76], z, 1.3), { ctx } = E, [a, b] = E.cam.p(u, y, z), s = E.cam.scale(z); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(a - 3 * s, b + 0.1 * s); ctx.bezierCurveTo(a - 2.8 * s, b - 1.1 * s, a - 0.4 * s, b - 1.2 * s, a + 2.6 * s, b - 0.1 * s); ctx.lineTo(a + 3.5 * s, b - 0.65 * s); ctx.lineTo(a + 3.3 * s, b); ctx.lineTo(a + 3.6 * s, b + 0.45 * s); ctx.lineTo(a + 2.6 * s, b + 0.12 * s); ctx.bezierCurveTo(a + 0.8 * s, b + 0.9 * s, a - 2.2 * s, b + 1.1 * s, a - 3 * s, b + 0.1 * s); ctx.fill(); E.cam.poly([[u - 1, y - 0.6, z], [u - 0.2, y - 0.6, z], [u - 0.3, y - 1.5, z]], c); disc(E, u - 2.3, y - 0.05, z, 0.05, 0.05, '#cfe6ee'); },
  planet(E, x, z) { disc(E, x, 3, z, 2, 2, '#c97a5a'); disc(E, x + 0.45, 3.25, z, 1.85, 1.85, 'rgba(2,3,10,.55)'); line(E, [[x - 3.2, 2.4, z], [x + 3.2, 3.6, z]], 0.09, 'rgba(255,220,180,.6)'); },
  house(E, x, z) { E.b(x - 1.4, x + 1.4, 0, 3, z, z + 2, [92, 74, 78]); E.cam.poly([[x - 1.6, 3, z], [x + 1.6, 3, z], [x, 4.5, z]], E.c([58, 44, 52], z)); for (const [u, v, on] of [[-0.8, 1.9, 0], [0.5, 1.9, 1], [-0.8, 0.7, 0]]) { E.raw(x + u - 0.3, x + u + 0.3, v - 0.35, v + 0.4, z - 0.01, on ? '#ffdc8c' : '#1c2234'); if (on) E.g(x + u, v, z - 0.1, 1.7, [255, 200, 110], 0.5); } E.f(x + 0.2, x + 0.8, 0, 1.3, z - 0.01, [150, 52, 40]); },
  streetlamp(E, x, z) { const s = x > 0 ? -1 : 1; line(E, [[x, 0, z], [x, 3.6, z], [x + s * 0.6, 3.8, z]], 0.07, '#1a1c22'); disc(E, x + s * 0.62, 3.72, z, 0.16, 0.08, '#fff0c4'); E.g(x + s * 0.62, 3.7, z, 2.6, [255, 206, 130], 0.6); E.cam.poly([[x + s * 0.5, 3.7, z], [x + s * 0.74, 3.7, z], [x + s * 1.7, 0, z], [x - s * 0.5, 0, z]], 'rgba(255,214,140,.09)'); },
  car(E, x, z, on) { const c = [52, 88, 112]; E.b(x - 0.85, x + 0.85, 0.2, 0.8, z, z + 1.4, c, 1.3); E.cam.poly([[x - 0.68, 0.8, z + 0.3], [x + 0.68, 0.8, z + 0.3], [x + 0.5, 1.3, z + 0.7], [x - 0.5, 1.3, z + 0.7]], E.c([24, 34, 44], z)); for (const s of [-0.6, 0.6]) { E.raw(x + s - 0.13, x + s + 0.13, 0.48, 0.62, z - 0.01, on ? '#fff' : '#a9b4b4'); E.b(x + s - 0.13, x + s + 0.13, 0, 0.25, z + 0.1, z + 0.5, INK); } },
  dog(E, x, z) { const c = [150, 98, 54], w = Math.sin(E.t * 9) * 0.1; E.b(x - 0.3, x + 0.25, 0.26, 0.52, z, z + 0.18, c, 1.2); for (const s of [-0.28, -0.16, 0.08, 0.18]) E.b(x + s, x + s + 0.06, 0, 0.28, z, z + 0.05, c); disc(E, x + 0.32, 0.66, z - 0.02, 0.15, 0.13, E.c(c, z, 1.3)); E.f(x + 0.38, x + 0.54, 0.56, 0.66, z - 0.03, c, 1.3); E.f(x + 0.19, x + 0.27, 0.54, 0.76, z - 0.04, [84, 52, 32]); disc(E, x + 0.53, 0.65, z - 0.04, 0.03, 0.025, '#140e0a'); disc(E, x + 0.37, 0.7, z - 0.04, 0.018, 0.02, '#140e0a'); line(E, [[x - 0.28, 0.48, z], [x - 0.45, 0.72 + w, z]], 0.06, E.c(c, z, 1.2)); },
  rails(E, x, z) { for (const s of [-1.6, 1.6]) for (let i = 0; i < 20; i++) { const q = z + i; if (q < E.cam.z + 0.3) continue; E.b(s - 0.04, s + 0.04, 0, 1.1, q, q + 0.05, [150, 54, 44]); E.cam.poly([[s, 1.02, q], [s, 1.12, q], [s, 1.12, q + 1], [s, 1.02, q + 1]], E.c([176, 66, 52], q)); } },
  model(E, x, z) { E.b(x - 0.8, x + 0.8, 0, 0.7, z, z + 1, [64, 70, 74]); E.b(x - 0.35, x + 0.35, 0.7, 2.2, z + 0.3, z + 0.8, [150, 166, 164], 1.3); for (let i = 0; i < 40; i++) E.raw(x - 0.3 + (i % 5) * 0.125, x - 0.23 + (i % 5) * 0.125, 0.8 + (i >> 3) * 0.26, 0.9 + (i >> 3) * 0.26, z + 0.29, R[i] > 0.75 ? '#ffe39a' : '#2c3c40'); const y = 0.75 + (1 + Math.sin(E.t * 0.5)) * 0.62; E.raw(x - 0.04, x + 0.04, y, y + 0.14, z + 0.28, '#ff5a36'); E.g(x, y, z + 0.2, 0.6, [255, 90, 54], 0.8); E.g(x, 1.6, z, 2, [180, 230, 230], 0.3); },
  stairs(E, x, z) { E.cam.poly([[-1.4, 0.01, z + 0.4], [1.4, 0.01, z + 0.4], [1.4, 0.01, z + 3.4], [-1.4, 0.01, z + 3.4]], '#0a0605'); for (let i = 0; i < 6; i++) E.cam.poly([[-1.4, 0.02, z + i * 0.45], [1.4, 0.02, z + i * 0.45], [1.4, 0.02, z + i * 0.45 + 0.28], [-1.4, 0.02, z + i * 0.45 + 0.28]], css([190, 110, 70], 0.95 - i * 0.17)); for (const s of [-1.45, 1.45]) line(E, [[s, 1, z], [s, 0.3, z + 3]], 0.05, '#d8a060'); },
  spot(E, x, z) { E.cam.poly([[x - 0.12, E.h, z], [x + 0.12, E.h, z], [x + 1, 0, z], [x - 1, 0, z]], 'rgba(255,244,210,.17)'); disc(E, x, 0.01, z, 1, 0.13, 'rgba(255,244,210,.5)'); E.g(x, 0.7, z, 1.7, [255, 240, 200], 0.35); },
  liftrow(E, x, z) { for (let i = -2; i < 3; i++) { const u = x + i * 1.15; E.f(u - 0.5, u + 0.5, 0, 2.2, z - 0.01, [60, 24, 22], 1.5); E.raw(u - 0.4, u + 0.4, 0, 2.05, z - 0.02, '#ffdca0'); for (const s of [-0.2, 0.02, 0.22]) E.cam.person(u + s, z - 0.03, 1.65 + s * 0.3, '#2a100c'); const y = (E.t * 0.25 + i * 0.3 + 9) % 1; E.cam.poly([[u - 0.1, 2.3 + y * 0.15, z - 0.02], [u + 0.1, 2.3 + y * 0.15, z - 0.02], [u, 2.42 + y * 0.15, z - 0.02]], '#ff5a36'); } E.g(x, 1.2, z - 0.2, 4, [255, 170, 90], 0.35); },
  bike(E, x, z) { const c = '#d6503a'; for (const s of [-0.45, 0.45]) { const [a, b] = E.cam.p(x + s, 0.33, z), q = E.cam.scale(z); E.ctx.strokeStyle = '#15171a'; E.ctx.lineWidth = Math.max(1, 0.04 * q); E.ctx.beginPath(); E.ctx.arc(a, b, 0.31 * q, 0, 7); E.ctx.stroke(); } line(E, [[x - 0.45, 0.33, z], [x - 0.15, 0.8, z], [x + 0.33, 0.8, z], [x, 0.33, z], [x - 0.45, 0.33, z]], 0.035, c); line(E, [[x + 0.45, 0.33, z], [x + 0.3, 0.98, z], [x + 0.42, 1, z]], 0.035, c); E.raw(x - 0.28, x - 0.04, 0.86, 0.91, z, '#15171a'); },
  swing(E, x, z) { line(E, [[x - 1.7, 0, z], [x - 1.4, 2.6, z], [x + 1.4, 2.6, z], [x + 1.7, 0, z]], 0.08, '#b0443a'); [[-0.6, Math.sin(E.t * 1.6) * 0.5], [0.6, 0]].forEach(([u, a]) => { const y = 2.6 - 2 * Math.cos(a), q = u + Math.sin(a) * 0.9; for (const s of [-0.2, 0.2]) line(E, [[x + u + s, 2.6, z], [x + q + s, y, z]], 0.02, '#2a2c30'); E.raw(x + q - 0.26, x + q + 0.26, y - 0.05, y, z, '#3a2a20'); }); },
  xmas(E, x, z) { for (let i = 0; i < 4; i++) E.cam.poly([[x - 0.85 + i * 0.17, 0.3 + i * 0.45, z], [x + 0.85 - i * 0.17, 0.3 + i * 0.45, z], [x, 1.2 + i * 0.45, z]], css([26, 78, 52], 1 - i * 0.06)); for (let i = 0; i < 26; i++) { if (i === 11) continue; const v = R[i + 20], y = 0.4 + v * 1.8, u = x + (R[i + 50] - 0.5) * 1.3 * (1 - v); const on = E.still ? 1 : 0.6 + 0.4 * Math.sin(E.t * 1.5 + i); E.g(u, y, z - 0.05, 0.2, [[255, 90, 60], [255, 210, 90], [90, 200, 255]][i % 3], on); } E.g(x, 1.2, z - 0.1, 2.6, [255, 180, 90], 0.35); E.b(x + 0.2, x + 0.6, 0, 0.3, z - 0.6, z - 0.3, [190, 48, 44], 1.6); E.b(x - 0.5, x - 0.1, 0, 0.22, z - 0.5, z - 0.2, [60, 120, 150], 1.6); },
  treehouse(E, x, z) { E.b(x - 0.28, x + 0.28, 0, 3, z, z + 0.5, [84, 58, 40]); for (let i = 0; i < 16; i++) disc(E, x + (R[i] - 0.5) * 4.4, 4.1 + R[i + 30] * 1.8, z + 0.6, 0.8, 0.65, E.c(mix([62, 92, 38], [138, 140, 50], R[i + 5]), z)); E.b(x - 0.95, x + 0.95, 2.4, 3.7, z - 0.5, z + 0.3, [156, 106, 62]); E.raw(x - 0.2, x + 0.25, 2.8, 3.3, z - 0.51, '#ffe08e'); E.cam.poly([[x - 1.15, 3.7, z - 0.5], [x + 1.15, 3.7, z - 0.5], [x, 4.4, z - 0.5]], E.c([120, 52, 38], z)); for (let i = 0; i < 8; i++) line(E, [[x + 0.4, i * 0.3 + 0.1, z - 0.5], [x + 0.75, i * 0.3 + 0.1, z - 0.5]], 0.04, '#d9b36c'); for (const s of [0.4, 0.75]) line(E, [[x + s, 0, z - 0.5], [x + s, 2.4, z - 0.5]], 0.025, '#d9b36c'); },
  disco(E, x, z) { for (let i = 0; i < 40; i++) { const a = R[i] * 6.28 + E.t * 0.25; E.g(x + Math.cos(a) * 2.6, 0.2 + R[i + 40] * 2.3, z + 1.5 + R[i + 80], 0.14, [[255, 120, 210], [120, 190, 255], [255, 220, 130]][i % 3], 0.7); } line(E, [[x, E.h, z], [x, E.h - 0.35, z]], 0.02, '#ddd'); disc(E, x, E.h - 0.5, z, 0.2, 0.2, '#d8d4ec'); E.g(x, E.h - 0.5, z, 1.4, [230, 190, 255], 0.6); },
  rain(E) { fall(E, 170, (x, y, z) => line(E, [[x, y, z], [x - 0.02, y + 0.3, z]], 0.008, 'rgba(206,222,236,.38)'), 6); },
  snow(E) { fall(E, 150, (x, y, z, i) => disc(E, x + Math.sin(E.t * 0.7 + i) * 0.2, y, z, 0.022, 0.022, 'rgba(250,252,255,.85)'), 0.5); },
};
function fall(E, n, draw, v) { const s = E.still ? 0 : E.t; for (let i = 0; i < n; i++) draw(-4 + R[i] * 8, 4 - ((R[i + 100] * 4 + s * v) % 4), E.cam.z + 0.9 + R[i + 200] * 8, i); }
function steam(E, x, y, z) { for (let i = 0; i < 3; i++) { const q = (E.t * 0.25 + i / 3) % 1; disc(E, x + Math.sin(E.t + i * 2) * 0.05, y + q * 0.5, z, 0.05 + q * 0.07, 0.08 + q * 0.06, `rgba(244,240,232,${0.22 * (1 - q)})`); } }
function flame(E, x, y, z, r, a, s = 1) { const f = E.still ? 0 : Math.sin(E.t * 8 + x * 40) * 0.006; disc(E, x + f, y, z - 0.01, 0.018 * s, 0.04 * s, '#ffd070'); disc(E, x + f, y - 0.008 * s, z - 0.02, 0.009 * s, 0.02 * s, '#fffbe6'); if (r) E.g(x, y, z - 0.05, r, [255, 170, 80], a); }

function farLift(E, z, L) {
  const [w, h, l] = [L.wall, 2.75, L.lamp];
  if (E.out) E.g(0, 1.2, z, 5, l, 0.35);
  E.cam.face(-1.05, 1.05, 0, h, z - 0.01, css(w, 1));
  E.cam.face(-0.72, 0.72, 0, 2.25, z - 0.02, css(L.frame, 0.95));
  E.cam.face(-0.64, 0.64, 0, 2.15, z - 0.03, css(mix(w, l, 0.62)));
  E.cam.face(-0.44, 0.44, 0.12, 2.02, z - 0.04, css(mix(w, l, 0.82)));
  E.cam.face(-0.44, 0.44, 0.95, 1.02, z - 0.05, css(L.frame, 0.7));
  E.cam.face(-0.2, 0.2, 2.36, 2.56, z - 0.03, '#1a0a07');
  words(E, 0, 2.46, z - 0.04, 0.17, L.dial ? '▼' : '0', '#ff6a44');
  E.cam.poly([[-0.62, 0.01, z], [0.62, 0.01, z], [1.4, 0.01, z - 3.5], [-1.4, 0.01, z - 3.5]], css(l, 1, 0.16));
  E.g(0, 1.3, z - 0.1, 3, l, 0.3);
}

export function drawSet(ctx, r, p, env, floor, L) {
  const set = floor.set, pal = PAL[set.pal], isOut = set.kind === 'out', sky = SKY[set.sky];
  const half = set.w ?? 3, h = set.h ?? 2.7, walk = floor.mode === 'w', end = walk ? (set.d ?? 18) : 0;
  const glide = floor.mode === 'g', narrow = r.w < r.h * 0.8;
  const to = walk ? end - 0.95 : set.to ?? (glide ? (narrow ? 0.7 : 1.5) : floor.mode === 'l' ? Math.min(2.4, (set.d ?? 14) * 0.27) : -0.5);
  const cam = camera(ctx, r, { z: lerp(glide ? to - 1 : -1.4, to, p), eye: 1.55, horizon: isOut ? 0.54 : 0.48 });
  const depth = set.d ?? 40, pattern = set.lamps ?? 'on';
  const lamps = [];
  if (!isOut && pattern !== 'none') for (let z = 2, i = 0; z < depth; z += 3.4, i++) lamps.push([z, pattern === 'some' ? [1, 0.1, 0.75, 0.15, 0.9, 0.4][i % 6] : 0.9]);
  const base = isOut ? sky[3] : set.base ?? (pattern === 'none' ? 0.24 : 0.2);
  const light = z => base + lamps.reduce((s, [at, on]) => s + on * Math.exp(-(((z - at) / 2) ** 2)), 0) * 0.68;
  const fog = isOut ? sky[1] : [8, 8, 10], reach = isOut ? 34 : 60;
  const c = (color, z, k = 1) => css(mix(color.map(v => v * light(z) * k), fog, clamp((z - cam.z) / reach) * 0.92));
  const E = {
    ctx, cam, c, t: env.t, p, still: env.still, out: isOut, h, depth, path: walk,
    f: (x0, x1, y0, y1, z, color, k) => cam.face(x0, x1, y0, y1, z, c(color, z, k)),
    raw: (x0, x1, y0, y1, z, fill) => cam.face(x0, x1, y0, y1, z, fill),
    b(x0, x1, y0, y1, z0, z1, color, k = 1) {
      if (z0 < cam.z + 0.2) return;
      if (y1 < 1.55) cam.poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c(color, z0, k * 1.3));
      const s = x0 > 0 ? x0 : x1 < 0 ? x1 : null;
      if (s !== null) cam.poly([[s, y0, z0], [s, y1, z0], [s, y1, z1], [s, y0, z1]], c(color, z0, k * 0.6));
      cam.face(x0, x1, y0, y1, z0, c(color, z0, k));
    },
    // Lights look weaker by day.
    g: (x, y, z, size, color, a) => cam.glow(x, y, z, size, color, isOut && sky[3] > 0.75 ? a * 0.3 : a),
  };

  if (isOut) {
    const g = ctx.createLinearGradient(0, r.y, 0, cam.oy);
    g.addColorStop(0, css(sky[0])); g.addColorStop(1, css(sky[1]));
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    if (sky[3] < 0.72 && !['storm', 'deep', 'dusk'].includes(set.sky)) for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + R[i + 7] * 0.6})`; ctx.fillRect(r.x + R[i] * r.w, r.y + R[i + 120] * r.h * (set.void ? 1 : 0.42), 1.6, 1.6); }
    if (['gold', 'dusk', 'dawn', 'noon'].includes(set.sky)) { const y = cam.oy - r.h * (set.sky === 'noon' ? 0.3 : 0.1), x = r.x + r.w * 0.66; glow(ctx, x, y, r.h * 0.5, [255, 210, 140], 0.55); ctx.fillStyle = '#fff1c8'; ctx.beginPath(); ctx.arc(x, y, r.h * 0.045, 0, 7); ctx.fill(); }
    if (set.clouds) for (let i = 0; i < 24; i++) disc(E, -7 + ((R[i] * 14 + E.t * 0.1) % 14), 1.8 + Math.floor(i / 6) * 1.1 + R[i + 5] * 0.4, 14, 1 + R[i + 9], 0.35, 'rgba(255,255,255,.55)');
    if (set.hills) for (let j = 0; j < 2; j++) { ctx.fillStyle = css(mix(sky[1], sky[2], 0.35 + j * 0.3), 0.85); ctx.beginPath(); ctx.moveTo(r.x, cam.oy + 2); for (let i = 0; i <= 24; i++) ctx.lineTo(r.x + r.w * i / 24, cam.oy - r.h * (0.05 + 0.045 * Math.sin(i * 0.55 + j * 2.4) + 0.02 * Math.sin(i * 1.7)) * (1.3 - j * 0.5)); ctx.lineTo(r.x + r.w, cam.oy + 2); ctx.fill(); }
    if (!set.void) {
      const q = ctx.createLinearGradient(0, cam.oy, 0, r.y + r.h), ground = set.ground ?? sky[2];
      q.addColorStop(0, css(mix(ground, sky[1], 0.75))); q.addColorStop(0.35, css(ground, sky[3])); q.addColorStop(1, css(ground, sky[3] * 0.55));
      ctx.fillStyle = q; ctx.fillRect(r.x, cam.oy, r.w, r.y + r.h - cam.oy);
    }
    if (set.sea) {
      cam.poly([[-60, 0, set.sea], [60, 0, set.sea], [60, 0, 400], [-60, 0, 400]], css(mix(sky[0], sky[1], 0.35), 0.9));
      for (let i = 0; i < 60; i++) { const z = set.sea + 0.3 + R[i] ** 2 * 26, x = (R[i + 60] - 0.5) * z * 1.6, w = 0.3 + R[i + 90] * 0.8; line(E, [[x - w, 0, z], [x + w + Math.sin(E.t + i) * 0.2, 0, z]], 0.03, css(sky[1], 1.25, 0.6)); }
    }
    if (set.wet) for (let i = 0; i < 40; i++) { const z = 2.5 + R[i] * 9, x = (R[i + 40] - 0.5) * 7; line(E, [[x - 0.3, 0, z], [x + 0.3 + Math.sin(E.t * 2 + i) * 0.1, 0, z]], 0.02, 'rgba(255,206,140,.3)'); }
    if (set.sky === 'deep') for (let i = 0; i < 5; i++) cam.poly([[-4 + i * 2, 8, 16], [-3.2 + i * 2, 8, 16], [-4.4 + i * 2.6 + Math.sin(E.t * 0.3 + i) * 0.4, 0, 12], [-6 + i * 2.6, 0, 12]], 'rgba(150,220,235,.07)');
    if (walk) cam.poly([[-0.85, 0.005, cam.z + 0.3], [0.85, 0.005, cam.z + 0.3], [0.85, 0.005, end], [-0.85, 0.005, end]], css(mix(set.ground ?? sky[2], [255, 240, 210], 0.25), 0.8));
  } else {
    ctx.fillStyle = '#050506'; ctx.fillRect(r.x, r.y, r.w, r.h);
    cam.face(-half, half, 0, h, depth, css(pal[0], light(depth) * 0.85));
    cam.room(half, h, depth, { wall: pal[0], floor: pal[1], ceiling: pal[2] }, light, depth > 14 ? 0.5 : 0.34);
    cam.face(-half, half, 0, 0.12, depth - 0.01, css(pal[1], light(depth) * 0.6));
    for (const [z, on] of [...lamps].reverse()) {
      if (z < cam.z + 0.8) continue;
      cam.poly([[-0.8, h - 0.01, z - 0.2], [0.8, h - 0.01, z - 0.2], [0.8, h - 0.01, z + 0.2], [-0.8, h - 0.01, z + 0.2]], css(pal[3], 0.2 + on * 0.8));
      cam.glow(0, h - 0.1, z, 2.2, pal[3], on * 0.2);
    }
    if (set.glass) for (let z = depth - 1; z > cam.z + 0.5; z -= 1.5) { line(E, [[-half, 0, z], [-half, h, z], [half, h, z], [half, 0, z]], 0.06, c([230, 236, 220], z)); }
  }
  if (walk) farLift(E, end, L);
  for (const o of floor.props) if (['rain', 'snow'].includes(o.name) || o.z > cam.z + 0.45) P[o.name](E, o.x, o.z, o.a, o.b, o.text);
}
export const tintOf = set => (set.kind === 'out' ? mix(SKY[set.sky][0], SKY[set.sky][1], 0.6).map(v => v * 0.8) : PAL[set.pal][0].map(v => v * (set.lamps === 'none' ? 0.5 : 0.9)));
