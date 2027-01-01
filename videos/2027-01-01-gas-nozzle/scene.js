/* global STORY, TIMING */
import { T, C, makeStage, mat, metal, glow, ghost, mesh, box, ball, cyl, group, ramp, pop, lerp, clamp, rnd, sign } from 'kit/stage.js';
import { makePerson } from 'kit/people.js';
import { makeTown, makeStudio, makeCar, makePump, makeNozzle, makeHose, makeBurst, makeArrow } from 'kit/props.js';
import { play } from 'kit/play.js';

const FUEL = '#ffb01f', stage = makeStage(document.getElementById('c')), { scene } = stage;
const town = makeTown(scene), studio = makeStudio(scene), otto = makePerson('otto', scene), gran = makePerson('grandma', scene);
const station = group(scene); mesh(new T.PlaneGeometry(22, 16), '#aab0b5', station, [0, 0.02, 0], [-Math.PI / 2, 0, 0]);
const car = makeCar(scene), PRICES = ['$12.40', '$49.96', '$49.97', '$49.98', '$49.99', '$50.00'], pump = makePump(scene, PRICES), nozzle = makeNozzle(scene), hose = makeHose(scene, '#22252a', 0.06);
const puddle = mesh(new T.CircleGeometry(1, 48), mat(FUEL), station, [1.9, 0.035, 1.9], [-Math.PI / 2, 0, 0]);
const drops = [1, 2, 3, 4, 5, 6].map((seed) => makeBurst(scene, { n: 16, color: [FUEL, '#ffc95c'], size: 0.1, speed: 6, gravity: 12, life: 0.95, seed: seed * 17 }));
const jets = [0.1, 0.075, 0.06].map((w, i) => makeHose(scene, [FUEL, '#ffc95c', '#ffdf96'][i], w)), smoke = makeBurst(scene, { n: 24, color: ['#e8e8e8', '#cfcfcf'], size: 0.45, speed: 3, gravity: -3, life: 1.6, seed: 9, soft: true });
const FILL = [1.75, 1.15, 1.0]; // the car is turned so its filler faces the camera

// Cutaway: fuel pipe, air tube beside it, rubber disc on top of the tube, valve held open by the disc's arm.
const rig = group(scene), PX = -0.5, AX = 0.62, HOLE = 2.45;
const shell = mat('#c4cdd4', { side: T.DoubleSide }), half = (r, h, x, y) => mesh(new T.CylinderGeometry(r, r, h, 40, 1, true, Math.PI / 2, Math.PI), shell, rig, [x, y, 0]);
half(0.52, 4.3, PX, 4.15); half(0.2, 3.2, AX, 4.0); half(0.82, 1.1, AX, 6.15);
mesh(new T.CylinderGeometry(0.88, 0.88, 0.1, 40, 1, false, Math.PI / 2, Math.PI), shell, rig, [AX, 5.6, 0]);
for (const [x, y, h] of [[PX - 0.52, 4.15, 4.3], [PX + 0.52, 3.35, 2.7], [PX + 0.52, 5.65, 1.3], [AX - 0.2, 3.4, 2.1], [AX + 0.2, 4.0, 3.2], [AX - 0.82, 6.15, 1.1], [AX + 0.82, 6.15, 1.1]]) mesh(box(0.08, h, 0.08, 0.02), '#eef2f4', rig, [x, y, 0]);
mesh(new T.PlaneGeometry(0.5, 0.3), '#9fb0bb', rig, [0.24, 4.82, -0.05]);
for (const y of [4.66, 4.98]) mesh(box(0.42, 0.06, 0.08, 0.02), '#eef2f4', rig, [0.22, y, 0]);
mesh(cyl(0.3, 1.5), metal('#9aa5ad'), rig, [PX - 1.25, 5.95, 0], [0, 0, Math.PI / 2]);
const fuelIn = mesh(cyl(0.45, 1, 0.45, 32), mat(FUEL), rig, [PX, 0, -0.02]), streaks = Array.from({ length: 12 }, () => mesh(new T.CapsuleGeometry(0.035, 0.3, 4, 8), glow('#fff0b8', 0.5), rig));
const ring = mesh(new T.TorusGeometry(0.34, 0.06, 12, 48), glow(C.red, 0.8), rig, [AX, HOLE, 0.25]);
const plug = group(rig); mesh(cyl(0.46, 0.22, 0.46), '#3a3f47', plug); mesh(cyl(0.07, 1.25), '#3a3f47', plug, [0, 0.65, 0]); mesh(cyl(0.2, 0.1), '#3a3f47', plug, [0, 1.22, 0]);
const disc = group(rig); mesh(cyl(0.76, 0.14, 0.76, 40), C.red, disc); mesh(cyl(0.06, 1.0), metal('#e4e8eb'), disc, [0, 0.5, 0]); mesh(box(1.5, 0.12, 0.2, 0.04), C.yellow, disc, [-0.58, 1.0, 0.1]);
const tank = group(rig); mesh(box(3.5, 2.6, 0.1), '#57707f', tank, [0, 1.6, -1.1]); for (const s of [-1, 1]) mesh(box(0.1, 2.6, 2, 0.03), '#dfe6ea', tank, [s * 1.75, 1.6, -0.1]); mesh(box(3.6, 0.12, 2, 0.03), '#dfe6ea', tank, [0, 0.32, -0.1]);
const pool = mesh(new T.BoxGeometry(3.4, 1, 1.5), mat(FUEL, { transparent: true, opacity: 0.72 }), rig), skin = mesh(new T.BoxGeometry(3.4, 0.05, 1.5), mat('#ffd06a'), rig);
const bubbles = Array.from({ length: 16 }, () => mesh(ball(0.085, 14), glow('#d9f5ff', 0.6), rig)), pull = [0, 1].map(() => { const a = makeArrow(rig, C.load, 0.55); a.rotation.z = -Math.PI / 2; return a; });
/** level 0-1 of the tank, air 0-1 through the tube, trip 0-1 disc pulled down, shut 0-1 valve dropped */
function cut({ t, level = 0.3, flow = 1, air = 1, trip = 0, shut = 0, mark = false, arrows = false }) {
  rig.visible = studio.g.visible = true; const top = lerp(0.5, 2.78, level), bottom = Math.min(top, 2.0), on = flow * (1 - shut);
  pool.scale.y = top - 0.4; pool.position.set(0, (top + 0.4) / 2, -0.1); skin.position.set(0, top, -0.1);
  // once the valve shuts, the last of the fuel drains out of the pipe
  const high = lerp(5.65, 2.0, shut); fuelIn.visible = high - bottom > 0.05; fuelIn.scale.y = Math.max(0.01, high - bottom); fuelIn.position.y = (high + bottom) / 2;
  streaks.forEach((s, i) => { const y = high - ((t * 5 + i * 0.31) % 3.7); s.visible = on > 0.5 && y > bottom; s.position.set(PX + (rnd(i) - 0.5) * 0.65, y, 0.47); });
  bubbles.forEach((b, i) => { // in at the hole, up the tube, across, then away with the fuel
    const k = ((t * 0.9 + i / 16) % 1) * 5.6; b.visible = air > i / 16 && on > 0.5;
    if (k < 2.37) b.position.set(AX, HOLE + k, 0.12); else if (k < 3.49) b.position.set(AX - (k - 2.37), HOLE + 2.37, 0.3); else b.position.set(PX, HOLE + 2.37 - (k - 3.49) * 1.25, 0.5);
  });
  disc.position.set(AX, lerp(6.3, 5.8, trip), 0); plug.position.set(PX, 6.0 - Math.max(0.45 * shut, 0.5 * Math.min(trip, 0.3)), 0.05); ring.visible = mark; ring.scale.setScalar(1 + Math.sin(t * 9) * 0.08);
  pull.forEach((a, i) => { a.visible = arrows; a.position.set(AX - 0.4 + i * 0.8, 6.28 + Math.sin(t * 9) * 0.05 - trip * 0.3, 0.85); });
}

// straw and glass
const straw = makeHose(scene, '#ff5a7a', 0.055), glass = group(scene); mesh(new T.CylinderGeometry(0.42, 0.34, 1, 36, 1, true), ghost('#bfe9ff', 0.45), glass, [0, 0.5, 0]); mesh(cyl(0.34, 0.06), '#dff3fb', glass); for (const [y, r] of [[1, 0.42], [0.02, 0.34]]) mesh(new T.TorusGeometry(r, 0.025, 8, 40), '#eefaff', glass, [0, y, 0], [Math.PI / 2, 0, 0]);
const puffs = Array.from({ length: 6 }, () => mesh(ball(0.07, 12), glow('#d9f5ff', 0.6), scene));
const bill = group(scene); mesh(box(1.5, 1.9, 0.05, 0.02), '#ffffff', bill); sign('REPAIR', { w: 1.3, h: 0.4, bg: null, parent: bill, pos: [0, 0.6, 0.04] }); sign('$500.00', { w: 1.4, h: 0.6, bg: null, fg: C.red, size: 0.8, parent: bill, pos: [0, -0.1, 0.04] }); sign('NICE AND ROUND', { w: 1.2, h: 0.25, bg: null, parent: bill, pos: [0, -0.65, 0.04] });
const wrench = group(scene); mesh(box(0.12, 0.9, 0.08, 0.03), metal('#dfe4e8'), wrench, [0, 0.45, 0]); mesh(new T.TorusGeometry(0.17, 0.06, 10, 24, 4.6), metal('#dfe4e8'), wrench, [0, 1.05, 0], [0, 0, 2.4]);

const all = [town.g, studio.g, station, car.g, pump.g, nozzle.g, hose.m, ...jets.map((j) => j.m), smoke.g, puddle, rig, straw.m, glass, bill, wrench, ...puffs, ...drops.map((d) => d.g)];
function reset() {
  for (const o of all) o.visible = false; otto.hide(); gran.hide(); stage.mood('day');
  car.g.position.set(0, 0, 0); car.g.rotation.set(0, -Math.PI / 2, 0); pump.g.scale.setScalar(1.12); pump.g.position.set(4.75, 0, -0.4); pump.g.rotation.y = -0.25; nozzle.g.scale.setScalar(1); nozzle.lever.rotation.z = 0.12; rig.position.set(0, 0, 0);
}
const lot = (price = '$49.96') => { town.g.visible = station.visible = car.g.visible = pump.g.visible = true; pump.show(price); };
/** World point -> Otto's own space, for hands. */
const local = (p, at, turn) => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(turn), s = Math.sin(turn); return [x * c - z * s, p[1] - at[1], x * s + z * c]; };
/** Otto at the filler with the nozzle in. */
function filling(t, face, { at = [3.0, 0, 1.75], turn = -0.55, shake = 0, squeeze = 0.3, tip = FILL } = {}) {
  const w = Math.sin(t * 31) * shake, p = nozzle.point([tip[0] + w * 0.3, tip[1] + w, tip[2] - 0.15], [-0.75, -0.25, -0.62]); nozzle.lever.rotation.z = squeeze * 0.35;
  hose.set([p(-0.9, 0.07), p(-1.25, 0), [3.6, 0.8, 1.5], [4.9, 0.5, 1.2], [5.6, 1.4, 0.6], [5.5, 2.4, -0.1]]);
  otto.pose({ at, turn, handL: local(p(-0.55, -0.12), at, turn), ...face });
}
const spray = (t, pos) => drops.forEach((d, i) => d.at(pos, ((t + i * 0.17) % 1.02) + 0.03));
const S = {
  geyser: ({ t, u }) => { lot(); const T0 = t + 2, w = Math.sin(T0 * 27); filling(T0, { mouth: 'scream', brow: 1.7, look: [-0.6, 0], pupils: 0.8, head: [0, -0.25, w * 0.06], handR: [0.7, 2.2 + w * 0.08, 0.35] }, { shake: 0.05, squeeze: 1, turn: -0.35 }); puddle.visible = true; puddle.scale.set(1.5 + t * 0.5, 0.9 + t * 0.3, 1); jets.forEach((j, i) => { const k = [0.9, -0.5, 0.25][i], q = Math.sin(T0 * (19 + i * 6) + i * 2) * 0.12, top = 3.55 + i * 0.25 + q; j.set([[FILL[0], FILL[1], FILL[2]], [FILL[0] + k * 0.12, 2.3, 1.25], [FILL[0] + k * 0.4, top, 1.5], [FILL[0] + k * 0.85 + q, top - 0.15, 1.75], [FILL[0] + k * 1.2 + q, top - 1.1, 1.95]]); }); spray(T0, [1.85, 3.5, 1.6]); stage.dolly([[2.6, 2.4, 10.4], [2.4, 2.35, 0.8], 40], [[2.7, 2.5, 9.0], [2.5, 2.45, 0.8], 40], u, 0.03, t); },
  tip: ({ t, u, at }) => { stage.mood('studio'); studio.g.visible = true; nozzle.g.scale.setScalar(4.2); const tip = [0.7, 2.3, 0.6], p = nozzle.point(tip, [0.62, -0.78, 0]), h = p(0.62), k = pop(t, at('here'), 0.3); rig.visible = false; mark.visible = k > 0; mark.position.set(h[0], h[1], h[2] + 0.34); mark.scale.setScalar(Math.max(0.01, k * (1 + Math.sin(t * 9) * 0.07))); stage.dolly([[0.5, 4.0, 11.5], [-0.3, 3.9, 0], 38], [[0.5, 3.0, 5.6], [0.35, 2.85, 0], 38], ramp(t, 0.1, at('here') + 0.5)); },
  peer: ({ t, u }) => { stage.mood('studio'); studio.g.visible = true; nozzle.g.scale.setScalar(1.15); const a = [-0.35, 0.24, 0], p = nozzle.point([0.42, 2.35, 1.05], [-0.2, 0.97, 0.1]); otto.pose({ at: a, turn: 0.2, head: [0.05, 0.15, 0.12], look: [0.35, -0.1], eyes: 0.7, brow: -0.6, mouth: 'flat', handR: local(p(-0.55, -0.1), a, 0.2), handL: [-0.55, 1.1, 0.35] }); stage.dolly([[0.4, 2.7, 8.2], [0, 2.1, 0], 38], [[0.3, 2.6, 7], [0, 2.2, 0], 38], u); },
  wonder: ({ t, u }) => { S.peer({ t: t + 1, u: 1 }); const a = [-0.35, 0.24, 0], p = nozzle.point([0.62, 2.3, 1.0], [-0.1, 0.99, 0.05]); otto.pose({ at: a, turn: 0.12, head: [0, 0, 0.22 + Math.sin(t * 3) * 0.05], look: [0.1, 0.55], brow: 0.9, mouth: 'o', handR: local(p(-0.55, -0.1), a, 0.12), handL: [-0.45, 2.72, 0.2 + Math.sin(t * 9) * 0.05] }); stage.dolly([[0.2, 2.6, 6.4], [0, 2.3, 0], 38], [[0, 2.6, 5.4], [0, 2.4, 0], 38], u); },
  flow: ({ t, u }) => { stage.mood('studio'); cut({ t, level: lerp(0.1, 0.22, u), air: 0 }); stage.dolly([[2.6, 4.2, 13.2], [0, 3.7, 0], 38], [[0.8, 4.1, 12.2], [0, 3.8, 0], 38], u); },
  air: ({ t, u }) => { stage.mood('studio'); cut({ t, level: lerp(0.22, 0.34, u), air: ramp(t, 0, 0.6), mark: true }); stage.dolly([[0.8, 4.0, 10.5], [0.1, 3.7, 0], 38], [[0.3, 3.9, 9], [0.1, 3.75, 0], 38], u); },
  straw: ({ t, u }) => { stage.mood('studio'); studio.g.visible = glass.visible = true; const a = [-0.15, 0.24, 0]; otto.pose({ at: a, turn: 0, look: [0, -0.5], brow: 0.5, mouth: 'o', head: [0.08, 0, Math.sin(t * 6) * 0.04], handL: [-0.36, 1.0, 0.95], handR: [0.36, 1.0, 0.95] }); glass.position.set(-0.15, 0.95, 1.2); const A = [-0.1, 1.05, 1.2], B = [-0.15, 2.07, 0.66]; straw.set([A, [-0.08, 1.6, 1.3], [-0.12, 1.95, 1.05], B]); puffs.forEach((p, i) => { p.visible = true; const k = (t * 1.6 + i / 6) % 1; p.position.set(-0.05 + Math.sin(i * 2) * 0.2 * (1 - k), 1.2 + k * 0.55, 1.42); p.scale.setScalar(1 - k * 0.5); }); stage.dolly([[0.5, 2.5, 7.4], [-0.1, 1.9, 0], 38], [[0.2, 2.5, 6.0], [-0.1, 1.95, 0], 38], u); },
  rise: ({ t, u, at }) => { stage.mood('studio'); const c = at('covers'), k = ramp(t, 0, c + 0.1); if (t > c) stage.mood('alarm'); cut({ t, level: lerp(0.34, 0.97, k), air: t > c ? 0 : 1, mark: true }); stage.dolly([[0.3, 3.9, 11], [0.1, 3.6, 0], 38], [[0.5, 3.5, 8.4], [0.15, 3.3, 0], 38], u); },
  blocked: ({ t, u }) => { stage.mood('alarm'); studio.g.visible = true; const sh = Math.sin(t * 40) * 0.02, a = [-0.85 + sh, 0.24, 0.1], b = [1.0, 0.24, 0.1]; otto.pose({ at: a, turn: 0.55, mouth: 'o', brow: 1.5, pupils: 0.6, look: [0.35, 0], head: [0, 0, sh * 3], handL: [-0.6, 1.6, 0.4], handR: [0.5, 1.45, 0.5] }); const end = [0.42, 1.9, 1.0]; straw.set([[-0.52 + sh, 2.05, 0.72], [-0.2, 1.98, 0.95], [0.1, 1.95, 1.0], end]); gran.pose({ at: b, turn: -0.45, mouth: 'smile', brow: -0.4, look: [-0.35, 0], eyes: 0.8, handL: local([0.5, 1.72, 1.0], b, -0.45), handR: [0.55, 1.0, 0.25] }); stage.dolly([[0.1, 2.6, 8.8], [0.05, 2.1, 0], 38], [[0, 2.5, 7.6], [0.05, 2.15, 0], 38], u, 0.01, t); },
  disc: ({ t, u, at }) => { stage.mood('studio'); const g = at('grabs'), k = ramp(t, g, g + 0.5) * 0.16; cut({ t, level: 0.97, air: 0, trip: k + (k > 0 ? Math.sin(t * 34) * 0.02 : 0), arrows: t > g }); stage.dolly([[0.5, 4.6, 10.5], [0.2, 4.6, 0], 38], [[0.5, 5.9, 6.4], [0.15, 5.65, 0], 38], ramp(t, 0, g + 0.4)); },
  latch: ({ t, at }) => { stage.mood('studio'); const c = at('click'), s = clamp((t - c) / 0.1), k = lerp(0.16, 0.28, ramp(t, 0.1, c)) + 0.72 * s; cut({ t, level: 0.97, air: 0, trip: k, shut: s, arrows: t < c }); stage.dolly([[0.5, 5.9, 6.4], [0.1, 5.65, 0], 38], [[0.4, 4.2, 12], [0, 3.8, 0], 38], ramp(t, c + 0.15, c + 0.9), t > c ? 0.06 * Math.exp(-(t - c) * 7) : 0, t); },
  annoyed: ({ t, u, at }) => { lot('$12.40'); const c = at('clicks'), on = t > c; filling(t, { mouth: on ? 'frown' : 'smile', brow: on ? -1.3 : 0.5, eyes: on ? 0.65 : 1, look: on ? [0, 0] : [-0.5, -0.2], head: [0, on ? 0.45 : -0.1, 0], handR: on ? [0.6, 0.95, 0.35] : [0.62, 0.9, 0.12], bob: on ? 0.1 * Math.exp(-(t - c) * 6) : 0 }); stage.dolly([[2.6, 2.3, 10.4], [2.6, 2.05, 0.8], 38], [[2.8, 2.3, 8.4], [2.8, 2.15, 0.8], 38], u); },
  splash: ({ t, u, at }) => { stage.mood('studio'); const s = at('splash') + 0.12, c = at('thinks'), v = clamp((t - c) / 0.1), k = 0.28 * ramp(t, s + 0.1, c) + 0.72 * v; cut({ t, level: 0.36, air: t > s ? 0 : 1, trip: k, shut: v, mark: true }); drops[0].at([0.3, 1.5, 0.5], t - s + 0.15); drops[1].at([0.6, 2.3, 0.3], t - s); stage.dolly([[0.6, 3.4, 9], [0.15, 3.2, 0], 38], [[0.5, 4.1, 12], [0, 3.8, 0], 38], ramp(t, s + 0.3, c + 0.1)); },
  full: ({ t, u, at }) => { lot(); const c = at('stop'); filling(t, { mouth: t > c ? 'o' : 'smile', brow: 0.7, look: [0.5, 0.4], head: [-0.05, 0.3, 0] }, { squeeze: 0 }); stage.dolly([[3.2, 2.4, 11], [3.1, 2.2, 0.6], 38], [[3.5, 2.5, 10], [3.4, 2.3, 0.6], 38], u); },
  round: ({ t, d, u }) => { const i = Math.min(4, Math.floor(t / (d / 5))); lot(PRICES[i + 1]); const sq = Math.abs(Math.sin(t * 11)), gr = u > 0.75; filling(t, { mouth: gr ? 'smile' : 'grit', brow: gr ? 0.6 : -1.1, eyes: 0.85, look: [0.7, 0.35], head: [0, 0.4, 0], bob: sq * 0.05, handR: [0.6, 1.2, 0.5] }, { squeeze: sq, shake: 0.02 }); drops[2].at([FILL[0], FILL[1], 1.1], (t % 0.7) + 0.05); puddle.visible = true; puddle.scale.set(0.2 + u * 0.8, 0.15 + u * 0.5, 1); stage.dolly([[3.8, 2.5, 9.8], [3.7, 2.35, 0.4], 38], [[4.0, 2.7, 8.4], [3.85, 2.45, 0.4], 38], u); },
  proud: ({ t, u }) => { lot('$50.00'); const h = pop(t, 0.05, 0.3); otto.pose({ at: [2.75, 0, 1.4], turn: 0.1, bob: Math.abs(Math.sin(t * 9)) * 0.08, mouth: 'smile', brow: 0.7, handL: [-0.7, 1 + h * 1.2, 0.3], handR: [0.62, 1.0, 0.2] }); stage.dolly([[3.8, 2.5, 9.6], [3.7, 2.3, 0.4], 38], [[3.8, 2.5, 8.8], [3.7, 2.35, 0.4], 38], u); },
  bill: ({ t, u, d }) => { lot('$50.00'); pump.g.visible = false; car.g.position.set(-1.2, 0, -1.6); smoke.at([-0.4, 1.6, -0.6], 0.3 + (t * 0.8) % 1.9); const k = pop(t, 0.02, 0.3), a = [1.15, 0, 1.3], o = [-0.75, 0, 1.2], turn = -0.2; gran.pose({ at: a, turn, mouth: 'smile', brow: 0.3, look: [0, 0], handL: local([0.98, 0.95, 2.25], a, turn), handR: [0.62, 1.75, 0.4] }); wrench.visible = bill.visible = true; wrench.position.set(a[0] + 0.62 * Math.cos(turn) + 0.4 * Math.sin(turn), 1.8, a[2] - 0.62 * Math.sin(turn) + 0.5); wrench.rotation.z = -0.2 + Math.sin(t * 5) * 0.06; bill.position.set(0.3, 0.92, 2.25); bill.scale.setScalar(Math.max(0.01, 0.78 * k)); bill.rotation.set(-0.05, 0, -0.06); otto.pose({ at: o, turn: 0.35, mouth: 'frown', brow: 1.6, eyes: 0.9, pupils: 0.7, look: t > 0.9 ? [0, 0] : [0.5, -0.5], head: [0.05, t > 0.9 ? -0.3 : 0.1, 0] }); stage.dolly([[0.3, 2.4, 11.2], [0.25, 1.95, 0.8], 38], [[0.3, 2.3, 9.8], [0.3, 1.9, 0.8], 38], u); },
};
const mark = mesh(new T.TorusGeometry(0.3, 0.055, 12, 48), glow(C.red, 0.8), scene); all.push(mark);
play({ story: STORY, timing: TIMING, shots: S, reset, stage });
