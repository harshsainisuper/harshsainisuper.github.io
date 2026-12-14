/* 3D film reel for the hero "monitor".
   A reel on the right unspools a 35mm strip whose frames are the real video thumbnails.
   The film runs continuously; drag to scrub it, hover to slow it and see the title, click to play.
   Loaded lazily by app.js after the page has finished loading, desktop only. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";

const monitor = document.querySelector(".monitor");
const VIDEOS = window.__VIDEOS || [];
if (!monitor || !VIDEOS.length) throw new Error("hero3d: nothing to show");
const FOLDER_COL = { gaming: "#8b8f98", talking: "#8b8f98", reaction: "#8b8f98" };   // minimal: one neutral tag colour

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
scene.fog = new THREE.Fog(0x111317, 9, 17);
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
camera.position.set(0, 0, 11);

/* ---------- Film strip texture: motion-picture layout ----------
   u runs along the strip (one frame after another), v runs across it.
   Each picture is drawn turned 90° so it reads upright once the strip hangs vertically. */
const clips = [0, 7, 16, 1, 8, 18, 2, 9, 17, 3, 10, 19, 4, 12].map(i => VIDEOS[i]).filter(Boolean);
const NF = clips.length;
const IMG_W = 256, IMG_H = 144, GAP = 18, BAND = 30;
const FW = IMG_H + GAP;                 // px along the strip per frame
const FH = IMG_W + BAND * 2;            // px across the strip
const atlas = document.createElement("canvas");
atlas.width = FW * NF; atlas.height = FH;
const g = atlas.getContext("2d");
const filmTex = new THREE.CanvasTexture(atlas);
filmTex.colorSpace = THREE.SRGBColorSpace;
filmTex.wrapS = THREE.RepeatWrapping;
filmTex.anisotropy = 8;

function drawBase() {
  g.clearRect(0, 0, atlas.width, FH);
  g.fillStyle = "#0b0b0d";
  g.fillRect(0, 0, atlas.width, FH);
  // sprocket holes: punched out to transparent
  g.globalCompositeOperation = "destination-out";
  const hw = 13, hh = 16, step = FW / 4;              // 4 perforations per frame, like 35mm
  for (let x = (step - hw) / 2; x < atlas.width; x += step) {
    g.beginPath(); g.roundRect(x, (BAND - hh) / 2, hw, hh, 3); g.fill();
    g.beginPath(); g.roundRect(x, FH - BAND + (BAND - hh) / 2, hw, hh, 3); g.fill();
  }
  g.globalCompositeOperation = "source-over";
  clips.forEach(([, , , folder], i) => {
    const x = i * FW + GAP / 2;
    g.fillStyle = "#1c1e24"; g.fillRect(x, BAND, IMG_H, IMG_W);          // placeholder until the thumb loads
    g.fillStyle = FOLDER_COL[folder] || "#fff";                           // folder colour tag in the edge band
    g.fillRect(x, FH - 4, 34, 3);
  });
}
drawBase();
function drawPicture(img, i) {
  const cx = i * FW + GAP / 2 + IMG_H / 2, cy = BAND + IMG_W / 2;
  g.save(); g.translate(cx, cy); g.rotate(ROT);
  g.drawImage(img, -IMG_W / 2, -IMG_H / 2, IMG_W, IMG_H);
  g.restore();
}
const ROT = Math.PI / 2;                 // strip u maps to screen "up" when hanging, so pre-rotate the picture
clips.forEach(([id], i) => {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => { drawPicture(img, i); filmTex.needsUpdate = true; };
  img.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
});

/* ---------- Path: wound round the reel, then dropping off its left side and curling towards you ---------- */
const R = 1.35;                         // reel radius (outer film layer)
const SH = 0.95;                        // film strip width (world units)
const FL = SH * (FW / FH);              // world length of one frame
/* Like a real reel: the film's width runs along the reel's axle, and it leaves the reel
   tangentially, straight down off the front edge, with no twist at the exit.
   Lower down the hanging tail turns gently to face the viewer. */
const AXIS = new THREE.Vector3(0.52, 0.06, 0.85).normalize();       // reel axle: face turned towards the viewer
const UP = new THREE.Vector3(0, 1, 0).sub(AXIS.clone().multiplyScalar(AXIS.y)).normalize();
const FRONT = new THREE.Vector3().crossVectors(UP, AXIS).normalize(); // in the reel plane, towards the camera
if (FRONT.z < 0) FRONT.negate();
const REEL_Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), AXIS);
const pts = [], wid = [];               // position + "width direction" per sample
const TURNS = 0.97;                     // just under one wrap, so the inner end never meets the exit
{
  const n = 260;
  for (let i = 0; i <= n; i++) {        // wound round the reel, spiralling out to the exit point
    const t = i / n, th = TURNS * Math.PI * 2 * (1 - t);      // th -> 0 = front edge of the reel
    const r = R - 0.07 * (1 - t);
    pts.push(FRONT.clone().multiplyScalar(Math.cos(th) * r).addScaledVector(UP, Math.sin(th) * r));
    wid.push(AXIS.clone());
  }
  // straight down off the front edge, then curling gently forward
  const E = pts[pts.length - 1].clone();
  const curve = new THREE.CubicBezierCurve3(
    E, E.clone().addScaledVector(UP, -1.4),
    E.clone().addScaledVector(UP, -2.7).add(new THREE.Vector3(0, 0, 0.9)),
    E.clone().addScaledVector(UP, -4.6).add(new THREE.Vector3(-0.2, 0, 2.3)));
  const FACE = new THREE.Vector3(1, 0, -0.12).normalize();           // width that faces the camera
  const m = 220;
  for (let i = 1; i <= m; i++) {
    const t = i / m, p = curve.getPoint(t), T = curve.getTangent(t);
    const k = THREE.MathUtils.smootherstep(t, 0.3, 0.95);    // slow, late turn: no corkscrew near the reel
    const w = AXIS.clone().lerp(FACE, k);
    w.sub(T.clone().multiplyScalar(w.dot(T))).normalize();
    pts.push(p); wid.push(w);
  }
}
// arc length -> texture u (u decreases along the path so frames read left-to-right once facing you)
const sArr = [0];
for (let i = 1; i < pts.length; i++) sArr.push(sArr[i - 1] + pts[i].distanceTo(pts[i - 1]));
const U_PER_LEN = 1 / (FL * NF);

const pos = new Float32Array(pts.length * 2 * 3), uv = new Float32Array(pts.length * 2 * 2), idx = [];
pts.forEach((p, i) => {
  const w = wid[i].clone().multiplyScalar(SH / 2), u = -sArr[i] * U_PER_LEN;
  pos.set([p.x + w.x, p.y + w.y, p.z + w.z, p.x - w.x, p.y - w.y, p.z - w.z], i * 6);
  uv.set([u, 0, u, 1], i * 4);           // v=0 on the +width edge: keeps pictures un-mirrored when hanging
  if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
});
const filmGeo = new THREE.BufferGeometry();
filmGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
filmGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
filmGeo.setIndex(idx);
const film = new THREE.Mesh(filmGeo, new THREE.MeshBasicMaterial({
  map: filmTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, fog: true,
}));

/* ---------- The reel: back flange with cut-outs, hub and spokes ---------- */
const reelPose = new THREE.Group();
reelPose.quaternion.copy(REEL_Q);
const reel = new THREE.Group();          // spins inside its pose
reelPose.add(reel);
{
  const metal = new THREE.MeshBasicMaterial({ color: 0x2b2f38, fog: true, side: THREE.DoubleSide });
  const rim = new THREE.MeshBasicMaterial({ color: 0xff4d2e, fog: true, side: THREE.DoubleSide });
  const shape = new THREE.Shape(); shape.absarc(0, 0, R + 0.32, 0, Math.PI * 2, false);
  for (let k = 0; k < 3; k++) {                       // three classic window cut-outs
    const a = k * (Math.PI * 2 / 3) + Math.PI / 2, h = new THREE.Path();
    h.absarc(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, R * 0.3, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  const hub = new THREE.Path(); hub.absarc(0, 0, 0.09, 0, Math.PI * 2, true); shape.holes.push(hub);
  const flange = new THREE.Mesh(new THREE.ShapeGeometry(shape, 48), metal);
  flange.position.z = -SH / 2 - 0.04;
  const ring = new THREE.Mesh(new THREE.RingGeometry(R + 0.29, R + 0.34, 64), rim);
  ring.position.z = -SH / 2 - 0.03;
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, SH + 0.06, 32, 1, true), metal);
  core.rotation.x = Math.PI / 2;
  reel.add(flange, ring, core);
  for (let k = 0; k < 3; k++) {                       // spokes from hub to the wound film
    const sp = new THREE.Mesh(new THREE.BoxGeometry(R - 0.36, 0.07, SH * 0.9), metal);
    const a = k * (Math.PI * 2 / 3) - Math.PI / 6;
    sp.position.set(Math.cos(a) * (0.3 + (R - 0.36) / 2), Math.sin(a) * (0.3 + (R - 0.36) / 2), 0);
    sp.rotation.z = a;
    reel.add(sp);
  }
}

const rig = new THREE.Group();     // reel + film
rig.add(reelPose, film);
const tilt = new THREE.Group();    // mouse parallax on top of the pose
tilt.add(rig);
scene.add(tilt);

/* drifting dust for depth */
{
  const n = 240, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 18; p[i * 3 + 1] = (Math.random() - .5) * 10; p[i * 3 + 2] = (Math.random() - .5) * 10; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.025, transparent: true, opacity: .2, fog: true }));
  dust.name = "dust"; scene.add(dust);
}

/* ---------- Layout: fit the rig into the right part of the monitor ---------- */
const box = new THREE.Box3(), size = new THREE.Vector3(), center = new THREE.Vector3();
function layout() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, visW = visH * camera.aspect;
  // measure the rig un-tilted (refresh matrices first, or a stale parent transform skews the box)
  tilt.scale.setScalar(1); tilt.position.set(0, 0, 0); tilt.rotation.set(0, 0, 0);
  tilt.updateMatrixWorld(true);
  box.setFromObject(rig); box.getSize(size); box.getCenter(center);
  // the film tail runs off the bottom edge on purpose, so fit on the reel's width and the upper part
  const s = Math.min((visW * 0.42) / size.x, (visH * 0.95) / size.y, 1.25);
  tilt.scale.setScalar(s);
  tilt.position.x = visW / 2 - visW * 0.05 - box.max.x * s;
  tilt.position.y = visH / 2 - visH * 0.08 - box.max.y * s;   // the loop re-applies the mouse tilt
}
new ResizeObserver(layout).observe(wrap);
layout();

/* ---------- Interaction ---------- */
const pointer = new THREE.Vector2(-9, -9);
const ray = new THREE.Raycaster();
const BASE = 0.012;                 // film speed, world units per frame
let speed = BASE, hovered = -1;
let dragging = false, dragX = 0, moved = 0;
let tX = 0, tY = 0, cX = 0, cY = 0;

const cv = renderer.domElement;
function setPointer(e) {
  const r = cv.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  tX = -pointer.y * 0.1; tY = pointer.x * 0.16;
  const tx = e.clientX - r.left, ty = e.clientY - r.top;
  const flip = tx + 14 + tip.offsetWidth > r.width - 8;
  tip.style.transform = `translate(${flip ? tx - 14 - tip.offsetWidth : tx + 14}px, ${ty + 14}px)`;
}
cv.addEventListener("pointermove", e => {
  setPointer(e);
  if (dragging) { const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx); speed = -dx * 0.02; }
});
cv.addEventListener("pointerdown", e => { dragging = true; moved = 0; dragX = e.clientX; cv.setPointerCapture(e.pointerId); wrap.classList.add("grabbing"); });
const endDrag = () => { dragging = false; wrap.classList.remove("grabbing"); };
cv.addEventListener("pointerup", () => {
  endDrag();
  if (moved < 6 && hovered >= 0 && window.openVideo) {
    const [id, title, , , start] = clips[hovered];
    window.openVideo(id, start || 0, title);
  }
});
cv.addEventListener("pointercancel", endDrag);
cv.addEventListener("pointerleave", () => { pointer.set(-9, -9); tX = 0; tY = 0; });
let lastY = scrollY;
addEventListener("scroll", () => { speed += (scrollY - lastY) * 0.0006; lastY = scrollY; }, { passive: true });

// which frame is under the pointer? uv.x + texture offset gives the place in the strip
function frameAt(hit) {
  if (!hit || !hit.uv) return -1;
  const a = THREE.MathUtils.euclideanModulo(hit.uv.x + filmTex.offset.x, 1) * NF;
  const i = Math.floor(a), fx = (a - i) * FW, fy = (1 - hit.uv.y) * FH;
  return fx > GAP / 2 && fx < GAP / 2 + IMG_H && fy > BAND && fy < BAND + IMG_W ? i % NF : -1;
}

/* ---------- Loop (only while visible) ---------- */
let running = false, raf = 0, last = performance.now();
const dust = scene.getObjectByName("dust");
function frame(now) {
  const dt = Math.min((now - last) / 16.67, 3); last = now;
  const target = hovered >= 0 ? 0 : BASE;                          // hold still while aiming at a frame
  if (!dragging) speed += (target - speed) * (hovered >= 0 ? 0.2 : 0.05) * dt;
  filmTex.offset.x += speed * U_PER_LEN * dt;                         // film travels off the reel
  reel.rotation.z += (speed / R) * dt;                                // reel turns to match
  cX += (tX - cX) * 0.06 * dt; cY += (tY - cY) * 0.06 * dt;
  tilt.rotation.set(cX, cY, 0);
  dust.rotation.y += 0.0004 * dt;

  ray.setFromCamera(pointer, camera);
  const f = dragging ? -1 : frameAt(ray.intersectObject(film, false)[0]);
  if (f !== hovered) {
    hovered = f;
    wrap.classList.toggle("pointing", f >= 0);
    if (f >= 0) { tip.textContent = `▶ ${clips[f][1]}`; tip.classList.add("on"); } else tip.classList.remove("on");
  }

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
