// Small drawing helpers: a one-point-perspective camera for 2D canvas.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const css = (c, k = 1, a = 1) =>
  `rgba(${c.map(v => Math.round(clamp(v * k, 0, 255))).join(',')},${a})`;

// Repeatable random numbers, so the forest looks the same on every visit.
export function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// World units are metres: x right, y up, z away from you. r is the doorway on screen.
export function camera(ctx, r, { x = 0, eye = 1.6, z = 0, horizon = 0.5 } = {}) {
  const f = Math.max(r.h * 0.85, r.w * 0.6);
  const ox = r.x + r.w / 2, oy = r.y + r.h * horizon;
  const cam = {
    z, f, oy, flip: 1,
    scale: d => f / Math.max(d - z, 0.12),
    p(px, py, pz) {
      const s = cam.scale(pz);
      return [ox + (px - x) * s, oy - (py * cam.flip - eye) * s];
    },
    poly(points, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      points.forEach((q, i) => { const [a, b] = cam.p(...q); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); });
      ctx.closePath();
      ctx.fill();
    },
    face(x0, x1, y0, y1, pz, fill) {
      if (pz > z + 0.12) cam.poly([[x0, y0, pz], [x1, y0, pz], [x1, y1, pz], [x0, y1, pz]], fill);
    },
    box(x0, x1, y0, y1, z0, z1, color, light = 1) {
      if (z0 < z + 0.15) return;
      if (y1 < eye) cam.poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], css(color, light * 1.35));
      const side = x0 > x ? x0 : x1 < x ? x1 : null;
      if (side !== null) cam.poly([[side, y0, z0], [side, y1, z0], [side, y1, z1], [side, y0, z1]], css(color, light * 0.6));
      cam.face(x0, x1, y0, y1, z0, css(color, light));
    },
    // Floor, walls and ceiling in slices, each lit by light(z).
    room(half, height, depth, colors, light, step = 0.5) {
      for (let a = depth - step; a > z - step; a -= step) {
        const n = Math.max(a, z + 0.13), b = a + step * 1.06, k = light(a + step / 2);
        const slab = (q, c) => cam.poly(q, css(c, k));
        slab([[-half, 0, n], [half, 0, n], [half, 0, b], [-half, 0, b]], colors.floor);
        slab([[-half, height, n], [half, height, n], [half, height, b], [-half, height, b]], colors.ceiling);
        slab([[-half, 0, n], [-half, height, n], [-half, height, b], [-half, 0, b]], colors.wall);
        slab([[half, 0, n], [half, height, n], [half, height, b], [half, 0, b]], colors.wall);
      }
    },
    glow(px, py, pz, radius, color, alpha) {
      if (pz < z + 0.2 || alpha <= 0) return;
      const [a, b] = cam.p(px, py, pz);
      glow(ctx, a, b, radius * cam.scale(pz), color, alpha);
    },
    // A standing figure, seen as a silhouette.
    person(px, pz, height, fill) {
      const s = cam.scale(pz) * height, [a, b] = cam.p(px, 0, pz);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(a, b - s * 0.92, s * 0.055, s * 0.075, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(a - s * 0.03, b - s * 0.87);
      ctx.bezierCurveTo(a - s * 0.14, b - s * 0.84, a - s * 0.14, b - s * 0.7, a - s * 0.13, b - s * 0.42);
      ctx.lineTo(a - s * 0.085, b - s * 0.42); ctx.lineTo(a - s * 0.08, b);
      ctx.lineTo(a - s * 0.01, b); ctx.lineTo(a, b - s * 0.4); ctx.lineTo(a + s * 0.01, b);
      ctx.lineTo(a + s * 0.08, b); ctx.lineTo(a + s * 0.085, b - s * 0.42); ctx.lineTo(a + s * 0.13, b - s * 0.42);
      ctx.bezierCurveTo(a + s * 0.14, b - s * 0.7, a + s * 0.14, b - s * 0.84, a + s * 0.03, b - s * 0.87);
      ctx.fill();
    },
  };
  return cam;
}

export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, css(color, 1, alpha));
  g.addColorStop(0.25, css(color, 1, alpha * 0.42));
  g.addColorStop(1, css(color, 1, 0));
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalCompositeOperation = 'source-over';
}
