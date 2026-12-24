// The hall: geometry, one material for all of it, light, haze, reflections and the picture effects.
import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

// plan (x east, y north, z up, metres) to three.js (y up)
export const v3 = (x, y, z = 0) => new THREE.Vector3(x, z, -y)

async function get(url, onPart) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  const total = +r.headers.get('Content-Length') || 0, parts = []
  let n = 0
  for (const rd = r.body.getReader(); ;) {
    const { done, value } = await rd.read()
    if (done) break
    parts.push(value); n += value.length
    if (total) onPart(Math.min(1, n / total))
  }
  if (!n) throw new Error(`${url} came back empty`)
  const out = new Uint8Array(n)
  n = 0
  for (const p of parts) { out.set(p, n); n += p.length }
  return out
}
async function pixels(url) {
  const im = await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  const c = new OffscreenCanvas(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(im, 0, 0)
  return x.getImageData(0, 0, im.width, im.height)
}

// families in the order of make_surface_maps.py: tile in metres, strength of the relief
const TILE = [1.5, 1.2, 0.6, 0.35, 1.2, 0.8, 2.5, 0.4], RELIEF = [0.08, 0.55, 0.9, 0.7, 0.8, 0.2, 0.35, 0.6]

export async function loadHall(renderer, onProgress, lite = false) {
  const v = lite ? '-lite' : ''
  const info = await (await fetch(`assets/hall${v}.json`)).json()
  const [bin, ground, surf, atlas] = await Promise.all([
    get(`assets/hall${v}.mesh`, onProgress), pixels('assets/ground.png'), pixels('assets/surface.png'),
    new THREE.TextureLoader().loadAsync(`assets/atlas${v}.webp`), MeshoptDecoder.ready])
  const [X0, X1, Y0, Y1] = info.box, [gw, gh, G] = info.grid
  const aniso = Math.min(lite ? 4 : 8, renderer.capabilities.getMaxAnisotropy())
  atlas.flipY = false; atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = aniso
  const maps = new THREE.DataArrayTexture(new Uint8Array(surf.data.buffer), 512, 512, 8)
  Object.assign(maps, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: aniso, needsUpdate: true })
  const floor = new THREE.DataTexture(new Uint8Array(ground.data.buffer), gw, gh)
  Object.assign(floor, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true })

  const U = {
    uAtlas: { value: atlas }, uMaps: { value: maps }, uFloor: { value: floor }, uBox: { value: new THREE.Vector4(X0, Y0, X1 - X0, Y1 - Y0) },
    uMirror: { value: null }, uMirrorOn: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uRim: { value: 0.32 }, uGlow: { value: 0.42 },
  }
  const patch = (glass) => (sh) => {
    Object.assign(sh.uniforms, U)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aCol; attribute vec2 aUv; attribute vec4 aSurf;
        varying vec4 vCol; varying vec2 vAt; flat varying vec4 vSurf; varying vec3 vP; varying vec3 vPN;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCol = aCol; vAt = aUv; vSurf = floor(aSurf * 255.0 + 0.5);
        vec4 wp = modelMatrix * vec4(position, 1.0); vP = vec3(wp.x, -wp.z, wp.y); vPN = vec3(normal.x, -normal.z, normal.y);`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uAtlas, uFloor, uMirror; uniform highp sampler2DArray uMaps;
        uniform vec4 uBox; uniform vec2 uRes; uniform float uMirrorOn, uRim, uGlow;
        varying vec4 vCol; varying vec2 vAt; flat varying vec4 vSurf; varying vec3 vP; varying vec3 vPN;
        vec4 gMap; vec3 gN; vec3 gAlb; float gWear;
        float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
        vec3 toS(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }`)
      .replace('#include <color_fragment>', `
        // colour: paint, picture, or a panel tinted with its zone's colour
        vec3 base = lin(vCol.rgb);
        vec3 tex = texture2D(uAtlas, vAt).rgb;
        if (vSurf.w > 2.5) base *= tex;
        else if (vSurf.w > 0.5) { vec3 c = toS(tex); base = mix(mix(base, vSurf.w < 1.5 ? vec3(1.0) : vec3(0.02, 0.05, 0.03), c.r), vec3(c.b), c.g); }
        // surface maps, laid on by the side of the box the surface faces, and slow procedural noise over them
        gN = normalize(vPN);
        vec3 an = abs(gN); int fam = int(vSurf.x);
        float tile = ${TILE.reduce((s, t, i) => `fam == ${i} ? ${t.toFixed(2)} : ${s}`, '1.0')};
        float relief = ${RELIEF.reduce((s, t, i) => `fam == ${i} ? ${t.toFixed(2)} : ${s}`, '0.5')};
        vec3 tx = vec3(1, 0, 0), ty = vec3(0, 1, 0); vec2 q = vP.xy;
        if (an.x > an.y && an.x > an.z) { tx = vec3(0, 1, 0); ty = vec3(0, 0, 1); q = vP.yz; if (fam == 1) { q = q.yx; tx = ty; ty = vec3(0, 1, 0); } }
        else if (an.y > an.z) { ty = vec3(0, 0, 1); q = vP.xz; if (fam == 1) { q = q.yx; tx = ty; ty = vec3(1, 0, 0); } }
        gMap = texture(uMaps, vec3(q / tile, float(fam)));
        gWear = vnoise(q * 1.1) * 0.65 + vnoise(q * 5.3) * 0.35 - 0.5;
        vec2 nxy = (gMap.xy * 2.0 - 1.0) * relief;
        if (vSurf.w > 0.5) nxy *= 0.25;
        gN = normalize(gN + tx * nxy.x + ty * nxy.y);
        base *= 1.0 + gWear * 0.14;
        gAlb = base;
        diffuseColor.rgb = base;
        ${glass ? 'diffuseColor.a = vSurf.w > 2.5 ? mix(0.08, 0.82, clamp((1.0 - min(tex.r, min(tex.g, tex.b))) * 2.0, 0.0, 1.0)) : 0.14;' : ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(vCol.a + (gMap.z - 0.5) * (fam == 0 ? 0.12 : 0.3) + gWear * 0.2, 0.05, 1.0);`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = vSurf.y / 255.0;`)
      .replace('#include <normal_fragment_maps>', `
        { float side = gl_FrontFacing ? 1.0 : -1.0; normal = normalize((viewMatrix * vec4(gN.x, gN.z, -gN.y, 0.0)).xyz);
          vec3 e = normalize(vViewPosition); if (dot(normal, e) < -0.05) normal = -normal; }`)
      .replace('#include <emissivemap_fragment>', `
        vec2 fuv = (vP.xy - uBox.xy) / uBox.zw; vec4 fl = texture2D(uFloor, fuv);
        float inside = step(-18.6, vP.y) * step(0.0, vP.x) * step(vP.x, 91.0);
        float emit = vSurf.z / 16.0;
        vec3 eye = normalize(vViewPosition);
        float ndv = clamp(dot(normal, eye), 0.0, 1.0);
        totalEmissiveRadiance += gAlb * emit * uGlow;
        // light thrown by the spots and downlights, fading with height
        totalEmissiveRadiance += gAlb * fl.b * vec3(1.0, 0.86, 0.66) * inside * 0.6 * exp(-max(vP.z, 0.0) * 0.55) * (0.35 + 0.65 * abs(gN.z));
        // Fresnel rim on upright faces
        totalEmissiveRadiance += mix(gAlb, vec3(1.0, 0.95, 0.86), 0.55) * pow(1.0 - ndv, 4.0) * (1.0 - abs(gN.z)) * uRim * (1.0 - step(0.1, emit));
        float gloss = 0.0;
        #ifndef MIRROR_PASS
        if (vP.z < 0.04 && gN.z > 0.6 && roughnessFactor < 0.5 && uMirrorOn > 0.5) {   // the floor's mirror
          gloss = 1.0 - smoothstep(0.08, 0.5, roughnessFactor);
          vec2 s = gl_FragCoord.xy / uRes + gN.xy * 0.02;
          float f = 0.05 + 0.75 * pow(1.0 - ndv, 4.0);
          totalEmissiveRadiance += textureLod(uMirror, vec2(s.x, 1.0 - s.y), roughnessFactor * 7.0).rgb * f * gloss;
        }
        #endif`)
      .replace('#include <aomap_fragment>', `
        float occ = mix(fl.g, 1.0, smoothstep(0.0, 0.9, vP.z) * 0.85 + 0.15 * step(0.9, vP.z)) * mix(1.0, gMap.w, fam == 0 ? 0.15 : 0.6);
        if (vP.z < -0.5) occ = 1.0;
        reflectedLight.indirectDiffuse *= occ; reflectedLight.directDiffuse *= mix(1.0, occ, 0.5);
        reflectedLight.indirectSpecular *= occ * (1.0 - 0.7 * gloss);`)
  }
  const solid = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMapIntensity: 0.45 })
  solid.onBeforeCompile = patch(false); solid.customProgramCacheKey = () => 'solid'
  const glass = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true, envMapIntensity: 1.3 })
  glass.onBeforeCompile = patch(true); glass.customProgramCacheKey = () => 'glass'

  const group = new THREE.Group(), cells = []
  for (const c of info.cells) {
    const vb = new Uint8Array(c.verts * 24), ib = new Uint8Array(c.count * 4)
    MeshoptDecoder.decodeVertexBuffer(vb, c.verts, 24, bin.subarray(c.vb[0], c.vb[0] + c.vb[1]))
    MeshoptDecoder.decodeIndexBuffer(ib, c.count, 4, bin.subarray(c.ib[0], c.ib[0] + c.ib[1]))
    // turned to y up here
    const u = new Uint16Array(vb.buffer), s = new Int8Array(vb.buffer), n = c.verts
    const pos = new Uint16Array(n * 4), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), uv = new Uint16Array(n * 2), srf = new Uint8Array(n * 4)
    for (let i = 0; i < n; i++) {
      const a = i * 12, b = i * 24, k = i * 4
      pos[k] = u[a]; pos[k + 1] = u[a + 2]; pos[k + 2] = 65535 - u[a + 1]
      nor[k] = s[b + 8]; nor[k + 1] = s[b + 10]; nor[k + 2] = -s[b + 9]
      uv[i * 2] = u[a + 8]; uv[i * 2 + 1] = u[a + 9]
      for (let q = 0; q < 4; q++) { col[k + q] = vb[b + 12 + q]; srf[k + q] = vb[b + 20 + q] }
    }
    const g = new THREE.BufferGeometry(), at = (name, arr, size) => g.setAttribute(name, new THREE.BufferAttribute(arr, size, true))
    at('position', pos, 4); at('normal', nor, 4); at('aCol', col, 4); at('aUv', uv, 2); at('aSurf', srf, 4)
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(ib.buffer), 1))
    const m = new THREE.Mesh(g, c.kind === 'g' ? glass : solid)
    m.position.set(c.lo[0], c.lo[2], -(c.lo[1] + c.size)); m.scale.setScalar(c.size)
    const h = c.hi.map((v, i) => (v - c.lo[i]) / c.size)
    g.boundingBox = new THREE.Box3(new THREE.Vector3(0, 0, 1 - h[1]), new THREE.Vector3(h[0], h[2], 1))
    g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere())
    m.castShadow = c.kind === 'b'; m.receiveShadow = c.kind !== 'g'
    m.matrixAutoUpdate = false; m.updateMatrix()
    m.userData = { kind: c.kind, cx: (c.lo[0] + c.hi[0]) / 2, cy: (c.lo[1] + c.hi[1]) / 2 }
    group.add(m); cells.push(m)
  }
  // small things far away are left out
  const cull = (x, y, near) => { for (const m of cells) if (m.userData.kind === 's') m.visible = Math.hypot(m.userData.cx - x, m.userData.cy - y) < near }
  const walkable = (x, y) => { const a = Math.floor((x - X0) / G), b = Math.floor((y - Y0) / G); return a >= 0 && b >= 0 && a < gw && b < gh && ground.data[(b * gw + a) * 4] > 127 }
  return { info, group, U, cull, walkable, ground }
}

// ---- outside ground and sky
export function outside(scene) {
  const flat = (w, d, x, y, z, col, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: col, roughness: r })); m.rotation.x = -Math.PI / 2; m.position.copy(v3(x, y, z)); m.receiveShadow = true; scene.add(m) }
  flat(900, 900, 45, 0, -0.35, '#b9a684', 1)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main() { d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; void main() { float h = max(d.y, 0.0); vec3 c = mix(vec3(0.80, 0.74, 0.66), vec3(0.22, 0.42, 0.72), pow(h, 0.45));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }))
  sky.frustumCulled = false; scene.add(sky)
  return sky
}

// ---- light you can see: a soft beam under each wooden spot
export function beams(spots) {
  const g = new THREE.CylinderGeometry(0.12, 1.5, 6.4, 20, 1, true)
  g.translate(0, -3.2, 0)
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, fog: false,
    uniforms: { t: { value: 0 }, me: { value: new THREE.Vector3() }, k: { value: 0.05 } },
    vertexShader: `uniform vec3 me; varying vec3 vN, vV, vW; varying float vH, vD;
      void main() { vec4 w = instanceMatrix * vec4(position, 1.0); vW = w.xyz; vH = -position.y / 6.4;
        vD = 1.0 - smoothstep(14.0, 30.0, distance(w.xz, me.xz));
        vec4 v = viewMatrix * w; vV = -v.xyz; vN = normalize((viewMatrix * vec4(normal, 0.0)).xyz);
        gl_Position = vD <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; }`,
    fragmentShader: `uniform float t, k; varying vec3 vN, vV, vW; varying float vH, vD;
      float h(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main() { float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        float a = e * pow(max(1.0 - vH, 0.0), 1.6) * k * vD * (0.55 + 0.9 * n(vW * 1.3 + vec3(0.0, t * 0.12, t * 0.05))) * smoothstep(0.3, 2.5, length(vV));
        gl_FragColor = vec4(vec3(1.0, 0.84, 0.6) * a, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const o = new THREE.InstancedMesh(g, m, spots.length)
  spots.forEach(([x, y, z], i) => o.setMatrixAt(i, new THREE.Matrix4().makeTranslation(v3(x, y, z))))
  o.frustumCulled = false; o.renderOrder = 5
  // a halo round each lens: the glow a headset gets in place of the bloom pass
  const c = document.createElement('canvas'); c.width = c.height = 64
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  gr.addColorStop(0, 'rgba(255,225,170,1)'); gr.addColorStop(0.25, 'rgba(255,205,130,.35)'); gr.addColorStop(1, 'rgba(255,190,110,0)')
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64)
  const halo = new THREE.Points(new THREE.BufferGeometry().setFromPoints(spots.map(([a, b, z]) => v3(a, b, z - 0.05))),
    new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 0.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7, fog: false }))
  halo.frustumCulled = false; halo.renderOrder = 6; halo.visible = false
  return { beams: o, halo }
}

// ---- the polished floor's mirror: the room drawn once more from below it
export class Mirror {
  constructor(U) {
    this.U = U
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
    this.cam = new THREE.PerspectiveCamera()
    this.plane = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02)]
    this.none = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.none.needsUpdate = true
    U.uMirror.value = this.none
  }
  size(w, h) { this.rt.setSize(Math.max(4, w >> 1), Math.max(4, h >> 1)) }
  render(r, scene, camera, hide) {
    const c = this.cam
    // reflect the camera in y = 0, then flip its own y so the picture keeps its handedness; read back upside down
    c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false
    const S = new THREE.Matrix4().makeScale(1, -1, 1)
    c.matrixWorld.copy(S).multiply(camera.matrixWorld).multiply(S)
    c.matrixWorldInverse.copy(c.matrixWorld).invert()
    c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    const shadow = r.shadowMap.autoUpdate, clip = r.clippingPlanes, on = this.U.uMirrorOn.value
    this.U.uMirror.value = this.none
    r.shadowMap.autoUpdate = false; r.clippingPlanes = this.plane; this.U.uMirrorOn.value = 0
    hide.forEach((o) => { o.userData.was = o.visible; o.visible = false })
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, c); r.setRenderTarget(null)
    hide.forEach((o) => { o.visible = o.userData.was })
    r.shadowMap.autoUpdate = shadow; r.clippingPlanes = clip; this.U.uMirror.value = this.rt.texture; this.U.uMirrorOn.value = on
  }
}

// ---- the picture: scene, ambient occlusion from its depth, bloom, ACES
class ScenePass extends Pass {
  constructor(scene, camera) {
    super()
    Object.assign(this, { scene, camera, needsSwap: false, ao: true })
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) })
    this.half = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }))
    const vs = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
    const mat = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader, depthTest: false, depthWrite: false })
    this.mAO = mat({ d: { value: this.rt.depthTexture }, P: { value: new THREE.Matrix4() }, Pi: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } }, `
      varying vec2 u; uniform highp sampler2D d; uniform mat4 P, Pi; uniform vec2 px;
      vec3 at(vec2 c) { vec4 p = Pi * vec4(vec3(c, texture2D(d, c).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
      void main() { vec3 p = at(u); if (-p.z > 60.0) { gl_FragColor = vec4(1.0); return; }
        vec3 l = p - at(u - vec2(px.x, 0)), r = at(u + vec2(px.x, 0)) - p, b = p - at(u - vec2(0, px.y)), t = at(u + vec2(0, px.y)) - p;
        vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
        float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, o = 0.0;
        float R = 0.55, s = min(P[1][1] * 0.5 * R / -p.z, 0.25);
        for (int i = 0; i < 12; i++) { float f = (float(i) + 0.5) / 12.0, g = a + float(i) * 2.39996;
          vec3 v = at(u + vec2(cos(g) * P[0][0] / P[1][1], sin(g)) * s * f) - p; float q = dot(v, v);
          o += max(0.0, dot(v, n) / sqrt(q + 1e-5) - 0.12) * smoothstep(R * R * 1.6, 0.0, q); }
        gl_FragColor = vec4(vec3(clamp(1.0 - o / 12.0 * 2.4, 0.0, 1.0)), 1.0); }`)
    this.mBlur = mat({ a: { value: null }, d: { value: this.rt.depthTexture }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(0.1, 500) } }, `
      varying vec2 u; uniform sampler2D a; uniform highp sampler2D d; uniform vec2 px, nf;
      float z(vec2 c) { float v = texture2D(d, c).r; return nf.x * nf.y / (nf.y - v * (nf.y - nf.x)); }
      void main() { float c = z(u), s = 0.0, w = 0.0; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 q = u + (vec2(x, y) + 0.5) * px; float k = step(abs(z(q) - c), 0.04 * c) + 1e-3; s += texture2D(a, q).r * k; w += k; }
        gl_FragColor = vec4(vec3(s / w), 1.0); }`)
    this.mOut = mat({ c: { value: this.rt.texture }, a: { value: this.half[1].texture }, on: { value: 1 } }, `
      varying vec2 u; uniform sampler2D c, a; uniform float on;
      void main() { vec3 k = texture2D(c, u).rgb; float o = mix(1.0, texture2D(a, u).r, on); o = mix(o, 1.0, smoothstep(1.0, 2.5, max(k.r, max(k.g, k.b)))); gl_FragColor = vec4(k * o, 1.0); }`)
    this.q = new FullScreenQuad()
  }
  setSize(w, h) { this.rt.setSize(w, h); this.half.forEach((t) => t.setSize(w >> 1, h >> 1)); this.mAO.uniforms.px.value.set(1 / w, 1 / h); this.mBlur.uniforms.px.value.set(2 / w, 2 / h) }
  render(r, write, read) {
    r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.camera)
    const go = (m, t) => { this.q.material = m; r.setRenderTarget(t); this.q.render(r) }
    if (this.ao) {
      this.mAO.uniforms.P.value.copy(this.camera.projectionMatrix); this.mAO.uniforms.Pi.value.copy(this.camera.projectionMatrixInverse)
      this.mBlur.uniforms.nf.value.set(this.camera.near, this.camera.far); this.mBlur.uniforms.a.value = this.half[0].texture
      go(this.mAO, this.half[0]); go(this.mBlur, this.half[1])
    }
    this.mOut.uniforms.on.value = this.ao ? 1 : 0
    go(this.mOut, read)
  }
}
export function picture(renderer, scene, camera) {
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }))
  const main = new ScenePass(scene, camera), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.2, 0.5, 1.1)
  composer.addPass(main); composer.addPass(bloom); composer.addPass(new OutputPass())
  return { composer, main, bloom }
}
