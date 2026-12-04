import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { reduce } from "../../motion.js";
import { rootLock, measureRunner } from "./fit.js";

/* EXPERIMENT (exp/track-progress): a tiny runner.glb for the inner pages' track progress strip (src/ui/trackProgress.js).
   Loaded lazily (a dynamic import, so three.js stays out of the pages' first load); the strip shows its circle marker
   until she's ready, or for good if WebGL or the file isn't there.
     createMiniRunner(canvas) → Promise<runner>   one renderer on that canvas (the strip keeps one at a time)
     runner.drive(speed, dir)   the page scrolled: speed in px/ms, dir 1 down (face right) / -1 up (face left)
     runner.halt()              a new page: stand still facing right, at once
     runner.dispose()           renderer, scene, listeners, all gone (the canvas can't be reused: make a new one)
   The same framing as the landing's preloader (runner/fit.js): her "Running" clip with the root locked, measured from
   the skeleton, side-on orthographic camera, hemisphere + one directional light, no shadows. Here the camera puts her
   soles on the canvas's bottom edge, so the strip can stand her on the track, and the canvas is opaque, in the strip's
   white (--track-strip-bg).
   Frames are drawn only while she runs, eases to a stop or turns; never while she stands or the tab is hidden.
   Reduced motion: she stands (one frame) and only turns to face the way the page moves. */
const SRC = `${import.meta.env.BASE_URL}assets/runner.glb`;
const FILL = 1.06;          // the frame is her height × this tall (and at least her stride × this wide): 6% headroom
const BG = getComputedStyle(document.documentElement).getPropertyValue("--track-strip-bg").trim() || "#FFFFFF";
const STOP_AFTER = 150;     // ms without a scroll = she stops
const EASE_IN_S = 0.15, EASE_OUT_S = 0.3, TURN_S = 0.2;   // run blend in, blend out to standing, half-turn
const MIN_TS = 0.8, MAX_TS = 1.6, TS_PER_SPEED = 0.3;     // run speed: 0.8 + 0.3 × px/ms, clamped

/* runner.glb once per visit: through THREE.Cache, like the landing (src/scene/preloader.js, loading.js), so a copy the
   landing already holds is reused; the bytes are kept here too, so a new renderer later parses them without a fetch */
let bytes = null;
function load() {
  if (bytes) return Promise.resolve(bytes);
  return new Promise((resolve, reject) => {
    const was = THREE.Cache.enabled; THREE.Cache.enabled = true;
    new THREE.FileLoader().setResponseType("arraybuffer").load(SRC,
      (b) => { THREE.Cache.enabled = was; bytes = b; resolve(b); },
      undefined,
      (e) => { THREE.Cache.enabled = was; reject(e); });
  });
}

export async function createMiniRunner(canvas) {
  /* WebGL first (throws without it), so a page without WebGL never downloads the file */
  /* she stands in the strip's white: the canvas is cleared to that same white, opaque (no alpha), so her antialiased
     edges blend into white itself, never into a transparent black (the dark halo a see-through canvas gives) */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(BG, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  /* lit for a white background: a bright, soft sky + a light (not dark) ground bounce so her outfit keeps its folds
     without going to black at the edges, and one key light from the camera's side, front and above */
  scene.add(new THREE.HemisphereLight("#FFFFFF", "#D8D2CA", 2.1));
  const key = new THREE.DirectionalLight("#FFFFFF", 1.5); key.position.set(-4, 5, 3); scene.add(key);
  const turn = new THREE.Group(), holder = new THREE.Group();   // turn: faces her left / right; holder: feet at y = 0
  turn.add(holder); scene.add(turn);

  let disposed = false, model = null;
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", onVis);
    if (mixer) { mixer.stopAllAction(); mixer.uncacheRoot(model); }
    scene.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); }
    });
    scene.clear(); renderer.dispose(); renderer.forceContextLoss();
  }

  let raf = 0, mixer = null, run = null, stand = null, pin = () => {}, fit = { h: 1.7, stride: 1.2 };
  const ro = new ResizeObserver(() => { size(); draw(); });
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (moving()) start(); };

  let gltf;
  try { gltf = await new GLTFLoader().parseAsync((await load()).slice(0), SRC.replace(/[^/]*$/, "")); }
  catch (e) { dispose(); throw e; }
  if (disposed) return null;
  model = gltf.scene; holder.add(model);
  model.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });   // skinned: never culled by its bind-pose bounds
  const find = (n) => gltf.animations.find((a) => a.name.toLowerCase().includes(n));
  const runClip = find("run") || gltf.animations[0], walkClip = find("walk");
  if (runClip) {
    mixer = new THREE.AnimationMixer(model);
    run = mixer.clipAction(runClip); run.play();
    mixer.update(0);
    pin = rootLock(model);
    fit = measureRunner(model, holder, mixer, runClip, pin);
    /* standing: the walk cycle held at its passing position, as on the landing (runner/avatar.js) */
    if (walkClip) {
      stand = mixer.clipAction(walkClip.clone());
      stand.time = walkClip.duration * 0.27; stand.timeScale = 0; stand.play();
    }
  } else {
    fit = measureRunner(model, holder, null, null, pin);
  }

  /* the camera: her soles on the bottom edge (a hair of room), her height × FILL tall, wider if her stride needs it,
     from her left (she faces +z = screen right) */
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h; let fh = fit.h * FILL, fw = fh * aspect;
    if (fit.stride * FILL > fw) { fw = fit.stride * FILL; fh = fw / aspect; }
    const pad = fit.h * 0.005;   // her soles on the canvas's bottom edge = the track's top edge (trackProgress.css)
    Object.assign(camera, { left: -fw / 2, right: fw / 2, top: fh - pad, bottom: -pad, near: 0.01, far: 100 * fit.h });
    camera.position.set(-10 * fit.h, 0, 0); camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  /* the state: w = how much she's running (0 standing … 1 running), ts = run speed, angle = 0 facing right … π left */
  let w = 0, ts = MIN_TS, target = MIN_TS, angle = 0, facing = 0, lastDrive = -Infinity, last = 0;
  const running = () => performance.now() - lastDrive < STOP_AFTER;
  const moving = () => running() || w > 0 || angle !== facing;
  function pose(dt) {
    if (!mixer) return;
    if (stand) { run.setEffectiveWeight(w); stand.setEffectiveWeight(1 - w); run.timeScale = ts; }
    else run.timeScale = ts * w;   // no standing pose: the run slows to a stop where it is
    mixer.update(dt); pin();
  }
  const draw = () => { if (!disposed) renderer.render(scene, camera); };
  function frame(now) {
    raf = 0;
    if (disposed || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (running()) { w = Math.min(1, w + dt / EASE_IN_S); ts += (target - ts) * Math.min(1, dt * 8); }
    else w = Math.max(0, w - dt / EASE_OUT_S);
    const step = (Math.PI * dt) / TURN_S;
    angle = Math.abs(facing - angle) <= step ? facing : angle + Math.sign(facing - angle) * step;
    turn.rotation.y = angle;
    pose(dt); draw();
    if (moving()) start();
  }
  function start() { if (!raf && !disposed && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  ro.observe(canvas);
  document.addEventListener("visibilitychange", onVis);
  pose(0); size(); draw();

  return {
    drive(speed, dir) {
      if (disposed) return;
      if (dir) facing = dir < 0 ? Math.PI : 0;
      if (reduce || !mixer) {   // no run: just face the way the page moves
        if (angle !== facing) { angle = facing; turn.rotation.y = angle; draw(); }
        return;
      }
      target = Math.min(MAX_TS, Math.max(MIN_TS, MIN_TS + speed * TS_PER_SPEED));
      lastDrive = performance.now();
      start();
    },
    halt() {
      if (disposed) return;
      cancelAnimationFrame(raf); raf = 0;
      lastDrive = -Infinity; w = 0; ts = MIN_TS; angle = facing = 0; turn.rotation.y = 0;
      pose(0); draw();
    },
    dispose
  };
}
