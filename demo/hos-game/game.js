// The walk: get your badge, pass the gate, collect three oranges in each of the six zones, finish at the main stage.
import * as THREE from 'three'
import { loadHall, outside, beams, Mirror, picture, v3 } from './hall.js'

const $ = (id) => document.getElementById(id)
const Q = new URLSearchParams(location.search)
const TX = {
  en: { title: 'Walk Hall 3 before it opens', intro: 'You are in the parking. Scan your badge in the lobby, go through the gate and find three oranges in each of the six zones. See the main stage, then leave by the exit gate and walk back to the parking.', play: 'Start walking', loading: 'Loading the hall', vr: 'Enter VR', lang: 'العربية', menu: 'Menu', menuBack: 'Main menu', trigger: 'Press the trigger to walk again',
    go: 'Continue', fresh: 'Start again', how: 'How to play', set: 'Settings', phone: 'Play on your phone', back: 'Back', sound: 'Sound', on: 'On', off: 'Off', speed: 'Look speed', slow: 'Slow', mid: 'Normal', fast: 'Fast', fx: 'Effects', full: 'Full', light: 'Light', tongue: 'Language', skip: 'Tap to skip', build: 'Setting up the stands',
    where: 'Hall 3, EIEC, New Cairo', when: '25 to 27 May 2027',
    howDesk: ['Walk with W A S D or the arrows. Hold Shift to run.', 'Move the mouse to look around. Esc opens the menu.'], howTouch: ['Left thumb walks. Push it all the way to run.', 'Right thumb looks around.'],
    howGame: ['Start in the parking and go in by the entrance gate.', 'Scan your badge at a kiosk in the lobby to open the gate.', 'Find three oranges in each of the six zones. The map shows them.', 'See the main stage, then leave by the exit gate and walk back to the parking.'],
    howVr: 'In a headset: left stick walks, right stick turns, push the right stick forward to jump to a spot. The Enter VR button shows only in a headset browser, over https or a USB cable.',
    phoneHow: 'Connect your phone to the same Wi-Fi as this computer, then point its camera at the code. Keep the black window on this computer open while you play.',
    badge: 'Go in and scan your badge at a kiosk, on the left', gate: 'Badge ready. Walk through the gate', find: 'Oranges left to find', stamp: 'done', stage: 'All six zones done. Go to the main stage', leave: 'Now leave by the exit gate, marked on the map', car: 'Walk back to the parking', exit: 'Exit', in: 'Entrance', park: 'Parking', done: 'You walked the whole show', time: 'Your time', best: 'Best time', again: 'Walk again', lost: 'The hall could not load. Refresh the page to try again.' },
  ar: { title: 'اتمشى في قاعة ٣ قبل الافتتاح', intro: 'إنت في الباركينج. اعمل سكان للبادج في اللوبي، ادخل من البوابة، ولاقي ٣ برتقالات في كل منطقة من الست مناطق. عدّي على المسرح الرئيسي، وبعدها اخرج من بوابة الخروج وارجع للباركينج.', play: 'ابدأ', loading: 'بنحمّل القاعة', vr: 'ادخل VR', lang: 'English', menu: 'القائمة', menuBack: 'القائمة الرئيسية', trigger: 'دوس الزناد عشان تلعب تاني',
    go: 'كمّل', fresh: 'ابدأ من الأول', how: 'طريقة اللعب', set: 'الإعدادات', phone: 'العب على موبايلك', back: 'رجوع', sound: 'الصوت', on: 'شغال', off: 'مقفول', speed: 'سرعة النظر', slow: 'هادية', mid: 'عادية', fast: 'سريعة', fx: 'المؤثرات', full: 'كاملة', light: 'خفيفة', tongue: 'اللغة', skip: 'دوس عشان تعدّي', build: 'بنجهّز الأجنحة',
    where: 'قاعة ٣، مركز مصر للمعارض الدولية، القاهرة الجديدة', when: '٢٥ إلى ٢٧ مايو ٢٠٢٧',
    howDesk: ['امشي بـ W A S D أو الأسهم، ودوس Shift عشان تجري.', 'حرّك الماوس عشان تبص حواليك، وEsc بيفتح القائمة.'], howTouch: ['الإبهام الشمال للمشي، وزقّه للآخر عشان تجري.', 'الإبهام اليمين عشان تبص حواليك.'],
    howGame: ['ابدأ من الباركينج وادخل من بوابة الدخول.', 'اعمل سكان للبادج على جهاز في اللوبي عشان البوابة تفتح.', 'لاقي ٣ برتقالات في كل منطقة من الست مناطق، ومكانهم على الخريطة.', 'عدّي على المسرح الرئيسي، وبعدها اخرج من بوابة الخروج وارجع للباركينج.'],
    howVr: 'في نضارة الـ VR: العصا الشمال للمشي، واليمين للف، وزقّها لقدام عشان تنط لمكان. زرار ادخل VR بيظهر بس في متصفح النضارة، من خلال https أو كابل USB.',
    phoneHow: 'وصّل موبايلك على نفس الواي فاي بتاع الكمبيوتر، ووجّه الكاميرا على الكود. وسيب الشاشة السودا على الكمبيوتر مفتوحة وإنت بتلعب.',
    badge: 'ادخل واعمل سكان للبادج على الجهاز اللي على شمالك', gate: 'البادج جاهز. ادخل من البوابة', find: 'برتقالات لسه ما لقيتهاش', stamp: 'خلصت', stage: 'خلصت الست مناطق. روح المسرح الرئيسي', leave: 'اخرج من بوابة الخروج، مكانها على الخريطة', car: 'ارجع للباركينج', exit: 'الخروج', in: 'الدخول', park: 'الباركينج', done: 'لفيت المعرض كله', time: 'وقتك', best: 'أحسن وقت', again: 'العب تاني', lost: 'القاعة ما اتحملتش. حدّث الصفحة وجرب تاني.' },
}
const ZONE = { H: ['Healthy', 'صحي', '#4C713E'], P: ['Protein', 'بروتين', '#C8302B'], E: ['Super Energy', 'طاقة فائقة', '#DEEA40'], T: ['Taste & Mood', 'مذاق ومزاج', '#AE8B1D'], D: ['Dairy', 'ألبان', '#4657B0'], N: ['Natural & Farm', 'طبيعي ومزرعة', '#3FA43E'] }
const KIOSKS = [-11.6, -9.6, -7.6, -5.6].map((y) => [65.3, y]), STAGE = [45.5, 87], EXIT = [23, 2.9], ENTRY = [68.1, 2.9], PARK_Y = -58
const t = (k) => TX[lang][k]
const num = (n) => lang === 'ar' ? String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n)
const PHONE = Q.has('phone') || /OculusBrowser|Quest|Pico|Wolvic|\bVR\b/i.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches          // phones, tablets and headsets: the lighter hall, thumbs to walk and look
if (PHONE) document.body.classList.add('touch')
const store = { get: (k) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch { /* private window */ } } }
const set = { sound: store.get('hos_sound') !== 'off', speed: +store.get('hos_speed') || 1 }
let lang = Q.get('lang') || store.get('hos_lang') || (navigator.language.startsWith('ar') ? 'ar' : 'en')
if (!TX[lang]) lang = 'en'

const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' })
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.0
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.xr.enabled = true
renderer.xr.setFoveation(1)
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(70, 1, 0.08, 500), rig = new THREE.Group()
scene.add(rig); rig.add(camera)
scene.fog = new THREE.FogExp2('#cfc6b6', 0.0055)
const hemi = new THREE.HemisphereLight('#fff6e8', '#8d8069', 1.5), key = new THREE.DirectionalLight('#fff1dc', 1.5)
key.castShadow = true
key.shadow.mapSize.setScalar(PHONE ? 1024 : 2048); key.shadow.radius = 6; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03
scene.add(hemi, key, key.target)
outside(scene)

// ------------------------------------------------------------------ state
const S = { stage: false, on: false, badge: false, inside: false, got: {}, time: 0, over: false, fx: !PHONE, begun: false }
const me = { x: 66.2, y: -70, yaw: 0, pitch: 0, bob: 0 }
let hall, fx, mirror, lights, fruit = [], wings, confetti, panel, panelAt = 0

// ------------------------------------------------------------------ sound
let ac
function sound(notes, len = 0.16, type = 'sine', vol = 0.14) {
  if (!ac || !set.sound) return
  notes.forEach((f, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + i * 0.09
    o.type = type; o.frequency.value = f
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(vol, a + 0.01); g.gain.exponentialRampToValueAtTime(0.001, a + len)
    o.connect(g).connect(ac.destination); o.start(a); o.stop(a + len + 0.05)
  })
}

// ------------------------------------------------------------------ things to find
function orange(zone, x, y) {
  const g = new THREE.Group(), col = ZONE[zone][2]
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), new THREE.MeshStandardMaterial({ color: '#f07d16', roughness: 0.42, emissive: '#f26a00', emissiveIntensity: 0.35 }))
  body.scale.y = 0.93
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 8), new THREE.MeshStandardMaterial({ color: '#3eb449', roughness: 0.5, emissive: '#1c7a28', emissiveIntensity: 0.4 }))
  leaf.scale.set(1, 0.22, 0.5); leaf.position.set(0.08, 0.22, 0); leaf.rotation.z = 0.5
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.022, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2) }))
  ring.rotation.x = Math.PI / 2; ring.position.y = -1.08
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.6, 24, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) } },
    vertexShader: 'varying float h; void main() { h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 c; varying float h; void main() { gl_FragColor = vec4(c * pow(1.0 - h, 2.0) * 0.5, 1.0); }' }))
  post.position.y = 0.2; post.renderOrder = 4
  g.add(body, leaf, ring, post)
  g.position.copy(v3(x, y, 1.15))
  g.userData = { zone, x, y, spin: [body, leaf], got: false }
  scene.add(g)
  return g
}
function makeThings() {
  for (const [z, list] of Object.entries(hall.info.fruit)) for (const [x, y] of list) fruit.push(orange(z, x, y))
  wings = [[66.7, 68], [68.2, 69.5], [69.7, 70.9]].flatMap(([a, b], i) => [0, 1].map((k) => {
    const w = (b - a) / 2, m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, 0.02), new THREE.MeshStandardMaterial({ color: '#c8efd2', transparent: true, opacity: 0.38, roughness: 0.05, emissive: '#d23b2a', emissiveIntensity: 0.35 }))
    m.geometry.translate(k ? -w / 2 : w / 2, 0, 0); m.position.copy(v3(k ? b : a, 0, 0.68)); m.userData.k = k
    scene.add(m); return m
  }))
  const a = [65.3, 66.6], m = wings[0].clone(); m.geometry = new THREE.BoxGeometry(a[1] - a[0], 0.7, 0.02); m.geometry.translate((a[1] - a[0]) / 2, 0, 0)
  m.position.copy(v3(a[0], 0, 0.68)); m.userData = { k: 0 }; m.material = wings[0].material; scene.add(m); wings.push(m)
  const n = 260, p = new Float32Array(n * 3), c = new Float32Array(n * 3), cols = Object.values(ZONE).map((z) => new THREE.Color(z[2]))
  for (let i = 0; i < n; i++) { p.set([38 + Math.random() * 15, 3 + Math.random() * 6, -(80 + Math.random() * 13)], i * 3); cols[i % 6].toArray(c, i * 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  confetti = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.13, vertexColors: true })); confetti.frustumCulled = false; confetti.visible = false; scene.add(confetti)
}

// ------------------------------------------------------------------ walking
// The gate stays shut until the badge is scanned, and the ground map says where a person fits.
const free = (x, y) => hall.walkable(x, y) && (S.badge || y < -0.75 || y > 0.75)
function walk(dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.08))
  for (let i = 0; i < n; i++) {
    const a = dx / n, b = dy / n
    if (free(me.x + a, me.y + b)) { me.x += a; me.y += b } else if (free(me.x + a, me.y)) me.x += a; else if (free(me.x, me.y + b)) me.y += b
    else { // slide off corners
      const L = Math.hypot(a, b) || 1, px = -b / L, py = a / L
      for (const s of [0.08, -0.08]) if (free(me.x + a + px * s, me.y + b + py * s)) { me.x += a + px * s; me.y += b + py * s; break }
    }
  }
}
const held = new Set(), touch = { mx: 0, my: 0 }
const MOVE = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, ShiftLeft: 1, ShiftRight: 1 }
addEventListener('keydown', (e) => { if (MOVE[e.code] && S.on) { held.add(e.code); e.preventDefault() } })
addEventListener('keyup', (e) => held.delete(e.code))
addEventListener('blur', () => held.clear())
const look = (dx, dy, k) => { k *= set.speed; me.yaw -= dx * k; me.pitch = THREE.MathUtils.clamp(me.pitch - dy * k, -1.35, 1.35) }
const locked = () => document.pointerLockElement === $('view')
addEventListener('mousemove', (e) => { if (S.on && (locked() || e.buttons & 1)) look(e.movementX, e.movementY, 0.0022) })
$('view').addEventListener('click', () => { if (S.on && !document.body.classList.contains('touch') && !locked()) $('view').requestPointerLock()?.catch?.(() => {}) })
document.addEventListener('pointerlockchange', () => { if (!locked() && S.on && !renderer.xr.isPresenting && !S.over) pause() })
const fingers = new Map()
$('view').addEventListener('touchstart', (e) => {
  document.body.classList.add('touch')
  for (const f of e.changedTouches) {
    const walk = f.clientX < innerWidth * 0.45 && ![...fingers.values()].some((p) => p.walk)
    fingers.set(f.identifier, { x: f.clientX, y: f.clientY, walk })
    if (walk) Object.assign($('stick').style, { left: `${f.clientX - 61}px`, top: `${f.clientY - 61}px`, bottom: 'auto' })     // the stick comes to the thumb
  }
  e.preventDefault()
}, { passive: false })
$('view').addEventListener('touchmove', (e) => {
  for (const f of e.changedTouches) {
    const p = fingers.get(f.identifier); if (!p) continue
    if (p.walk) { const d = 52, x = f.clientX - p.x, y = f.clientY - p.y, l = Math.max(1, Math.hypot(x, y) / d); touch.mx = x / d / l; touch.my = -y / d / l; $('stick').firstElementChild.style.transform = `translate(${touch.mx * 36}px,${-touch.my * 36}px)` } else { look(f.clientX - p.x, f.clientY - p.y, 0.005); p.x = f.clientX; p.y = f.clientY }
  }
  e.preventDefault()
}, { passive: false })
for (const n of ['touchend', 'touchcancel']) $('view').addEventListener(n, (e) => { for (const f of e.changedTouches) { if (fingers.get(f.identifier)?.walk) { touch.mx = touch.my = 0; $('stick').style.cssText = ''; $('stick').firstElementChild.style.transform = '' } fingers.delete(f.identifier) } })

// ------------------------------------------------------------------ headset
const hands = [0, 1].map((i) => {
  const c = renderer.xr.getController(i), g = renderer.xr.getControllerGrip(i)
  c.addEventListener('connected', (e) => { c.userData.src = e.data }); c.addEventListener('disconnected', () => { c.userData.src = null })
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.09, 4, 10), new THREE.MeshStandardMaterial({ color: '#f3efe4', roughness: 0.5 })); m.rotation.x = -Math.PI / 2.6; g.add(m)
  rig.add(c, g); return c
})
const spot = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.32, 40), new THREE.MeshBasicMaterial({ color: '#f69322', side: THREE.DoubleSide, depthTest: false }))
spot.rotation.x = -Math.PI / 2; spot.visible = false; spot.renderOrder = 9; scene.add(spot)
let turned = false, aim = null
const tmp = new THREE.Vector3(), dir = new THREE.Vector3(), quat = new THREE.Quaternion()
function headset(dt) {
  rig.updateMatrixWorld(); renderer.xr.updateCamera(camera)
  const cam = camera                                                    // three's own XR camera has no parent, so it knows nothing of the rig
  cam.getWorldPosition(tmp)
  const hx = tmp.x - rig.position.x, hz = tmp.z - rig.position.z        // where the head is over the play area
  me.x = rig.position.x + hx; me.y = -(rig.position.z + hz)
  let ahead = null
  for (const h of hands) {
    const s = h.userData.src; if (!s?.gamepad) continue
    const [, , ax = 0, ay = 0] = s.gamepad.axes
    if (s.handedness === 'left' && Math.hypot(ax, ay) > 0.15) {
      cam.getWorldDirection(dir); const l = Math.hypot(dir.x, dir.z) || 1, fx_ = dir.x / l, fy = -dir.z / l, v = 2.8 * dt, ox = me.x, oy = me.y
      if (free(me.x, me.y)) walk((fx_ * -ay + fy * ax) * v, (fy * -ay - fx_ * ax) * v)
      rig.position.x += me.x - ox; rig.position.z -= me.y - oy
    }
    if (s.handedness === 'right') {
      if (Math.abs(ax) > 0.65 && !turned) {
        turned = true
        const a = -Math.sign(ax) * Math.PI / 6, c = Math.cos(a), n = Math.sin(a), X = rig.position.x - tmp.x, Z = rig.position.z - tmp.z
        rig.position.x = tmp.x + X * c + Z * n; rig.position.z = tmp.z - X * n + Z * c; rig.rotation.y += a
      } else if (Math.abs(ax) < 0.3) turned = false
      if (ay < -0.6) {                                              // a jump lands only where a person fits and the way there is clear
        h.getWorldPosition(tmp); h.getWorldQuaternion(quat); dir.set(0, 0, -1).applyQuaternion(quat)
        const d = dir.y < -0.05 ? Math.min(9, -tmp.y / dir.y) : 9, l = Math.hypot(dir.x, dir.z) || 1, r = d * l
        let x = me.x, y = me.y
        for (let i = 0.1; i <= r; i += 0.1) { const a = me.x + dir.x / l * i, b = me.y - dir.z / l * i; if (!free(a, b)) break; x = a; y = b }
        ahead = [x, y]
      }
    }
    // a hand on an orange takes it
    h.getWorldPosition(tmp); for (const f of fruit) if (!f.userData.got && f.position.distanceTo(tmp) < 0.32) take(f, s)
  }
  if (ahead) { spot.visible = true; spot.position.copy(v3(ahead[0], ahead[1], 0.04)); aim = ahead } else if (aim) { rig.position.x += aim[0] - me.x; rig.position.z -= aim[1] - me.y; me.x = aim[0]; me.y = aim[1]; aim = null; spot.visible = false }
}
function makePanel() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 420
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace
  panel = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.197), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, fog: false }))
  panel.userData = { c, tx }; panel.position.set(0, 0.09, -0.06); panel.rotation.x = -0.7; panel.visible = false
  const place = () => { rig.position.copy(v3(me.x, me.y)); rig.rotation.y = me.yaw; lit = null }
  renderer.xr.addEventListener('sessionstart', () => { begin(); camera.position.set(0, 0, 0); panel.visible = true; place() })
  hands.forEach((h) => h.addEventListener('selectstart', () => { if (S.over) { reset(); place(); hud() } }))      // the trigger starts a new walk
  renderer.xr.addEventListener('sessionend', () => { panel.visible = false; spot.visible = false; rig.rotation.y = 0; resize(); if (!S.over) pause() })
}
function drawPanel() {
  const left = hands.find((h) => h.userData.src?.handedness === 'left') || hands[0]
  if (panel.parent !== left) left.add(panel)
  const { c, tx } = panel.userData, x = c.getContext('2d'), rtl = lang === 'ar'
  x.fillStyle = '#0f2015'; x.fillRect(0, 0, 512, 420); x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'start'
  const X = rtl ? 484 : 28, E = rtl ? 28 : 484
  x.fillStyle = '#fff'; x.font = '700 27px Cairo'
  let y = 44, line = ''
  for (const w of task().split(' ')) { if (x.measureText(`${line} ${w}`).width > 450) { x.fillText(line, X, y); y += 34; line = w } else line = line ? `${line} ${w}` : w }
  x.fillText(line, X, y); y += 50
  for (const [z, d] of Object.entries(ZONE)) { x.fillStyle = d[2]; x.beginPath(); x.arc(rtl ? 474 : 38, y - 9, 10, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '600 25px Cairo'; x.textAlign = 'start'; x.fillText(d[rtl ? 1 : 0], rtl ? 448 : 64, y); x.textAlign = 'end'; x.fillText(count(z), E, y); y += 41 }
  x.textAlign = 'start'; x.fillStyle = '#f69322'; x.font = '700 28px Cairo'; x.fillText(clock(S.time), X, 402)
  tx.needsUpdate = true
}

// ------------------------------------------------------------------ rules
const zones = Object.keys(ZONE), have = (z) => S.got[z] || 0, all = () => zones.every((z) => have(z) === 3)
const count = (z) => have(z) === 3 ? t('stamp') : lang === 'ar' ? num(`${have(z)} من 3`) : `${have(z)}/3`
const clock = (s) => num(`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`)
const task = () => S.over ? `${t('done')}. ${t('time')}: ${clock(S.time)}${renderer.xr.isPresenting ? `. ${t('trigger')}` : ''}` : !S.badge ? t('badge') : !S.inside ? t('gate') : S.stage ? t(me.y > 1 ? 'leave' : 'car') : all() ? t('stage') : `${t('find')}: ${num(18 - zones.reduce((n, z) => n + have(z), 0))}`
function buzz(src) { src?.gamepad?.hapticActuators?.[0]?.pulse?.(0.6, 90) }
function take(f, src) {
  const d = f.userData; if (d.got) return
  d.got = true; f.visible = false; S.got[d.zone] = have(d.zone) + 1; buzz(src)
  sound(have(d.zone) === 3 ? [523, 659, 784, 1047] : [660, 880], 0.3); hud()
}
function rules(dt) {
  S.time += dt
  if (!S.badge && KIOSKS.some(([x, y]) => Math.hypot(me.x - x, me.y - y) < 1.1)) { S.badge = true; sound([880, 1175], 0.22); hud() }
  if (S.badge && !S.inside && me.y > 4) { S.inside = true; hud() }
  for (const f of fruit) if (!f.userData.got && Math.hypot(me.x - f.userData.x, me.y - f.userData.y) < 0.95) take(f)
  if (all() && !S.stage && Math.hypot(me.x - STAGE[0], (me.y - STAGE[1]) * 0.8) < 8) { S.stage = true; sound([523, 659, 784], 0.4); hud() }
  if (S.stage && !S.over) { if ((me.y > 1) !== S.in) { S.in = me.y > 1; hud() } if (me.y < PARK_Y) finish() }
}
function finish() {
  S.over = true; confetti.position.copy(v3(me.x - 45.5, me.y - 80)); confetti.visible = true; sound([523, 659, 784, 1047, 1319], 0.6)
  const best = Math.min(S.time, +store.get('hos_hall_best') || 1e9); store.set('hos_hall_best', best.toFixed(1))
  $('result').textContent = `${t('time')}: ${clock(S.time)} · ${t('best')}: ${clock(best)}`
  if (!renderer.xr.isPresenting) setTimeout(() => { S.on = false; document.exitPointerLock?.(); show('end'); $('again').focus() }, 3200)
}
function reset() {
  Object.assign(S, { badge: false, inside: false, got: {}, time: 0, over: false, stage: false }); Object.assign(me, { x: hall.info.start[0], y: hall.info.start[1], yaw: 0, pitch: 0 })
  fruit.forEach((f) => { f.userData.got = false; f.visible = true }); confetti.visible = false
}
function begin() { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (S.over) reset(); S.on = S.begun = true; show(null); hud() }
function pause() { S.on = false; held.clear(); document.exitPointerLock?.(); touch.mx = touch.my = 0; fingers.clear(); $('stick').style.cssText = ''; $('stick').firstElementChild.style.transform = ''; show('menu') }

// ------------------------------------------------------------------ words and map
function hud() {
  $('task').textContent = task()
  $('pass').innerHTML = Object.entries(ZONE).map(([z, d]) => `<div class="${have(z) === 3 ? 'ok' : ''}"><b style="background:${d[2]}"></b><span>${d[lang === 'ar' ? 1 : 0].replace('&', '&amp;')}</span><em>${count(z)}</em></div>`).join('')
}
// the screens: splash, loading, menu, how, settings, phone, end; null is the walk itself
const SCREENS = ['splash', 'loading', 'menu', 'how', 'settings', 'phone', 'end']
function show(name) {
  for (const k of SCREENS) $(k).hidden = k !== name
  $('hud').hidden = name !== null
  if (name === 'menu') { words(); if (!PHONE) $('play').focus() }
}
const list = (id, lines) => { $(id).innerHTML = lines.map((l) => `<li>${l}</li>`).join('') }
function words() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t) })
  $('intro').textContent = S.begun && !S.over ? task() : t('intro')
  $('play').textContent = t(S.begun && !S.over ? 'go' : 'play'); $('fresh').hidden = !S.begun || S.over
  list('howmove', PHONE ? t('howTouch') : t('howDesk')); list('howgame', t('howGame'))
  const pick = { sound: set.sound ? 'on' : 'off', speed: set.speed < 1 ? 'slow' : set.speed > 1 ? 'fast' : 'mid', fx: S.fx ? 'full' : 'light', lang }
  document.querySelectorAll('#settings button[data-set]').forEach((b) => b.setAttribute('aria-pressed', pick[b.dataset.set] === b.dataset.v))
  hud()
}
let plan
const MAP = [-2, 93, -84, 115]                                        // what the small map shows
const onMap = (x, y) => [(x - MAP[0]) / (MAP[1] - MAP[0]) * 296 + 10, (MAP[3] - y) / (MAP[3] - MAP[2]) * 620 + 10]
function drawPlan() {
  plan = new OffscreenCanvas(316, 640); const x = plan.getContext('2d')
  const area = { H: [0, 75, 34, 114], E: [0, 43, 34, 75], D: [0, 3, 34, 43], P: [56, 75, 91, 114], T: [56, 43, 91, 75], N: [56, 3, 91, 43] }
  for (let j = 0; j < 620; j++) for (let i = 0; i < 296; i++) {
    const a = MAP[0] + i / 296 * (MAP[1] - MAP[0]), b = MAP[3] - j / 620 * (MAP[3] - MAP[2])
    if (!hall.walkable(a, b)) continue
    const z = Object.entries(area).find(([, r]) => a >= r[0] && a < r[2] && b >= r[1] && b < r[3])
    x.fillStyle = z ? ZONE[z[0]][2] : b < -43 ? '#6f7378' : '#b9b5aa'; x.fillRect(i + 10, j + 10, 1, 1)
  }
}
function drawMap() {
  const x = $('map').getContext('2d'); x.clearRect(0, 0, 316, 640); x.drawImage(plan, 0, 0)
  for (const f of fruit) if (!f.userData.got) { const [a, b] = onMap(f.userData.x, f.userData.y); x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 6.5, 0, 7); x.fill(); x.fillStyle = '#f07d16'; x.beginPath(); x.arc(a, b, 4.5, 0, 7); x.fill() }
  x.font = `700 ${PHONE ? 32 : 22}px Cairo`; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#0d1c12'; x.lineJoin = 'round'
  for (const [p, k, c] of [[EXIT, 'exit', '#ffb45c'], [ENTRY, 'in', '#8fe39b'], [[45.5, -72], 'park', '#fff']]) { const [a, b] = onMap(...p); x.fillStyle = c; if (k !== 'park') { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill() } x.strokeText(t(k), a, b + (k === 'park' ? 7 : PHONE ? 38 : 28)); x.fillText(t(k), a, b + (k === 'park' ? 7 : PHONE ? 38 : 28)) }
  if (all()) { const [a, b] = onMap(...(S.stage ? me.y > 1 ? EXIT : [me.x, -62] : STAGE)); x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(a, b, 12, 0, 7); x.stroke() }
  const [a, b] = onMap(me.x, Math.max(MAP[2], me.y)); x.save(); x.translate(a, b); x.rotate(-me.yaw); x.fillStyle = '#fff'; x.strokeStyle = '#0d1c12'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -12); x.lineTo(8, 9); x.lineTo(-8, 9); x.closePath(); x.stroke(); x.fill(); x.restore()
}

// ------------------------------------------------------------------ light that follows you
let lit = null
function light() {
  const out = me.y < -19, k = `${out}|${Math.round(me.x / 4)}|${Math.round(me.y / 4)}`
  if (k === lit) return
  lit = k
  const x = Math.round(me.x / 4) * 4, y = Math.round(me.y / 4) * 4, c = key.shadow.camera, r = out ? 34 : 19
  key.target.position.copy(v3(x, out ? Math.min(y, -26) : y)); key.target.updateMatrixWorld()
  // outside: the afternoon sun of the Blender file. Inside: a soft light from under the roof (its near plane sits below the steel)
  const d = out ? new THREE.Vector3(-0.50, 0.59, 0.64) : new THREE.Vector3(0.24, 1, 0.3).normalize()
  key.position.copy(key.target.position).addScaledVector(d, out ? 70 : 16)
  c.near = out ? 1 : 9.6; c.far = out ? 140 : 24; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix()
  key.intensity = out ? 2.6 : 1.0; key.color.set(out ? '#ffe2b8' : '#fff4e4'); hemi.intensity = out ? 0.8 : 0.85
  key.shadow.radius = out ? 4 : 9
  renderer.shadowMap.needsUpdate = true
  hall.cull(me.x, me.y, renderer.xr.isPresenting ? 17 : 30)
}

// ------------------------------------------------------------------ each frame
const timer = new THREE.Timer()
let slow = 0, frames = 0
let scale = 1                                                         // a slow phone draws fewer dots
function resize() {
  if (renderer.xr.isPresenting) return
  const k = Math.min(devicePixelRatio, S.fx ? 1.5 : 1.25) * scale
  renderer.setPixelRatio(k); renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 80 : 66; camera.updateProjectionMatrix()
  const w = Math.floor(innerWidth * k), h = Math.floor(innerHeight * k)
  if (fx) { fx.composer.setPixelRatio(1); fx.composer.setSize(w, h); mirror.size(w, h); hall.U.uRes.value.set(w, h) }
}
addEventListener('resize', resize)
function frame(ms) {
  timer.update(ms)
  const dt = Math.min(0.1, timer.getDelta()), now = timer.getElapsed(), vr = renderer.xr.isPresenting
  if (vr) headset(dt)
  else if (S.on) {
    const h = (c) => held.has(c) ? 1 : 0
    let f = h('KeyW') + h('ArrowUp') - h('KeyS') - h('ArrowDown') + touch.my, s = h('KeyD') + h('ArrowRight') - h('KeyA') - h('ArrowLeft') + touch.mx
    const l = Math.max(1, Math.hypot(f, s)), v = (h('ShiftLeft') || h('ShiftRight') || Math.hypot(touch.mx, touch.my) > 0.97 ? 6.5 : 3.4) * dt / l
    const ox = me.x, oy = me.y, c = Math.cos(me.yaw), n = Math.sin(me.yaw)
    if (f || s) walk((-n * f + c * s) * v, (c * f + n * s) * v)
    me.bob += Math.hypot(me.x - ox, me.y - oy)
  }
  if (!vr && !S.begun) {                                               // behind the menu: a slow look at the front of the hall
    const a = Math.sin(now * 0.09)
    camera.position.set(0, 0, 0); rig.position.copy(v3(66 + a * 12, -50, 4.2)); camera.rotation.set(0.07, a * 0.3 + (innerWidth > innerHeight ? (lang === 'ar' ? -0.2 : 0.2) : 0), 0, 'YXZ')
  } else if (!vr) { camera.position.set(0, 0, 0); rig.position.copy(v3(me.x, me.y, 1.68 + Math.sin(me.bob * 4.2) * 0.018)); camera.rotation.set(me.pitch, me.yaw, 0, 'YXZ') }
  if (S.on) rules(dt)
  light()
  for (const f of fruit) if (f.visible) { f.position.y = 1.15 + Math.sin(now * 1.8 + f.userData.x) * 0.05; f.userData.spin.forEach((o) => { o.rotation.y = now * 0.8 }) }
  const open = S.badge ? 1 : 0
  for (const w of wings) { w.rotation.y += ((w.userData.k ? -1 : 1) * open * 1.5 - w.rotation.y) * Math.min(1, dt * 5) }
  wings[0].material.emissive.set(S.badge ? '#1f9d3f' : '#d23b2a')
  if (confetti.visible) { const p = confetti.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) < 0.1 ? 8 : p.getY(i) - dt * (0.9 + i % 5 * 0.15)); p.needsUpdate = true }
  lights.beams.material.uniforms.t.value = now; lights.beams.material.uniforms.me.value.copy(rig.position)
  if (now - panelAt > 0.25) { panelAt = now; if (vr) drawPanel(); else if (S.on) { drawMap(); $('clock').textContent = clock(S.time) } }

  // full: mirror, ambient occlusion, bloom, ACES. Headset and light: ACES in the material, halos for the bloom, baked shade for the occlusion
  const full = S.fx && !vr
  lights.halo.visible = !full; hall.U.uGlow.value = full ? 0.42 : 0.22
  if (full) {
    scene.updateMatrixWorld()
    const polished = (me.y < 6 && me.y > -56) || (me.x > 30 && me.x < 62)
    hall.U.uMirrorOn.value = polished ? 1 : 0
    if (polished) mirror.render(renderer, scene, camera, [lights.beams, lights.halo])
    fx.composer.render(dt)
  } else { hall.U.uMirrorOn.value = 0; renderer.setRenderTarget(null); renderer.render(scene, camera) }
  frames++
  // a slow computer goes to the light effects by itself; still slow, or a slow phone: fewer dots
  if (S.on && !vr && !Q.has('fx')) {
    slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 2)
    if (slow > 60) { slow = 0; if (full) setFx(false); else if (scale > 0.6) { scale *= 0.85; resize() } }
  }
}
function setFx(on) { S.fx = on; lit = null; resize(); words() }

// ------------------------------------------------------------------ start
const wait = (ms) => new Promise((r) => { setTimeout(r, ms) })
const bar = (p, k) => { $('bar').firstElementChild.style.width = `${p * 100}%`; $('pct').textContent = `${num(Math.round(p * 100))}%`; if (k) $('stage').textContent = t(k) }
function tips() {
  let i = 0
  const next = () => { const all_ = [...t('howGame'), ...(PHONE ? t('howTouch') : t('howDesk'))]; $('tip').textContent = all_[i++ % all_.length] }
  next()
  return setInterval(next, 2600)
}
async function main() {
  words(); show('splash')
  let ready = false
  const skip = new Promise((r) => { $('splash').addEventListener('pointerdown', r, { once: true }); addEventListener('keydown', r, { once: true }) })
  const splash = Promise.race([wait(2200), skip]).then(() => { if (!ready) show('loading') })
  const tick = tips(); bar(0, 'loading')
  hall = await loadHall(renderer, (p) => bar(p * 0.8, 'loading'), PHONE)
  bar(0.85, 'build'); await wait(30)
  scene.add(hall.group)
  lights = beams(hall.info.spots); scene.add(lights.beams, lights.halo)
  makeThings(); makePanel(); drawPlan(); reset()
  if (Q.get('fx') === 'light') S.fx = false
  if (Q.get('fx') === 'full') S.fx = true
  mirror = new Mirror(hall.U); fx = picture(renderer, scene, camera)
  // the hall photographs itself once, for the reflections in metal, glass and gloss
  light(); scene.updateMatrixWorld()
  hall.cull(45, 50, 25); lights.beams.visible = false
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(scene, 0.02, 0.1, 200, { position: v3(58, 50, 2.6) })
  scene.environment = env.texture; pm.dispose(); lights.beams.visible = true; lit = null
  resize(); bar(0.95); await wait(30)
  frame(performance.now()); bar(1)                                       // the first picture is the slow one: draw it behind the loading screen
  await splash
  ready = true; clearInterval(tick)
  renderer.setAnimationLoop(frame); show('menu')

  const play = () => {
    begin(); $('view').focus()
    if (!PHONE) $('view').requestPointerLock()?.catch?.(() => {})
    else if (!document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch?.(() => {})
  }
  $('play').onclick = play
  $('fresh').onclick = $('again').onclick = () => { reset(); play() }
  $('pause').onclick = pause
  if (navigator.xr && await navigator.xr.isSessionSupported('immersive-vr').catch(() => false)) {
    $('vr').hidden = false
    $('vr').onclick = async () => { const x = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor'] }); renderer.xr.setReferenceSpaceType('local-floor'); await renderer.xr.setSession(x) }
  }
  // the address for a phone on the same Wi-Fi comes from serve.mjs; hosted anywhere else, it is this page's own
  const lan = PHONE ? null : await fetch('lan.json').then((r) => r.ok ? r.json() : null).catch(() => null)
  const url = lan?.url || (PHONE || ['localhost', '127.0.0.1'].includes(location.hostname) ? null : location.origin + location.pathname)
  if (url && window.qrcode) { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 12, scalable: true }); $('url').textContent = url; $('phoneb').hidden = false }
}
document.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => show(b.dataset.go) })
document.querySelectorAll('#settings button[data-set]').forEach((b) => {
  b.onclick = () => {
    const { set: k, v } = b.dataset
    if (k === 'sound') { set.sound = v === 'on'; store.set('hos_sound', v); sound([660], 0.2) }
    if (k === 'speed') { set.speed = { slow: 0.6, mid: 1, fast: 1.6 }[v]; store.set('hos_speed', set.speed) }
    if (k === 'fx') setFx(v === 'full')
    if (k === 'lang') { lang = v; store.set('hos_lang', v) }
    words()
  }
})
addEventListener('keydown', (e) => { if (e.code === 'Escape' && (['how', 'settings', 'phone'].some((k) => !$(k).hidden))) show('menu') })
document.addEventListener('visibilitychange', () => { if (document.hidden && S.on && !S.over && !renderer.xr.isPresenting) pause() })
$('view').addEventListener('webglcontextlost', () => { S.on = false; show('loading'); $('stage').textContent = $('tip').textContent = t('lost') })
window.hos = { S, me, walk, free, fruit, renderer, setFx, rig, show, begin, pause, rules, set, scene, camera, frames: () => frames, get hall() { return hall }, get fx() { return fx } }      // for the tests
main().catch((e) => { console.error(e); show('loading'); $('stage').textContent = t('lost'); $('tip').textContent = '' })
