// Renderer, light, materials and small helpers shared by every scene.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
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

// Comic look: three flat shades per colour, and a black outline that thins with distance.
const steps = new T.DataTexture(new Uint8Array([120, 200, 255]), 3, 1, T.RedFormat);
steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;
const ink = new T.ShaderMaterial({
  side: T.BackSide,
  vertexShader: `void main() {
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    vec2 n = (projectionMatrix * vec4(normalMatrix * normal, 0.)).xy;
    p.xy += normalize(n + 1e-5) * min(10., 85. / p.w) / vec2(1080., 1920.) * p.w;
    gl_Position = p;
  }`,
  fragmentShader: 'void main() { gl_FragColor = vec4(.03, .025, .05, 1.); }',
});

const mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) {
    const { roughness, metalness, ...rest } = o; // shine settings have no meaning in the comic look
    const m = new T.MeshToonMaterial({ color, gradientMap: steps, ...rest }), h = {};
    m.color.getHSL(h); m.color.setHSL(h.h, Math.min(1, h.s * 1.15), h.l);
    mats.set(key, m);
  }
  return mats.get(key);
}
export const studioFloor = new T.MeshToonMaterial({ gradientMap: steps });
export const metal = (color = C.steel) => mat(color, { roughness: 0.38, metalness: 0.6 });
export const glow = (color, k = 0.9) => mat(color, { emissive: color, emissiveIntensity: k });
export const ghost = (color = C.xray, opacity = 0.28) => mat(color, { transparent: true, opacity, depthWrite: false, side: T.DoubleSide });

export function mesh(geo, material, parent, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
  const m = new T.Mesh(geo, typeof material === 'string' ? mat(material) : material);
  m.position.set(...pos); m.rotation.set(...rot);
  Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  m.castShadow = !m.material.transparent; m.receiveShadow = true;
  parent?.add(m);
  if (!m.material.transparent && geo.type !== 'PlaneGeometry') { // outline follows the shape even if a scene swaps its geometry
    const line = new T.Mesh(geo, ink); Object.defineProperty(line, 'geometry', { get: () => m.geometry }); m.add(line);
  }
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
  return mesh(new T.PlaneGeometry(w, h), new T.MeshToonMaterial({ map, gradientMap: steps, transparent: !bg }), parent, pos, rot);
}

export function makeStage(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1080, 1920, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene();

  const sky = document.createElement('canvas'); sky.width = 4; sky.height = 512;
  const paint = (top, low) => { const x = sky.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(0.75, low); x.fillStyle = g; x.fillRect(0, 0, 4, 512); };
  const skyTex = new T.CanvasTexture(sky); skyTex.colorSpace = T.SRGBColorSpace; scene.background = skyTex;
  scene.fog = new T.Fog('#dcebf5', 30, 95);

  scene.add(new T.HemisphereLight('#dcebfa', '#8a9a70', 1.5));
  const sun = new T.DirectionalLight('#fff3dc', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
  const camera = new T.PerspectiveCamera(40, 1080 / 1920, 0.1, 300);

  let mood = '';
  const stage = {
    T, renderer, scene, camera,
    /** 'day' | 'studio' | 'alarm' */
    mood(name) {
      if (name === mood) return; mood = name;
      const m = { day: ['#2f9bff', '#a8e4ff', '#4b7391'], studio: ['#0c8f96', '#7fe3cf', '#27aaa4'], alarm: ['#b3162a', '#ff8a5c', '#d8412f'] }[name];
      if (!m) throw new Error(`Unknown mood "${name}"`);
      paint(...m); skyTex.needsUpdate = true; scene.fog.color.set(m[1]); studioFloor.color.set(m[2]);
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
