/* global STORY, TIMING */
import { T, C, makeStage, mat, metal, glow, mesh, box, ball, cyl, group, ramp, pop, lerp, clamp, rnd } from 'kit/stage.js';
import { makePerson } from 'kit/people.js';
import { makeTown, makeStudio, makeBathroom, makeToilet, makeRibbon, makeBurst, makeArrow } from 'kit/props.js';
import { play } from 'kit/play.js';

const stage = makeStage(document.getElementById('c')), { scene } = stage;
const town = makeTown(scene), studio = makeStudio(scene), bath = makeBathroom(scene), toilet = makeToilet(scene), otto = makePerson('otto', scene), gran = makePerson('grandma', scene);
const roll = group(scene); mesh(cyl(0.34, 0.5), '#ffffff', roll, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(cyl(0.13, 0.54), '#c89b6a', roll, [0, 0, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 3; i++) mesh(box(0.02, 0.2, 0.03, 0.005), '#c9d3da', roll, [0.26, Math.cos(i * 2.1) * 0.23, Math.sin(i * 2.1) * 0.23], [i * 2.1, 0, 0]);
const paper = makeRibbon(scene), drops = makeBurst(scene, { n: 22, color: ['#2f9be8', '#9fdcff'], size: 0.12, speed: 4, gravity: 9, life: 0.8, seed: 4 });
const gas = makeBurst(scene, { n: 22, color: ['#c9f27a', '#e6ffad'], size: 0.5, speed: 5, gravity: -2, life: 1.3, seed: 8, soft: true });

const hic = makeBurst(scene, { n: 9, color: ['#c9f27a', '#e6ffad'], size: 0.2, speed: 2.2, gravity: -1.5, life: 1, seed: 21, soft: true });

// Cutaway from the side. The pipe runs from the bowl, up over the bend, then down and away.
const rig = group(scene, [0, 0.24, 0]), china = mat('#f7fafc'), WATER = mat('#2f9be8'), dark = mat('#34566b');
const flat = (pts, m, z) => mesh(new T.ShapeGeometry(new T.Shape(pts.map((p) => new T.Vector2(...p)))), m, rig, [0, 0, z]);
{ const s = new T.Shape(); s.moveTo(-1.95, 0); s.lineTo(-1.95, 3.45); s.lineTo(2.35, 3.45); s.quadraticCurveTo(2.35, 2.1, 1.45, 0.9); s.lineTo(1.35, 0); mesh(new T.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false, curveSegments: 24 }), china, rig, [0, 0, -0.9]); }
mesh(box(1.7, 2.3, 0.7, 0.1), china, rig, [-1.1, 4.7, -0.55]); mesh(box(1.9, 0.18, 0.85, 0.07), china, rig, [-1.1, 5.95, -0.55]); mesh(box(1.4, 1.95, 0.05, 0.02), dark, rig, [-1.1, 4.72, -0.2]);
const lever = group(rig, [-0.2, 5.45, -0.15]); mesh(box(0.5, 0.11, 0.11, 0.04), metal('#c6ccd1'), lever, [0.2, 0, 0]);
const flap = group(rig, [-1.35, 3.82, 0]); mesh(box(0.55, 0.12, 0.3, 0.04), C.red, flap, [0.25, 0, 0]);
const tankWater = mesh(new T.BoxGeometry(1.36, 1, 0.12), WATER, rig);
const side = (y) => { const u = clamp((y - 0.95) / 2.4), h = 0.3 + 0.72 * u ** 0.6, c = lerp(0.78, 1.16, u); return [c - h, c + h]; };
const basin = (top) => { const n = 24, L = [], R = []; for (let i = 0; i <= n; i++) { const y = lerp(0.95, top, i / n), [a, b] = side(y); L.push([a, y]); R.unshift([b, y]); } return [...L, ...R]; };
flat(basin(3.35), dark, -0.16); const pool = flat(basin(2), WATER, -0.08), foam = mesh(box(1, 0.06, 0.06, 0.02), '#dff4ff', rig);
const PIPE = new T.CatmullRomCurve3([[1.0, 1.42], [0.72, 1.0], [0.28, 0.82], [-0.06, 1.15], [-0.26, 1.85], [-0.78, 2.32], [-1.28, 1.85], [-1.42, 1.1], [-1.44, 0.3], [-1.44, -0.25]].map(([x, y]) => new T.Vector3(x, y, 0))), PTS = PIPE.getSpacedPoints(200), TOP = PTS.reduce((b, p, i) => (p.y > PTS[b].y ? i : b), 0);
const tube = (r, a, b) => new T.TubeGeometry(new T.CatmullRomCurve3(PTS.slice(a, b + 1)), 60, r, 14);
const feed = new T.CatmullRomCurve3([[-1.1, 3.75], [-1.1, 3.25], [-0.5, 3.05], [0.45, 3.1]].map(([x, y]) => new T.Vector3(x, y, 0)));
mesh(tube(0.33, 0, 200), dark, rig, [0, 0, -0.14], [0, 0, 0], [1, 1, 0.3]); mesh(new T.TubeGeometry(feed, 30, 0.24, 12), dark, rig, [0, 0, -0.14], [0, 0, 0], [1, 1, 0.3]);
const pipeWater = mesh(tube(0.25, 0, 20), WATER, rig, [0, 0, 0.02], [0, 0, 0], [1, 1, 0.4]), feedWater = mesh(new T.TubeGeometry(feed, 30, 0.17, 12), WATER, rig, [0, 0, 0.02], [0, 0, 0], [1, 1, 0.4]);
const fall = mesh(new T.CapsuleGeometry(0.15, 1, 4, 12), WATER, rig), streaks = Array.from({ length: 12 }, () => mesh(new T.CapsuleGeometry(0.035, 0.2, 4, 8), glow('#eaf8ff', 0.6), rig)), bubs = Array.from({ length: 14 }, (_, i) => mesh(ball(0.07 + rnd(i) * 0.07, 14), glow('#ffffff', 0.5), rig));
const ring = mesh(new T.TorusGeometry(0.62, 0.07, 12, 48), glow(C.red, 0.8), rig, [-0.78, 2.15, 0.3]), tug = makeArrow(rig, C.load, 0.75);
for (const o of rig.children) if (o.geometry?.type === 'TubeGeometry') o.children[0].visible = false; // flat layers, so their outlines would cross
const atLevel = (y) => { let i = 60; while (i < TOP && PTS[i].y < y) i++; return i; };
/** tank 0-1 full, level = water height in the bowl, run 0-1 how far past the bend the water has got, air 0-1 bubbles */
function cut({ t, tank = 1, level = 2.0, run = 0, pour = 0, air = 0, mark = 0, arrow = false }) {
  rig.visible = studio.g.visible = true; stage.mood('studio');
  tankWater.scale.y = Math.max(0.02, 1.75 * tank); tankWater.position.set(-1.1, 3.8 + 0.875 * tank, -0.1); flap.rotation.z = pour > 0.1 ? 1.1 : 0; lever.rotation.z = pour > 0.1 ? -0.5 : 0;
  pool.geometry.dispose(); pool.geometry = new T.ShapeGeometry(new T.Shape(basin(Math.max(1.0, level)).map((p) => new T.Vector2(...p)))); const [a, b] = side(level); foam.scale.x = b - a; foam.position.set((a + b) / 2, level + Math.sin(t * 11) * 0.015, -0.03);
  const end = run > 0 ? Math.round(lerp(TOP, 200, run)) : atLevel(level); pipeWater.geometry.dispose(); pipeWater.geometry = tube(0.25, 0, end);
  feedWater.visible = fall.visible = pour > 0.1; fall.scale.y = Math.max(0.05, 3.05 - level); fall.position.set(0.5, (3.1 + level) / 2, 0.02);
  streaks.forEach((s, i) => { const k = Math.floor(((t * 0.85 + i / 12) % 1) * 198); s.visible = run > 0 && k < end - 6; if (!s.visible) return; const p = PTS[k], q = PTS[k + 2]; s.position.set(p.x + (rnd(i) - 0.5) * 0.22, p.y, 0.16); s.rotation.z = Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2; });
  bubs.forEach((s, i) => { const k = Math.floor(((t * 0.7 + i / 14) % 1) * 190); s.visible = air > i / 14; s.position.set(PTS[k].x + (rnd(i + 5) - 0.5) * 0.2, PTS[k].y, 0.22); });
  ring.visible = mark > 0; ring.scale.setScalar(Math.max(0.01, mark * (1 + Math.sin(t * 9) * 0.05)));
  tug.visible = arrow; tug.rotation.z = -Math.PI / 2; tug.position.set(-1.44, 1.35 + Math.sin(t * 9) * 0.07, 0.45);
}
// slide
const park = group(scene), tilt = group(park, [0, 2.15, 0]); tilt.rotation.z = -0.52; mesh(box(5.2, 0.12, 1.3), C.yellow, tilt); for (const z of [-0.68, 0.68]) mesh(box(5.2, 0.34, 0.12), C.red, tilt, [0, 0.14, z]);
for (const z of [-0.5, 0.5]) { mesh(cyl(0.08, 3.4), '#2f7fe0', park, [-2.2, 1.7, z]); mesh(cyl(0.08, 3.7), '#2f7fe0', park, [-3.1, 1.6, z], [0, 0, -0.35]); mesh(cyl(0.08, 1.2), '#2f7fe0', park, [1.4, 0.6, z]); } for (let i = 0; i < 5; i++) mesh(cyl(0.06, 1), '#2f7fe0', park, [-3.5 + i * 0.22, 0.5 + i * 0.6, 0], [Math.PI / 2, 0, 0]);
const lawn = mesh(new T.PlaneGeometry(40, 30), C.grassA, park, [0, 0.03, 0], [-Math.PI / 2, 0, 0]); void lawn;

const all = [town.g, studio.g, bath.g, toilet.g, roll, paper.m, drops.g, gas.g, hic.g, rig, park];
function reset() { for (const o of all) o.visible = false; otto.hide(); gran.hide(); stage.mood('day'); toilet.g.position.set(0, 0, 0); toilet.press(0); toilet.swirl(0, 0); toilet.lid.rotation.x = Math.PI / 2 - 0.12; }
const room = (t, spin = 0) => { bath.g.visible = toilet.g.visible = true; toilet.swirl(t * spin, spin); };
/** Otto hangs on to the roll while the toilet takes the paper. */
function tugOfWar(t, face, shift = 0) {
  room(t, 1.6); const w = Math.sin(t * 29), at = [1.7 + shift + w * 0.02, 0, 0.35], turn = -0.75, r = [1.0 + shift + w * 0.04, 1.5 + Math.sin(t * 23) * 0.05, 1.0];
  roll.visible = true; roll.position.set(...r); roll.rotation.set(-t * 22, 0.25, 0); paper.set([[r[0], r[1] + 0.34, r[2]], [r[0] - 0.3, 2.2 + w * 0.08, 0.95], [0.5, 2.3 - w * 0.12, 0.7], [0.1 + Math.sin(t * 9) * 0.1, 1.9, 0.25], [0, 1.36, 0]], 0.42);
  const c = Math.cos(turn), s = Math.sin(turn), loc = (p) => { const x = p[0] - at[0], z = p[2] - at[2]; return [x * c - z * s, p[1] - at[1], x * s + z * c]; };
  otto.pose({ at, turn, lean: -0.12 + w * 0.02, handL: loc([r[0] - 0.33, r[1], r[2] - 0.05]), handR: loc([r[0] + 0.33, r[1], r[2] + 0.05]), ...face });
}
const sit = (p, x) => { const a = tilt.rotation.z, y = 2.15 + Math.tan(a) * x; return [x, y - 0.62, 0]; };
function sliders(t, x) { town.g.visible = park.visible = true; const w = Math.sin(t * 12) * 0.05;
  const legs = { footL: [-0.24, 0.45, 0.72], footR: [0.24, 0.45, 0.72] };
  otto.pose({ at: sit(0, x), turn: Math.PI / 2 - 0.45, tip: 0.12, ...legs, mouth: x > -0.3 ? 'scream' : 'smile', brow: 0.9, look: [-0.2, 0], handR: [0.55, 2.15 + w, 0.3], handL: [-0.5, 1.5, -0.55] });
  gran.pose({ at: sit(0, x - 1.35), turn: Math.PI / 2 - 0.45, tip: 0.12, ...legs, mouth: 'smile', brow: 0.7, look: [-0.2, 0], handL: [-0.55, 2.1 - w, 0.2], handR: [0.35, 1.5, 0.75] }); }
const S = {
  whoosh: ({ t, u }) => { tugOfWar(t + 1, { mouth: 'scream', brow: 1.6, look: [-0.4, -0.3], pupils: 0.8 }); stage.dolly([[0.8, 4.6, 8.7], [0.95, 1.2, 0], 40], [[0.8, 4.3, 7.9], [0.95, 1.2, 0], 40], u, 0.03, t); },
  peek: ({ t, u }) => { tugOfWar(t + 3, { mouth: 'grit', brow: -0.6, look: [-0.3, -0.5], eyes: 0.9 }, -0.25 * u); stage.dolly([[0.5, 4.5, 7.2], [0.95, 1.2, 0.1], 40], [[0.6, 4.4, 6.6], [0.85, 1.25, 0.1], 40], u, 0.02, t); },
  press: ({ t, u, at }) => { const h = ramp(t, 0.05, at('handle')); room(t, 0); toilet.press(h); const a = [-1.75, 0, -0.35], turn = 0.45; otto.pose({ at: a, turn, mouth: 'smile', brow: 0.6, look: [0.5, 0.1], handR: [0.78, 2.46 - h * 0.14, -0.12], handL: [-0.62, 1, 0.2] }); stage.dolly([[-0.7, 3.2, 8.2], [-0.75, 2.05, 0], 38], [[-0.9, 3.3, 6.4], [-0.85, 2.3, -0.3], 38], u); },
  rush: ({ t, u }) => { cut({ t, tank: 1 - u * 0.55, level: 2.0 + u * 0.12, pour: 1 }); stage.dolly([[0.8, 4.6, 12.6], [0.15, 3.35, 0], 38], [[0.5, 4.2, 11.6], [0.15, 3.2, 0], 38], u, 0.01, t); },
  bend: ({ t, at }) => { cut({ t, mark: pop(t, at('big'), 0.3) }); stage.dolly([[0.4, 3.6, 11.5], [0.1, 3.0, 0], 38], [[-0.3, 2.9, 7.4], [-0.25, 2.3, 0], 38], ramp(t, 0.1, at('bend'))); },
  hold: ({ t, u }) => { cut({ t, level: 2.0 + Math.sin(t * 4) * 0.015 }); stage.dolly([[-0.3, 2.9, 7.4], [-0.25, 2.3, 0], 38], [[0.2, 2.9, 8.2], [0.1, 2.4, 0], 38], u); },
  climb: ({ t, d, at }) => { const o = at('over'), k = ramp(t, 0.1, o); cut({ t, tank: 0.7 - 0.5 * clamp(t / d), level: lerp(2.0, 2.62, k), run: t > o ? 0.02 + 0.98 * ramp(t, o, d) : 0, pour: 1 }); stage.dolly([[0.3, 3.3, 10.2], [0.1, 2.8, 0], 38], [[-0.2, 2.9, 7.8], [-0.15, 2.3, 0], 38], ramp(t, 0, o), 0.01, t); },
  pull: ({ t, u }) => { cut({ t, tank: 0.15, level: lerp(2.62, 2.15, u), run: 1, arrow: true }); stage.dolly([[-0.5, 2.9, 8.6], [-0.45, 2.3, 0], 38], [[-0.7, 2.7, 8.2], [-0.5, 2.15, 0], 38], u, 0.01, t); },
  slide: ({ t, u }) => { sliders(t, -0.9); stage.dolly([[1.2, 3.4, 11.5], [-0.9, 2.5, 0], 38], [[0.9, 3.3, 9.6], [-1.0, 2.6, 0], 38], u); },
  slideGo: ({ t, d }) => { const k = clamp(t / (d * 0.8)) ** 1.8; sliders(t, lerp(-0.9, 1.5, k)); stage.dolly([[0.9, 3.3, 9.6], [-1.0, 2.6, 0], 38], [[1.6, 2.9, 9.8], [0.5, 1.9, 0], 38], k, 0.02, t); },
  drain: ({ t, u, d, at }) => { const s = at('swallows'), e = at('air'); cut({ t, tank: 0.1, level: lerp(2.15, 1.05, ramp(t, 0, s + 0.2)), run: 1, air: ramp(t, s, e) }); stage.dolly([[0.2, 2.9, 9], [0.05, 2.3, 0], 38], [[0.1, 2.3, 6.8], [-0.05, 1.8, 0], 38], ramp(t, 0.2, d)); },
  listen: ({ t, u }) => { room(t, 0.5); otto.pose({ at: [1.65, 0, 0.9], turn: -0.7, tip: 0.1, mouth: 'o', brow: 0.9, look: [-0.5, -0.4], head: [0.1, 0, 0.25], handL: [-0.55, 1.1, 0.35], handR: [0.68, 2.1, 0.15] }); stage.dolly([[0.9, 3.7, 9.4], [0.85, 1.8, 0], 38], [[0.9, 3.6, 8.4], [0.85, 1.85, 0], 38], u); },
  burp: ({ t, u, at }) => { const b = at('burping'), k = t - b, j = k > 0 ? Math.exp(-k * 2.2) * Math.sin(k * 34) : 0; room(t, 0.3); toilet.g.position.y = Math.abs(j) * 0.1; toilet.lid.rotation.x = Math.PI / 2 - 0.12 + Math.abs(j) * 0.35; gas.at([0, 1.6, 0.2], k); drops.at([0, 1.5, 0.2], k); otto.pose({ at: [1.65, 0, 0.9], turn: -0.55, lean: k > 0 ? -0.14 : 0, mouth: k > 0 ? 'scream' : 'o', brow: 1.5, look: [-0.5, -0.3], pupils: k > 0 ? 0.7 : 1, handL: [-0.68, k > 0 ? 2.15 : 1.1, 0.35], handR: [0.7, 2.15, 0.2] }); stage.dolly([[0.9, 3.6, 9.0], [0.85, 1.85, 0], 38], [[0.9, 3.5, 8.4], [0.85, 1.9, 0], 38], u, k > 0 ? 0.08 * Math.exp(-k * 4) : 0, t); },
  blame: ({ t, d, u }) => { const b = 1.55, k = t - b, on = k > 0; room(t, 0.2); toilet.g.position.set(-0.1, 0, -0.4); otto.pose({ at: [-0.95, 0, 1.5], turn: 0.25, bob: on ? 0.14 * Math.exp(-k * 5) * Math.abs(Math.sin(k * 20)) : 0, mouth: on ? 'o' : 'smile', brow: on ? 1.6 : 0.5, pupils: on ? 0.7 : 1, look: on ? [0, 0] : [0.5, 0], handL: on ? [-0.3, 1.55, 0.6] : [-0.62, 0.95, 0.2], handR: on ? [0.12, 1.85, 0.72] : [0.62, 0.95, 0.2] }); if (on) hic.at([-0.95, 2.75, 1.9], k); gran.pose({ at: [0.95, 0, 1.45], turn: -0.45, mouth: 'frown', brow: on ? -1.6 : -0.9, eyes: on ? 0.6 : 0.8, look: [-0.5, 0], head: [0, -0.15, on ? 0.1 : 0], handL: [-0.45, 0.95, 0.45], handR: [0.55, 0.98, 0.25] }); stage.dolly([[0.05, 2.7, 9.6], [0, 1.95, 1], 38], [[0, 2.6, 8.2], [0, 2.0, 1], 38], u); },
};
play({ story: STORY, timing: TIMING, shots: S, reset, stage });
