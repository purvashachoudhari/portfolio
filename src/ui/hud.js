import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { $, fmt, PI } from "../utils.js";
import { camera, canvas } from "../scene/renderer.js";
import { L, lap } from "../scene/course.js";
import { stations } from "../scene/race/stations.js";
import { run, ui } from "../state.js";
import { reduce } from "../motion.js";
import { esc } from "./html.js";
import { openSection } from "./actions.js";

let moved = false;
export function hideStartHints() { if (moved) return; moved = true; $("start").classList.add("gone"); }

/* ---------- gate pills ("View Work →" etc.): real HTML buttons hung in 3D under each banner (CSS3DRenderer) ----------
   Each gate gets two faces, front and back like its banner, in the banner's plane, centred under it with a small gap
   (they're narrower than the banner, so never reach the posts, and float well clear of the path).
   They grow in with the runner's distance along the path to that gate: hidden far away, fading in at 60% size,
   easing up to full size close by, and back down again as she runs on (reduced motion: no scaling, fade only).
   Only the facing face of the nearest gate (run.activeStation) can be clicked or focused; the rest are inert. */
const css = new CSS3DRenderer();
css.domElement.className = "gate-layer";
canvas.after(css.domElement);
const cssScene = new THREE.Scene();

const PX = 0.34 / 84;            // world metres per CSS px: the 84px-tall pill (drawn at 2x for crispness) is 0.34 m tall
const H_PX = 84, GAP = 0.14;     // pill height (CSS px) and the gap under the banner (m)
const FAR = 28, SHOWN = 20;      // |distance| (m): beyond FAR hidden; it fades in from FAR to SHOWN, at 60% size
const NEAR = 13, FULL = 5;       // from NEAR to FULL it eases up from 60% to 100%
const smooth = (from, to, x) => { const t = Math.min(1, Math.max(0, (from - x) / (from - to))); return t * t * (3 - 2 * t); };

const gates = stations.map((st) => {
  /* an anchor that copies the (static) gate's place and heading; local +z faces the oncoming runner, like the banner */
  const anchor = new THREE.Group();
  anchor.position.copy(st.board.position); anchor.rotation.copy(st.board.rotation);
  cssScene.add(anchor);
  const faces = [1, -1].map((side) => {
    const el = document.createElement("button");
    el.type = "button"; el.className = "gate-pill"; el.setAttribute("aria-label", `View ${st.label}`);
    el.innerHTML = `<span>View ${esc(st.label)}</span><span class="gate-arrow" aria-hidden="true">→</span>`;
    el.addEventListener("click", () => openSection(st.key, el));
    const obj = new CSS3DObject(el);
    obj.position.z = side * 0.01; if (side < 0) obj.rotation.y = PI;
    obj.visible = false; el.inert = true; el.style.pointerEvents = "none";
    anchor.add(obj);
    return { el, obj, live: false, op: "" };
  });
  return { st, anchor, faces, o: 0 };
});

let activeEl = null, lastT = performance.now();
const camLocal = new THREE.Vector3();
/* the pill the Enter key opens from (so the Contact pop-up hands focus back to it) */
export const activePill = () => activeEl;

export function updatePill() {
  const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  const phone = window.innerWidth <= 768, base = PX * (phone ? 0.85 : 1);
  activeEl = null;
  for (const g of gates) {
    let d = lap(g.st.s - run.s); if (d > L / 2) d -= L;       // signed distance along the loop: + ahead, − behind
    const ad = Math.abs(d);
    const want = ui.modal ? 0 : smooth(FAR, SHOWN, ad);
    g.o += (want - g.o) * Math.min(1, dt * 10);               // eased, so the Contact pop-up opening / closing never pops it
    if (Math.abs(g.o - want) < 0.002) g.o = want;
    const k = reduce ? 1 : 0.6 + 0.4 * smooth(NEAR, FULL, ad);
    const scale = base * k;
    /* the top edge stays put just under the banner while it grows */
    const y = g.st.anchorY - GAP - (H_PX * scale) / 2;
    /* which face the camera sees */
    g.anchor.worldToLocal(camLocal.copy(camera.position));
    const front = camLocal.z >= 0;
    const live = g.st === run.activeStation && g.o > 0.5;
    g.faces.forEach((f, i) => {
      const facing = (i === 0) === front, on = facing && g.o > 0.005;
      f.obj.visible = on;
      if (!on) { if (f.live) { f.live = false; f.el.inert = true; f.el.style.pointerEvents = "none"; } return; }
      f.obj.position.y = y; f.obj.scale.setScalar(scale);
      const op = g.o.toFixed(3);
      if (op !== f.op) { f.op = op; f.el.style.opacity = op; }
      const canUse = live && facing;
      if (canUse !== f.live) { f.live = canUse; f.el.inert = !canUse; f.el.style.pointerEvents = canUse ? "auto" : "none"; }
      if (canUse) activeEl = f.el;
    });
  }
}
/* drawn right after the WebGL frame, with the same camera */
export function renderPills() {
  const w = window.innerWidth, h = window.innerHeight, sz = css.getSize();
  if (sz.width !== w || sz.height !== h) css.setSize(w, h);
  css.render(cssScene, camera);
}

/* lap counter: two-digit number, a quick flip up (next lap) or down (back a lap) */
const lapNum = $("lapNum"); let shownLap = 1;
export function updateLap(n) {
  if (n === shownLap) return;
  const dir = n > shownLap ? "up" : "down"; shownLap = n;
  lapNum.textContent = String(n).padStart(2, "0");
  lapNum.classList.remove("up", "down"); void lapNum.offsetWidth; lapNum.classList.add(dir);
}

/* race watch */
const els = { dist: $("dist"), pace: $("pace"), time: $("time") }, last = {};
const put = (k, v, apply) => { if (last[k] !== v) { last[k] = v; apply(v); } };
export function updateHUD(s, speed, raceTime) {
  put("dist", `${((s / L) * 10).toFixed(1)} km`, (v) => (els.dist.textContent = v));
  put("pace", speed > 0.3 ? (() => { const sec = 200 + 130 * (6 / Math.max(speed, 1)); return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`; })() : "00:00", (v) => (els.pace.textContent = v));   // mm:ss per km
  put("time", fmt(raceTime), (v) => (els.time.textContent = v));
}
