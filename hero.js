/* Hero: the portrait as liquid photo on one side and particles on the other, fused along a moving edge.
   The pointer stirs it. Edges dissolve into grain. Face boxes come from hero/cv.json (OpenCV, run once offline).
   To change the photo: replace hero/portrait.png (square, transparent background) and re-run the cut-out script. */
import * as T from "three";

const NOISE = `
vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}
float snoise(vec2 v){
  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
  vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod(i,289.0);
  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
  vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0); m=m*m; m=m*m;
  vec3 x=2.0*fract(p*C.www)-1.0; vec3 h=abs(x)-0.5; vec3 ox=floor(x+0.5); vec3 a0=x-ox;
  m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.0*dot(m,g);
}
/* the Centra ramp: orange, magenta, purple */
vec3 ramp(float t){ t=clamp(t,0.0,1.0); vec3 o=vec3(1.0,.565,.184),m=vec3(.82,.37,.64),p=vec3(.50,.29,1.0); return t<.5?mix(o,m,t*2.0):mix(m,p,t*2.0-1.0); }
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* 1 = liquid photo, 0 = particles. The edge wanders, and the pointer trail flips it. */
/* scanner: x = height of the line, y = how clear the scanned part is (1 while held, 0 once it has dissolved again),
   z = on/off, w = how far particles may wander. Everything the line has passed shows the picture itself, clean and sharp. */
uniform vec4 uScan;
float scanClear(float y){ return uScan.z*uScan.y*smoothstep(-.025,.0,y-uScan.x); }
uniform vec2 uAsp; /* picture height / width, so the noise keeps its shape on a tall picture */
float fuse(vec2 uv,float t,float trail){
  vec2 q=uv*uAsp;
  float n=snoise(q*1.5+vec2(t*.05,-t*.04))*.5+snoise(q*4.2+vec2(-t*.06,t*.08))*.16;
  float m=smoothstep(-.2,.2,(uv.x-.47)*1.15+n*.5+sin(t*.23)*.1);
  return mix(m,1.0-m,clamp(trail*.85,0.0,1.0));
}`;

const PLANE_V = `varying vec2 vUv; uniform vec4 uRect;
void main(){ vUv=uv; vec2 p=uRect.xy+uv*uRect.zw; gl_Position=projectionMatrix*viewMatrix*vec4(p,0.0,1.0); }`;

const PLANE_F = `precision highp float; varying vec2 vUv; uniform sampler2D uTex,uTrail; uniform float uT,uFade;
${NOISE}
void main(){
  vec2 uv=vUv; vec4 tr=texture2D(uTrail,uv);
  float cl=scanClear(uv.y);
  float m=mix(fuse(uv,uT,tr.b),1.0,cl);
  vec2 d=vec2(snoise(uv*3.0+vec2(0.0,uT*.16)),snoise(uv*3.0+vec2(5.2,-uT*.13)))*.010;
  d+=(1.0-m)*vec2(snoise(vec2(uv.y*7.0,uT*.45))*.07,snoise(vec2(uv.x*5.0,uT*.3+3.0))*.025);
  d+=(tr.rg-.5)*.16*tr.b;
  d*=1.0-cl;
  vec4 c=texture2D(uTex,uv+d);
  vec4 soft=texture2D(uTex,uv+d,5.0);
  vec4 blur=texture2D(uTex,uv+d,3.0);
  float g=hash(gl_FragCoord.xy+fract(uT)*61.0);
  float edge=1.0-smoothstep(.55,.99,soft.a);
  float a=smoothstep(.45,.9,c.a)*smoothstep(.42,.96,soft.a+(g-.5)*.55*edge);
  a*=mix(1.0,smoothstep(.0,.26,uv.y+(g-.5)*.1),uFade);
  a*=smoothstep(.12,.88,m+(g-.5)*.7);
  vec3 col=mix(c.rgb,blur.rgb,edge*.85);
  col=(col-.5)*1.12+.5; col+=(g-.5)*.07;
  col*=mix(vec3(1.0),ramp(1.0-uv.x*.9+(uv.y-.5)*.4)*1.55,.2*(1.0-cl*.6));
  float band=smoothstep(.02,.45,m)*(1.0-smoothstep(.45,.95,m));
  col=mix(col,ramp(1.0-uv.y),band*.5);
  col=mix(col,(c.rgb-.5)*1.2+.5,cl*.9);
  float ln=uv.y-uScan.x; col+=ramp(uv.x)*exp(-ln*ln/.00012)*.7*uScan.z;
  gl_FragColor=vec4(col,a);
}`;

const PTS_V = `attribute vec2 aUv; attribute vec3 aRnd; attribute float aDust;
uniform sampler2D uTex,uTrail; uniform float uT,uSize,uFade,uDepth,uGain; uniform vec4 uRect; uniform vec2 uM;
varying float vA; varying float vRed; varying float vSoft; varying vec3 vC;
${NOISE}
void main(){
  vec4 tr=texture2D(uTrail,aUv);
  float lum=mix(clamp(texture2D(uTex,aUv).r*uGain+(uGain-1.0)*.07,0.0,1.0),.3,aDust);
  float m=fuse(aUv,uT,tr.b); float k=mix(1.0-m,1.0,aDust);
  /* scanner (uScan = line height, side already scanned, on/off, how far particles may wander afterwards):
     on the line every particle snaps to its place; behind it they loosen again, only a little */
  float sd=aUv.y-uScan.x, on=uScan.z*(1.0-aDust);
  float near=exp(-sd*sd/.0012)*on;
  float kv=max(k*(1.0-scanClear(aUv.y)*(1.0-aDust)),near);
  k*=mix(1.0,uScan.w,on);
  vec2 q=aUv*uAsp;
  vec2 dir=vec2(snoise(q*2.2+vec2(uT*.11,aRnd.x*9.0)),snoise(q*2.2+vec2(aRnd.y*9.0,-uT*.1)))/uAsp;
  vec2 p=aUv+dir*(.003+k*k*.07*aRnd.z)+vec2(-k*k*k*.2*aRnd.z*aRnd.z,k*k*.03*(aRnd.x-.5))*(1.0-aDust);
  p+=(tr.rg-.5)*.22*tr.b*(.4+aRnd.z);
  /* depth: bright parts of the face sit nearer, loose particles spread front to back */
  float z=mix((lum-.45)*.9+(aRnd.x-.5)*(.2+1.25*k*k),(aRnd.x-.5)*3.2,aDust);
  z+=sin(uT*.5+aRnd.y*30.0)*.12*k;
  /* the camera drifts a little and follows the pointer, so near and far particles slide apart */
  float yaw=uM.x*.9+sin(uT*.27)*.3, pitch=uM.y*.6+cos(uT*.21)*.15;
  p.x+=z*yaw*.055*uDepth; p.y+=z*pitch*.055*uDepth/uAsp.y;
  p=vec2(.5,.52)+(p-vec2(.5,.52))*(1.0+z*.09*uDepth);
  /* depth of field: sharp near the face plane, large and soft away from it */
  float blur=clamp(abs(z-.1)-.18,0.0,1.6);
  float tw=.75+.25*sin(uT*2.0+aRnd.x*40.0);
  float body=smoothstep(.05,.6,kv)*(.07+lum*.62)*(1.0+near*1.4)*mix(1.0,smoothstep(-.02,.2,p.y),uFade);
  vA=mix(body,.5*smoothstep(1.25,1.0,max(abs(p.x-.5),abs(p.y-.5))*2.0),aDust)*tw/(1.0+blur*5.0+blur*blur*16.0);
  vRed=step(.975,aRnd.y); vSoft=clamp(blur*1.2,0.0,1.0);
  vC=mix(ramp(1.05-p.y*.95+(aRnd.x-.5)*.35),vec3(1.0),clamp(lum*.6-.08,0.0,.6)*(1.0-aDust));
  gl_PointSize=uSize*(.5+lum*1.05)*(.55+aRnd.z*.9)*(1.0+vRed*.8)*(1.0+max(z,-.6)*.55)*(1.0+blur*2.4);
  gl_Position=projectionMatrix*viewMatrix*vec4(uRect.xy+p*uRect.zw,0.0,1.0);
}`;

const PTS_F = `precision highp float; varying float vA; varying float vRed; varying float vSoft; varying vec3 vC;
void main(){ float d=length(gl_PointCoord-.5);
  float a=mix(smoothstep(.5,.12,d),smoothstep(.5,.38,d)*(.75+.25*smoothstep(.2,.45,d)),vSoft)*vA; if(a<.004)discard;
  gl_FragColor=vec4(mix(vC*1.25,vec3(1.0,.94,.39),vRed),a); }`;

export function initHero(host) {
  return run({ host, stage: host.querySelector(".hero-stage"), cvx: host.querySelector(".cvx"), src: "hero/portrait.webp", depth: 1, fade: 1, gain: 1, cv: true, loose: 1, scan: true,
    fit(W, H) { const narrow = W < 860, s = narrow ? Math.min(W * 1.15, H * .72) : Math.min(H * 1.08, W * .66);
      return { w: s, h: s, x: narrow ? (W - s) / 2 : W * .69 - s / 2, y: narrow ? H * .05 : H - s }; } });
}
/* About: the standing figure, same effect, deeper. `stage` overhangs `fig` so loose particles have room. */
export function initFigure(host, stage, fig, src) {
  return run({ host, stage, cvx: null, src, depth: 2.1, fade: 0, gain: 1.75, keep: .4, dust: .2, scan: true, sweep: fig.querySelector(".sweep"), loose: .38, /* keep = share of figure particles drawn, dust = share of loose ones */ cv: false,
    fit() { const a = stage.getBoundingClientRect(), b = fig.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; } });
}
function run(o) {
  const host = o.host, stage = o.stage, cvx = o.cvx;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R, raf = 0, seen = true, dead = false, cleanup = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); cleanup.push(() => t.removeEventListener(e, f, o)); };

  function fallback() { if (o.cv) stage.innerHTML = '<img class="hero-still" alt="" src="hero/portrait.webp">'; else stage.classList.remove("on"); }

  const img = new Image();
  img.onload = () => { if (!dead) { try { start(); } catch (e) { console.warn("hero", e); fallback(); } } };
  img.onerror = fallback;
  img.src = o.src;

  function start() {
    R = new T.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    R.setClearColor(0x000000, 0);
    stage.appendChild(R.domElement);
    const scene = new T.Scene(), cam = new T.OrthographicCamera(0, 1, 1, 0, -1, 1);

    const tex = new T.Texture(img); tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.needsUpdate = true;

    /* pointer trail: R,G = push direction, B = strength */
    const tc = document.createElement("canvas"); tc.width = tc.height = 128;
    const tx = tc.getContext("2d"); tx.fillStyle = "rgb(128,128,0)"; tx.fillRect(0, 0, 128, 128);
    const trail = new T.CanvasTexture(tc);

    const rect = new T.Vector4();
    const U = { uTex: { value: tex }, uTrail: { value: trail }, uT: { value: 0 }, uRect: { value: rect }, uSize: { value: 3 }, uM: { value: new T.Vector2() },
      uAsp: { value: new T.Vector2(1, img.naturalHeight / img.naturalWidth) }, uFade: { value: o.fade }, uDepth: { value: o.depth }, uGain: { value: o.gain }, uScan: { value: new T.Vector4(0, 1, 0, 1) } };
    const plane = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: U, vertexShader: PLANE_V, fragmentShader: PLANE_F, transparent: true, depthTest: false }));
    plane.geometry.translate(.5, .5, 0); plane.frustumCulled = false; scene.add(plane);

    /* particles: one per sampled pixel that is inside the cut-out */
    const asp = img.naturalHeight / img.naturalWidth, N = Math.round((innerWidth < 760 ? 170 : 250) / Math.sqrt(asp)), M = Math.round(N * asp);
    const c = document.createElement("canvas"); c.width = N; c.height = M;
    const cx = c.getContext("2d", { willReadFrequently: true }); cx.drawImage(img, 0, 0, N, M);
    const px = cx.getImageData(0, 0, N, M).data, uv = [], rnd = [];
    for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
      if (px[(y * N + x) * 4 + 3] < 150 || Math.random() > (o.keep || 1)) continue;
      uv.push((x + Math.random()) / N, 1 - (y + Math.random()) / M); rnd.push(Math.random(), Math.random(), Math.random());
    }
    /* loose dust in front of and behind the portrait */
    const body = uv.length / 2, DUST = Math.round((innerWidth < 760 ? 500 : 1400) * (o.dust || 1));
    for (let i = 0; i < DUST; i++) { uv.push(Math.random() * (o.cv ? 1.5 : 3) - (o.cv ? .25 : 1), Math.random() * 1.3 - .15); rnd.push(Math.random(), Math.random(), Math.random()); }
    const dust = new Float32Array(uv.length / 2); dust.fill(1, body);
    const pg = new T.BufferGeometry();
    pg.setAttribute("position", new T.BufferAttribute(new Float32Array(uv.length / 2 * 3), 3));
    pg.setAttribute("aUv", new T.BufferAttribute(new Float32Array(uv), 2));
    pg.setAttribute("aRnd", new T.BufferAttribute(new Float32Array(rnd), 3));
    pg.setAttribute("aDust", new T.BufferAttribute(dust, 1));
    const pts = new T.Points(pg, new T.ShaderMaterial({ uniforms: U, vertexShader: PTS_V, fragmentShader: PTS_F, transparent: true, depthTest: false, blending: T.AdditiveBlending }));
    pts.frustumCulled = false; scene.add(pts);

    let box = { x: 0, y: 0, w: 1, h: 1 }, W = 1, H = 1, drawn = false;
    function size() {
      W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
      R.setSize(W, H, false); cam.right = W; cam.top = H; cam.updateProjectionMatrix();
      box = o.fit(W, H);
      rect.set(box.x, H - box.y - box.h, box.w, box.h);
      U.uSize.value = Math.max(1.6, box.w / N * 1.25) * R.getPixelRatio();
      place();
      if (still && drawn) R.render(scene, cam);
    }
    /* computer-vision overlay follows the same rectangle as the picture */
    function place() {
      if (!cvx) return;
      cvx.querySelectorAll("[data-box]").forEach(e => {
        const b = e.dataset.box.split(",").map(Number);
        e.style.left = box.x + b[0] * box.w + "px"; e.style.top = box.y + b[1] * box.h + "px";
        e.style.width = b[2] * box.w + "px"; e.style.height = b[3] * box.h + "px";
      });
    }
    if (o.cv) fetch("hero/cv.json").then(r => r.json()).then(d => {
      if (dead) return;
      const pad = (b, p) => [b[0] - b[2] * p, b[1] - b[3] * p, b[2] * (1 + 2 * p), b[3] * (1 + 2 * p)];
      (d.faces || []).slice(0, 1).forEach(b => cvx.insertAdjacentHTML("beforeend", '<div class="cvbox face" data-box="' + pad(b, .06) + '"><i></i><i></i><i></i><i></i><span>FACE 01 · ' + Math.round(b[2] * 1120) + '×' + Math.round(b[3] * 1120) + '</span><em>designer · developer</em></div>'));
      (d.eyes || []).forEach((b, i) => cvx.insertAdjacentHTML("beforeend", '<div class="cvbox eye" data-box="' + pad(b, .12) + '"><span>EYE</span></div>'));
      place();
    }).catch(() => {});

    const ro = new ResizeObserver(size); ro.observe(stage); cleanup.push(() => ro.disconnect());
    const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(stage); cleanup.push(() => io.disconnect());

    let aim = { x: 0, y: 0 }, last = null, cross = cvx && cvx.querySelector(".cross"), read = cvx && cvx.querySelector(".cross b");
    on(host, "pointermove", e => {
      const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const u = (x - box.x) / box.w, v = (y - box.y) / box.h;
      aim.x = x / r.width * 2 - 1; aim.y = 1 - y / r.height * 2;
      if (cross) { cross.style.transform = "translate(" + x + "px," + y + "px)"; cross.style.opacity = 1; read.textContent = "x " + String(Math.round(x)).padStart(4, "0") + "  y " + String(Math.round(y)).padStart(4, "0"); }
      if (last) {
        const dx = u - last.u, dy = v - last.v, sp = Math.min(1, Math.hypot(dx, dy) * 14);
        if (sp > .02) {
          const g = tx.createRadialGradient(u * 128, v * 128, 0, u * 128, v * 128, 13);
          const r8 = Math.round(128 + Math.max(-1, Math.min(1, dx * 22)) * 127), g8 = Math.round(128 - Math.max(-1, Math.min(1, dy * 22)) * 127);
          g.addColorStop(0, "rgba(" + r8 + "," + g8 + ",255," + (.5 * sp + .15) + ")"); g.addColorStop(1, "rgba(" + r8 + "," + g8 + ",255,0)");
          tx.fillStyle = g; tx.fillRect(0, 0, 128, 128);
        }
      }
      last = { u, v };
    });
    on(host, "pointerleave", () => { last = null; aim.x = aim.y = 0; if (cross) cross.style.opacity = 0; });
    /* touch screens have no hovering pointer: scrolling past tilts the view instead, so the depth still shows */
    if (matchMedia("(hover: none)").matches) {
      const tilt = () => { const r = stage.getBoundingClientRect(), k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        aim.y = Math.max(-1, Math.min(1, k * 1.6)); aim.x = Math.max(-1, Math.min(1, k * 1.1)); };
      on(window, "scroll", tilt, { passive: true }); tilt();
    }

    const t0 = performance.now();
    /* About: the scan waits until the figure is on screen, starts from the top, and starts again on every return */
    let s0 = o.sweep ? 0 : t0;
    if (o.sweep) {
      const start = new IntersectionObserver(e => { const x = e[e.length - 1];
        if (!x.isIntersecting) s0 = 0; else if (!s0 && x.intersectionRatio >= .3) s0 = performance.now(); }, { threshold: [0, .3] });
      start.observe(o.sweep.parentNode); cleanup.push(() => start.disconnect());
    }
    function frame() {
      if (!still) raf = requestAnimationFrame(frame);
      if (!seen && !still) return;
      tx.fillStyle = "rgba(128,128,0,.035)"; tx.fillRect(0, 0, 128, 128); trail.needsUpdate = true;
      if (!still) { U.uM.value.x += (aim.x - U.uM.value.x) * .05; U.uM.value.y += (aim.y - U.uM.value.y) * .05; }
      U.uT.value = still ? 8.5 : (performance.now() - t0) / 1000 + 6;
      if (o.scan && !still) { /* 13 s loop: the line scans top to bottom (4 s) and leaves the picture clear, it holds, then dissolves back into particles */
        const ph = s0 ? (performance.now() - s0) / 1000 / 13 % 1 : 0, y = 1.04 - Math.min(1, ph / .31) * 1.1;
        const e = Math.min(1, Math.max(0, (ph - .62) / .2)), hold = s0 ? 1 - e * e * (3 - 2 * e) : 0;
        U.uScan.value.set(y, hold, 1, o.loose);
        if (sweep) {
          sweep.style.opacity = y > .01 && y < .99 ? 1 : 0;
          if (o.sweep) sweep.style.top = (1 - y) * 100 + "%";
          else { sweep.style.top = box.y + (1 - y) * box.h + "px"; sweep.style.left = box.x + box.w * .14 + "px"; sweep.style.width = box.w * .72 + "px"; }
        }
      }
      R.render(scene, cam); drawn = true;
    }
    let sweep = o.sweep || null;
    if (sweep) sweep.style.animation = "none";
    else if (cvx && !still) { sweep = document.createElement("div"); sweep.className = "scanline"; cvx.appendChild(sweep); cvx.classList.add("live"); cleanup.push(() => { sweep.remove(); cvx.classList.remove("live"); }); }
    size(); frame(); stage.classList.add("on");
    cleanup.push(() => { cancelAnimationFrame(raf); pg.dispose(); plane.geometry.dispose(); plane.material.dispose(); pts.material.dispose(); tex.dispose(); trail.dispose(); R.dispose(); R.forceContextLoss(); });
  }
  return () => { dead = true; cleanup.forEach(f => f()); };
}
