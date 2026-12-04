import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { reduce } from "../utils.js";
import { rootLock, measureRunner } from "./runner/fit.js";

/* the landing's preloader (markup + first-paint CSS: #preloader in index.html). Loaded by src/main.js on / only, before
   the island. The runner (runner.glb, her "Running" clip, root locked so she jogs on the spot) runs in a small canvas
   of its own over "On your marks…" until the island's first finished frame; then go(): "Get set…", "Go!", and the whole
   overlay slides up and away (she jogs on the spot throughout), uncovering the island from the bottom; then everything
   here is disposed. runner.glb is loaded through THREE.Cache
   (also on in src/scene/loading.js), so the island's own load of it reuses this one. */
THREE.Cache.enabled = true;

const MIN_MS = 1200;        // "On your marks…" is on screen at least this long (from navigation start)
const SLOW_MS = 8000;       // still loading after this: "Big island, almost there…"
const SET_MS = 500, GO_HOLD_MS = 300, RUNNER_FADE_MS = 200;
const LIFT_MS = 700, LIFT_EASE = "cubic-bezier(.76,0,.24,1)";   // the overlay slides up and away
const UI_FADE_MS = 300;     // the hero and HUD fade in over the last this-many ms of the lift (html.ui-in, hud.css)
const RM_FADE_MS = 300;     // reduced motion: no slide, the overlay fades out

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
  words.parentElement.appendChild(note);
}, Math.max(0, SLOW_MS - performance.now()));

/* ---------- the runner: own renderer, side-on orthographic camera, hemisphere + directional light, no shadows ---------- */
const FILL = 1.3;            // the box is her height × this (she fills ~75% of it), and at least her stride × this wide
let renderer = null, model = null, mixer = null, pin = () => {}, raf = 0, last = 0;
const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
const holder = new THREE.Group(); scene.add(holder);   // offsets her so her feet are at y = 0, centred on x and z
let fit = { h: 1.7, stride: 1.2 };   // measured from her skeleton once loaded (rootLock / measureRunner: runner/fit.js)
scene.add(new THREE.HemisphereLight("#FFFFFF", "#8A8A8A", 1.6));
const key = new THREE.DirectionalLight("#FFFFFF", 1.8); key.position.set(-3, 4, 2); scene.add(key);
const stage = canvas.parentElement;

/* the camera frames her box: height × FILL tall (wider if her stride needs it), looking at her middle from her left
   (she faces +z, so she faces screen right); the renderer matches the canvas's CSS size exactly. The white line sits
   at her feet (--pl-foot, a share of the stage height from its bottom) */
function size() {
  if (!renderer) return;
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false);
  const aspect = w / h; let fh = fit.h * FILL, fw = fh * aspect;
  if (fit.stride * FILL > fw) { fw = fit.stride * FILL; fh = fw / aspect; }
  Object.assign(camera, { left: -fw / 2, right: fw / 2, top: fh / 2, bottom: -fh / 2, near: 0.01, far: 100 * fit.h });
  camera.position.set(-10 * fit.h, fit.h / 2, 0); camera.lookAt(0, fit.h / 2, 0);
  camera.updateProjectionMatrix();
  stage.style.setProperty("--pl-foot", `${(((fh - fit.h) / 2 / fh) * 100).toFixed(3)}%`);
}
const mq = window.matchMedia("(max-width:768px)");
const draw = () => renderer?.render(scene, camera);
const onResize = () => { size(); draw(); };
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
    model = gltf.scene; holder.add(model);
    model.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });   // skinned: never culled by its bind-pose bounds
    const clip = gltf.animations.find((a) => /run/i.test(a.name)) || gltf.animations[0];
    if (clip) {
      mixer = new THREE.AnimationMixer(model); mixer.clipAction(clip).play();
      mixer.update(0);   // the clip's first frame (all reduced motion shows: she stands still)
      pin = rootLock(model);
    }
    fit = measureRunner(model, holder, mixer, clip, pin);
    size(); draw();
    canvas.style.transition = `opacity ${RUNNER_FADE_MS}ms ease`; canvas.style.opacity = "1";
    if (mixer && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }, undefined, (err) => console.error("Preloader: runner.glb failed to load; showing the text only.", err));
} catch (e) { console.error("Preloader: no WebGL; showing the text only.", e); renderer = null; }

/* ---------- the island's first finished frame is on screen: Get set, Go, fade, then clean up ---------- */
/* onLift runs as the overlay starts to leave (the intro camera starts with it); onUI as the hero and HUD fade in */
let going = null;
export function go({ onLift, onUI } = {}) {
  return (going ??= (async () => {
    await wait(MIN_MS - performance.now());
    clearTimeout(slowT); root.querySelector(".pl-note")?.classList.add("out");
    say("Get set…"); await wait(SET_MS);
    say("Go!"); await wait(GO_HOLD_MS);
    const out = reduce ? RM_FADE_MS : LIFT_MS;
    root.style.transition = reduce ? `opacity ${out}ms ease` : `transform ${out}ms ${LIFT_EASE}`;
    if (reduce) root.style.opacity = "0"; else root.style.transform = "translateY(-100%)";
    onLift?.();
    await wait(out - UI_FADE_MS);
    showUI(); onUI?.();
    await wait(UI_FADE_MS);
    dispose();
  })());
}
/* the hero, nav, comment pill, HUD and (i) button (hidden under html.ui-hidden from first paint) fade in together */
function showUI() {
  const html = document.documentElement;
  html.classList.add("ui-in"); html.classList.remove("ui-hidden", "intro");
  setTimeout(() => html.classList.remove("ui-in"), UI_FADE_MS);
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
  renderer = model = mixer = null; pin = () => {};
  root.remove();
  document.documentElement.classList.remove("is-loading", "ui-hidden");
  /* both loads of runner.glb are done: stop caching files */
  THREE.Cache.clear(); THREE.Cache.enabled = false;
}
