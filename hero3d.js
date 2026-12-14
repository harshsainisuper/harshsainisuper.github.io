/* "Camera buddy": a chunky low-poly movie camera on a tripod in the hero.
   It turns to film your cursor and its record light blinks.
   Click it to take a photo (flash, shutter click, a line of text).
   Loaded lazily by app.js after the page has finished loading, desktop only. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";

const monitor = document.querySelector(".monitor");
if (!monitor) throw new Error("hero3d: no monitor");

/* ---------- DOM ---------- */
const wrap = document.createElement("div");
wrap.className = "hero3d";
wrap.setAttribute("aria-hidden", "true");
const fade = document.createElement("div");
fade.className = "monitor-fade";
const tip = document.createElement("div");
tip.className = "clip-tip mono";
tip.textContent = "Click for a photo · drag to push";
const flash = document.createElement("div");
flash.className = "cam-flash";
monitor.prepend(fade);
monitor.prepend(wrap);
monitor.append(tip);
document.body.append(flash);                       // flash covers the whole screen, above the top bar and timeline

/* ---------- Renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(0, 0.6, 14);
scene.add(new THREE.HemisphereLight(0xffffff, 0x222226, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(-4, 7, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(512, 512);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 });
scene.add(sun);
const fill = new THREE.DirectionalLight(0xffd2c4, 0.6);
fill.position.set(5, 1, 4);
scene.add(fill);

/* ---------- Materials: flat-shaded greys + one orange accent ---------- */
const flat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .75, metalness: .05, ...extra });
const M = {
  body: flat(0x5a5a62), bodyLight: flat(0x7c7c85), dark: flat(0x26262b), mid: flat(0x3c3c43),
  metal: flat(0x8d8d94, { metalness: .4, roughness: .45 }),
  accent: flat(0xff4d2e, { emissive: 0xff4d2e, emissiveIntensity: .25 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: .08, metalness: .6 }),
  white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  rec: new THREE.MeshStandardMaterial({ color: 0xff4d2e, emissive: 0xff2a10, emissiveIntensity: 2 }),
};
const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
};

/* ---------- Model ---------- */
const buddy = new THREE.Group();          // whole thing, used for layout
const tilt = new THREE.Group();           // placement + scale
tilt.add(buddy);
scene.add(tilt);

// tripod: three splayed legs, centre column, pan head
// topple pivots at the feet, so a push tips the whole camera over around the floor
const FLOOR_Y = -3.2;
const topple = new THREE.Group(); topple.position.y = FLOOR_Y; buddy.add(topple);
const stand = new THREE.Group(); stand.position.y = -FLOOR_Y; topple.add(stand);
const tripod = new THREE.Group();
stand.add(tripod);
const LEG_TOP = new THREE.Vector3(0, -0.85, 0);
for (let i = 0; i < 3; i++) {
  const a = i / 3 * Math.PI * 2 + Math.PI / 6;
  const foot = new THREE.Vector3(Math.cos(a) * 1.15, -3.2, Math.sin(a) * 1.15);
  const len = LEG_TOP.distanceTo(foot);
  const leg = mesh(new THREE.CylinderGeometry(.06, .045, len, 6), M.mid);
  leg.position.copy(LEG_TOP).lerp(foot, .5);
  leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), LEG_TOP.clone().sub(foot).normalize());
  tripod.add(leg);
  tripod.add(mesh(new THREE.CylinderGeometry(.09, .09, .06, 6), M.dark, foot.x, foot.y + .03, foot.z));          // rubber foot
  const clamp = mesh(new THREE.BoxGeometry(.13, .1, .13), M.metal);                                              // leg lock
  clamp.position.copy(LEG_TOP).lerp(foot, .55);
  tripod.add(clamp);
}
tripod.add(mesh(new THREE.CylinderGeometry(.22, .26, .18, 8), M.dark, 0, -0.85, 0));    // spider
tripod.add(mesh(new THREE.CylinderGeometry(.07, .07, .7, 6), M.metal, 0, -0.55, 0));    // column
tripod.add(mesh(new THREE.CylinderGeometry(.2, .22, .12, 8), M.dark, 0, -0.2, 0));      // pan base

// pan (yaw) and tilt (pitch) pivots on top of the tripod
const pan = new THREE.Group(); pan.position.y = -0.12; stand.add(pan);
const pitch = new THREE.Group(); pitch.position.y = 0.12; pan.add(pitch);
const head = new THREE.Group(); pitch.add(head);          // camera body, recoils on a shot
const handle = mesh(new THREE.CylinderGeometry(.04, .04, 1.2, 6).rotateX(Math.PI / 2), M.dark, -.35, -.02, -1.25); // pan handle
handle.rotation.x = -.35;
pan.add(handle);

head.add(mesh(new THREE.BoxGeometry(1.25, .95, 1.7), M.body, 0, .45, -.05));             // main body
head.add(mesh(new THREE.BoxGeometry(1.29, .14, 1.74), M.bodyLight, 0, .02, -.05));       // base plate stripe
head.add(mesh(new THREE.BoxGeometry(.5, .42, .5), M.mid, -.12, .55, -1.05));             // back block
head.add(mesh(new THREE.CylinderGeometry(.16, .2, .38, 8).rotateX(Math.PI / 2), M.dark, -.28, .62, -1.35)); // eyepiece
head.add(mesh(new THREE.BoxGeometry(.24, .5, .9), M.bodyLight, .74, .45, -.05));         // side door
head.add(mesh(new THREE.BoxGeometry(.06, .2, .2), M.metal, .88, .5, .15));               // door latch


// film magazine: two reels on top
const reels = [];
function reel(z, r) {
  const g = new THREE.Group();
  g.position.set(0, .92 + r, z);
  g.rotation.z = Math.PI / 2;                              // axle along x, so the reel faces sideways
  g.add(mesh(new THREE.CylinderGeometry(r, r, .34, 10), M.dark));
  g.add(mesh(new THREE.CylinderGeometry(r * .3, r * .3, .38, 6), M.metal));
  for (let k = 0; k < 3; k++) {                            // spokes on both faces, so the spin reads
    for (const s of [-1, 1]) {
      const spoke = mesh(new THREE.BoxGeometry(r * 1.7, .02, .08), M.bodyLight, 0, s * .175, 0);
      spoke.rotation.y = k * Math.PI / 3;
      g.add(spoke);
    }
  }
  head.add(g); reels.push(g);
}
reel(.38, .42); reel(-.55, .36);

// lens: low-poly barrel, hood, glass "eye" with an iris and a glint
const lens = new THREE.Group(); lens.position.set(0, .45, .8); head.add(lens);
const barrel = new THREE.Group(); lens.add(barrel);          // slides out on hover (zoom)
barrel.add(mesh(new THREE.CylinderGeometry(.42, .42, .3, 10).rotateX(Math.PI / 2), M.mid, 0, 0, .15));
barrel.add(mesh(new THREE.CylinderGeometry(.44, .44, .07, 10).rotateX(Math.PI / 2), M.accent, 0, 0, .3)); // orange focus ring
barrel.add(mesh(new THREE.CylinderGeometry(.38, .38, .35, 10).rotateX(Math.PI / 2), M.dark, 0, 0, .5));
barrel.add(mesh(new THREE.CylinderGeometry(.52, .4, .22, 10, 1, true).rotateX(Math.PI / 2), M.dark, 0, 0, .76)); // hood
barrel.add(mesh(new THREE.CircleGeometry(.36, 20), M.glass, 0, 0, .68));
const iris = mesh(new THREE.CircleGeometry(.17, 14), new THREE.MeshBasicMaterial({ color: 0x000000 }), 0, 0, .685); barrel.add(iris);
barrel.add(mesh(new THREE.CircleGeometry(.07, 10), M.white, -.13, .14, .69));
barrel.add(mesh(new THREE.CircleGeometry(.03, 8), M.white, .12, -.1, .69));

// record light on the front of the body
const rec = mesh(new THREE.SphereGeometry(.07, 8, 6), M.rec, .45, .82, .8);
head.add(rec);

// soft floor shadow
const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: .35 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -3.2; floor.receiveShadow = true;
buddy.add(floor);

buddy.rotation.y = -0.35;                  // three-quarter view by default

/* ---------- Layout: buddy sits in the right part of the monitor ---------- */
const box = new THREE.Box3(), size = new THREE.Vector3();
// framing state: fitK < 1 = zoomed out, offX/offY = slid sideways, to keep a fallen camera in frame
let baseS = 1, fitK = 1, offX = 0, offY = 0, visW = 1, visH = 1;
const basePos = new THREE.Vector3();
function layout() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  visW = visH * camera.aspect;
  buddy.remove(floor);                                     // measure the model, not the shadow plane
  tilt.position.set(0, 0, 0); tilt.scale.setScalar(1);
  tilt.updateMatrixWorld(true);
  box.setFromObject(buddy); box.getSize(size);
  buddy.add(floor);
  const s = Math.min(visW * 0.3 / size.x, visH * 0.62 / size.y);
  baseS = s;
  tilt.scale.setScalar(baseS * fitK);
  const cx = (box.max.x + box.min.x) / 2, cy = (box.max.y + box.min.y) / 2;
  tilt.position.set(visW * 0.27 - cx * s, camera.position.y - cy * s - visH * 0.02, 0);
  basePos.copy(tilt.position); tilt.position.x += offX; tilt.position.y += offY;
}
new ResizeObserver(layout).observe(wrap);
layout();

/* ---------- Aiming: the lens follows the cursor anywhere on the page ---------- */
const ndc = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -4);   // the plane z = 4, between buddy and viewer
const aimPoint = new THREE.Vector3(), local = new THREE.Vector3(), headOff = new THREE.Vector3(0, .57, 0);
let hasPointer = false, lastMove = 0;
let yaw = 0, pit = 0, tYaw = 0, tPit = 0;
addEventListener("pointermove", e => {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  hasPointer = true; lastMove = performance.now();
  const tx = e.clientX - r.left, ty = e.clientY - r.top;
  const flip = tx + 14 + tip.offsetWidth > r.width - 8;
  tip.style.transform = `translate(${flip ? tx - 14 - tip.offsetWidth : tx + 14}px, ${ty + 14}px)`;
}, { passive: true });
document.addEventListener("pointerleave", () => { hasPointer = false; });

/* ---------- Click: take a photo ---------- */
const LINES = ["Say cheese.", "Got your good side.", "That's a keeper.", "One more for safety.", "Perfect. Moving on to the edit.", "Nice. Very main character."];
let shot = 0, lineI = 0, audio, toastT;
function shutter() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime;
    for (const [at, dur, gain] of [[0, .03, .5], [.07, .045, .35]]) {          // two short mechanical clicks
      const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const src = audio.createBufferSource(); src.buffer = buf;
      const f = audio.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = .8;
      const g = audio.createGain(); g.gain.value = gain;
      src.connect(f).connect(g).connect(audio.destination);
      src.start(t0 + at);
    }
  } catch { /* sound is optional */ }
}
function takePhoto() {
  shot = 1;
  shutter();
  flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
  const t = document.getElementById("toast");
  if (t) {
    t.textContent = LINES[lineI++ % LINES.length];
    t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1600);
  }
}
/* ---------- Push: drag the camera to tip it over ---------- */
// fall angle th around a horizontal axis, angular speed om (radians per 60fps frame)
const FALL = { state: "up", th: 0, om: 0, timer: 0, axis: new THREE.Vector3(0, 0, 1), thudded: false };
const LIE = 1.36;                               // resting angle once it's on the floor
const Y = new THREE.Vector3(0, 1, 0);
const OUCH = ["Ouch.", "Hey! I was filming.", "Okay, okay, I'm up.", "That's going in the blooper reel.", "Unsteady cam."];
let ouchI = 0;
function say(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1600);
}
function thud(strength) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const dur = .18, buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
    const src = audio.createBufferSource(); src.buffer = buf;
    const f = audio.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 220;
    const g = audio.createGain(); g.gain.value = Math.min(1.6, .5 + strength * 8);
    src.connect(f).connect(g).connect(audio.destination); src.start();
  } catch { /* sound is optional */ }
}
function push(dx, dy) {
  if (FALL.state !== "up") return;
  // the screen drag direction becomes the fall direction (right = falls right, down = falls towards you)
  // sideways pushes also tip it away from you, and there's less room on the right, so it lands in frame
  const dir = new THREE.Vector3(dx > 0 ? dx * .4 : dx * .8, 0, dy * .8 - Math.abs(dx) * .55);
  const len = Math.hypot(dx, dy);
  if (!len) return;
  dir.normalize();
  FALL.axis.set(dir.z, 0, -dir.x).applyAxisAngle(Y, -buddy.rotation.y).normalize();   // tip axis in buddy space
  FALL.om = Math.min(.09, len * .0009);
  FALL.thudded = false;
  if (len > 45) FALL.state = "falling";                                              // small nudge = just a wobble
}

let hovered = false, downAt = null;
const cv = renderer.domElement;
cv.addEventListener("pointerdown", e => {
  if (!hovered) return;
  e.preventDefault();                                   // no text selection while dragging
  downAt = [e.clientX, e.clientY];
  wrap.classList.add("grabbing");
});
addEventListener("pointerup", e => {
  if (!downAt) return;
  const dx = e.clientX - downAt[0], dy = e.clientY - downAt[1];
  downAt = null; wrap.classList.remove("grabbing");
  if (Math.hypot(dx, dy) < 6) { if (hovered && FALL.state === "up") takePhoto(); }
  else push(dx, dy);
});

function stepFall(dt) {
  const F = FALL;
  if (F.state === "falling") {
    F.om += .0028 * Math.sin(Math.max(F.th, .05)) * dt;          // gravity: tips faster the further it leans
    F.th += F.om * dt;
    if (F.th >= LIE) {
      F.th = LIE;
      if (!F.thudded) { thud(F.om); F.thudded = true; bump = 1; }
      if (F.om > .012) F.om = -F.om * .32;                         // bounce
      else { F.om = 0; F.state = "down"; F.timer = 0; say(OUCH[ouchI++ % OUCH.length]); }
    }
  } else if (F.state === "down") {
    F.timer += dt / 60;
    if (F.timer > 1.8) F.state = "rising";
  } else {                                                          // up or rising: springy return to upright
    F.om += (-.022 * F.th - .13 * F.om) * dt;
    F.th += F.om * dt;
    if (F.state === "rising" && Math.abs(F.th) < .003 && Math.abs(F.om) < .002) F.state = "up";
  }
  topple.quaternion.setFromAxisAngle(F.axis, F.th);
}
let bump = 0;


/* ---------- Framing: keep a tipping / fallen camera fully inside the hero ----------
   First slide the view (like a camera operator panning), and only zoom out if it still doesn't fit. */
const partBox = new THREE.Box3(), corner = new THREE.Vector3();
const parts = []; stand.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); parts.push(o); } });
const LIM = .94;                                            // small margin from the frame edge
function screenBounds() {                                    // tight NDC bounds of every part of camera + tripod
  tilt.updateMatrixWorld(true);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const m of parts) {
    partBox.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? partBox.max.x : partBox.min.x, i & 2 ? partBox.max.y : partBox.min.y, i & 4 ? partBox.max.z : partBox.min.z).project(camera);
      x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y);
    }
  }
  return { x0, x1, y0, y1 };
}
function frameFallen(ease) {
  let tK = 1, tX = 0, tY = 0;
  if (FALL.state !== "up") {
    const b = screenBounds();
    // zoom out only if it's wider/taller than the frame
    tK = Math.min(1, fitK * Math.min(2 * LIM / (b.x1 - b.x0), 2 * LIM / (b.y1 - b.y0)));
    // then slide it back inside (NDC -> world: half the visible size per unit)
    const sx = b.x1 > LIM ? LIM - b.x1 : b.x0 < -LIM ? -LIM - b.x0 : 0;
    const sy = b.y1 > LIM ? LIM - b.y1 : b.y0 < -LIM ? -LIM - b.y0 : 0;
    tX = offX + sx * visW / 2; tY = offY + sy * visH / 2;
  }
  const k = FALL.state === "up" ? ease(.06) : ease(.3);     // follow the fall quickly, settle back gently
  fitK += (tK - fitK) * k; offX += (tX - offX) * k; offY += (tY - offY) * k;
  tilt.scale.setScalar(baseS * fitK);
  tilt.position.set(basePos.x + offX, basePos.y + offY, 0);
}

/* ---------- Loop (only while visible) ---------- */
let running = false, raf = 0, last = performance.now(), t = 0;
const hitBox = new THREE.Box3();
// the head's bounds in its own space, measured once (the hover test then just transforms it)
head.updateMatrixWorld(true);
const headBox = new THREE.Box3().setFromObject(head).applyMatrix4(head.matrixWorld.clone().invert()).expandByScalar(.05);
function frame(now) {
  const dt = Math.min((now - last) / 16.67, 3); last = now; t += dt / 60;
  const ease = k => 1 - Math.pow(1 - k, dt);

  // where to look: the cursor, or a lazy look-around once it has been still for a while
  tilt.updateMatrixWorld(true);
  const idle = !hasPointer || now - lastMove > 4000;
  if (!idle) {
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(aimPlane, aimPoint)) {
      local.copy(aimPoint); buddy.worldToLocal(local);
      local.sub(pan.position).sub(headOff);
      tYaw = THREE.MathUtils.clamp(Math.atan2(local.x, local.z), -1.3, 1.3);
      tPit = THREE.MathUtils.clamp(-Math.atan2(local.y, Math.hypot(local.x, local.z)), -.55, .5);
    }
  } else {
    tYaw = Math.sin(t * .35) * .7 + .35;
    tPit = Math.sin(t * .5) * .12;
  }
  if (FALL.state !== "up") { tYaw = Math.sin(t * 9) * .15 * (FALL.state === "down"); tPit = -.2; }   // dazed
  yaw += (tYaw - yaw) * ease(.08); pit += (tPit - pit) * ease(.08);
  pan.rotation.y = yaw; pitch.rotation.x = pit;

  // hover: pointer on the camera head? the lens zooms out and the iris focuses
  head.updateMatrixWorld(true);
  hitBox.copy(headBox).applyMatrix4(head.matrixWorld);
  ray.setFromCamera(ndc, camera);
  const h = hasPointer && ray.ray.intersectsBox(hitBox);
  if (h !== hovered) { hovered = h; wrap.classList.toggle("pointing", h); tip.classList.toggle("on", h); }
  barrel.position.z += ((hovered ? .18 : 0) - barrel.position.z) * ease(.15);
  const irisS = hovered ? .7 : 1;
  if (shot > 0) {                                                          // shot: recoil + iris snap
    shot = Math.max(0, shot - .045 * dt);
    const k = Math.sin(shot * Math.PI);
    head.position.z = -k * .12; head.rotation.x = -k * .06;
    iris.scale.setScalar(.3 + (1 - shot) * .7 * irisS);
  } else {
    iris.scale.setScalar(iris.scale.x + (irisS - iris.scale.x) * ease(.15));
  }

  // reels roll like wheels around their axle (rotation.x = the axle once the reel is turned on its side),
  // record light blinks, the whole buddy breathes a little
  reels.forEach((r, i) => r.rotation.x += (i ? .045 : .035) * dt * (hovered ? 2.5 : 1));
  const on = Math.floor(t * 1.4) % 2 === 0;
  M.rec.emissiveIntensity = on ? 2.2 : .15;
  stepFall(dt);
  if (FALL.state !== "up" || fitK < .999 || Math.abs(offX) + Math.abs(offY) > .002) frameFallen(ease);
  bump *= Math.pow(.85, dt);
  buddy.position.y = Math.sin(t * 1.6) * .03 * (FALL.state === "up") + Math.sin(bump * 12) * bump * .08;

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
