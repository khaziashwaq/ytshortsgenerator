// Reusable scenery and machines. Each maker returns a group plus the parts a scene may move.
import { T, C, mat, metal, glow, ghost, mesh, box, ball, cyl, group, rnd, sign, clamp } from './stage.js';

/** Grass, a road along z, houses, trees and clouds. scroll moves the world to fake driving. */
export function makeTown(scene) {
  const g = group(scene), moving = group(g);
  for (let i = -14; i < 14; i++) mesh(new T.PlaneGeometry(120, 6), mat(i & 1 ? C.grassA : C.grassB, { roughness: 0.95 }), moving, [0, -0.02, i * 6], [-Math.PI / 2, 0, 0]);
  mesh(new T.PlaneGeometry(9, 200), mat(C.road, { roughness: 0.95 }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) { mesh(new T.PlaneGeometry(0.16, 200), '#f1efe6', g, [s * 4.1, 0.01, 0], [-Math.PI / 2, 0, 0]); mesh(box(0.35, 0.16, 200, 0.04), '#c9c6bd', g, [s * 4.7, 0.06, 0]); }
  for (let i = -14; i < 14; i++) mesh(new T.PlaneGeometry(0.18, 2.6), '#f1efe6', moving, [0, 0.012, i * 6], [-Math.PI / 2, 0, 0]);
  const far = group(g), sides = { '-1': group(far), 1: group(far) };
  const wall = ['#f2e6cf', '#dfe8ea', '#f3d9c4', '#e6e0f0', '#d9ead3'];
  for (let i = 0; i < 22; i++) {
    const s = i & 1 ? 1 : -1, z = -66 + i * 6, x = s * (9.6 + rnd(i) * 1.8), h = 3 + rnd(i + 5) * 1.4, b = group(sides[s], [x, 0, z]);
    mesh(box(4.6, h, 4.4), wall[i % 5], b, [0, h / 2, 0]);
    mesh(new T.ConeGeometry(3.7, 1.9, 4), mat(['#c8503c', '#a8463a', '#4f6f86'][i % 3]), b, [0, h + 0.93, 0], [0, Math.PI / 4, 0]);
    for (const dz of [-1.1, 1.1]) mesh(box(0.08, 1, 0.9), mat('#7fb2cf', { roughness: 0.2 }), b, [-s * 2.3, h * 0.6, dz]);
    mesh(box(0.1, 1.7, 0.85), '#7a4a2e', b, [-s * 2.3, 0.85, 0]);
    const t = group(sides[s], [s * (6.1 + rnd(i + 2) * 0.6), 0, z + 3]);
    mesh(cyl(0.16, 1.5, 0.12), '#7a5535', t, [0, 0.75, 0]);
    for (const [y, r] of [[1.9, 1], [2.7, 0.75]]) mesh(ball(r, 20), mat(i % 3 ? '#5d9447' : '#7aa83f', { roughness: 0.95 }), t, [0, y, 0]);
  }
  for (let i = 0; i < 9; i++) { const c = group(g, [-34 + i * 8.5, 15 + rnd(i) * 9, -48 - rnd(i + 1) * 14]); for (let j = 0; j < 4; j++) mesh(ball(1.6 + rnd(i * 4 + j) * 1.2, 18), mat('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.35, fog: false }), c, [j * 1.7 - 2.5, rnd(i + j) * 0.7, 0]).castShadow = false; }
  return { g, sides, scroll(d) { moving.position.z = d % 12; far.position.z = d; } };
}

/** A plain set for cutaways and diagrams. */
export function makeStudio(scene, color = '#4b7391') {
  const g = group(scene);
  mesh(new T.PlaneGeometry(120, 120), mat(color, { roughness: 0.95 }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  mesh(cyl(4.4, 0.24, 4.3, 64), mat('#e9eef2', { roughness: 0.7 }), g, [0, 0.12, 0]);
  return { g };
}

const wheel = (parent, pos, r = 0.62, w = 0.5) => {
  const g = group(parent, pos), spin = group(g);
  mesh(cyl(r, w, r, 36), mat('#212226', { roughness: 0.9 }), spin, [0, 0, 0], [0, 0, Math.PI / 2]);
  mesh(cyl(r * 0.62, w + 0.03, r * 0.62, 28), metal('#cfd4d8'), spin, [0, 0, 0], [0, 0, Math.PI / 2]);
  mesh(cyl(r * 0.24, w + 0.12, r * 0.2, 20), metal('#8d969d'), spin, [0, 0, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; mesh(cyl(0.045, w + 0.09, 0.045, 10), metal('#5a6268'), spin, [0, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42], [0, 0, Math.PI / 2]); }
  return spin;
};

/** Tractor and trailer, nose toward +z, wheels on y = 0. */
export function makeTruck(scene, { color = '#d33a2c', text = 'PROBABLY FINE' } = {}) {
  const g = group(scene), cab = group(g), trailer = group(g), wheels = [], paint = mat(color, { roughness: 0.35, metalness: 0.1 });
  mesh(box(1.5, 0.3, 10.6), '#2d3035', g, [0, 0.85, -3.5]);
  mesh(box(2.5, 2.5, 2.2, 0.18), paint, cab, [0, 2.35, 0.7]);
  mesh(box(2.3, 0.6, 1.9, 0.2), paint, cab, [0, 3.75, 0.45], [-0.12, 0, 0]);
  mesh(box(2.18, 1.02, 0.1, 0.05), mat('#31536b', { roughness: 0.12, metalness: 0.3 }), cab, [0, 2.92, 1.78]);
  mesh(box(1.6, 0.8, 0.1, 0.04), metal('#c6ccd1'), cab, [0, 1.78, 1.8]);
  for (let i = 0; i < 5; i++) mesh(box(1.5, 0.05, 0.05, 0.01), '#33373c', cab, [0, 1.5 + i * 0.14, 1.86]);
  mesh(box(2.6, 0.45, 0.4, 0.1), metal('#d8dde1'), cab, [0, 0.95, 1.8]);
  for (const s of [-1, 1]) {
    mesh(cyl(0.2, 0.12), mat('#fff6d2', { emissive: '#fff0b0', emissiveIntensity: 0.8 }), cab, [s * 1, 1.7, 1.82], [Math.PI / 2, 0, 0]);
    mesh(box(0.1, 0.62, 0.3, 0.04), '#22252a', cab, [s * 1.52, 2.95, 1.45]); mesh(box(0.3, 0.05, 0.05, 0.02), '#22252a', cab, [s * 1.38, 3.1, 1.45]);
    mesh(box(0.06, 0.85, 1, 0.03), mat('#31536b', { roughness: 0.12, metalness: 0.3 }), cab, [s * 1.25, 2.9, 0.95]);
    mesh(cyl(0.1, 2.6), metal('#dfe4e8'), cab, [s * 1.12, 3.1, -0.62]);
    for (const z of [1, -1.35, -6.6, -7.95]) wheels.push(wheel(g, [s * 1.05, 0.62, z]));
  }
  mesh(box(2.6, 3.1, 7.2, 0.08), mat('#f3f1ea', { roughness: 0.55 }), trailer, [0, 2.65, -5.2]);
  for (const s of [-1, 1]) sign(text, { w: 5.4, h: 1, bg: null, fg: '#d33a2c', parent: trailer, pos: [s * 1.312, 2.8, -5.2], rot: [0, s * Math.PI / 2, 0] });
  return { g, cab, wheels, spin(a) { for (const w of wheels) w.rotation.x = a; } };
}

/** A tube through points, rebuilt each frame because hoses move. */
export function makeHose(scene, color = '#e23b2e', r = 0.06) {
  const m = mesh(ball(0.01, 6), mat(color, { roughness: 0.45 }), scene);
  return { m, set(points) { m.visible = true; m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), 48, r, 10); } };
}

/** One coil spring along +x with its left end at the origin; set(length) squeezes it. */
export function makeSpring(parent, { turns = 7, r = 0.6, wire = 0.085, color = C.yellow } = {}) {
  const pts = []; for (let i = 0; i <= turns * 20; i++) { const a = i / 20 * Math.PI * 2; pts.push(new T.Vector3(0, Math.cos(a) * r, Math.sin(a) * r)); }
  const m = mesh(ball(0.01, 6), glow(color, 0.18), parent); let last = -1;
  return { m, set(len) { if (Math.abs(len - last) < 1e-4) return; last = len; pts.forEach((p, i) => { p.x = len * i / (pts.length - 1); }); m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), turns * 26, wire, 8); } };
}

/** Burst of dust, sparks or crumbs. Pure function of time since the hit. */
export function makeBurst(scene, { n = 26, color = '#d8cbb3', size = 0.22, speed = 5, gravity = 6, life = 1, shape = 'ball', seed = 1, soft = false } = {}) {
  const g = group(scene), geo = shape === 'ball' ? ball(1, 12) : box(1.6, 0.35, 1, 0.1), colors = [].concat(color);
  const bits = Array.from({ length: n }, (_, i) => { const m = mesh(geo, mat(colors[i % colors.length], soft ? { roughness: 1, emissive: colors[i % colors.length], emissiveIntensity: 0.45, transparent: true, opacity: 0.5, depthWrite: false } : { roughness: 0.9 }), g); const a = rnd(i + seed) * Math.PI * 2, e = rnd(i + seed + 40) * 1.3; return { m, v: [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], k: 0.5 + rnd(i + seed + 80) }; });
  return { g, at(pos, t) {
    g.visible = t > 0 && t < life * 1.5; if (!g.visible) return; g.position.set(...pos);
    for (const { m, v, k } of bits) { const d = speed * k * (1 - Math.exp(-3 * t)) / 3; m.position.set(v[0] * d, Math.max(-pos[1] + 0.05, v[1] * d * 1.3 - gravity * t * t * 0.25), v[2] * d); m.scale.setScalar(size * k * clamp(1.5 - t / life)); m.rotation.set(t * 7 * k, t * 5, k * 6); }
  } };
}

/** Force arrow pointing along +x, tail at the origin. */
export function makeArrow(parent, color = C.load, scale = 1) {
  const g = group(parent), m = glow(color, 0.55);
  mesh(cyl(0.12, 0.8), m, g, [0.4, 0, 0], [0, 0, -Math.PI / 2]); mesh(new T.ConeGeometry(0.28, 0.45, 24), m, g, [1, 0, 0], [0, 0, -Math.PI / 2]);
  g.scale.setScalar(scale); return g;
}
export { ghost };
