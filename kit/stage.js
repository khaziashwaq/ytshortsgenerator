// Renderer, light, materials and small helpers shared by every scene.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export { T };

export const C = {
  yellow: '#ffd62e', red: '#ff3b30', green: '#39e653', load: '#f59e0b', xray: '#7dd3f5',
  grassA: '#7fa85c', grassB: '#6a9150', road: '#55595e', steel: '#6d7880', black: '#15161a',
  orange: '#f2691f', skin: '#f4bd94', white: '#f7f5ef', wood: '#9a6a3f', cream: '#efe3c8',
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
/** 0 before a, 1 after b, smooth in between */
export const ramp = (t, a, b) => { const u = clamp((t - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); };
/** fast pop with a small overshoot, starting at a */
export const pop = (t, a = 0, d = 0.28) => { const u = clamp((t - a) / d); return u === 0 ? 0 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; };
/** repeatable pseudo-random number in 0..1 */
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({ color, roughness: 0.75, ...o }));
  return mats.get(key);
}
export const metal = (color = C.steel) => mat(color, { roughness: 0.38, metalness: 0.6 });
export const glow = (color, k = 0.9) => mat(color, { emissive: color, emissiveIntensity: k });
export const ghost = (color = C.xray, opacity = 0.28) => mat(color, { transparent: true, opacity, depthWrite: false, side: T.DoubleSide });

export function mesh(geo, material, parent, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
  const m = new T.Mesh(geo, typeof material === 'string' ? mat(material) : material);
  m.position.set(...pos); m.rotation.set(...rot);
  Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  m.castShadow = !m.material.transparent; m.receiveShadow = true;
  parent?.add(m);
  return m;
}
export const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
export const ball = (r, seg = 32) => new T.SphereGeometry(r, seg, Math.round(seg * 0.7));
export const cyl = (r, h, r2 = r, seg = 32) => new T.CylinderGeometry(r2, r, h, seg);
export const group = (parent, pos = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...pos); parent?.add(g); return g; };

const UP = new T.Vector3(0, 1, 0), tmp = new T.Vector3();
/** Stretch a unit-height mesh between two points. */
export function between(m, a, b) {
  tmp.subVectors(b, a); const len = tmp.length() || 1e-4;
  m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.y = len;
  m.quaternion.setFromUnitVectors(UP, tmp.divideScalar(len));
}

/** A flat sign with painted text. */
export function sign(text, { w = 2, h = 0.6, bg = C.white, fg = C.black, size = 0.62, parent, pos, rot } = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const x = c.getContext('2d');
  const paint = () => {
    x.clearRect(0, 0, c.width, c.height); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let px = c.height * size; x.font = `900 ${px}px Kit`;
    const wide = x.measureText(text).width; if (wide > c.width * 0.9) { px *= c.width * 0.9 / wide; x.font = `900 ${px}px Kit`; }
    x.fillText(text, c.width / 2, c.height / 2 + px * 0.05);
  };
  paint();
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  document.fonts.load('900 40px Kit').then(() => { paint(); map.needsUpdate = true; }); // the font arrives after the first paint
  return mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.8, transparent: !bg }), parent, pos, rot);
}

export function makeStage(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1080, 1920, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  const scene = new T.Scene();
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;

  const sky = document.createElement('canvas'); sky.width = 4; sky.height = 512;
  const paint = (top, low) => { const x = sky.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(0.75, low); x.fillStyle = g; x.fillRect(0, 0, 4, 512); };
  const skyTex = new T.CanvasTexture(sky); skyTex.colorSpace = T.SRGBColorSpace; scene.background = skyTex;
  scene.fog = new T.Fog('#dcebf5', 30, 95);

  scene.add(new T.HemisphereLight('#dcebfa', '#8a9a70', 1.05));
  const sun = new T.DirectionalLight('#fff3dc', 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
  const camera = new T.PerspectiveCamera(40, 1080 / 1920, 0.1, 300);

  let mood = '';
  const stage = {
    T, renderer, scene, camera,
    /** 'day' | 'studio' | 'alarm' */
    mood(name) {
      if (name === mood) return; mood = name;
      const m = { day: ['#5fa6e0', '#dcebf5'], studio: ['#27425f', '#6d93b3'], alarm: ['#6d1f1f', '#d9705c'] }[name];
      if (!m) throw new Error(`Unknown mood "${name}"`);
      paint(...m); skyTex.needsUpdate = true; scene.fog.color.set(m[1]);
    },
    /** Put the camera at `pos` looking at `aim`; the sun follows the aim so shadows stay sharp. */
    cam(pos, aim, fov = 40, shake = 0, t = 0, roll = 0) {
      const s = (n) => shake * Math.sin(t * (41 + n * 9) + n * 2);
      camera.fov = fov; camera.updateProjectionMatrix();
      camera.position.set(pos[0] + s(1), pos[1] + s(2), pos[2]); camera.up.set(Math.sin(roll), Math.cos(roll), 0);
      camera.lookAt(aim[0] + s(3), aim[1] + s(4), aim[2]);
      sun.target.position.set(...aim); sun.position.set(aim[0] + 6, aim[1] + 14, aim[2] + 9);
    },
    /** Move the camera from a to b as u goes 0..1. Each is [pos, aim, fov]. */
    dolly(a, b, u, shake = 0, t = 0, roll = 0) {
      const mix = (p, q) => p.map((v, i) => lerp(v, q[i], u));
      stage.cam(mix(a[0], b[0]), mix(a[1], b[1]), lerp(a[2] ?? 40, b[2] ?? a[2] ?? 40, u), shake, t, roll);
    },
    render: () => renderer.render(scene, camera),
  };
  stage.mood('day');
  return stage;
}
