// Reusable scenery and machines. Each maker returns a group plus the parts a scene may move.
import { T, C, mat, metal, glow, ghost, between, mesh, box, ball, cyl, group, rnd, sign, clamp, studioFloor } from './stage.js';

/** Grass, a road along z, houses, trees and clouds. scroll moves the world to fake driving. */
export function makeTown(scene, { park = false } = {}) { // park: a paved path and no cars' road
  const g = group(scene), moving = group(g);
  for (let i = -14; i < 14; i++) mesh(new T.PlaneGeometry(120, 6), mat(i & 1 ? C.grassA : C.grassB, { roughness: 0.95 }), moving, [0, -0.02, i * 6], [-Math.PI / 2, 0, 0]);
  mesh(new T.PlaneGeometry(9, 200), mat(park ? '#e3c592' : C.road, { roughness: 0.95 }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) { if (!park) mesh(new T.PlaneGeometry(0.16, 200), '#f1efe6', g, [s * 4.1, 0.01, 0], [-Math.PI / 2, 0, 0]); mesh(box(0.35, 0.16, 200, 0.04), '#c9c6bd', g, [s * 4.7, 0.06, 0]); }
  if (park) for (let i = -42; i < 42; i++) mesh(new T.PlaneGeometry(9, 0.07), '#c9a870', moving, [0, 0.012, i * 2], [-Math.PI / 2, 0, 0]);
  else for (let i = -14; i < 14; i++) mesh(new T.PlaneGeometry(0.18, 2.6), '#f1efe6', moving, [0, 0.012, i * 6], [-Math.PI / 2, 0, 0]);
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
export function makeStudio(scene) {
  const g = group(scene);
  mesh(new T.PlaneGeometry(120, 120), studioFloor, g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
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

/** Hatchback, nose toward +z, wheels on y = 0. The fuel filler is on the +x side; `filler` is its place in car space. */
export function makeCar(scene, { color = '#2f7fe0' } = {}) {
  const g = group(scene), paint = mat(color), glass = mat('#31536b');
  mesh(box(2, 0.85, 4.6, 0.22), paint, g, [0, 0.95, 0]); mesh(box(1.72, 0.85, 2.7, 0.25), paint, g, [0, 1.72, -0.55]);
  for (const s of [-1, 1]) {
    for (const [z, d] of [[0.1, 1], [-1.1, 1.05]]) mesh(box(0.06, 0.52, d, 0.05), glass, g, [s * 0.86, 1.76, z]);
    mesh(box(0.05, 0.05, 0.3, 0.02), metal('#dfe4e8'), g, [s * 1.0, 1.15, -0.35]); mesh(cyl(0.17, 0.1), mat('#fff6d2', { emissive: '#fff0b0', emissiveIntensity: 0.8 }), g, [s * 0.68, 1.05, 2.3], [Math.PI / 2, 0, 0]);
    for (const z of [1.45, -1.45]) wheel(g, [s * 0.88, 0.5, z], 0.5, 0.36);
  }
  mesh(box(1.5, 0.55, 0.06, 0.04), glass, g, [0, 1.76, 0.83]); mesh(box(1.9, 0.22, 0.2, 0.08), metal('#d8dde1'), g, [0, 0.68, 2.28]);
  const filler = [1.0, 1.15, -1.75];
  mesh(cyl(0.16, 0.05), '#15161a', g, filler, [0, 0, Math.PI / 2]); mesh(box(0.05, 0.42, 0.42, 0.06), paint, g, [1.16, 1.15, -2.02], [0, 0.9, 0]);
  return { g, filler };
}

/** Gas pump facing +z. show(text) changes the price on its screen. */
export function makePump(scene, prices) {
  const g = group(scene);
  mesh(box(1.9, 0.2, 1.4), '#c9c6bd', g, [0, 0.1, 0]); mesh(box(1.4, 3.1, 0.9, 0.12), C.red, g, [0, 1.75, 0]); mesh(box(1.5, 0.5, 1, 0.1), '#ffffff', g, [0, 3.4, 0]);
  sign('GAS, PROBABLY', { w: 1.3, h: 0.34, fg: C.red, bg: '#ffffff', parent: g, pos: [0, 3.4, 0.51] });
  mesh(box(1.14, 0.72, 0.08, 0.05), '#15161a', g, [0, 2.6, 0.45]); mesh(box(1.1, 0.9, 0.06, 0.05), '#f7f5ef', g, [0, 1.5, 0.45]);
  const screens = Object.fromEntries(prices.map((p) => [p, sign(p, { w: 1, h: 0.56, bg: '#1f3a24', fg: '#7dff8a', size: 0.7, parent: g, pos: [0, 2.6, 0.5] })]));
  return { g, show(text) { for (const p in screens) screens[p].visible = p === text; } };
}

/** Gas nozzle. Spout along +x with its tip at 0.75, held near x = -0.5. point() puts the tip somewhere. */
export function makeNozzle(scene) {
  const g = group(scene), dark = mat('#343943');
  mesh(cyl(0.065, 0.75, 0.065, 28), metal('#c6ccd1'), g, [0.37, 0, 0], [0, 0, -Math.PI / 2]); mesh(cyl(0.05, 0.02), '#15161a', g, [0.755, 0, 0], [0, 0, -Math.PI / 2]);
  const hole = mesh(ball(0.02, 16), '#0a0a0c', g, [0.62, 0, 0.055]);
  mesh(box(0.42, 0.3, 0.24, 0.08), dark, g, [-0.15, 0.02, 0]); mesh(box(0.62, 0.17, 0.18, 0.07), dark, g, [-0.58, 0.07, 0]);
  const lever = mesh(box(0.5, 0.05, 0.1, 0.02), metal('#e0e4e8'), g, [-0.5, -0.12, 0], [0, 0, 0.12]); mesh(box(0.66, 0.04, 0.12, 0.02), dark, g, [-0.52, -0.26, 0]); mesh(box(0.05, 0.3, 0.12, 0.02), dark, g, [-0.84, -0.12, 0]);
  const X = new T.Vector3(1, 0, 0);
  return { g, hole, lever, point(tip, dir) { g.visible = true; const d = new T.Vector3(...dir).normalize(); g.quaternion.setFromUnitVectors(X, d); g.position.set(...tip).addScaledVector(d, -0.75 * g.scale.x); return (x, y = 0) => new T.Vector3(x, y, 0).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position).toArray(); } };
}

/** Bathroom corner: tiled wall at z = -1.9 and a floor. */
export function makeBathroom(scene) {
  const g = group(scene); mesh(new T.PlaneGeometry(30, 20), '#f4e3c3', g, [0, 0, 2], [-Math.PI / 2, 0, 0]); mesh(new T.PlaneGeometry(30, 16), '#4cc3d9', g, [0, 8, -1.9]);
  for (let i = -12; i <= 12; i++) mesh(new T.PlaneGeometry(0.04, 16), '#8fe0ee', g, [i * 1.1, 8, -1.89]); for (let i = 0; i < 14; i++) mesh(new T.PlaneGeometry(30, 0.04), '#8fe0ee', g, [0, i * 1.1, -1.89]);
  mesh(box(30, 0.3, 0.12), '#ffffff', g, [0, 0.15, -1.85]); return { g };
}
/** Toilet facing +z, rim at y = 1.35. swirl(turns, level) spins the water; press(0-1) pushes the handle. */
export function makeToilet(scene) {
  const g = group(scene), white = mat('#f7fafc'), water = mat('#2f9be8');
  mesh(cyl(0.5, 0.75, 0.55, 40), white, g, [0, 0.37, -0.1]); mesh(cyl(0.5, 0.7, 0.86, 48), white, g, [0, 1.0, 0], [0, 0, 0], [1, 1, 1.1]);
  mesh(new T.TorusGeometry(0.76, 0.13, 14, 56), white, g, [0, 1.36, 0], [Math.PI / 2, 0, 0], [1, 1.1, 1]);
  mesh(box(1.9, 1.5, 0.62, 0.12), white, g, [0, 2.2, -1.25]); mesh(box(2.05, 0.18, 0.75, 0.07), white, g, [0, 3.02, -1.25]);
  const lid = mesh(cyl(0.84, 0.09, 0.84, 48), white, g, [0, 2.15, -0.84], [Math.PI / 2 - 0.12, 0, 0]);
  const handle = group(g, [-0.72, 2.62, -0.9]); mesh(box(0.42, 0.1, 0.1, 0.04), metal('#c6ccd1'), handle, [0.14, 0, 0]);
  const pool = group(g, [0, 1.37, 0]); mesh(new T.CircleGeometry(0.72, 48), water, pool, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1.1, 1]); mesh(new T.CircleGeometry(0.15, 24), '#123a63', pool, [0, 0.012, 0], [-Math.PI / 2, 0, 0]);
  const arcs = [0.25, 0.4, 0.56].flatMap((r, i) => [0, 1, 2].map((k) => mesh(new T.TorusGeometry(r, 0.025, 6, 24, 1.3), glow('#dff4ff', 0.6), pool, [0, 0.02, 0], [-Math.PI / 2, 0, k * 2.1 + i * 0.7])));
  return { g, lid, swirl(turns, on = 1) { arcs.forEach((a, i) => { a.visible = on > 0.05; a.rotation.z = Math.floor(i / 3) * 0.7 + (i % 3) * 2.1 - turns * (7 - Math.floor(i / 3) * 1.4); }); }, press(k) { handle.rotation.z = -0.55 * k; } };
}
/** Strip of paper through points, `w` wide along x. */
export function makeRibbon(scene, color = '#ffffff') {
  const m = new T.Mesh(new T.BufferGeometry(), mat(color, { side: T.DoubleSide })); scene.add(m); m.castShadow = true;
  return { m, set(points, w = 0.4) {
    m.visible = true; const c = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))).getPoints(48), v = [], ix = [];
    c.forEach((p, i) => { v.push(p.x - w / 2, p.y, p.z, p.x + w / 2, p.y, p.z); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3)); m.geometry.setIndex(ix); m.geometry.computeVertexNormals();
  } };
}

/** Bicycle, nose toward +z, wheels on y = 0, saddle top at y = 1.72. pose() leans and steers toward +x when positive. */
export function makeBike(scene, { color = C.red, training = false, counter = false } = {}) {
  const g = group(scene), paint = mat(color), steel = metal('#c6ccd1'), rod = (p, a, b, r, m = paint) => between(mesh(cyl(r, 1, r, 16), m, p), new T.Vector3(...a), new T.Vector3(...b));
  const spins = [], wheelAt = (p, pos) => {
    const s = group(p, pos); mesh(new T.TorusGeometry(0.56, 0.075, 12, 44), '#24252b', s, [0, 0, 0], [0, Math.PI / 2, 0]); mesh(cyl(0.09, 0.2), steel, s, [0, 0, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 6; i++) mesh(box(0.025, 1.06, 0.025, 0.01), '#e9eef2', s, [0, 0, 0], [i * Math.PI / 6, 0, 0]); mesh(box(0.05, 0.16, 0.2, 0.02), C.yellow, s, [0, 0.36, 0]); spins.push([s, 1]);
    if (counter) { const d = group(p, [pos[0] + 0.24, pos[1], pos[2]]); mesh(cyl(0.42, 0.06), '#39e653', d, [0, 0, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 3; i++) mesh(box(0.05, 0.74, 0.1, 0.02), '#ffffff', d, [0.02, 0, 0], [i * Math.PI / 3, 0, 0]); spins.push([d, -1]); }
  };
  const rear = [0, 0.635, -1.05], bb = [0, 0.62, -0.12], seat = [0, 1.45, -0.48], top = [0, 1.48, 0.69], low = [0, 1.2, 0.78];
  rod(g, bb, seat, 0.06); rod(g, seat, top, 0.06); rod(g, bb, low, 0.07); rod(g, top, low, 0.085); rod(g, seat, [0, 1.66, -0.55], 0.04, steel);
  for (const x of [-0.13, 0.13]) { rod(g, [x, rear[1], rear[2]], [x * 0.5, 1.4, -0.47], 0.032); rod(g, [x, rear[1], rear[2]], [x * 0.5, 0.62, -0.14], 0.032); }
  mesh(ball(0.2, 20), '#33343c', g, [0, 1.68, -0.66], [0, 0, 0], [1, 0.4, 0.9]); mesh(ball(0.12, 16), '#33343c', g, [0, 1.68, -0.42], [0, 0, 0], [0.8, 0.45, 1.6]);
  wheelAt(g, rear); const crank = group(g, bb); mesh(cyl(0.17, 0.05), steel, crank, [0.1, 0, 0], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) { mesh(box(0.04, 0.34, 0.06, 0.02), steel, crank, [s * 0.16, s * 0.15, 0]); mesh(box(0.2, 0.05, 0.16, 0.02), '#33343c', crank, [s * 0.28, s * 0.3, 0]); }
  const axis = group(g, [0, 1.35, 0.73]); axis.rotation.x = -0.32; const fork = group(axis);
  for (const x of [-0.12, 0.12]) rod(fork, [x, -0.17, 0], [x, -0.79, 0.075], 0.035); mesh(box(0.34, 0.08, 0.14, 0.03), paint, fork, [0, -0.17, 0]); wheelAt(fork, [0, -0.78, 0.075]);
  rod(fork, [0, 0.1, 0], [0, 0.42, 0], 0.045, steel); rod(fork, [-0.46, 0.44, -0.05], [0.46, 0.44, -0.05], 0.04, steel); for (const s of [-1, 1]) mesh(cyl(0.065, 0.24), '#33343c', fork, [s * 0.46, 0.44, -0.05], [0, 0, Math.PI / 2]);
  mesh(ball(0.085, 16), C.yellow, fork, [0.2, 0.52, -0.02]);
  if (training) for (const s of [-1, 1]) { rod(g, [s * 0.14, 0.6, -1.05], [s * 0.8, 0.26, -1.05], 0.035, steel); const w = group(g, [s * 0.86, 0.23, -1.05]); mesh(new T.TorusGeometry(0.17, 0.06, 10, 28), '#24252b', w, [0, 0, 0], [0, Math.PI / 2, 0]); mesh(cyl(0.13, 0.05), C.yellow, w, [0, 0, 0], [0, 0, Math.PI / 2]); }
  return { g, pose({ at = [0, 0, 0], turn = 0, lean = 0, steer = 0, roll = 0, scale = 1, pedal = 0 } = {}) { g.visible = true; g.position.set(...at); g.rotation.set(0, turn, -lean, 'YXZ'); g.scale.setScalar(scale); fork.rotation.y = steer; spins.forEach(([s, k]) => { s.rotation.x = roll * k; }); crank.rotation.x = pedal; } };
}
/** Bike helmet for a person from people.js. */
export function makeHelmet(person, color = C.yellow) {
  const h = group(person.head, [0, 0.16, -0.04]); mesh(new T.SphereGeometry(0.74, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), color, h, [0, 0, 0], [-0.16, 0, 0], [1, 0.92, 1.08]);
  for (const x of [-0.25, 0, 0.25]) mesh(box(0.09, 0.05, 0.62, 0.02), '#33343c', h, [x, 0.66 - Math.abs(x) * 0.25, 0.1], [0.12, 0, -x * 0.5]); return h;
}
