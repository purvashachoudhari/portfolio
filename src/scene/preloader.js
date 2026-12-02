import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { reduce } from "../utils.js";

/* the landing's preloader (markup + first-paint CSS: #preloader in index.html). Loaded by src/main.js on / only, before
   the island. The runner (runner.glb, her "Running" clip, root locked so she jogs on the spot) runs in a small canvas
   of its own over "On your marks…" until the island's first finished frame; then go(): "Get set…", "Go!" (she sprints
   off to the right), the overlay fades and everything here is disposed. runner.glb is loaded through THREE.Cache
   (also on in src/scene/loading.js), so the island's own load of it reuses this one. */
THREE.Cache.enabled = true;

const MIN_MS = 1200;        // "On your marks…" is on screen at least this long (from navigation start)
const SLOW_MS = 8000;       // still loading after this: "Big island, almost there…"
const SET_MS = 500, GO_MS = 400, FADE_MS = 400, SPRINT_MS = 500, RUNNER_FADE_MS = 200;
const SPRINT_SPEED = 1.6;   // animation timeScale on "Go!"

const root = document.getElementById("preloader");
const canvas = document.getElementById("plRunner");
const words = document.getElementById("plWords");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- text: the old word slides up and out, the new one slides up and in (CSS, 150 ms) ---------- */
function say(text) {
  const next = document.createElement("span"); next.textContent = text;
  const old = words.lastElementChild;
  if (reduce || !old) { words.replaceChildren(next); return; }
  next.className = "in"; words.appendChild(next);
  old.classList.add("out");
  setTimeout(() => old.remove(), 200);
  requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove("in")));
}

const slowT = setTimeout(() => {
  const note = document.createElement("p"); note.className = "pl-note"; note.textContent = "Big island, almost there…";
  root.appendChild(note);
}, Math.max(0, SLOW_MS - performance.now()));

/* ---------- the runner: own renderer, side-on orthographic camera, hemisphere + directional light, no shadows ---------- */
let renderer = null, model = null, mixer = null, action = null, hips = null, raf = 0, last = 0;
const hips0 = new THREE.Vector3(), hipsNow = new THREE.Vector3();
const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
const box = { minY: 0, h: 1.7 };   // her standing height, set from the model once loaded
scene.add(new THREE.HemisphereLight("#FFFFFF", "#8A8A8A", 1.6));
const key = new THREE.DirectionalLight("#FFFFFF", 1.8); key.position.set(-3, 4, 2); scene.add(key);

/* the canvas's CSS box (220 px tall on desktop, 160 on phones, index.html) holds exactly her standing height,
   feet on its bottom edge (the line); width is just room for her stride */
function size() {
  if (!renderer) return;
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false);
  const halfH = box.h / 2, halfW = halfH * (w / h);
  Object.assign(camera, { left: -halfW, right: halfW, top: halfH, bottom: -halfH });
  camera.position.set(-10, box.minY + halfH, 0);   // on her left (she faces +z): side-on, facing screen right
  camera.lookAt(0, box.minY + halfH, 0);
  camera.updateProjectionMatrix();
}
const mq = window.matchMedia("(max-width:768px)");
const onResize = () => { size(); if (reduce) draw(); };
const draw = () => renderer?.render(scene, camera);
/* jog on the spot: whatever the clip does to her hips sideways or forwards, move the whole model back so the hips stay
   where they were on the clip's first frame (the up-and-down bob is kept) */
function pin() {
  if (!hips) return;
  model.position.set(0, 0, 0); model.updateMatrixWorld(true);
  hips.getWorldPosition(hipsNow);
  model.position.set(hips0.x - hipsNow.x, 0, hips0.z - hipsNow.z);
}
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  mixer.update(dt); pin(); draw();
  raf = requestAnimationFrame(loop);
}

try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  window.addEventListener("resize", onResize); mq.addEventListener("change", onResize);
  new GLTFLoader().load(`${import.meta.env.BASE_URL}assets/runner.glb`, (gltf) => {
    if (!renderer) return;   // already finished and disposed
    model = gltf.scene; scene.add(model);
    const b = new THREE.Box3().setFromObject(model); box.minY = b.min.y; box.h = b.max.y - b.min.y || 1.7;
    size();
    const clip = gltf.animations.find((a) => /run/i.test(a.name)) || gltf.animations[0];
    if (clip) {
      mixer = new THREE.AnimationMixer(model); action = mixer.clipAction(clip).play();
      mixer.update(0);   // the clip's first frame (all reduced motion shows: she stands still)
      hips = model.getObjectByName("mixamorigHips") || model.getObjectByName("mixamorig:Hips");
      if (hips) { model.updateMatrixWorld(true); hips.getWorldPosition(hips0); }
    }
    draw();
    canvas.style.transition = `opacity ${RUNNER_FADE_MS}ms ease`; canvas.style.opacity = "1";
    if (mixer && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }, undefined, (err) => console.error("Preloader: runner.glb failed to load; showing the text only.", err));
} catch (e) { console.error("Preloader: no WebGL; showing the text only.", e); renderer = null; }

/* ---------- the island's first finished frame is on screen: Get set, Go, fade, then clean up ---------- */
let going = null;
export function go() {
  return (going ??= (async () => {
    await wait(MIN_MS - performance.now());
    clearTimeout(slowT); root.querySelector(".pl-note")?.classList.add("out");
    say("Get set…"); await wait(SET_MS);
    say("Go!");
    if (!reduce && model) {
      if (action) action.timeScale = SPRINT_SPEED;
      canvas.style.transition = `transform ${SPRINT_MS}ms cubic-bezier(.55,0,.85,.4)`;
      canvas.style.transform = "translateX(calc(50vw + 100%))";
    }
    await wait(GO_MS);
    root.style.transition = `opacity ${FADE_MS}ms ease`; root.style.opacity = "0";
    await wait(FADE_MS);
    dispose();
  })());
}

function dispose() {
  cancelAnimationFrame(raf);
  window.removeEventListener("resize", onResize); mq.removeEventListener("change", onResize);
  if (mixer) { mixer.stopAllAction(); mixer.uncacheRoot(model); }
  scene.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); }
  });
  scene.clear();
  if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
  renderer = model = mixer = action = hips = null;
  root.remove();
  document.documentElement.classList.remove("is-loading");
  /* both loads of runner.glb are done: stop caching files */
  THREE.Cache.clear(); THREE.Cache.enabled = false;
}
