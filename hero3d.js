/* 3D morphing blob for the hero "monitor".
   A sphere displaced by animated simplex noise, with an iridescent physical material.
   Each look matches a niche in the hero line ("…video editor for gaming creators" etc.):
   when the line changes the blob morphs, and clicking the blob moves to the next niche.
   Loaded lazily by app.js after the page has finished loading, desktop only. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const monitor = document.querySelector(".monitor");
if (!monitor) throw new Error("hero3d: no monitor");

/* One look per hero niche, in the same order as the rotating words in app.js */
const LOOKS = [
  { name: "gaming creators",  c: ["#00f0c8", "#2a6bff", "#b8ff3c"], amp: .3,  freq: 1.15, speed: .5,  twist: .5,  rough: .18, irid: 1 },
  { name: "finance channels", c: ["#ffb020", "#ff7a1a", "#fff2b0"], amp: .14, freq: .8,  speed: .22, twist: .0,  rough: .12, irid: .5 },
  { name: "brands",           c: ["#8b5cff", "#2fd0ff", "#ffd1f5"], amp: .26, freq: .9,  speed: .3,  twist: 1.3,  rough: .08, irid: 1 },
  { name: "reaction channels",c: ["#ff3d9a", "#ff8a3d", "#7c4dff"], amp: .28, freq: 1.3, speed: .7,  twist: .3, rough: .22, irid: .8 },
  { name: "your next video",  c: ["#ff4d2e", "#ffb3a1", "#5b8cff"], amp: .3,  freq: .75, speed: .38, twist: 2.2, rough: .1,  irid: 1 },
];

/* ---------- DOM ---------- */
const wrap = document.createElement("div");
wrap.className = "hero3d";
wrap.setAttribute("aria-hidden", "true");
const fade = document.createElement("div");
fade.className = "monitor-fade";
const tip = document.createElement("div");
tip.className = "clip-tip mono";
tip.textContent = "✦ Click to remix";
monitor.prepend(fade);
monitor.prepend(wrap);
monitor.appendChild(tip);

/* ---------- Renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
camera.position.set(0, 0, 7);
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5);
const rim = new THREE.DirectionalLight(0x88aaff, 1.4); rim.position.set(-4, -2, -3);
scene.add(key, rim);

/* ---------- Blob material: noise displacement + gradient colour, injected into MeshPhysicalMaterial ---------- */
const U = {
  uTime: { value: 0 }, uAmp: { value: LOOKS[0].amp }, uFreq: { value: LOOKS[0].freq },
  uTwist: { value: LOOKS[0].twist }, uPush: { value: 0 },
  uC1: { value: new THREE.Color(LOOKS[0].c[0]) }, uC2: { value: new THREE.Color(LOOKS[0].c[1]) }, uC3: { value: new THREE.Color(LOOKS[0].c[2]) },
};
// 3D simplex noise: Ashima Arts / Stefan Gustavson (MIT)
const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;
const material = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, roughness: LOOKS[0].rough, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.15,
  iridescence: LOOKS[0].irid, iridescenceIOR: 1.35, iridescenceThicknessRange: [120, 520], envMapIntensity: 1.1,
});
material.onBeforeCompile = shader => {
  Object.assign(shader.uniforms, U);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>
      uniform float uTime, uAmp, uFreq, uTwist, uPush;
      varying float vN;
      ${NOISE}
      vec3 twistY(vec3 p, float k){ float a = p.y * k; float c = cos(a), s = sin(a); return vec3(c*p.x - s*p.z, p.y, s*p.x + c*p.z); }
      float field(vec3 p){
        vec3 q = twistY(p, uTwist);
        return snoise(q * uFreq + vec3(0., 0., uTime)) * (uAmp + uPush)
             + snoise(q * uFreq * 2.3 - vec3(uTime * .6)) * (uAmp + uPush) * .1;
      }
      vec3 displaced(vec3 p){ vec3 n = normalize(p); return p + n * field(p); }`)
    .replace("#include <beginnormal_vertex>", `
      vec3 dPos = displaced(position);
      vec3 t0 = normalize(cross(normal, abs(normal.y) < .99 ? vec3(0.,1.,0.) : vec3(1.,0.,0.)));
      vec3 b0 = normalize(cross(normal, t0));
      float e = .012;
      vec3 dT = displaced(position + t0 * e) - dPos;
      vec3 dB = displaced(position + b0 * e) - dPos;
      vec3 objectNormal = normalize(cross(dT, dB));
      if (dot(objectNormal, normal) < 0.) objectNormal = -objectNormal;
      vN = field(position) / max(uAmp, .01);
      #ifdef USE_TANGENT
        vec3 objectTangent = vec3(tangent.xyz);
      #endif`)
    .replace("#include <begin_vertex>", "vec3 transformed = dPos;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>
      uniform vec3 uC1, uC2, uC3; varying float vN;`)
    .replace("vec4 diffuseColor = vec4( diffuse, opacity );", `
      float k = smoothstep(-.9, .9, vN);
      vec3 grad = mix(uC1, uC2, k);
      float rimK = pow(1. - abs(dot(normalize(vViewPosition), normalize(vNormal))), 2.);
      grad = mix(grad, uC3, clamp(rimK * .9, 0., 1.));
      vec4 diffuseColor = vec4( diffuse * grad, opacity );`);
};
const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 42), material);
const spin = new THREE.Group(); spin.add(blob);
const tilt = new THREE.Group(); tilt.add(spin);
scene.add(tilt);

/* ---------- Layout: blob sits in the right part of the monitor ---------- */
function layout() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, visW = visH * camera.aspect;
  const r = Math.min(visW * 0.17, visH * 0.3);           // on-screen radius of the blob
  tilt.scale.setScalar(r / 1.15);
  tilt.position.set(visW / 2 - r * 1.25 - visW * 0.05, visH * 0.02, 0);
}
new ResizeObserver(layout).observe(wrap);
layout();

/* ---------- Looks: tween every parameter when the niche changes ---------- */
let target = LOOKS[0], current = 0;
const tc1 = new THREE.Color(), tc2 = new THREE.Color(), tc3 = new THREE.Color();
function setLook(i) {
  current = ((i % LOOKS.length) + LOOKS.length) % LOOKS.length;
  target = LOOKS[current];
  tc1.set(target.c[0]); tc2.set(target.c[1]); tc3.set(target.c[2]);
  wrap.style.setProperty("--blob", target.c[0]);
  kick = 1;                                                  // a little "boing" on every change
}
let kick = 0;
setLook(0);
window.addEventListener("rolechange", e => { if (e.detail !== current) setLook(e.detail); });

/* ---------- Interaction ---------- */
const pointer = new THREE.Vector2(-9, -9), ray = new THREE.Raycaster();
const hitSphere = new THREE.Sphere();
let hovered = false, dragging = false, dragX = 0, dragY = 0, moved = 0;
let velY = 0.004, velX = 0, tX = 0, tY = 0, cX = 0, cY = 0, push = 0;
const cv = renderer.domElement;
cv.addEventListener("pointermove", e => {
  const r = cv.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  tX = -pointer.y * 0.25; tY = pointer.x * 0.35;
  const tx = e.clientX - r.left, ty = e.clientY - r.top;
  const flip = tx + 14 + tip.offsetWidth > r.width - 8;
  tip.style.transform = `translate(${flip ? tx - 14 - tip.offsetWidth : tx + 14}px, ${ty + 14}px)`;
  if (dragging) {
    const dx = e.clientX - dragX, dy = e.clientY - dragY; dragX = e.clientX; dragY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    velY = dx * 0.006; velX = dy * 0.006;
  }
});
cv.addEventListener("pointerdown", e => {
  if (!hovered) return;
  dragging = true; moved = 0; dragX = e.clientX; dragY = e.clientY;
  cv.setPointerCapture(e.pointerId); wrap.classList.add("grabbing");
});
cv.addEventListener("pointerup", () => {
  if (!dragging) return;
  dragging = false; wrap.classList.remove("grabbing");
  if (moved < 6) {                                           // a click, not a drag: next niche
    const next = (current + 1) % LOOKS.length;
    setLook(next);
    window.__setRole && window.__setRole(next);
  }
});
cv.addEventListener("pointercancel", () => { dragging = false; wrap.classList.remove("grabbing"); });
cv.addEventListener("pointerleave", () => { pointer.set(-9, -9); tX = 0; tY = 0; });
let lastY = scrollY;
addEventListener("scroll", () => { push += Math.min(Math.abs(scrollY - lastY) * 0.002, 0.15); lastY = scrollY; }, { passive: true });

/* ---------- Loop (only while visible) ---------- */
let running = false, raf = 0, last = performance.now(), t = 0;
function frame(now) {
  const dt = Math.min((now - last) / 16.67, 3); last = now;
  const L = 1 - Math.pow(0.94, dt);                          // frame-rate independent easing
  U.uAmp.value += (target.amp - U.uAmp.value) * L;
  U.uFreq.value += (target.freq - U.uFreq.value) * L;
  U.uTwist.value += (target.twist - U.uTwist.value) * L;
  U.uC1.value.lerp(tc1, L); U.uC2.value.lerp(tc2, L); U.uC3.value.lerp(tc3, L);
  material.roughness += (target.rough - material.roughness) * L;
  material.iridescence += (target.irid - material.iridescence) * L;

  // hover ripples, scroll and look-changes give it a squish that settles back
  kick *= Math.pow(0.9, dt);
  push += ((hovered ? 0.12 : 0) + kick * 0.25 - push) * (1 - Math.pow(0.9, dt));
  U.uPush.value = push;
  t += 0.01 * dt * (target.speed + push * 3);
  U.uTime.value = t;

  if (!dragging) { velY += (0.004 - velY) * 0.03 * dt; velX *= Math.pow(0.95, dt); }
  spin.rotation.y += velY * dt; spin.rotation.x += velX * dt;
  cX += (tX - cX) * 0.05 * dt; cY += (tY - cY) * 0.05 * dt;
  tilt.rotation.set(cX, cY, 0);

  // hover = pointer over the blob's sphere (cheap, and stable while it wobbles)
  ray.setFromCamera(pointer, camera);
  tilt.updateMatrixWorld();
  hitSphere.center.setFromMatrixPosition(tilt.matrixWorld);
  hitSphere.radius = tilt.scale.x * 1.05;
  const h = dragging || ray.ray.intersectsSphere(hitSphere);
  if (h !== hovered) { hovered = h; wrap.classList.toggle("pointing", h); tip.classList.toggle("on", h && !dragging); }

  renderer.render(scene, camera);
  if (!wrap.classList.contains("ready")) { wrap.classList.add("ready"); monitor.classList.add("has3d"); }
  if (running) raf = requestAnimationFrame(frame);
}
function start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
function stop() { running = false; cancelAnimationFrame(raf); }
let onScreen = true;
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen && !document.hidden ? start() : stop(); }).observe(monitor);
document.addEventListener("visibilitychange", () => { !document.hidden && onScreen ? start() : stop(); });
start();
