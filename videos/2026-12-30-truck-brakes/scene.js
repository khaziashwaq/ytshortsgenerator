/* global STORY, TIMING */
import { T, C, makeStage, mat, metal, glow, ghost, mesh, box, ball, cyl, group, ramp, pop, lerp, clamp, sign } from 'kit/stage.js';
import { makePerson, run } from 'kit/people.js';
import { makeTown, makeStudio, makeTruck, makeHose, makeSpring, makeBurst, makeArrow } from 'kit/props.js';
import { play } from 'kit/play.js';

const stage = makeStage(document.getElementById('c')), { scene } = stage;
const town = makeTown(scene), studio = makeStudio(scene), truck = makeTruck(scene);
const otto = makePerson('otto', scene), gran = makePerson('grandma', scene);
const hose = makeHose(scene), hose2 = makeHose(scene, '#2f6fd0'), air = makeBurst(scene, { n: 34, color: ['#ffffff', '#e4f3fb'], size: 0.11, speed: 5, gravity: 0, life: 0.45, seed: 3, soft: true });
const smoke = makeBurst(scene, { n: 40, color: ['#f2f2f2', '#dcdcdc'], size: 0.5, speed: 6, gravity: -1.5, life: 1.3, seed: 9, soft: true });
const crumbs = makeBurst(scene, { n: 46, color: ['#d99a4a', '#e9c48a', '#b5652a', '#f7f1e4'], size: 0.26, speed: 11, gravity: 9, life: 1.8, shape: 'box', seed: 5 });

// crossing
const zebra = group(scene); for (let i = 0; i < 7; i++) mesh(new T.PlaneGeometry(0.75, 3), '#f7f5ef', zebra, [-3.6 + i * 1.2, 0.015, 0], [-Math.PI / 2, 0, 0]);
// pressure gauge
const gauge = group(scene, [0, 3.2, 0]);
mesh(cyl(1.5, 0.4, 1.5, 64), metal('#c9ced3'), gauge, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(cyl(1.34, 0.42, 1.34, 64), '#fbfaf5', gauge, [0, 0, 0.02], [Math.PI / 2, 0, 0]);
for (let i = 0; i <= 10; i++) { const a = 2.2 - i * 0.44; mesh(box(0.06, i % 5 ? 0.16 : 0.28, 0.03, 0.01), i < 4 ? C.red : '#222', gauge, [Math.sin(-a) * 1.12, Math.cos(a) * 1.12, 0.24], [0, 0, a]); }
const needle = group(gauge, [0, 0, 0.28]); mesh(box(0.08, 1.05, 0.04, 0.02), C.red, needle, [0, 0.42, 0]); mesh(cyl(0.13, 0.1), '#222', needle, [0, 0, 0], [Math.PI / 2, 0, 0]);
sign('AIR', { w: 0.8, h: 0.3, bg: null, parent: gauge, pos: [0, -0.6, 0.25] }); mesh(cyl(0.16, 1.7), metal('#b98a3c'), gauge, [0, -2.2, 0]);
// bakery
const bakery = group(scene, [0, 0, 5.4]);
mesh(box(5, 4.4, 4.6), '#f6dcc0', bakery, [0, 2.2, 0]); mesh(box(5.2, 0.4, 4.9), '#b5523f', bakery, [0, 4.5, 0]); mesh(box(0.1, 1.5, 2.9), mat('#8fc0d8', { roughness: 0.15 }), bakery, [2.5, 1.6, 0]);
sign('BAKERY', { w: 3.2, h: 0.8, bg: '#5a2f22', fg: '#ffe9c4', parent: bakery, pos: [2.62, 3.6, 0], rot: [0, Math.PI / 2, 0] });
for (let i = 0; i < 7; i++) mesh(box(0.9, 0.08, 0.62, 0.03), i & 1 ? '#ffffff' : '#d9483b', bakery, [2.95, 2.72, -1.86 + i * 0.62], [0, 0, -0.45]);

// Brake cutaway: a can above a wheel. plate 0 = brakes off, 1 = brakes on.
const rig = group(scene);
const canMat = mat('#c4cdd4', { roughness: 0.4, metalness: 0.45, side: T.DoubleSide });
mesh(new T.CylinderGeometry(1.05, 1.05, 2.2, 48, 1, true, Math.PI / 2, Math.PI), canMat, rig, [0, 4.7, 0]);
for (const y of [3.6, 5.8]) mesh(new T.CylinderGeometry(1.12, 1.12, 0.12, 48, 1, false, Math.PI / 2, Math.PI), canMat, rig, [0, y, 0]);
for (const s of [-1, 1]) mesh(box(0.1, 2.3, 0.1, 0.02), '#e9eef1', rig, [s * 1.06, 4.7, 0]);
const plate = group(rig); mesh(cyl(0.95, 0.16, 0.95, 48), metal('#e4e8eb'), plate); mesh(cyl(0.12, 1.6), metal('#e4e8eb'), plate, [0, -0.85, 0]); const pad = mesh(box(1.1, 0.3, 0.6, 0.06), '#8b4b36', plate, [0, -1.68, 0]);
const coil = group(rig, [0, 5.74, 0]); coil.rotation.z = -Math.PI / 2; const spring = makeSpring(coil, { turns: 6, r: 0.68, wire: 0.1 });
const wheel = group(rig, [0, 1.5, 0]); mesh(cyl(1.07, 0.5, 1.07, 56), metal('#98a2a9'), wheel, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(cyl(0.72, 0.54, 0.72, 40), metal('#5f686f'), wheel, [0, 0, 0], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 6; i++) mesh(cyl(0.12, 0.62), '#f2f4f5', wheel, [Math.cos(i * Math.PI / 3) * 0.45, Math.sin(i * Math.PI / 3) * 0.45, 0], [Math.PI / 2, 0, 0]);
const hot = mesh(new T.TorusGeometry(1.08, 0.05, 12, 60), glow(C.red, 1.2), rig, [0, 1.5, 0]);
const airBox = mesh(cyl(0.94, 1, 0.94, 40), ghost('#8fdcff', 0.38), rig), dots = Array.from({ length: 26 }, () => mesh(ball(0.06, 12), glow('#c9f0ff', 0.5), rig));
const arrows = [-0.5, 0, 0.5].map((x) => { const a = makeArrow(rig, C.load, 0.62); a.position.x = x; a.position.z = 0.75; return a; });
const pipe = group(rig); mesh(cyl(0.12, 1.5), '#2f6fd0', pipe, [1.8, 0, -0.2], [0, 0, Math.PI / 2]);
function brake({ on = 0, air: where = null, amount = 1, useSpring = false, spin = 0, t = 0, push = null }) {
  rig.visible = studio.g.visible = true; const y = lerp(5.02, 4.42, on); plate.position.set(0, y, 0);
  coil.visible = useSpring; if (useSpring) spring.set(5.72 - y - 0.08);
  wheel.rotation.z = -spin; hot.visible = on > 0.95;
  const lo = where === 'above' ? y + 0.08 : 3.68, hi = where === 'above' ? 5.72 : y - 0.08, show = where && amount > 0.03;
  airBox.visible = !!show; airBox.position.y = (lo + hi) / 2; airBox.scale.y = hi - lo; airBox.material.opacity = 0.4 * amount;
  dots.forEach((d, i) => { d.visible = !!show && i / 26 < amount; const a = i * 2.4 + t * (1 + (i % 3) * 0.5), r = 0.2 + (i % 5) * 0.15; d.position.set(Math.cos(a) * r, lerp(lo + 0.1, hi - 0.1, (Math.sin(t * 3 + i * 1.9) + 1) / 2), Math.abs(Math.sin(a)) * r + 0.1); });
  pipe.position.y = where === 'above' ? 5.4 : 3.95;
  arrows.forEach((a) => { a.visible = push !== null; if (push === null) return; a.rotation.z = push * Math.PI / 2; a.position.y = push < 0 ? y + 0.95 + Math.sin(t * 9) * 0.05 : y - 0.98 + Math.sin(t * 9) * 0.05; });
}
// mousetrap and balloon
const trap = group(scene, [0, 0.24, 0]); mesh(box(3, 0.22, 1.7, 0.05), C.wood, trap, [0, 0.11, 0]);
const bar = group(trap, [0, 0.28, 0]); for (const z of [-0.6, 0.6]) mesh(cyl(0.05, 1.3), metal('#d5dade'), bar, [0.65, 0, z], [0, 0, Math.PI / 2]); mesh(cyl(0.05, 1.25), metal('#d5dade'), bar, [1.3, 0, 0], [Math.PI / 2, 0, 0]);
const twist = makeSpring(trap, { turns: 8, r: 0.15, wire: 0.035 }); twist.set(1.1); twist.m.position.set(0, 0.28, 0.55); twist.m.rotation.y = Math.PI / 2;
const cheese = mesh(new T.CylinderGeometry(0.42, 0.42, 0.3, 24, 1, false, 0, 0.9), C.yellow, trap, [-0.95, 0.37, 0]);
const balloon = group(trap, [0.72, 0.98, 0]); mesh(ball(0.72, 40), mat('#ef3f5b', { roughness: 0.2 }), balloon, [0, 0, 0], [0, 0, 0], [0.92, 1, 0.92]); mesh(new T.ConeGeometry(0.09, 0.14, 12), '#c92d47', balloon, [0, -0.75, 0]);
const rags = makeBurst(scene, { n: 16, color: ['#ef3f5b', '#ff7d92'], size: 0.2, speed: 8, gravity: 7, life: 0.8, shape: 'box', seed: 12 });
// office
const office = group(scene); mesh(box(12, 7, 0.2), '#e7ddcb', office, [0, 3.5, -3]); mesh(box(3, 2.2, 0.1), mat('#2a3f66', { roughness: 0.3 }), office, [-1.7, 4.4, -2.88]); mesh(box(0.08, 2.2, 0.14), '#ffffff', office, [-1.7, 4.4, -2.84]); mesh(ball(0.24, 20), glow('#fff6d8', 0.9), office, [-2.4, 4.9, -2.8]);
mesh(box(2.6, 0.14, 1.3), C.wood, office, [1.9, 1.55, -1.2]); for (const x of [0.75, 3.05]) mesh(box(0.12, 1.5, 1.1), '#7d532f', office, [x, 0.75, -1.2]);
mesh(box(1.2, 0.8, 0.08), '#23262b', office, [1.7, 2.3, -1.4], [0, -0.2, 0]); mesh(box(1.08, 0.68, 0.02), glow('#79b8e8', 0.5), office, [1.71, 2.3, -1.34], [0, -0.2, 0]); mesh(box(0.1, 0.35, 0.1), '#23262b', office, [1.7, 1.78, -1.42]);
sign('TUESDAY', { w: 1.1, h: 0.55, bg: '#ffffff', fg: C.red, parent: office, pos: [1.15, 3.95, -2.88] });
const chair = group(scene), cm = mat('#3b6ea5', { roughness: 0.9 }); mesh(box(1.15, 0.2, 1.05, 0.09), cm, chair, [0, 1.0, 0]); mesh(box(1.05, 1.15, 0.18, 0.09), cm, chair, [0, 1.75, -0.52]); mesh(cyl(0.08, 0.75), metal('#9aa3aa'), chair, [0, 0.58, 0]);
for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; mesh(box(0.7, 0.08, 0.12, 0.03), '#2b2e33', chair, [Math.cos(a) * 0.33, 0.22, Math.sin(a) * 0.33], [0, -a, 0]); mesh(ball(0.1, 16), '#17181b', chair, [Math.cos(a) * 0.66, 0.1, Math.sin(a) * 0.66]); }
const can = group(chair, [0.86, 0.62, 0.25]); mesh(cyl(0.3, 0.5), metal('#c4cdd4'), can, [0, 0.45, 0]); const mini = group(can, [0, 0.2, 0]); mini.rotation.z = -Math.PI / 2; makeSpring(mini, { turns: 5, r: 0.2, wire: 0.045 }).set(0.6); mesh(box(0.5, 0.12, 0.5, 0.04), '#8b4b36', can, [0, -0.5, 0]); mesh(box(0.5, 0.08, 0.12), metal(), can, [-0.35, 0.4, 0]);

const all = [town.g, studio.g, truck.g, zebra, gauge, bakery, rig, trap, office, chair, hose.m, hose2.m, air.g, smoke.g, crumbs.g, rags.g];
function reset() {
  for (const o of all) o.visible = false; otto.hide(); gran.hide(); stage.mood('day');
  town.sides[1].visible = town.sides[-1].visible = true; town.scroll(0); truck.g.position.set(0, 0, 0); truck.g.rotation.set(0, 0, 0); truck.spin(0); zebra.position.set(0, 0, 0); chair.position.set(0, 0, 0); chair.rotation.set(0, 0, 0); balloon.visible = true;
}
const coast = (t, a, v = 5) => v * (t < a ? t : a + (1 - Math.exp(-7 * (t - a))) / 7); // turning, then braked from time a
const drive = (t, v = 13) => { town.g.visible = truck.g.visible = true; town.scroll(-v * t); truck.spin(v * t / 0.62); truck.g.position.y = Math.sin(t * 31) * 0.02; };

/** Otto on the frame between cab and trailer, loose hose thrashing. */
function onTruck(t, face, from, to, u) {
  drive(t); const wob = Math.sin(t * 23), h = [0.78 + wob * 0.06, 1.5 + Math.sin(t * 17) * 0.1, 0.45];
  otto.pose({ at: [1.05, 1.0, -1.05], turn: Math.PI / 2, lean: wob * 0.05, head: [0, 0, wob * 0.08], handR: h, handL: [-0.62, 1.95 + Math.sin(t * 19) * 0.15, 0.3], footL: [-0.27, 0, 0], footR: [0.27, 0, 0], ...face });
  // Otto faces +x, so his right hand (body +x) is toward -z.
  const hx = 1.05 + h[2], hz = -1.05 - h[0], hy = 1 + h[1], tip = [hx + 0.35 + wob * 0.1, hy + 0.75 + Math.sin(t * 29) * 0.12, hz - 0.15 + Math.sin(t * 21) * 0.25];
  hose.set([[0.9, 1.7, -0.45], [1.7, 1.5, -0.8], [1.8, 1.8, -1.5], [hx, hy, hz], tip]);
  if (face.mouth !== 'grit') air.at(tip, (t * 1.7) % 0.45 + 0.05); // puffs would cover his eyes in the close-up
  town.sides[1].visible = false; // trees on this side pass between the camera and Otto
  stage.dolly(from, to, u, 0.02, t);
}
const S = {
  hose: ({ t, u }) => onTruck(t + 1, { mouth: 'scream', brow: 1.6, look: [0.5, 0.2], pupils: 0.8 }, [[7.6, 3.2, -0.4], [0.9, 2.65, -1.15], 36], [[6.4, 3.2, -0.8], [1, 2.8, -1.15], 36], u),
  rolling: ({ t, u }) => { drive(t); otto.pose({ at: [1.5, 1.0, -1.05], turn: 0.7, mouth: 'scream', brow: 1.5, handL: [-0.6, 2.1 + Math.sin(t * 20) * 0.1, 0.2], handR: [0.75, 2.1 + Math.sin(t * 17) * 0.1, 0.1] }); stage.dolly([[4.6, 1.5, 9.5], [0.2, 2.7, 0], 44], [[5.0, 1.7, 7.2], [0.4, 2.7, -0.4], 44], u, 0.03, t); },
  oops: ({ t, u }) => onTruck(t + 3, { mouth: 'grit', brow: 1.3, look: [0.9, 0.35], pupils: 0.75 }, [[4.7, 3.3, -1.0], [1.05, 3.02, -1.12], 36], [[4.1, 3.25, -1.2], [1.05, 3.05, -1.0], 36], u),
  gauge: ({ t, u, d }) => { studio.g.visible = gauge.visible = true; stage.mood('alarm'); const k = ramp(t, 0.1, d * 0.75); needle.rotation.z = lerp(-1.5, 2.25, k) + Math.sin(t * 40) * 0.03; stage.dolly([[0.8, 3.4, 9], [0, 3, 0], 36], [[0, 3.3, 7], [0, 3.15, 0], 36], u, k * 0.02, t); },
  crossing: ({ t, u }) => { town.g.visible = truck.g.visible = zebra.visible = true; zebra.position.z = 5.5; const z = lerp(-26, -9, u); truck.g.position.z = z; truck.spin(z / 0.62); const r = run(t * 1.1, 0.35); gran.pose({ at: [lerp(1.0, 0.4, u), 0, 5.6], turn: -1.15, mouth: 'flat', look: [0, 0], ...r }); stage.dolly([[2.2, 1.7, 12.6], [0, 2.4, 0], 42], [[1.9, 1.8, 11.4], [0.1, 2.3, 0], 42], u, 0.015, t); },
  screech: ({ t, d }) => { town.g.visible = truck.g.visible = zebra.visible = true; zebra.position.z = 5.5; const e = clamp(t / (d * 0.78)), z = lerp(-14, 2.35, 1 - (1 - e) ** 2.2), stopT = d * 0.78; truck.g.position.z = z; truck.spin(3); const rock = t > stopT ? Math.exp(-(t - stopT) * 6) * Math.sin((t - stopT) * 26) * 0.05 : (1 - e) * 0.03; truck.g.rotation.x = rock; smoke.at([1.4, 0.3, z - 1], Math.max(0.02, (t * 1.3) % 1.4)); gran.pose({ at: [0.2, 0, 5.8], turn: -0.6, mouth: 'flat' }); stage.dolly([[5.4, 1.5, 10.8], [0.4, 2.2, 0], 44], [[5.4, 1.7, 13.4], [0.25, 2.1, 4.8], 42], ramp(t, 0, d), 0.035 * (1 - e), t); },
  nose: ({ t, u }) => { town.g.visible = truck.g.visible = zebra.visible = true; zebra.position.z = 5.5; truck.g.position.z = 2.9; gran.pose({ at: [0.1, 0, 5.75], turn: lerp(-0.2, 0.25, u), head: [-0.12, 0.35, 0], look: [0.5, 0.3], brow: -1.2, eyes: 0.62, mouth: 'frown', handL: [-0.42, 0.95, 0.42], handR: [0.55, 0.98, 0.2] }); smoke.at([2, 0.2, 3], 0.7 + t * 0.4); stage.dolly([[2.7, 2.1, 11.6], [0.15, 1.95, 5], 36], [[2.3, 2.1, 10.6], [0.15, 1.95, 5], 36], u); },
  puzzled: ({ t, u }) => { town.g.visible = truck.g.visible = true; truck.g.position.set(-2.1, 0, -3.4); truck.g.rotation.y = 0.35; const w = Math.sin(t * 3); otto.pose({ at: [0.5, 0, 1.6], turn: -0.08, head: [0, 0.1, 0.2 + w * 0.05], look: [0.55, -0.15], brow: 0.7, eyes: 0.88, mouth: 'flat', handR: [0.62, 1.5, 0.55], handL: [-0.42, 2.72, 0.2 + w * 0.05] }); hose.set([[2.6, 0.05, 1.2], [2, 0.08, 2.2], [1.5, 0.7, 2.3], [1.12, 1.55, 2.15], [1.05, 2.0, 2.2]]); stage.dolly([[0.9, 2.1, 8.6], [0.35, 1.75, 0], 36], [[0.7, 2.2, 7.1], [0.42, 1.85, 0], 36], u); },
  design: ({ t, u }) => { stage.mood('studio'); brake({ on: 0, air: 'above', amount: 0.15, spin: t * 6, t }); stage.dolly([[3.2, 4.8, 13], [0, 3.5, 0], 38], [[1.6, 4.4, 12], [0, 3.6, 0], 38], u); },
  push: ({ t, at }) => { stage.mood('studio'); const on = ramp(t, 0.15, at('brakes')); brake({ on, air: 'above', amount: 0.2 + 0.8 * on, spin: coast(t, at('brakes') - 0.1, 6), t, push: on > 0.05 ? -1 : null }); stage.dolly([[1.6, 4.4, 12], [0, 3.6, 0], 38], [[-0.6, 4.4, 10.8], [0, 3.7, 0], 38], ramp(t, 0, 2.4)); },
  lose: ({ t, u }) => { stage.mood('alarm'); const off = ramp(t, 0.15, 0.9); brake({ on: 1 - off, air: 'above', amount: 1 - off * 0.95, spin: 4 * t * t, t }); air.at([1.9, 5.4, 0.2], t < 1.1 ? (t * 2) % 0.45 + 0.03 : 0); stage.dolly([[-0.6, 4.4, 10.8], [0, 3.7, 0], 38], [[1.2, 3.4, 11.4], [0, 3.4, 0], 38], u, off * 0.025, t); },
  bakery: ({ t, at }) => { town.g.visible = truck.g.visible = bakery.visible = true; town.sides[1].visible = false; const hit = at('one'), z = t < hit ? lerp(-1.8, 1.6, t / hit) : 1.6 + 1.5 * (1 - Math.exp(-(t - hit) * 7)); truck.g.position.z = z; truck.spin(z / 0.62); truck.g.rotation.x = t > hit ? -0.03 * Math.exp(-(t - hit) * 3) * Math.cos((t - hit) * 22) : 0; bakery.rotation.x = t > hit ? 0.07 * (1 - Math.exp(-(t - hit) * 5)) : 0; crumbs.at([2.5, 2, 3], t - hit); smoke.at([2.4, 1, 3], t - hit); otto.pose({ at: [1.5, 1.0, z - 1.05], turn: Math.PI / 2, mouth: 'grit', brow: 1.5, handL: [-0.7, 1.9, 0.3], handR: [0.7, 1.9, 0.3], look: [-0.6, 0] }); stage.cam([17.5, 3.6, 4.6], [0, 3.0, 3.9], 36, t > hit ? 0.13 * Math.exp(-(t - hit) * 4) : 0.01, t); },
  flip: ({ t, u }) => { stage.mood('studio'); brake({ on: 0, air: null, spin: t * 3, t }); rig.rotation.y = 0; const s = pop(t, 0.1, 0.4); rig.scale.setScalar(0.9 + 0.1 * s); stage.dolly([[4.5, 5, 11.5], [0, 3.7, 0], 38], [[1.5, 5, 9.6], [0, 4.1, 0], 38], u, 0, 0, (1 - ramp(t, 0, 0.55)) * 3.1); },
  spring: ({ t, u, at }) => { stage.mood('studio'); const w = at('spring'), b = t > w ? Math.exp(-(t - w) * 5) * Math.sin((t - w) * 30) * 0.18 : 0; brake({ on: clamp(0.12 + b), air: null, useSpring: true, spin: 1 + t * 3, t }); coil.scale.setScalar(Math.max(0.01, pop(t, 0.05, 0.3))); coil.scale.x = 1; stage.dolly([[1.8, 5.2, 7.4], [0, 4.75, 0], 38], [[-0.9, 5.0, 5.9], [0, 4.7, 0], 38], u); },
  grip: ({ t, at }) => { stage.mood('studio'); const on = ramp(t, at('wants'), at('brakes')); brake({ on, useSpring: true, spin: coast(t, at('brakes') - 0.1), t, push: on > 0.1 ? -1 : null }); stage.dolly([[2.4, 4, 12], [0, 3.5, 0], 38], [[0.4, 3.6, 10.6], [0, 3.5, 0], 38], ramp(t, 0, 2), on > 0.95 ? 0.015 : 0, t); },
  hold: ({ t, u, at }) => { stage.mood('studio'); const k = ramp(t, at('air'), at('hold') + 0.15); brake({ on: 1 - k, air: 'below', amount: 0.1 + 0.9 * k, useSpring: true, spin: k * t * 5, t, push: k > 0.15 ? 1 : null }); stage.dolly([[-2.4, 3.8, 11], [0, 4, 0], 38], [[0.8, 4.2, 9], [0, 4.35, 0], 38], u); },
  buzzer: ({ t, u, at }) => { stage.mood('alarm'); studio.g.visible = gauge.visible = true; const b = at('buzzer'), on = t > b; gauge.position.set(-1.35, 3.6, -1.4); gauge.scale.setScalar(0.62); needle.rotation.z = lerp(0.3, 1.45, ramp(t, 0, b)) + (on ? Math.sin(t * 50) * 0.05 : 0); const j = on ? Math.sin(t * 34) : 0; otto.pose({ at: [0.45, 0.24, 0.6], bob: on ? Math.abs(j) * 0.05 : 0, turn: -0.15, look: on ? [-0.7, 0.3] : [-0.5, 0.2], brow: on ? 1.7 : 0.4, mouth: on ? 'scream' : 'flat', handL: on ? [-0.62, 2.15 + j * 0.06, 0.35] : [-0.5, 1.3, 0.5], handR: on ? [0.66, 2.1 - j * 0.06, 0.35] : [0.5, 1.3, 0.5], head: [0, -0.15, j * 0.05] }); stage.dolly([[0.3, 2.9, 9.2], [-0.05, 2.5, 0], 38], [[0, 2.9, 7.6], [-0.05, 2.6, 0], 38], u, on ? 0.03 : 0, t); },
  wins: ({ t, u, at }) => { stage.mood('alarm'); const w = at('spring'), on = t < w ? ramp(t, 0.2, w) * 0.3 : lerp(0.3, 1, clamp((t - w) / 0.16)); brake({ on, air: 'below', amount: Math.max(0, 1 - ramp(t, 0.1, w)), useSpring: true, spin: coast(t, w + 0.05), t, push: on > 0.4 ? -1 : null }); stage.dolly([[0.8, 4.2, 9.4], [0, 4.2, 0], 38], [[1.5, 3.4, 10.8], [0, 3.5, 0], 38], ramp(t, w - 0.1, w + 0.4), t > w ? 0.09 * Math.exp(-(t - w) * 5) : 0, t); },
  trap: ({ t, d }) => { stage.mood('studio'); studio.g.visible = trap.visible = true; const p = 2.2, s = clamp((t - p) / 0.1); balloon.visible = t < p; const strain = Math.sin(t * 13) * 0.02; bar.rotation.z = lerp(1.92 + strain, 0.0, s) + (s === 1 ? Math.abs(Math.sin((t - p - 0.1) * 30)) * 0.18 * Math.exp(-(t - p) * 7) : 0); balloon.scale.set(1 + strain, 1 - strain * 2, 1); rags.at([0.7, 1.3, 0], t - p); cheese.position.y = 0.37 + (s === 1 ? Math.max(0, Math.sin((t - p) * 9)) * 0.5 * Math.exp(-(t - p) * 3) : 0); otto.pose({ at: [0.1, 0.05, -2.1], scale: 0.95, mouth: t < p ? 'o' : 'grit', brow: 1.2, look: [0.15, -0.8], head: [0.22, 0, 0], handL: [-0.5, t < p ? 1.5 : 2.3, 0.5], handR: [0.5, t < p ? 1.5 : 2.3, 0.5] }); stage.dolly([[1.9, 3.6, 9.2], [0.15, 1.75, 0], 36], [[0.7, 3.2, 7.4], [0.2, 1.65, 0], 36], ramp(t, 0, d), t > p ? 0.1 * Math.exp(-(t - p) * 6) : 0, t); },
  failsafe: ({ t, u }) => { town.g.visible = truck.g.visible = true; truck.g.position.set(-0.9, 0, -1); truck.g.rotation.y = 0.42; const h = pop(t, 0.1, 0.4); otto.pose({ at: [1.75, 0, 3.4], turn: -0.15, bob: Math.max(0, Math.sin(t * 8)) * 0.08, mouth: 'smile', brow: 0.5, look: [0, 0], handR: [0.72, 1.2 + 0.95 * h, 0.35], handL: [-0.62, 1.0, 0.25] }); stage.dolly([[2.2, 1.7, 14], [0.35, 2.5, 0], 38], [[1.6, 2.0, 12], [0.45, 2.45, 0], 38], u); },
  proud: ({ t, u, at }) => { stage.mood('studio'); const w = at('breaks'), k = ramp(t, w, w + 0.25); brake({ on: k, air: 'below', amount: 1 - k, useSpring: true, spin: coast(t, w + 0.15), t, push: k > 0.5 ? -1 : null }); otto.pose({ at: [1.5, 0.24, 1.6], scale: 0.78, turn: -0.5, head: [-0.2, 0, 0], look: [-0.3, 0.6], mouth: k > 0.5 ? 'smile' : 'o', brow: 0.8, handL: [-0.7, 1.5 + k * 0.8, 0.4], handR: [0.6, 1 + k * 1.2, 0.3] }); stage.dolly([[-1.6, 3.4, 13.4], [0.25, 3.3, 0], 38], [[0.8, 3.3, 11.6], [0.35, 3.3, 0], 38], u); },
  chair: ({ t, u }) => { office.visible = studio.g.visible = chair.visible = true; stage.mood('studio'); chair.position.set(-0.3, 0.24, 0.6); chair.rotation.y = -0.35; can.visible = false; const w = Math.sin(t * 11); otto.pose({ at: [1.15, 0.24, 1.1], turn: -0.75, bob: Math.abs(w) * 0.05, mouth: 'smile', brow: 0.6, look: [-0.2, -0.3], handL: [-0.35, 1.35 + w * 0.05, 0.62], handR: [0.35, 1.35 - w * 0.05, 0.62] }); stage.dolly([[1.6, 2.9, 9.8], [0.2, 2.1, 0], 38], [[0.9, 2.8, 8.4], [0.25, 2, 0], 38], u); },
  chairspring: ({ t, u, at }) => { office.visible = studio.g.visible = chair.visible = can.visible = true; stage.mood('studio'); chair.position.set(0, 0.24, 0.8); chair.rotation.y = -0.45; can.position.y = lerp(2.6, 0.62, ramp(t, 0, 0.28)); const j = at('chair'); chair.position.y += t > j ? Math.exp(-(t - j) * 5) * Math.abs(Math.sin((t - j) * 20)) * 0.18 : 0; stage.dolly([[2.5, 2.3, 6.4], [0.3, 1.1, 0.8], 38], [[1.9, 1.9, 4.9], [0.4, 1.0, 0.9], 38], u, t > 0.26 ? 0.06 * Math.exp(-(t - 0.26) * 7) : 0, t); },
  stuck: ({ t, u }) => { office.visible = studio.g.visible = chair.visible = can.visible = true; stage.mood('studio'); can.position.y = 0.62; const pull = Math.max(0, Math.sin(t * 5)), sh = Math.sin(t * 38) * 0.02 * pull; chair.position.set(sh, 0.24, 0.6); const x = t < 1.75; otto.pose({ at: [sh, 0.46, 0.75], bob: pull * 0.07, lean: Math.sin(t * 5) * 0.08, mouth: x ? 'grit' : 'frown', brow: x ? -1.2 : 1.5, eyes: x ? 0.8 : 0.72, look: x ? [0, -0.6] : [0, 0], head: [x ? 0.15 : 0, 0, sh * 4], handL: [-0.62, 0.72, 0.15], handR: [0.62, 0.72, 0.15], footL: [-0.27, 0.12 + pull * 0.2, 0.62], footR: [0.27, 0.12 + (1 - pull) * 0.2, 0.62] }); stage.dolly([[0.7, 2.6, 7.4], [0.05, 1.95, 0], 38], [[0.2, 2.7, 5.9], [0, 2.1, 0], 38], u); },
};
play({ story: STORY, timing: TIMING, shots: S, reset: () => { reset(); rig.scale.setScalar(1); coil.scale.setScalar(1); gauge.position.set(0, 3.2, 0); gauge.scale.setScalar(1); can.visible = true; can.position.y = 0.62; bakery.rotation.set(0, 0, 0); }, stage });
