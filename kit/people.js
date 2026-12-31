// Otto and Grandma. One rig, two outfits. Otto's look comes from the Channel Profile in SKILL.md.
import { T, C, mat, metal, mesh, box, ball, cyl, group, between, clamp, rnd, sign } from './stage.js';

const LOOKS = {
  otto: { suit: C.orange, skin: C.skin, glove: C.white, boot: '#80868c', hair: '#3a3a52' },
  grandma: { suit: '#8a5bb0', skin: '#f3c6a5', glove: '#f3c6a5', boot: '#5b3b52', hair: '#d9d9de' },
};
const V = (a) => new T.Vector3(...a);

function limb(parent, r, material) {
  const g = new T.CylinderGeometry(r, r, 1, 20);
  const p = [mesh(g, material, parent), mesh(g, material, parent)];
  const j = [0, 1].map(() => mesh(ball(r * 1.02, 20), material, parent));
  return (a, b, len, pole) => { // two equal bones that stretch if the target is too far
    const d = new T.Vector3().subVectors(b, a), L = d.length(), half = Math.max(len / 2, L / 2 + 1e-3);
    const out = pole.clone().addScaledVector(d, -pole.dot(d) / (L * L || 1)).normalize();
    const mid = a.clone().addScaledVector(d, 0.5).addScaledVector(out, Math.sqrt(half * half - L * L / 4));
    between(p[0], a, mid); between(p[1], mid, b); j[0].position.copy(a); j[1].position.copy(mid);
    return new T.Vector3().subVectors(b, mid).normalize();
  };
}

export function makePerson(who, scene) {
  const k = LOOKS[who], root = group(scene), body = group(root);
  const suit = mat(k.suit, { roughness: 0.85 }), skin = mat(k.skin, { roughness: 0.65 }), dark = mat('#101014', { roughness: 0.35 });
  // torso
  const torso = mesh(new T.CapsuleGeometry(0.4, 0.42, 10, 32), suit, body, [0, 1.12, 0], [0, 0, 0], [1, 1, 0.86]);
  if (who === 'otto') {
    mesh(new T.TorusGeometry(0.27, 0.07, 12, 32), mat('#d4561a'), body, [0, 1.62, 0], [Math.PI / 2, 0, 0]);
    mesh(box(0.035, 0.62, 0.03, 0.01), metal('#c9ced3'), body, [0, 1.2, 0.345]);
    mesh(box(0.84, 0.09, 0.72, 0.04), mat('#3a3d42'), body, [0, 0.86, 0]);
    mesh(box(0.13, 0.11, 0.05, 0.02), metal('#e2b93b'), body, [0, 0.86, 0.37]);
    sign('OTTO', { w: 0.24, h: 0.1, parent: body, pos: [0.19, 1.36, 0.352], rot: [-0.12, 0.3, 0] });
  } else {
    mesh(new T.ConeGeometry(0.62, 0.95, 32), suit, body, [0, 0.74, 0], [0, 0, 0], [1.05, 1, 1.1]);
    for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.275; mesh(ball(0.05, 14), mat('#fff6e6', { roughness: 0.25 }), body, [Math.sin(a) * 0.27, 1.55 - Math.cos(a) * 0.08, Math.cos(a) * 0.27]); }
  }
  // head
  const head = group(body, [0, 2.12, 0]);
  mesh(ball(0.6, 48), skin, head, [0, 0, 0], [0, 0, 0], [1, 0.98, 0.95]);
  for (const s of [-1, 1]) mesh(ball(0.13, 20), skin, head, [s * 0.59, -0.04, 0], [0, 0, 0], [0.6, 1, 0.8]);
  mesh(ball(0.075, 18), mat('#eaa67c'), head, [0, -0.06, 0.58]);
  const hair = mat(k.hair, { roughness: 0.55 });
  if (who === 'otto') {
    mesh(ball(0.62, 40), hair, head, [0, 0.13, -0.1], [0, 0, 0], [1.02, 0.86, 0.96]);
    for (let i = 0; i < 26; i++) { // messy tufts
      const a = rnd(i) * Math.PI * 2, e = 0.45 + rnd(i + 50) * 1.05;
      const dir = V([Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e) - 0.12]).normalize();
      if (dir.z > 0.55 && dir.y < 0.75) continue;
      const m = mesh(new T.ConeGeometry(0.13, 0.36 + rnd(i + 9) * 0.2, 10), hair, head);
      m.position.copy(dir).multiplyScalar(0.62); m.position.y += 0.04;
      m.quaternion.setFromUnitVectors(V([0, 1, 0]), dir.add(V([rnd(i + 3) - 0.5, 0.1, rnd(i + 7) - 0.5]).multiplyScalar(0.8)).normalize());
    }
    [[-0.3, 0.5], [-0.1, 0.54], [0.12, 0.53], [0.31, 0.49]].forEach(([x, y], i) => mesh(new T.ConeGeometry(0.11, 0.32, 10), hair, head, [x, y - 0.04, 0.38], [2.35, 0, [0.3, -0.25, 0.3, -0.3][i]]));
  } else {
    mesh(ball(0.63, 40), hair, head, [0, 0.14, -0.12], [0, 0, 0], [1.03, 0.86, 0.95]);
    mesh(ball(0.27, 28), hair, head, [0, 0.72, -0.16]);
    for (const s of [-1, 1]) mesh(new T.TorusGeometry(0.2, 0.022, 10, 32), metal('#caa23a'), head, [s * 0.225, 0.05, 0.63]);
    mesh(box(0.08, 0.025, 0.025, 0.01), metal('#caa23a'), head, [0, 0.06, 0.64]);
  }
  // eyes: whites, sliding pupils, lids, brows
  const eyes = [-1, 1].map((s) => {
    const e = group(head, [s * 0.225, 0.06, 0.44]);
    mesh(ball(0.185, 28), mat('#ffffff', { roughness: 0.2 }), e, [0, 0, 0], [0, 0, 0], [1, 1.12, 0.8]);
    const aim = group(e), pupil = mesh(ball(0.08, 20), dark, aim, [0, 0, 0.125], [0, 0, 0], [1, 1.1, 0.45]);
    mesh(ball(0.022, 10), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), aim, [0.028, 0.035, 0.158]);
    const lid = mesh(new T.SphereGeometry(0.198, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), skin, e, [0, 0, 0], [0, 0, 0], [1, 1.12, 0.84]);
    const brow = mesh(new T.CapsuleGeometry(0.03, 0.2, 6, 12), who === 'otto' ? hair : mat('#b5b5bd'), head, [s * 0.235, 0.36, 0.53], [0, 0, Math.PI / 2]);
    return { s, aim, pupil, lid, brow };
  });
  // mouths, one visible at a time
  const M = {}, mouthAt = (name) => (M[name] = group(head, [0, -0.29, 0.5]));
  const arc = (g, flip) => mesh(new T.TorusGeometry(0.15, 0.028, 10, 24, Math.PI * 0.8), dark, g, [0, flip ? -0.12 : 0.1, 0.03], [flip ? 0.25 : -0.25, 0, (flip ? 0 : Math.PI) + Math.PI * 0.1]);
  arc(mouthAt('smile'), false); arc(mouthAt('frown'), true);
  mesh(new T.CapsuleGeometry(0.026, 0.2, 6, 12), dark, mouthAt('flat'), [0, 0, 0.03], [0, 0, Math.PI / 2]);
  { const g = mouthAt('o'); mesh(ball(0.11, 22), dark, g, [0, -0.01, 0], [0, 0, 0], [0.8, 1, 0.5]); }
  { const g = mouthAt('scream'); mesh(ball(0.2, 26), dark, g, [0, -0.04, -0.03], [0, 0, 0], [0.95, 1.05, 0.5]); mesh(ball(0.12, 20), mat('#e2574f'), g, [0, -0.13, 0.02], [0, 0, 0], [1, 0.55, 0.5]); mesh(box(0.2, 0.05, 0.05, 0.02), mat('#ffffff'), g, [0, 0.1, 0.05]); }
  { const g = mouthAt('grit'); mesh(box(0.34, 0.16, 0.08, 0.05), dark, g); mesh(box(0.29, 0.115, 0.08, 0.03), mat('#ffffff', { roughness: 0.3 }), g, [0, 0, 0.012]); for (const x of [-0.07, 0, 0.07]) mesh(box(0.012, 0.115, 0.02, 0.004), dark, g, [x, 0, 0.048]); mesh(box(0.29, 0.012, 0.02, 0.004), dark, g, [0, 0, 0.048]); }
  // limbs
  const arms = [-1, 1].map(() => limb(root, 0.115, suit)), legs = [-1, 1].map(() => limb(root, 0.15, who === 'otto' ? suit : skin));
  const hands = [-1, 1].map((s) => {
    const h = group(root), g = mat(k.glove, { roughness: 0.6 });
    if (who === 'otto') mesh(new T.TorusGeometry(0.115, 0.045, 10, 20), g, h, [0, -0.02, 0], [Math.PI / 2, 0, 0]);
    mesh(ball(0.15, 22), g, h, [0, 0.12, 0], [0, 0, 0], [1, 1, 0.8]);
    for (const x of [-0.085, 0, 0.085]) mesh(new T.CapsuleGeometry(0.045, 0.09, 6, 12), g, h, [x, 0.26, 0.01], [0, 0, -x * 2]);
    mesh(new T.CapsuleGeometry(0.045, 0.08, 6, 12), g, h, [-s * 0.15, 0.14, 0.05], [0, 0, s * 0.9]);
    return h;
  });
  const feet = [-1, 1].map(() => { const f = group(root), b = mat(k.boot, { roughness: 0.6 }); mesh(ball(0.2, 24), b, f, [0, 0.13, 0.08], [0, 0, 0], [0.85, 0.72, 1.35]); mesh(cyl(0.165, 0.2), b, f, [0, 0.25, -0.02]); mesh(box(0.35, 0.07, 0.56, 0.03), mat('#3c3f44'), f, [0, 0.035, 0.08]); return f; });

  const person = {
    root, head, hands,
    /** Full pose every frame, so any moment can be drawn on its own. Hands and feet are in body space. */
    pose({ at = [0, 0, 0], turn = 0, lean = 0, tip = 0, scale = 1, bob = 0, head: h = [0, 0, 0], look = [0, 0], eyes: open = 1, brow = 0, mouth = 'flat', handL = [-0.62, 0.85, 0.12], handR = [0.62, 0.85, 0.12], footL = [-0.21, 0, 0], footR = [0.21, 0, 0], pupils = 1 } = {}) {
      if (!M[mouth]) throw new Error(`Unknown mouth "${mouth}"`);
      root.visible = true; root.position.set(...at); root.rotation.set(tip, turn, lean, 'YXZ'); root.scale.setScalar(scale);
      body.position.y = bob; body.scale.set(1 - bob * 0.12, 1 + bob * 0.18, 1);
      head.rotation.set(...h);
      for (const e of eyes) {
        e.aim.rotation.set(-look[1] * 0.75, look[0] * 0.75, 0); e.pupil.scale.set(pupils, 1.1 * pupils, 0.45);
        e.lid.rotation.x = -1.35 + (1 - clamp(open)) * 1.55; e.lid.visible = open < 0.98;
        e.brow.position.y = 0.36 + brow * 0.05; e.brow.rotation.z = Math.PI / 2 - e.s * brow * 0.32; // + worried, - angry
      }
      for (const n in M) M[n].visible = n === mouth;
      [handL, handR].forEach((p, i) => {
        const s = i ? 1 : -1, end = V(p);
        const dir = arms[i](V([s * 0.36, 1.44 + bob, 0]), end, 0.8, V([s * 0.8, -0.7, -0.35]));
        hands[i].position.copy(end); hands[i].quaternion.setFromUnitVectors(V([0, 1, 0]), dir);
      });
      [footL, footR].forEach((p, i) => { const s = i ? 1 : -1; legs[i](V([s * 0.2, 0.8 + bob, 0]), V([p[0], p[1] + 0.3, p[2]]), who === 'otto' ? 0.62 : 0.48, V([0, 0, 1])); feet[i].position.set(...p); });
      return person;
    },
    hide() { root.visible = false; },
  };
  head.traverse((o) => { if (o !== head.children[0]) o.castShadow = false; }); // small face parts would cast beard-like shadows
  void torso; person.hide();
  return person;
}
/** Hand and foot positions for a run or walk cycle; phase in turns. */
export function run(phase, k = 1) {
  const a = phase * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return { bob: Math.abs(c) * 0.09 * k, handL: [-0.55, 1.15 + s * 0.2, 0.15 + s * 0.5 * k], handR: [0.55, 1.15 - s * 0.2, 0.15 - s * 0.5 * k], footL: [-0.2, Math.max(0, c) * 0.4 * k, -s * 0.5 * k], footR: [0.2, Math.max(0, -c) * 0.4 * k, s * 0.5 * k] };
}
