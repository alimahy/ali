/* ==========================================================================
   NEXORA — 3D mark in the home hero (three.js)
   Built at load time from the vector logo (assets/img/mark.svg): the arches and
   the "nxora" wordmark are extruded into a solid, lime faces with darker sides.
   It replaces the flat mark (img.hero-mark) only once a frame has rendered, and
   is skipped for crawlers, "reduce motion", data-saver and devices without WebGL.
   three.js comes from jsDelivr (see the import map in index.html's <head>).
   ========================================================================== */
const html = document.documentElement;
const holder = document.querySelector(".hero-3d");
const hero = document.querySelector(".hero");

const skip =
  !holder || !hero ||
  html.classList.contains("is-bot") || navigator.webdriver ||
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  (navigator.connection && navigator.connection.saveData) ||
  !webglOK();

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGL2RenderingContext && c.getContext("webgl2"));
  } catch (e) { return false; }
}

function whenReady(fn) {
  // Start straight away, even under the opening animation: the intro's outline lands on this
  // exact spot at ~2.5 s and hands over to the solid mark, so it should be drawn by then.
  if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 400 });
  else setTimeout(fn, 50);
}

if (!skip) whenReady(start);

async function start() {
  let THREE, SVGLoader, RoomEnvironment;
  try {
    THREE = await import("three");
    ({ SVGLoader } = await import("three/addons/loaders/SVGLoader.js"));
    ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
  } catch (e) { return; }          // CDN unreachable: the flat mark simply stays

  const LIME = new THREE.Color("#D9E286");
  const BODY = new THREE.Color("#C8D45E");          // a touch deeper than the flat lime, so light doesn't wash it out
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;   // keeps the lime true (ACES bleaches it to cream)
  renderer.toneMappingExposure = 1;
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(LIME, 3);
  rim.position.set(-4, 2, -3);
  scene.add(key, rim, new THREE.AmbientLight(0x2e5155, 0.8));

  // --- the mark, extruded from the vector logo ------------------------------
  let data;
  try { data = new SVGLoader().parse(await (await fetch(holder.dataset.svg || "assets/img/mark.svg")).text()); }
  catch (e) { renderer.dispose(); return; }

  const face = new THREE.MeshPhysicalMaterial({
    color: BODY, metalness: 0.15, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.22, envMapIntensity: 0.6,
  });
  const side = new THREE.MeshStandardMaterial({ color: new THREE.Color("#8E9A3E"), metalness: 0.2, roughness: 0.5, envMapIntensity: 0.5 });
  const DEPTH = 16;                         // logo units (the mark is 188 x 150)
  const model = new THREE.Group();
  data.paths.forEach((path) => {
    SVGLoader.createShapes(path).forEach((shape) => {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: DEPTH, curveSegments: 24, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 0.7, bevelSegments: 4,
      });
      model.add(new THREE.Mesh(geo, [face, side]));
    });
  });
  model.rotation.x = Math.PI;               // SVG's y runs down; turn it the right way up (front face now faces the camera)

  const box = new THREE.Box3().setFromObject(model);
  const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  model.position.sub(c);
  const pivot = new THREE.Group();
  pivot.add(model);
  pivot.scale.setScalar(2.55 / Math.max(s.x, s.y));  // fills the square stage, leaving room to tilt
  scene.add(pivot);

  holder.appendChild(renderer.domElement);

  function resize() {
    const w = holder.clientWidth, h = holder.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(holder);

  // cursor tilt (desktop) + idle float; pause when the hero is off screen or the tab is hidden
  const target = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    target.x = (e.clientX / innerWidth - 0.5) * 2;
    target.y = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  let visible = true, raf = 0, shown = false;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(hero);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(tick); });

  const clock = new THREE.Clock();
  const rot = { x: 0, y: 0 };
  function tick() {
    raf = 0;
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    rot.y += ((target.x * 0.3 + Math.sin(t * 0.35) * 0.18) - rot.y) * 0.05;
    rot.x += ((target.y * 0.16 + 0.08) - rot.x) * 0.05;
    pivot.rotation.set(rot.x, rot.y, 0);
    pivot.position.y = Math.sin(t * 0.9) * 0.06;
    renderer.render(scene, camera);
    if (!shown) { shown = true; html.classList.add("has-3d"); }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
}
