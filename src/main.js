import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { floors as script, rides, prologue, ground, epilogue, indicator } from './story.js';
import { handmade } from './scenes.js';
import { drawSet, parse, tintOf } from './kit.js';
import { LIFTS, doorway, drawShaft, drawDoors, drawCabin, drawFilm } from './lift.js';
import { setSound, updateSound, bell, clunk } from './sound.js';
import { clamp } from './draw.js';

gsap.registerPlugin(ScrollTrigger);
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get() { try { return +localStorage.getItem('floor-100') || 0; } catch { return 0; } }, set(v) { try { localStorage.setItem('floor-100', v); } catch { /* private window */ } } };

/* ---------- Floors ---------- */

const liftAt = depth => rides.reduce((found, ride) => (depth >= ride.from ? ride.lift : found), 'office');
const build = ([name, mode, set, props, ...captions], depth) => ({ name, mode, set, props: parse(props), captions, depth, a: 0, b: 1 });
const start = build(prologue, -9), street = build(ground, 0);
const floors = script.map((entry, i) => build(entry, i + 1));
const byDepth = new Map([start, street, ...floors].map(f => [f.depth, f]));

/* ---------- Scroll timeline ---------- */
// Scrolling only changes the numbers in `s`. The render loop below draws them.

const s = { depth: -9, door: 1, step: 1, veil: 0, lift: 0, back: 0, rising: 0, home: 0 };
const UNIT = 46; // scroll length of one timeline unit, in % of the screen height
const LIFT_NAMES = Object.keys(LIFTS);
const captions = [];
const tl = gsap.timeline({ defaults: { ease: 'none' } });
let at = 0;

function say(lines, each, place = '') {
  lines.forEach((text, i) => { captions.push({ text, place, from: at, to: at + each }); at += each; });
}
function changeLift(next) {
  tl.to(s, { veil: 1, duration: 0.5 }, at - 0.5)
    .set(s, { lift: LIFT_NAMES.indexOf(next), back: 1, step: 0 }, at)
    .to(s, { veil: 0, duration: 0.5 }, at + 0.05)
    .to(s, { door: 0, duration: 0.8, ease: 'power1.in' }, at + 0.8)
    .set(s, { back: 0 }, at + 1.65);
  at += 1.7;
}
function travel(depth, duration) {
  tl.to(s, { depth, duration, ease: 'sine.inOut' }, at);
  at += duration;
}

// Leaving work
tl.to('#intro', { autoAlpha: 0, duration: 0.6 }, 0.1);
start.a = 0; at = 0.8;
say(start.captions, 2.5);
start.b = at;
changeLift('office');
travel(-0.02, 2.6);
street.a = at; street.b = at + 6;
travel(0, 0.2);
say(street.captions, 2.2);

for (const floor of floors) {
  const gate = LIFTS[liftAt(floor.depth)].gate, solid = gate !== 'glass', wide = gate === 'lattice' ? 0.86 : 1;
  travel(floor.depth, 0.8);
  floor.open = at; floor.a = at - 0.4;
  const place = floor.name;
  if (floor.mode === 'g') {
    if (solid) { tl.to(s, { door: wide, duration: 0.5, ease: 'power1.inOut' }, at); at += 0.3; }
    say(floor.captions, 2.5, place);
    if (solid) { tl.to(s, { door: 0, duration: 0.5, ease: 'power1.in' }, at - 0.1); at += 0.45; }
    floor.b = at + 0.4;
    continue;
  }
  tl.to(s, { door: 1, duration: 0.8, ease: 'power1.inOut' }, at).to(s, { step: 1, duration: 1, ease: 'sine.inOut' }, at + 0.35);
  at += 0.9;
  say(floor.captions, floor.mode === 'w' ? 2.9 : 2.5, place);
  floor.b = at;
  if (floor.mode === 'w') changeLift(liftAt(floor.depth + 1));
  else {
    tl.to(s, { step: 0, duration: 0.8, ease: 'sine.inOut' }, at).to(s, { door: 0, duration: 0.7, ease: 'power1.in' }, at + 0.35);
    at += 1.1; floor.b = at;
  }
}

// Going home
tl.set(s, { rising: 1 }, at).to(s, { depth: 0, duration: 5.2, ease: 'sine.inOut' }, at + 0.2);
at += 0.2;
say(epilogue.rising, 2.5);
at += 0.3;
const homeAt = at;
tl.set(s, { rising: 0, home: 1 }, at).to(s, { door: 1, duration: 0.9, ease: 'power1.inOut' }, at + 0.1).to(s, { step: 1, duration: 1.2, ease: 'sine.inOut' }, at + 0.5);
at += 0.6;
say(epilogue.street, 2.6);
tl.fromTo('#outro', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 }, at).to({}, { duration: 0.8 }, at + 0.7);
const total = tl.duration();

ScrollTrigger.clearScrollMemory('manual'); // always open on the title; Carry on brings people back
$('ride').style.height = `calc(100vh + ${Math.round(total * UNIT)}vh)`;
const trigger = ScrollTrigger.create({ trigger: '#ride', start: 'top top', end: 'bottom bottom', scrub: true, animation: tl });
const yOf = time => trigger.start + (time / total) * (trigger.end - trigger.start);

const lenis = still ? null : new Lenis({ lerp: 0.085 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const jump = y => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y));

/* ---------- Ride for me ---------- */

let riding = false, rideY = 0;
const PACE = 0.68; // timeline units per second
function ride(on) {
  riding = on; rideY = window.scrollY;
  $('auto').textContent = on ? 'Pause' : 'Ride for me';
  $('auto').setAttribute('aria-pressed', String(on));
}
gsap.ticker.add((time, delta) => {
  if (!riding) return;
  rideY += (Math.min(delta, 100) / 1000) * PACE * (trigger.end - trigger.start) / total;
  jump(rideY);
  if (rideY >= trigger.end) ride(false);
});
for (const type of ['wheel', 'touchmove']) addEventListener(type, () => riding && ride(false), { passive: true });
addEventListener('keydown', e => {
  if (riding && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key) && e.target === document.body) ride(false);
  if (e.key === 'Escape') directory(false);
});

/* ---------- Buttons and the floor directory ---------- */

async function sound(want) {
  const on = await setSound(want).catch(() => false);
  $('mute').textContent = on ? 'Sound on' : 'Sound off';
  $('mute').setAttribute('aria-pressed', String(on));
}
$('mute').onclick = () => sound($('mute').getAttribute('aria-pressed') !== 'true');
$('auto').onclick = () => ride(!riding);
$('enter').onclick = () => { sound(true); ride(true); };
$('again').onclick = () => { jump(0); ride(false); };

const number = depth => (depth > 0 ? '−' + depth : String(-depth));
$('directory').innerHTML = '<header><h2>Floors</h2><button type="button" id="close">Close</button></header>';
const entries = [];
rides.forEach(({ from, title }, i) => {
  const h = document.createElement('h3');
  h.textContent = title;
  $('directory').append(h);
  for (const floor of floors.slice(from - 1, (rides[i + 1]?.from ?? 101) - 1)) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'floor';
    for (const text of [number(floor.depth), floor.name]) { const el = document.createElement('span'); el.textContent = text; b.append(el); }
    b.onclick = () => { const was = riding; ride(false); jump(yOf(floor.open + 0.5)); directory(false); if (was) ride(true); };
    $('directory').append(b);
    entries.push({ b, floor });
  }
});
function directory(show) {
  if ($('directory').hidden === !show) return;
  $('directory').hidden = !show;
  $('open').setAttribute('aria-expanded', String(show));
  if (show) { ride(false); (entries.find(x => x.b.hasAttribute('aria-current')) ?? entries[0]).b.scrollIntoView({ block: 'center' }); $('close').focus(); }
  else $('open').focus({ preventScroll: true });
}
$('open').onclick = () => directory($('directory').hidden);
$('close').onclick = () => directory(false);

const saved = store.get(), savedFloor = floors.findLast(f => f.open <= saved * total);
if (savedFloor && saved < 0.985) {
  $('resume').hidden = false;
  $('resume').textContent = `Carry on from ${number(savedFloor.depth)}`;
  $('resume').onclick = () => { sound(true); jump(yOf(savedFloor.open + 0.2)); ride(true); };
}

/* ---------- Render loop ---------- */

const canvas = $('view'), ctx = canvas.getContext('2d');
const feed = document.createElement('canvas'), feedCtx = feed.getContext('2d');
let W, H, dpr;
function resize() {
  W = canvas.clientWidth; H = canvas.clientHeight;
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  feed.width = Math.round(W * 0.75); feed.height = Math.round(H * 0.75);
}
new ResizeObserver(resize).observe(canvas);
resize();

function drawFloor(floor, r, t, env) {
  const look = s.back ? 0 : floor === street && s.home ? 0.35 : clamp((t - floor.a) / (floor.b - floor.a));
  if (typeof floor.set === 'string') return handmade[floor.set].draw(ctx, r, look, env);
  // Across a walk-through floor stands the next lift, or, looking back, the one you left.
  const next = floor === start ? 'office' : liftAt(floor.depth + (s.back ? 0 : 1));
  drawSet(ctx, r, look, env, floor, LIFTS[next]);
}
const tints = new Map([...byDepth.values()].map(f => [f, typeof f.set === 'string' ? handmade[f.set].tint : tintOf(f.set)]));

let lastY = window.scrollY, speed = 0, wasOpen = true, lastFloor = -9, began = 0, savedAt = 0, shown = null;
function frame(time, delta) {
  const y = window.scrollY, t = tl.time();
  speed += (clamp(Math.abs(y - lastY) / Math.max(delta, 1) / (H * 0.0012)) - speed) * 0.12;
  lastY = y;
  if (y < 10) began = 0; else if (!began) began = performance.now();

  const L = LIFTS[LIFT_NAMES[s.lift]];
  const shake = still || s.door > 0 ? 0 : Math.sin(time * 41) * speed * 1.8;
  const r = doorway(W, H, s.step, shake);
  const flicker = still ? 1 : 1 - (Math.sin(time * 2.3) * Math.sin(time * 5.9) > 0.8 ? 0.12 : 0) * clamp(s.depth / 40);
  const dim = (1 - Math.max(0, s.depth) * 0.0032) * flicker;
  const env = { t: time, speed, feed, dpr, still };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  if (s.step < 1) drawShaft(ctx, r, s.depth, i => indicator(i, false));
  if (!s.rising) for (const i of [Math.floor(s.depth), Math.ceil(s.depth)].filter((v, k, all) => all.indexOf(v) === k)) {
    const floor = byDepth.get(i);
    if (!floor) continue;
    // Each floor slides into view from below as the lift arrives.
    const view = { ...r, y: r.y + (i - s.depth) * r.h * 1.25 };
    if (view.y > r.y + r.h || view.y + view.h < r.y) continue;
    ctx.save();
    ctx.beginPath(); ctx.rect(view.x, view.y, view.w, view.h); ctx.clip();
    drawFloor(floor, view, t, env);
    ctx.restore();
  }
  if (s.door < 1 || L.gate === 'lattice') if (s.step < 1) drawDoors(ctx, r, s.door, dim, L);
  ctx.restore();

  const here = byDepth.get(Math.round(s.depth)), seeing = ['lattice', 'glass'].includes(L.gate) ? 0.7 : s.door;
  if (s.step < 1) drawCabin(ctx, W, H, r, indicator(s.depth, !s.rising), dim, (here && tints.get(here)) || [0, 0, 0], here ? seeing * clamp(1 - Math.abs(s.depth - here.depth) * 2) : 0, L);
  drawFilm(ctx, W, H, still);
  if (s.veil > 0) { ctx.fillStyle = `rgba(6,5,4,${s.veil})`; ctx.fillRect(0, 0, W, H); }
  if (here?.set === 'room') feedCtx.drawImage(canvas, 0, 0, feed.width, feed.height);

  // Captions
  const line = captions.find(c => t >= c.from && t < c.to);
  const alpha = line ? Math.min(clamp((t - line.from) / 0.25), clamp((line.to - t) / 0.2)) : 0;
  if (line && line !== shown) { $('line').textContent = line.text; $('place').textContent = line.place; shown = line; }
  $('caption').style.opacity = $('shade').style.opacity = alpha;

  // Sound
  const open = s.door > 0.02;
  if (open && !wasOpen) bell(s.depth);
  wasOpen = open;
  const nearest = Math.round(s.depth);
  if (nearest !== lastFloor) {
    lastFloor = nearest; clunk();
    for (const { b, floor } of entries) floor.depth === nearest ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
  }
  updateSound({ depth: s.depth, speed, door: s.door });

  if (time - savedAt > 2 && y > 10) { savedAt = time; store.set(t / total); }
  if (t > homeAt && began) {
    const sec = Math.max(1, Math.round((performance.now() - began) / 1000)), m = Math.floor(sec / 60);
    if (t < total - 1.4 || !$('stats').textContent) $('stats').textContent = `The street clock says four minutes. You were in the lift for ${m ? `${m} min ${sec % 60} s` : `${sec} seconds`}.`;
  }
}
gsap.ticker.add(frame);
window.scrollTo(0, 0);
document.fonts?.ready.then(() => ScrollTrigger.refresh());

if (import.meta.env.DEV) window.__lift = { s, tl, trigger, floors, captions, yOf, jump, total };
