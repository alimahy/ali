// Zain Exhibitions — home hero.
// The glass ZAIN wordmark (assets/brand/zain-logo-3d.glb) in front of the brand ring
// (assets/brand/zain-ring-3d.glb), which turns slowly behind it. Styled after the 2026
// Company Profile: iridescent glass fading from Zain teal at the base to clear at the top,
// a solid teal ring, on a bright white-to-mint backdrop that matches the page.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from './DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const root = document.documentElement;
const canvas = document.getElementById('hero-3d');
const stage = canvas && canvas.parentElement;
if (!canvas) throw new Error('no #hero-3d canvas');

// ---------- capability tier (feature-based) ----------
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const qs = new URLSearchParams(location.search);
const weak = coarse || (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 4;
const tier = qs.get('tier') || (weak ? 'low' : 'high');
const DPR = Math.min(devicePixelRatio || 1, tier === 'high' ? 2 : 1.5);
const rtl = root.dir === 'rtl' ? -1 : 1;

const C = { teal: '#10A79F', tealDeep: '#0B7F79', pale: '#EAF2FF', bg: '#F2FAF8', orange: '#F48F38' };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch (e) { fail(e); throw e; }
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;

// backdrop: white bloom behind the subject fading into the page's mint (same as the CSS)
const bgCanvas = document.createElement('canvas');
const bgTex = new THREE.CanvasTexture(bgCanvas); bgTex.colorSpace = THREE.SRGBColorSpace;
scene.background = bgTex;
function paintBackdrop(w, h, fx) {
  const s = 0.5; bgCanvas.width = Math.max(2, Math.round(w * s)); bgCanvas.height = Math.max(2, Math.round(h * s));
  const g = bgCanvas.getContext('2d');
  g.fillStyle = C.bg; g.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
  const cx = bgCanvas.width * fx, cy = bgCanvas.height * 0.5, r = Math.max(bgCanvas.width, bgCanvas.height) * 0.42;
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, '#FFFFFF'); grad.addColorStop(0.55, 'rgba(255,255,255,.75)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
  bgTex.needsUpdate = true;
}

// ---------- lights: soft and bright, like the profile renders ----------
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 6, 8); scene.add(key);
const rim = new THREE.DirectionalLight(0xd9e8ff, 1.4); rim.position.set(5, 3, -6); scene.add(rim);
const warm = new THREE.PointLight(C.orange, 8, 20, 1.6); warm.position.set(4, -2.5, 3); scene.add(warm);
scene.add(new THREE.HemisphereLight(0xffffff, 0xcfeee9, 0.7));

// ---------- materials ----------
// vertex colours give the teal-to-clear gradient; iridescence adds the rainbow sheen
const glass = tier === 'high'
  ? new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.04, metalness: 0, transmission: 1, thickness: 0.8, ior: 1.42,
      attenuationColor: new THREE.Color('#9FE3DC'), attenuationDistance: 3,
      iridescence: 1, iridescenceIOR: 1.3, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 620,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3, specularIntensity: 1,
    })
  : new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.12, metalness: 0.05, iridescence: 0.8, iridescenceIOR: 1.3,
      clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2,
    });
const ringMat = new THREE.MeshStandardMaterial({ color: '#067A73', roughness: 0.7, metalness: 0, envMapIntensity: 0.2 });

function paintGradient(meshes) {
  const box = new THREE.Box3(); meshes.forEach((m) => box.expandByObject(m));
  const lo = new THREE.Color('#12B3A8'), mid = new THREE.Color('#9EE8E0'), hi = new THREE.Color('#F4F0FF');
  const v = new THREE.Vector3(), c = new THREE.Color();
  for (const m of meshes) {
    const pos = m.geometry.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      const t = THREE.MathUtils.clamp((v.y - box.min.y) / (box.max.y - box.min.y), 0, 1);
      t < 0.55 ? c.copy(lo).lerp(mid, t / 0.55) : c.copy(mid).lerp(hi, (t - 0.55) / 0.45);
      col.set([c.r, c.g, c.b], i * 3);
    }
    m.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
}

// ---------- models ----------
const rig = new THREE.Group(); scene.add(rig);       // mouse tilt applies to everything
const logo = new THREE.Group(); rig.add(logo);
const ring = new THREE.Group(); ring.position.z = -1.6; rig.add(ring);

const draco = new DRACOLoader(); draco.setDecoderPath('draco/');
const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
const load = (url, fn) => new Promise((res, rej) => loader.load(url, (g) => { fn(g.scene); res(); }, undefined, rej));

const ready = Promise.all([
  load('zain-logo-3d.glb', (s) => {
    logo.add(s); s.updateMatrixWorld(true);
    const meshes = []; s.traverse((o) => { if (o.isMesh) { o.material = glass; meshes.push(o); } });
    paintGradient(meshes);
  }),
  load('zain-ring-3d.glb', (s) => { s.traverse((o) => { if (o.isMesh) o.material = ringMat; }); ring.add(s); }),
]);

// ---------- framing ----------
// Keep the whole ring (6 m) in view. On wide stages the subject sits in the end half
// (right in English, left in Arabic) so the copy has the start half to itself.
const FRAME = 7.0;
function resize() {
  const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const wide = false;
  const share = wide ? 0.5 : 1;
  const focus = wide ? (rtl > 0 ? 0.73 : 0.27) : 0.5;
  const vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
  const fitH = (FRAME / 2) / Math.tan(vHalf);
  const fitW = (FRAME / 2) / (Math.tan(vHalf) * camera.aspect * share);
  const d = Math.max(fitH * (wide ? 1.08 : 1), fitW) + 1.6;
  const halfW = d * Math.tan(vHalf) * camera.aspect;
  const cx = -(focus - 0.5) * 2 * halfW;
  camera.position.set(cx, 0, d); camera.lookAt(cx, 0, 0);
  paintBackdrop(w, h, focus);
  render();
}
new ResizeObserver(resize).observe(stage);

// ---------- motion ----------
let mx = 0, my = 0, tx = 0, ty = 0, t0 = performance.now(), last = t0, visible = true, running = false;
if (!coarse && !reduced) addEventListener('pointermove', (e) => {
  tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
}, { passive: true });

function render() { renderer.render(scene, camera); }
function frame(now) {
  if (!running) return;
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const k = 1 - Math.exp(-dt * 4);
  mx += (tx - mx) * k; my += (ty - my) * k;
  const t = (now - t0) / 1000;
  ring.rotation.z -= dt * 0.12 * rtl;                       // the pattern turns behind the wordmark
  rig.rotation.y = mx * 0.18; rig.rotation.x = my * 0.08;    // gentle parallax
  logo.position.y = Math.sin(t * 0.8) * 0.05;               // slow float
  logo.rotation.y = Math.sin(t * 0.35) * 0.14;
  render();
}
function start() { if (running || reduced) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
function stop() { running = false; }

new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(stage);
document.addEventListener('visibilitychange', () => (document.hidden || !visible ? stop() : start()));
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(new Error('context lost')); });

ready.then(() => {
  resize();
  if (reduced) render(); else start();
  root.dataset.hero = 'ready';
  requestAnimationFrame(() => stage.classList.add('is-live'));
}).catch(fail);

function fail(err) {
  console.warn('3D hero unavailable:', err && err.message);
  root.dataset.hero = 'error';
  stage && stage.classList.add('is-static');
}
