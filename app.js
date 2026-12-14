/* =====================================================================
   EDIT THESE: your public contact details.
   Leave a value as "" to hide that link.
   ===================================================================== */
const CONFIG = {
  email:     "harsh.videoeditor@gmail.com",
  linkedin:  "",   // e.g. "https://www.linkedin.com/in/your-handle"
  x:         "",   // e.g. "https://x.com/your-handle"
  instagram: "",   // e.g. "https://instagram.com/your-handle"
};

/* Work: YouTube id, title, channel, folder, optional start second */
const VIDEOS = [
  ["KsihgekAsc0","I secretly used INFINITE CPS in Roblox Bedwars..","TanqR","gaming",16],
  ["PQsR6-F6Fv8","Becoming SABO in 24 Hours (Blox Fruits)","imFiji","gaming"],
  ["Zda4_JyHsKg","The NEW egg launcher is OVERPOWERED in Roblox Bedwars..","TanqR","gaming",5],
  ["o_Gbj5gcwjc","1 Venom vs 8 Buddhas! [Blox Fruits]","WinterKloudz","gaming",3],
  ["uwbj78wS7Yg","Is Genn Greymane Still BROKEN?","Rarran","gaming",1516],
  ["h6y0ylYbcfg","Completing The Most EXTREME Dares in Blox Fruits","WinterKloudz","gaming"],
  ["sAZSkZqeGLY","Shapeshifter Hearthstone Class Preview","Rarran","gaming"],
  ["z3i8FccyJg0","GPT 4: The CRAZIEST 10 Examples (so far)","David Paykin","talking"],
  ["HTI5tGhrydU","5 BEST Fidelity Index Funds To Buy And Hold For LIFE","Darius Jamal","talking"],
  ["VACrYjxsdYw","How to Invest Your First $1000 (Full Guide for Beginners)","Darius Jamal","talking"],
  ["gRP3V2sz-M8","BYE Midjourney! 7 Best FREE AI Art Generator Alternatives","David Paykin","talking"],
  ["u52loCFjocY","Do THIS To Get A Perfect Credit Score For FREE","Darius Jamal","talking"],
  ["qET_ZhEDcLg","5 Simple Tricks To Skyrocket Your Home's Sale!","Living in Luzerne County","talking",11],
  ["I3ATs4kmoG4","Low Mortgage Rates Don't Guarantee An Easy Home Buying Process!","Living in Luzerne County","talking",3],
  ["HomxqV_3h6k","The secret to preparing your house for market","Living in Luzerne County","talking",22],
  ["7KXlJ1SllJo","Discover the Ultimate Gifts for Homeowners to Save Big","Living in Luzerne County","talking",5],
  ["m4VEMlChHoY","This. Is. CINEMA!! 🔥 RRR Reaction (Telugu)","YaBoyRoshi","reaction"],
  ["KBjqP4vMBtM","BLACK | Bleach TYBW Ep 25-26 Reaction","YaBoyRoshi","reaction"],
  ["u1-cLxEj1Uo","Moments Of Instant Regret Caught On Camera!","ReactionHacks","reaction"],
  ["xsf9B97DleI","SMARTEST People On TikTok!","ReactionHacks","reaction"],
  ["KWkFefUhLl4","3D Illusions That Will BLOW Your Mind!","ReactionHacks","reaction"],
  ["8FImcScKki4","Memes only Beat Saber players will understand...","Naysy","reaction"],
];
const FOLDERS = {
  gaming:   {label:"Gaming",       color:"var(--c3)"},
  talking:  {label:"Talking head", color:"var(--c4)"},
  reaction: {label:"Reaction",     color:"var(--c5)"},
};

/* Real comments from the old portfolio (viewers + clients) */
const COMMENTS = [
  ["@beeboi3214","YouTube viewer","bro putting SO much effort into his videos now, i love that!"],
  ["Client","Discord · after first-hour delivery","Awesome man, ty for the quick turnaround",true],
  ["@Alfynodon","YouTube viewer","I can't believe I can watch a video of this caliber for free"],
  ["@TheRunical","YouTube viewer","The editing on these upcoming videos. It is beautiful! (I can tell you put in effort)"],
  ["@jacktrebel87","YouTube viewer","The production quality of this video was fantastic! I appreciate the effort!!"],
  ["Client","WhatsApp · on hitting 50K subs","Thanks a lot, and thanks for being a very important part of this journey :)",true],
  ["@Moondrop_and_Curse","YouTube viewer","man these edits are amazing and these videos always make my day better"],
  ["@epicturtlewastaken","YouTube viewer","wow he has so much editing in this vid - luv it!"],
  ["@Daxxola","YouTube viewer","I love the new hard work in editing!! You will grow if you keep up the good editing Tanqr!"],
  ["@tyl0r510","YouTube viewer","is it just me or is his editing greatly approved from his last vid"],
  ["@yosh1851","YouTube viewer","I love your videos man and the editing is also so good !"],
];

/* ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

let toastT;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------- Contact ---------- */
(function contact() {
  const mail = $("#mailLink");
  if (CONFIG.email) { mail.textContent = CONFIG.email; mail.href = "mailto:" + CONFIG.email; }
  else mail.remove();
  const icons = {
    linkedin: '<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.3 21 14.7V21h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V21H9z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77zm-1.08 16.2h1.7L7.4 4.73H5.58z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3.05 0-4.12.06C4.6 2.2 2.2 4.6 2.06 7.88 2 8.95 2 9.3 2 12s0 3.05.06 4.12c.15 3.27 2.54 5.67 5.82 5.82C8.95 22 9.3 22 12 22s3.05 0 4.12-.06c3.27-.15 5.67-2.55 5.82-5.82.06-1.07.06-1.42.06-4.12s0-3.05-.06-4.12C21.8 4.6 19.4 2.2 16.12 2.06 15.05 2 14.7 2 12 2zm0 1.8c2.67 0 2.98 0 4.04.06 2.4.11 3.99 1.7 4.1 4.1.05 1.06.06 1.37.06 4.04s0 2.98-.06 4.04c-.11 2.4-1.7 3.99-4.1 4.1-1.06.05-1.37.06-4.04.06s-2.98 0-4.04-.06c-2.4-.11-3.99-1.7-4.1-4.1C3.81 14.98 3.8 14.67 3.8 12s0-2.98.06-4.04c.11-2.4 1.7-3.99 4.1-4.1C9.02 3.81 9.33 3.8 12 3.8z"/></svg>',
  };
  const names = { linkedin: "LinkedIn", x: "X", instagram: "Instagram" };
  $("#socials").innerHTML = Object.keys(names).filter(k => CONFIG[k])
    .map(k => `<li><a href="${CONFIG[k]}" target="_blank" rel="noopener">${icons[k]}${names[k]}</a></li>`).join("");
  $("#yr").textContent = new Date().getFullYear();
})();

/* ---------- Marquee: duplicate items for a seamless loop ---------- */
(function marquee() {
  const tr = $(".marquee-track");
  tr.innerHTML += tr.innerHTML.replace(/<li>/g, '<li aria-hidden="true">');
})();

/* ---------- Hero: kinetic name + rotating role ---------- */
(function hero() {
  const el = $("#heroName");
  el.innerHTML = [...el.textContent].map(c => `<span class="ch">${c}</span>`).join("");
  const chars = $$(".ch", el);
  if (!reduceMotion && matchMedia("(hover:hover)").matches) {
    let raf;
    addEventListener("pointermove", e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        chars.forEach(ch => {
          const r = ch.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / 320);
          ch.style.transform = `translate(${-dx * f * .08}px,${-dy * f * .12 - f * 18}px) skewX(${dx * f * -.04}deg)`;
        });
      });
    }, { passive: true });
  }
  const words = ["gaming creators", "finance channels", "brands", "reaction channels", "your next video"];
  const colors = ["var(--c3)", "var(--c4)", "var(--c2)", "var(--c5)", "var(--accent)"];
  const w = $("#roleWord"), box = w.parentElement;
  let i = 0, timer = 0;
  // show niche n; the 3D blob listens for "rolechange" and morphs to the matching look
  function show(n) {
    w.classList.add("out");
    setTimeout(() => {
      i = n % words.length;
      w.textContent = words[i]; box.style.background = colors[i];
      w.classList.remove("out"); w.classList.add("in");
      setTimeout(() => w.classList.remove("in"), 400);
      dispatchEvent(new CustomEvent("rolechange", { detail: i }));
    }, 250);
  }
  function loop() { clearInterval(timer); timer = setInterval(() => show(i + 1), 3600); }
  // clicking the blob jumps to the next niche and restarts the clock
  window.__setRole = n => { show(n); if (!reduceMotion) loop(); };
  if (!reduceMotion) loop();
})();

/* ---------- Work grid + lazy player ---------- */
(function work() {
  const grid = $("#grid");
  grid.innerHTML = VIDEOS.map(([id, title, ch, f, st], n) => `
    <li class="card" data-f="${f}" style="--cc:${FOLDERS[f].color};animation-delay:${Math.min(n, 8) * 40}ms">
      <button data-id="${id}" data-start="${st || 0}" data-title="${title.replace(/"/g, "&quot;")}">
        <div class="thumb">
          <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">
          <span class="tag">${FOLDERS[f].label}</span><span class="play" aria-hidden="true"></span><span class="clip-edge"></span>
        </div>
        <div class="meta"><h3>${title}</h3><p>${ch}</p></div>
      </button>
    </li>`).join("");

  // counts on bins
  $$(".bin").forEach(b => {
    const f = b.dataset.filter;
    const n = f === "all" ? VIDEOS.length : VIDEOS.filter(v => v[3] === f).length;
    b.insertAdjacentHTML("beforeend", `<span class="count">${n}</span>`);
    b.addEventListener("click", () => {
      $$(".bin").forEach(x => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-selected", x === b); });
      $$(".card").forEach(c => {
        const show = f === "all" || c.dataset.f === f;
        c.classList.toggle("hide", !show);
        if (show) { c.style.animation = "none"; c.offsetWidth; c.style.animation = ""; }
      });
      layoutTimeline();
    });
  });

  const dlg = $("#player"), frame = $("#playerFrame");
  function openVideo(id, start, title) {
    $("#playerTitle").textContent = title;
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&start=${start}" title="${title}"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    if (!dlg.open) dlg.showModal();
  }
  window.openVideo = openVideo;   // used by the 3D hero carousel
  grid.addEventListener("click", e => {
    const b = e.target.closest("button[data-id]"); if (!b) return;
    const { id, start, title } = b.dataset;
    openVideo(id, start, title);
  });
  const close = () => dlg.close();
  $("#playerClose").addEventListener("click", close);
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
  dlg.addEventListener("close", () => { frame.innerHTML = ""; dlg.classList.remove("rick"); });

  /* ---- Easter egg: the "final cut" is a rickroll ---- */
  function rickroll() {
    stopAuto();
    dlg.classList.add("rick");
    openVideo("dQw4w9WgXcQ", 0, "Portfolio_v26_FINAL_final_REALLY_FINAL.mp4");
    toast("🕺 You've been rickrolled. Now you know I edit with surprises.");
  }
  $("#finalCut").addEventListener("click", rickroll);
  const konami = ["arrowup","arrowup","arrowdown","arrowdown","arrowleft","arrowright","arrowleft","arrowright","b","a"];
  let kPos = 0;
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    kPos = k === konami[kPos] ? kPos + 1 : (k === konami[0] ? 1 : 0);
    if (kPos === konami.length) { kPos = 0; if ($("#help").open) $("#help").close(); rickroll(); }
  });
})();

/* ---------- Reviews ---------- */
(function reviews() {
  const cols = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)", "var(--c6)"];
  $("#comments").innerHTML = COMMENTS.map(([who, src, text, client], i) => `
    <article class="cmt${client ? " client" : ""}" style="--cc:${client ? "var(--accent)" : cols[i % cols.length]}">
      <div class="cmt-head"><span class="avatar">${client ? "★" : who.replace("@", "")[0].toUpperCase()}</span>
        <div><b>${who}</b><small>${src}</small></div></div>
      <p>${text}</p>
      <div class="cmt-foot"><button class="like" aria-pressed="false" aria-label="Like">👍 <span></span></button></div>
    </article>`).join("");
  $("#comments").addEventListener("click", e => {
    const b = e.target.closest(".like"); if (!b) return;
    const s = b.querySelector("span"), on = b.classList.toggle("on");
    b.setAttribute("aria-pressed", on);
    s.textContent = on ? "You liked this" : "";
  });
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("seen"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  $$(".cmt").forEach((c, i) => { c.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(c); });
})();

/* ---------- Page timeline (scroll scrubber) ---------- */
const sections = $$("main > section[data-clip]");
const tlClips = $("#tlClips"), tlBody = $("#tlBody"), playhead = $("#playhead");
tlClips.innerHTML = sections.map((s, i) =>
  `<button class="tl-clip" style="--cc:${s.dataset.color}" data-i="${i}" title="Jump to ${s.dataset.clip}">${s.dataset.clip}</button>`).join("");
const tlBtns = $$(".tl-clip");

function layoutTimeline() {
  const total = document.documentElement.scrollHeight;
  sections.forEach((s, i) => { tlBtns[i].style.flexGrow = Math.max(s.offsetHeight / total * 100, 3); });
}
function buildWave() {
  const svg = $("#wave"), n = 160; let d = "";
  for (let i = 0; i < n; i++) {
    const h = (Math.sin(i * .37) * .3 + Math.sin(i * 1.7) * .25 + Math.random() * .45 + .1) * 50;
    const a = Math.max(4, Math.abs(h));
    d += `M${i * 2},${50 - a / 2}h1.2v${a}h-1.2z`;
  }
  svg.setAttribute("viewBox", `0 0 ${n * 2} 50`);
  svg.innerHTML = `<path d="${d}"/>`;
}
buildWave();

const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
let lastActive = -1;
/* One "read line" drives both the lit clip and the playhead, so they can't disagree.
   It slides linearly from the page top (scroll 0) to the page bottom (max scroll).
   The section under it is lit, and the playhead sits at the same fraction of that clip. */
const docTop = el => el.getBoundingClientRect().top + scrollY;
const readLine = y => y * (1 + innerHeight / Math.max(1, maxScroll()));
function clipBox(i) {
  const b = tlBtns[i].getBoundingClientRect(), r = tlBody.getBoundingClientRect();
  return { left: b.left - r.left, width: b.width };
}
function onScroll() {
  const p = clamp(scrollY / Math.max(1, maxScroll()), 0, 1);
  const line = readLine(scrollY);
  let a = 0; sections.forEach((s, i) => { if (docTop(s) <= line) a = i; });
  const top = docTop(sections[a]), h = sections[a].offsetHeight;
  const f = clamp((line - top) / Math.max(1, h), 0, 1);
  const c = clipBox(a);
  playhead.style.transform = `translateX(${c.left + f * c.width}px)`;
  playhead.setAttribute("aria-valuenow", Math.round(p * 100));
  // timecode: whole page = 2m30s at 24fps
  const fr0 = Math.round(p * 150 * 24), fr = fr0 % 24, s = Math.floor(fr0 / 24);
  $("#timecode").textContent = `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}:${String(fr).padStart(2, "0")}`;
  if (a !== lastActive) { tlBtns.forEach((b, i) => b.classList.toggle("on", i === a)); lastActive = a; }
}
addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
addEventListener("resize", () => { layoutTimeline(); onScroll(); });
addEventListener("load", () => { layoutTimeline(); onScroll(); });
layoutTimeline(); onScroll();

// Section the viewer is "on" for J/L: the last one whose top has reached the top bar.
// While a smooth jump is in flight, keep counting from its target so fast taps chain.
let jumpTarget = null, jumpAt = 0;
function currentIndex() {
  if (jumpTarget !== null && performance.now() - jumpAt < 900) return jumpTarget;
  let a = 0; sections.forEach((s, i) => { if (s.offsetTop <= scrollY + 90) a = i; });
  return a;
}
function jumpTo(i) {
  i = clamp(i, 0, sections.length - 1);
  jumpTarget = i; jumpAt = performance.now();
  sections[i].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}
tlClips.addEventListener("click", e => { const b = e.target.closest(".tl-clip"); if (b && !dragged) jumpTo(+b.dataset.i); });

// drag-to-scrub
let scrubbing = false, dragged = false;
function scrubTo(x) {
  // inverse of onScroll: x -> clip + fraction -> read line -> scroll position
  const rx = x - tlBody.getBoundingClientRect().left;
  let i = 0; tlBtns.forEach((_, k) => { if (clipBox(k).left <= rx) i = k; });
  const c = clipBox(i), f = clamp((rx - c.left) / Math.max(1, c.width), 0, 1);
  const line = docTop(sections[i]) + f * sections[i].offsetHeight;
  scrollTo({ top: clamp(line / (1 + innerHeight / Math.max(1, maxScroll())), 0, maxScroll()), behavior: "auto" });
}
tlBody.addEventListener("pointerdown", e => {
  if (e.button !== 0) return;
  scrubbing = true; dragged = false; stopAuto();
  tlBody.setPointerCapture(e.pointerId);
  document.documentElement.style.scrollBehavior = "auto";
  document.body.classList.add("scrubbing");
  if (e.target.closest(".tl-playhead") || !e.target.closest(".tl-clip")) scrubTo(e.clientX);
});
tlBody.addEventListener("pointermove", e => { if (scrubbing) { dragged = true; scrubTo(e.clientX); } });
const endScrub = () => {
  if (!scrubbing) return; scrubbing = false;
  document.body.classList.remove("scrubbing");
  document.documentElement.style.scrollBehavior = "";
  setTimeout(() => dragged = false, 0);
};
tlBody.addEventListener("pointerup", endScrub);
tlBody.addEventListener("pointercancel", endScrub);
playhead.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") { scrollBy(0, innerHeight * .25); e.preventDefault(); }
  if (e.key === "ArrowLeft") { scrollBy(0, -innerHeight * .25); e.preventDefault(); }
});

// K = auto-play scroll
let autoRAF = 0;
function stopAuto() { if (autoRAF) { cancelAnimationFrame(autoRAF); autoRAF = 0; document.body.classList.remove("autoplay"); } }
function toggleAuto() {
  if (autoRAF) { stopAuto(); toast("⏸ Paused"); return; }
  document.body.classList.add("autoplay"); toast("▶ Playing. K to pause");
  document.documentElement.style.scrollBehavior = "auto";
  const step = () => {
    if (scrollY >= maxScroll() - 1) { stopAuto(); return; }
    scrollBy(0, 2.2); autoRAF = requestAnimationFrame(step);
  };
  autoRAF = requestAnimationFrame(step);
}
["wheel", "touchstart"].forEach(ev => addEventListener(ev, () => { if (autoRAF) { stopAuto(); document.documentElement.style.scrollBehavior = ""; } }, { passive: true }));

/* ---------- Tools (V / C) ---------- */
function setTool(t) {
  document.body.dataset.tool = t;
  $$(".tool[data-tool]").forEach(b => { const on = b.dataset.tool === t; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on); });
}
$$(".tool[data-tool]").forEach(b => b.addEventListener("click", () => {
  setTool(b.dataset.tool);
  if (b.dataset.tool === "razor") { toast("✂ Razor on. Cut clips in the playground"); if (!isInView($("#playground"))) jumpTo(sections.indexOf($("#playground"))); }
}));
function isInView(el) { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }

/* ---------- Playground: razor + ripple delete ---------- */
(function playground() {
  const START = [
    ["Slow intro", 8, true], ["Hook", 6, false], ["Rambling", 12, true], ["Gameplay", 14, false],
    ["Dead air", 6, true], ["Clutch moment", 8, false], ["Long outro", 6, true],
  ];
  const palette = ["var(--c1)", "var(--c3)", "var(--c2)", "var(--c6)", "var(--c4)", "var(--c5)", "var(--c1)"];
  let clips, cuts, sel, uid;
  const track = $("#pgTrack"), tl = $("#pgTimeline"), line = $("#pgRazorLine"), screen = $("#pgScreen");
  const cursor = $("#cursorRazor");

  function reset() {
    uid = 0; cuts = 0; sel = null;
    clips = START.map(([label, len, boring], i) => ({ id: uid++, label, len, boring, color: palette[i] }));
    render(); stats();
  }
  function render() {
    track.innerHTML = clips.map(c =>
      `<div class="pg-clip${c.boring ? " boring" : ""}${sel === c.id ? " sel" : ""}" data-id="${c.id}" style="flex-grow:${c.len};--cc:${c.color}" title="${c.label} · ${c.len.toFixed(1)}s">${c.label}</div>`).join("");
  }
  function stats() {
    const len = clips.reduce((a, c) => a + c.len, 0);
    const boringLeft = clips.filter(c => c.boring).reduce((a, c) => a + c.len, 0);
    const goodLeft = clips.filter(c => !c.boring).reduce((a, c) => a + c.len, 0);
    const ret = clamp(Math.round(41 + (32 - boringLeft) * 1.45 + Math.min(cuts, 10) * 1.1 - (28 - goodLeft) * 2.2), 5, 97);
    $("#pgCuts").textContent = cuts;
    $("#pgLen").textContent = len.toFixed(1) + "s";
    $("#pgRet").textContent = ret + "%";
    const txt = $("#pgScreenText");
    if (ret >= 85) txt.textContent = "🔥 That's a banger edit. Imagine what I'd do with yours.";
    else if (goodLeft < 20) txt.textContent = "😬 You cut the good stuff!";
    else if (cuts === 0) txt.textContent = "Raw footage · 0 cuts";
    else txt.textContent = `Tightening up… ${cuts} cut${cuts > 1 ? "s" : ""}`;
    screen.style.background = `linear-gradient(135deg, #000, color-mix(in srgb, var(--accent) ${clamp(ret - 30, 0, 70)}%, #000))`;
  }
  function flash() { screen.classList.remove("flash"); screen.offsetWidth; screen.classList.add("flash"); }

  track.addEventListener("click", e => {
    const el = e.target.closest(".pg-clip"); if (!el) return;
    const c = clips.find(x => x.id === +el.dataset.id);
    if (document.body.dataset.tool === "razor") {
      const r = el.getBoundingClientRect(), p = (e.clientX - r.left) / r.width;
      if (p < .08 || p > .92 || c.len < 1) { toast("Too close to the edge"); return; }
      const a = { ...c, id: uid++, len: c.len * p }, b = { ...c, id: uid++, len: c.len * (1 - p) };
      clips.splice(clips.indexOf(c), 1, a, b);
      cuts++; render(); stats(); flash();
      if (cuts === 1) toast("Nice cut! Now select the boring half and delete it");
    } else {
      sel = sel === c.id ? null : c.id; render();
      if (sel !== null) toast(`Selected "${c.label}". Delete it to tighten the edit`);
    }
  });
  // double-tap / dblclick removes on touch devices too
  track.addEventListener("dblclick", e => {
    if (document.body.dataset.tool !== "select") return;
    const el = e.target.closest(".pg-clip"); if (el) { sel = +el.dataset.id; removeSel(); }
  });
  function removeSel() {
    if (sel === null) return;
    const el = track.querySelector(`[data-id="${sel}"]`);
    const id = sel; sel = null;
    if (clips.length <= 1) { toast("Can't delete the whole video 😅"); return; }
    el.classList.add("removing");
    setTimeout(() => { clips = clips.filter(c => c.id !== id); render(); stats(); flash(); }, reduceMotion ? 0 : 300);
  }
  tl.addEventListener("pointermove", e => {
    const r = tl.getBoundingClientRect();
    line.style.left = clamp(e.clientX - r.left, 10, r.width - 10) + "px";
    cursor.style.left = e.clientX + "px"; cursor.style.top = e.clientY + "px";
    cursor.classList.add("on");
  });
  tl.addEventListener("pointerleave", () => cursor.classList.remove("on"));
  $("#pgReset").addEventListener("click", () => { reset(); toast("Footage restored"); });
  $("#pgDelete").addEventListener("click", () => sel === null ? toast("Select a clip first (▸ Select, then tap one)") : removeSel());
  $$("[data-set-tool]").forEach(b => b.addEventListener("click", () => setTool(b.dataset.setTool)));
  window.__pgRemoveSel = removeSel;
  reset();
})();

/* ---------- Help dialog ---------- */
const help = $("#help");
$("#helpBtn").addEventListener("click", () => help.showModal());
$("#helpClose").addEventListener("click", () => help.close());
help.addEventListener("click", e => { if (e.target === help) help.close(); });

/* ---------- Keyboard ---------- */
addEventListener("keydown", e => {
  if (e.target.closest?.("input,textarea,[contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
  if ($("dialog[open]") && e.key !== "Escape") return;
  const k = e.key.toLowerCase();
  if (k === "v") setTool("select");
  else if (k === "c") { setTool("razor"); toast("✂ Razor tool"); }
  else if (k === "l") jumpTo(currentIndex() + 1);
  else if (k === "j") jumpTo(currentIndex() - 1);
  else if (k === "k") { e.preventDefault(); toggleAuto(); }
  else if (k === "?" || (k === "/" && e.shiftKey)) help.showModal();
  else if (k === "delete" || k === "backspace") { if (isInView($("#playground"))) { e.preventDefault(); window.__pgRemoveSel(); } }
});

/* ---------- 3D hero carousel (three.js), loaded only when it can run well ---------- */
(function load3D() {
  window.__VIDEOS = VIDEOS;
  const ok = !reduceMotion && matchMedia("(min-width: 760px) and (hover: hover)").matches &&
    (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
  if (!ok) return;
  const go = () => import("./hero3d.js?v=8").catch(err => console.warn("3D hero skipped:", err));
  const idle = window.requestIdleCallback || (cb => setTimeout(cb, 200));
  if (document.readyState === "complete") idle(go); else addEventListener("load", () => idle(go));
})();
