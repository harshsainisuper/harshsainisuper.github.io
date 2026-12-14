/* 3D clip carousel for the hero "monitor".
   Loaded lazily by app.js after the page has finished loading, desktop only.
   Uses the real video thumbnails; drag to spin, hover to lift, click to play. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";

const monitor = document.querySelector(".monitor");
const VIDEOS = window.__VIDEOS || [];
const COLORS = { gaming: 0x2dd4bf, talking: 0xf5b83d, reaction: 0xff6fae };
if (!monitor || !VIDEOS.length) throw new Error("hero3d: nothing to show");

/* ---------- DOM ---------- */
const wrap = document.createElement("div");
wrap.className = "hero3d";
wrap.setAttribute("aria-hidden", "true");
const fade = document.createElement("div");
fade.className = "monitor-fade";
const tip = document.createElement("div");
tip.className = "clip-tip mono";
monitor.prepend(fade);
monitor.prepend(wrap);
monitor.appendChild(tip);

/* ---------- Renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x111317, 8, 15);
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
camera.position.set(0, 0, 10.5);

/* rounded-corner alpha mask shared by every card */
function roundedMask(w, h, r) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(0, 0, w, h, r); g.fill();
  const t = new THREE.CanvasTexture(c);
  return t;
}
const maskImg = roundedMask(320, 180, 16);
const maskFrame = roundedMask(336, 196, 22);

/* ---------- Ring of clips ---------- */
const ring = new THREE.Group();
const tilt = new THREE.Group();
tilt.add(ring);
scene.add(tilt);

const clips = [0,7,16,1,8,18,2,9,17,3,10,19].map(i => VIDEOS[i]).filter(Boolean);
const N = clips.length, R = 3.1, W = 1.6, H = 0.9, TILT = 0.42;
const loader = new THREE.TextureLoader();
loader.setCrossOrigin("anonymous");
const frameGeo = new THREE.PlaneGeometry(W * 1.05, H * 1.09);
const imgGeo = new THREE.PlaneGeometry(W, H);
const hitTargets = [];

clips.forEach(([id, title, channel, folder, start], i) => {
  const a = (i / N) * Math.PI * 2;
  const card = new THREE.Group();
  card.position.set(Math.sin(a) * R, Math.sin(a * 3) * 0.28, Math.cos(a) * R);
  card.rotation.y = a;

  const col = COLORS[folder] || 0xffffff;
  const frame = new THREE.Mesh(frameGeo, new THREE.MeshBasicMaterial({
    color: col, alphaMap: maskFrame, transparent: true, fog: true,
  }));
  // back of the card: a faint tint of its folder colour instead of a dark slab
  const back = new THREE.Mesh(frameGeo, new THREE.MeshBasicMaterial({
    color: col, alphaMap: maskFrame, transparent: true, opacity: 0.16, depthWrite: false, fog: true,
  }));
  back.rotation.y = Math.PI;
  card.add(back);
  const img = new THREE.Mesh(imgGeo, new THREE.MeshBasicMaterial({
    color: 0x222222, alphaMap: maskImg, transparent: true, fog: true,
  }));
  img.position.z = 0.004;
  loader.load(`https://i.ytimg.com/vi/${id}/mqdefault.jpg`, tex => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    img.material.map = tex; img.material.color.set(0xffffff); img.material.needsUpdate = true;
  });
  img.userData = { id, title, channel, start: start || 0, card };
  card.userData = { base: card.position.clone(), lift: 0 };
  card.add(frame, img);
  ring.add(card);
  hitTargets.push(img);
});

/* drifting dust for depth */
{
  const n = 260, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - .5) * 16;
    pos[i * 3 + 1] = (Math.random() - .5) * 9;
    pos[i * 3 + 2] = (Math.random() - .5) * 10;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xff6a4d, size: 0.03, transparent: true, opacity: .55, fog: true }));
  dust.name = "dust";
  scene.add(dust);
}

/* ---------- Layout ---------- */
function layout() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  // size the ring to the right ~45% of the monitor so the headline keeps the left side
  const visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const visibleW = visibleH * camera.aspect;
  const ringW = 2 * R + W * 1.2;                         // widest extent incl. the front card's perspective
  const ringH = 2 * R * Math.sin(TILT) + H * 1.6;        // how tall the tilted ellipse looks
  const s = Math.min((visibleW * 0.47) / ringW, (visibleH * 0.78) / ringH, 1.2);
  tilt.scale.setScalar(s);
  tilt.position.x = visibleW / 2 - (ringW * s) / 2 - visibleW * 0.025;
  tilt.position.y = visibleH * 0.05;
}
new ResizeObserver(layout).observe(wrap);
layout();

/* ---------- Interaction ---------- */
const pointer = new THREE.Vector2(-9, -9);
const ray = new THREE.Raycaster();
let hovered = null;
let vel = 0.0022;              // radians per frame
const BASE = 0.0022;
let dragging = false, dragX = 0, moved = 0;
let tiltX = TILT, tiltY = 0, tTiltX = TILT, tTiltY = 0;

function setPointer(e) {
  const r = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  tTiltX = TILT - pointer.y * 0.14;
  tTiltY = pointer.x * 0.18;
  const tx = e.clientX - r.left, ty = e.clientY - r.top;
  const flip = tx + 14 + tip.offsetWidth > r.width - 8;           // keep the tooltip inside the monitor
  tip.style.transform = `translate(${flip ? tx - 14 - tip.offsetWidth : tx + 14}px, ${ty + 14}px)`;
}
const cv = renderer.domElement;
cv.addEventListener("pointermove", e => {
  setPointer(e);
  if (dragging) {
    const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx);
    vel = dx * 0.0032;
  }
});
cv.addEventListener("pointerdown", e => {
  dragging = true; moved = 0; dragX = e.clientX;
  cv.setPointerCapture(e.pointerId); wrap.classList.add("grabbing");
});
const endDrag = () => { dragging = false; wrap.classList.remove("grabbing"); };
cv.addEventListener("pointerup", e => {
  endDrag();
  if (moved < 6 && hovered && window.openVideo) {
    const d = hovered.userData;
    window.openVideo(d.id, d.start, d.title);
  }
});
cv.addEventListener("pointercancel", endDrag);
cv.addEventListener("pointerleave", () => { pointer.set(-9, -9); tTiltX = TILT; tTiltY = 0; });

// scrolling gives the ring a kick
let lastY = scrollY;
addEventListener("scroll", () => { vel += (scrollY - lastY) * 0.00012; lastY = scrollY; }, { passive: true });

/* ---------- Loop (only while visible) ---------- */
let running = false, raf = 0, last = performance.now();
const dust = scene.getObjectByName("dust");
function frame(now) {
  const dt = Math.min((now - last) / 16.67, 3); last = now;
  if (!dragging) vel += (BASE - vel) * 0.03 * dt;          // ease back to idle spin
  ring.rotation.y += vel * dt;
  tiltX += (tTiltX - tiltX) * 0.06 * dt;
  tiltY += (tTiltY - tiltY) * 0.06 * dt;
  tilt.rotation.set(tiltX, tiltY, -0.1);
  dust.rotation.y += 0.0004 * dt;

  // hover: pick the front-most card under the pointer
  ray.setFromCamera(pointer, camera);
  const hit = dragging ? null : ray.intersectObjects(hitTargets, false).find(h => h.face && h.object.getWorldDirection(new THREE.Vector3()).z > -0.2);
  const now_h = hit ? hit.object : null;
  if (now_h !== hovered) {
    hovered = now_h;
    wrap.classList.toggle("pointing", !!hovered);
    if (hovered) { tip.textContent = `▶ ${hovered.userData.title}`; tip.classList.add("on"); }
    else tip.classList.remove("on");
  }
  ring.children.forEach(card => {
    const target = hovered && hovered.userData.card === card ? 1 : 0;
    card.userData.lift += (target - card.userData.lift) * 0.15 * dt;
    const s = 1 + card.userData.lift * 0.16;
    card.scale.setScalar(s);
    const b = card.userData.base;
    card.position.set(b.x * (1 + card.userData.lift * 0.1), b.y, b.z * (1 + card.userData.lift * 0.1));
  });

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
